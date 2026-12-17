const STORAGE_KEY = "kakiJunGrade2Progress";
const APP_VERSION = "20261217-01";

const state = {
  currentScreen: "home",
  previousScreen: "home",
  currentKanjiId: "",
  strokeTimers: [],
  strokeRequestId: 0,
  drawing: false,
  progress: loadProgress()
};

const PENDING_TEXT = "あとで追加";
const STROKE_TEST_KANJI = "知";
const STROKE_TEST_PATH_COUNT = 8;
const STROKE_TEST_SAMPLE_COUNT = 50;
const STROKE_RESULT_MARKS = { pass: "○", fail: "×", hold: "—" };
const STROKE_OVERALL_LABELS = { pass: "合格", fail: "もう一度", hold: "判定保留" };
const STROKE_DIRECTION_LABELS = { pass: "正方向", fail: "逆方向", hold: "判定困難" };
const strokeCache = new Map();
let strokeTestSession = null;

const screens = {
  home: document.querySelector("#homeScreen"),
  list: document.querySelector("#listScreen"),
  weak: document.querySelector("#weakScreen"),
  history: document.querySelector("#historyScreen"),
  detail: document.querySelector("#detailScreen"),
  practice: document.querySelector("#practiceScreen"),
  strokeTest: document.querySelector("#strokeTestScreen")
};

const titles = {
  home: "かきじゅん",
  list: "漢字一覧",
  weak: "苦手な漢字",
  history: "学習履歴",
  detail: "漢字のれんしゅう",
  practice: "なぞり練習",
  strokeTest: "書き順判定テスト"
};

const backButton = document.querySelector("#backButton");
const screenTitle = document.querySelector("#screenTitle");
const homeKanji = document.querySelector("#homeKanji");
const kanjiSearch = document.querySelector("#kanjiSearch");
const clearKanjiSearch = document.querySelector("#clearKanjiSearch");
const kanjiFilter = document.querySelector("#kanjiFilter");
const kanjiResultCount = document.querySelector("#kanjiResultCount");
const kanjiGrid = document.querySelector("#kanjiGrid");
const kanjiSearchEmpty = document.querySelector("#kanjiSearchEmpty");
const weakGrid = document.querySelector("#weakGrid");
const weakEmpty = document.querySelector("#weakEmpty");
const historyList = document.querySelector("#historyList");
const historyEmpty = document.querySelector("#historyEmpty");
const detailKanji = document.querySelector("#detailKanji");
const detailOnyomi = document.querySelector("#detailOnyomi");
const detailKunyomi = document.querySelector("#detailKunyomi");
const detailWords = document.querySelector("#detailWords");
const detailSentence = document.querySelector("#detailSentence");
const strokeSvg = document.querySelector("#strokeSvg");
const strokeStatus = document.querySelector("#strokeStatus");
const strokeLoadInfo = document.querySelector("#strokeLoadInfo");
const weakToggleButton = document.querySelector("#weakToggleButton");
const practiceGuide = document.querySelector("#practiceGuide");
const practiceCanvas = document.querySelector("#practiceCanvas");
const practiceContext = practiceCanvas.getContext("2d");
const strokeTestUi = {
  button: document.querySelector("#strokeTestButton"),
  heading: document.querySelector("#strokeTestHeading"),
  count: document.querySelector("#strokeTestCount"),
  status: document.querySelector("#strokeTestStatus"),
  svg: document.querySelector("#strokeTestSvg"),
  model: document.querySelector("#strokeTestModel"),
  input: document.querySelector("#strokeTestInput"),
  markers: document.querySelector("#strokeTestMarkers"),
  undo: document.querySelector("#strokeTestUndo"),
  clear: document.querySelector("#strokeTestClear"),
  resultSummary: document.querySelector("#strokeTestResultSummary"),
  metrics: document.querySelector("#strokeTestMetrics"),
  startResult: document.querySelector("#strokeTestStartResult"),
  endResult: document.querySelector("#strokeTestEndResult"),
  directionResult: document.querySelector("#strokeTestDirectionResult"),
  lengthResult: document.querySelector("#strokeTestLengthResult"),
  resultTable: document.querySelector("#strokeTestResultTable"),
  resultRows: document.querySelector("#strokeTestResultRows"),
  settings: document.querySelector("#strokeTestSettings"),
  settingsError: document.querySelector("#strokeTestSettingsError"),
  resetSettings: document.querySelector("#strokeTestResetSettings"),
  data: document.querySelector("#strokeTestData"),
  json: document.querySelector("#strokeTestJson")
};

function loadProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return saved && typeof saved === "object" ? saved : {};
  } catch {
    return {};
  }
}

function saveProgress() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.progress));
}

function getProgress(id) {
  if (!state.progress[id]) {
    state.progress[id] = {
      learned: false,
      weak: false,
      learnedCount: 0,
      lastStudiedAt: ""
    };
  }
  return state.progress[id];
}

function getKanji(id) {
  return KANJI_DATA.find((item) => item.id === id) || KANJI_DATA[0];
}

function hasItems(value) {
  return Array.isArray(value) && value.length > 0;
}

function readingText(value) {
  if (!Array.isArray(value)) return PENDING_TEXT;
  return hasItems(value) ? value.join(" / ") : "常用の読みなし";
}

function cardReadingText(item) {
  const readings = [];
  if (hasItems(item.onyomi)) readings.push(item.onyomi[0]);
  if (hasItems(item.kunyomi)) readings.push(item.kunyomi[0]);
  return readings.length > 0 ? readings.join(" / ") : PENDING_TEXT;
}

function primaryWordText(item) {
  return hasItems(item.words) ? item.words[0] : PENDING_TEXT;
}

function todayText() {
  return new Date().toLocaleDateString("ja-JP", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  });
}

function chooseTodayKanji() {
  const sorted = [...KANJI_DATA].sort((a, b) => {
    const progressA = getProgress(a.id);
    const progressB = getProgress(b.id);
    return progressA.learnedCount - progressB.learnedCount || a.id.localeCompare(b.id);
  });
  return sorted[0];
}

function showScreen(name) {
  Object.values(screens).forEach((screen) => screen.classList.remove("active"));
  screens[name].classList.add("active");
  state.previousScreen = state.currentScreen;
  state.currentScreen = name;
  screenTitle.textContent = titles[name];
  backButton.classList.toggle("hidden", name === "home");

  if (name === "list") renderKanjiList();
  if (name === "weak") renderWeakList();
  if (name === "history") renderHistory();
  if (name === "practice") resizeCanvas();
}

function goBack() {
  if (state.currentScreen === "strokeTest") {
    closeStrokeTest();
    return;
  }

  if (state.currentScreen === "detail") {
    showScreen(state.previousScreen === "practice" ? "list" : state.previousScreen);
    return;
  }

  if (state.currentScreen === "practice") {
    openDetail(state.currentKanjiId);
    return;
  }

  showScreen("home");
}

function renderHome() {
  homeKanji.textContent = chooseTodayKanji().kanji;
}

function normalizeSearchText(text) {
  return text.normalize("NFKC")
    .replace(/[\s\p{Dash_Punctuation}\u2212]/gu, "")
    .replace(/[\u30a1-\u30f6\u30fd-\u30fe]/g, (kana) => String.fromCharCode(kana.charCodeAt(0) - 0x60));
}

function matchesKanjiSearch(item, query) {
  return [item.kanji, ...(item.onyomi ?? []), ...(item.kunyomi ?? []), ...(item.words ?? [])]
    .some((text) => normalizeSearchText(text).includes(query));
}

function matchesKanjiFilter(item, filter) {
  if (filter === "all") return true;

  const progress = getProgress(item.id);
  if (filter === "learned") return progress.learned;
  if (filter === "unlearned") return !progress.learned;
  return progress.weak;
}

function renderKanjiList() {
  const query = normalizeSearchText(kanjiSearch.value);
  const filter = kanjiFilter.value;
  const items = KANJI_DATA.filter((item) =>
    matchesKanjiFilter(item, filter) && (!query || matchesKanjiSearch(item, query))
  );

  if (query) {
    const exactIndex = items.findIndex((item) => normalizeSearchText(item.kanji) === query);
    if (exactIndex > 0) {
      const [exactMatch] = items.splice(exactIndex, 1);
      items.unshift(exactMatch);
    }
  }

  kanjiGrid.replaceChildren(...items.map(createKanjiCard));
  kanjiResultCount.textContent = `${items.length}字`;
  kanjiSearchEmpty.classList.toggle("hidden", items.length > 0);
  clearKanjiSearch.disabled = kanjiSearch.value === "";
}

function renderWeakList() {
  weakGrid.innerHTML = "";
  const weakItems = KANJI_DATA.filter((item) => getProgress(item.id).weak);
  weakItems.forEach((item) => weakGrid.appendChild(createKanjiCard(item)));
  weakEmpty.classList.toggle("hidden", weakItems.length > 0);
}

function renderHistory() {
  historyList.innerHTML = "";
  const studied = KANJI_DATA
    .map((item) => ({ ...item, progress: getProgress(item.id) }))
    .filter((item) => item.progress.learnedCount > 0 || item.progress.lastStudiedAt)
    .sort((a, b) => b.progress.lastStudiedAt.localeCompare(a.progress.lastStudiedAt));

  studied.forEach((item) => {
    const row = document.createElement("button");
    row.className = "history-item";
    row.type = "button";
    row.addEventListener("click", () => openDetail(item.id));
    row.innerHTML = `
      <span class="history-kanji">${item.kanji}</span>
      <span>
        <p>${primaryWordText(item)}</p>
        <p>れんしゅう ${item.progress.learnedCount}回</p>
        <p>さいご: ${item.progress.lastStudiedAt || "まだ"}</p>
      </span>
    `;
    historyList.appendChild(row);
  });

  historyEmpty.classList.toggle("hidden", studied.length > 0);
}

function createKanjiCard(item) {
  const progress = getProgress(item.id);
  const status = progress.weak ? "苦手" : progress.learned ? "学習済み" : "未学習";
  const card = document.createElement("button");
  card.className = `kanji-card ${progress.learned ? "learned" : ""} ${progress.weak ? "weak" : ""}`;
  card.type = "button";
  card.addEventListener("click", () => openDetail(item.id));
  card.innerHTML = `
    <span class="card-kanji">${item.kanji}</span>
    <span class="card-reading">${cardReadingText(item)}</span>
    <span class="card-meta">
      <span>${status}</span>
      <span>${progress.learnedCount}回</span>
    </span>
  `;
  return card;
}

function openDetail(id) {
  const item = getKanji(id);
  const progress = getProgress(id);
  state.currentKanjiId = id;

  detailKanji.textContent = item.kanji;
  detailOnyomi.textContent = readingText(item.onyomi);
  detailKunyomi.textContent = readingText(item.kunyomi);
  detailWords.innerHTML = "";
  const words = hasItems(item.words) ? item.words : [PENDING_TEXT];
  words.forEach((word) => {
    const wordNode = document.createElement("span");
    wordNode.textContent = word;
    detailWords.appendChild(wordNode);
  });
  detailSentence.textContent = item.exampleSentence || PENDING_TEXT;

  weakToggleButton.textContent = progress.weak ? "苦手から外す" : "苦手に追加";
  weakToggleButton.classList.toggle("active", progress.weak);
  strokeTestUi.button.classList.toggle("hidden", item.kanji !== STROKE_TEST_KANJI);
  drawStrokePreview(item);
  if (state.currentScreen !== "detail") showScreen("detail");
}

async function drawStrokePreview(item, options = {}) {
  const requestId = ++state.strokeRequestId;
  clearStrokeTimers();
  strokeSvg.innerHTML = "";
  strokeSvg.setAttribute("viewBox", "0 0 109 109");
  setStrokeLoadingState(item);

  const strokeData = await getStrokeData(item, options);
  if (requestId !== state.strokeRequestId) return;
  strokeSvg.setAttribute("viewBox", strokeData.viewBox);
  showStrokeLoadResult(strokeData);

  if (strokeData.paths.length === 0) {
    strokeStatus.textContent = "書き順データを読み込めませんでした";
    return;
  }

  strokeStatus.textContent = `${strokeData.paths.length}画`;

  const paths = strokeData.paths.map((stroke) => {
    const path = makeSvgElement("path", {
      d: stroke,
      class: "stroke-path",
      opacity: "0.18"
    });
    strokeSvg.appendChild(path);
    return path;
  });

  window.requestAnimationFrame(() => {
    if (requestId !== state.strokeRequestId) return;
    paths.forEach((path, index) => {
      drawStrokeNumberSafely(path, index + 1, 0.5, item);
    });
  });
}

async function playStrokes() {
  const item = getKanji(state.currentKanjiId);
  const requestId = ++state.strokeRequestId;
  clearStrokeTimers();
  strokeSvg.innerHTML = "";
  strokeSvg.setAttribute("viewBox", "0 0 109 109");
  setStrokeLoadingState(item);

  const strokeData = await getStrokeData(item);
  if (requestId !== state.strokeRequestId) return;
  strokeSvg.setAttribute("viewBox", strokeData.viewBox);
  showStrokeLoadResult(strokeData);

  if (strokeData.paths.length === 0) {
    strokeStatus.textContent = "書き順データを読み込めませんでした";
    return;
  }

  strokeStatus.textContent = `1 / ${strokeData.paths.length}`;

  strokeData.paths.forEach((stroke, index) => {
    const timer = window.setTimeout(() => {
      const path = makeSvgElement("path", {
        d: stroke,
        class: "stroke-path"
      });
      strokeSvg.appendChild(path);
      window.requestAnimationFrame(() => {
        if (requestId !== state.strokeRequestId) return;
        animatePathSafely(path, index, item);
        drawStrokeNumberSafely(path, index + 1, 1, item);
        strokeStatus.textContent = `${index + 1} / ${strokeData.paths.length}`;

        if (index === strokeData.paths.length - 1) {
          strokeStatus.textContent = "できあがり";
        }
      });
    }, index * 620);
    state.strokeTimers.push(timer);
  });
}

function clearStrokeTimers() {
  state.strokeTimers.forEach((timer) => window.clearTimeout(timer));
  state.strokeTimers = [];
}

function getKanjiSvgFileName(kanji) {
  return kanji.codePointAt(0).toString(16).padStart(5, "0").toLowerCase() + ".svg";
}

function getKanjiSvgUrl(kanji) {
  const fileName = getKanjiSvgFileName(kanji);
  const url = new URL(`./kanjivg/${fileName}`, window.location.href);
  url.searchParams.set("v", APP_VERSION);
  return url.href;
}

function getKanjiUnicodeCode(kanji) {
  return `U+${kanji.codePointAt(0).toString(16).padStart(4, "0").toUpperCase()}`;
}

function isSvgContentType(contentType) {
  const mediaType = contentType.split(";", 1)[0].trim().toLowerCase();
  return mediaType === "image/svg+xml" ||
    mediaType === "text/xml" ||
    mediaType === "application/xml" ||
    mediaType.endsWith("+xml");
}

async function getStrokeData(item, { forceReload = false } = {}) {
  const filename = getKanjiSvgFileName(item.kanji);
  const svgUrl = getKanjiSvgUrl(item.kanji);

  if (forceReload) strokeCache.delete(filename);

  if (!forceReload && strokeCache.has(filename)) {
    return strokeCache.get(filename);
  }

  const diagnostics = {
    kanji: item.kanji,
    unicode: getKanjiUnicodeCode(item.kanji),
    svgFile: filename,
    fetchUrl: svgUrl,
    responseStatus: "取得不可（レスポンスなし）",
    responseOk: false,
    responseUrl: "",
    contentType: "",
    textPreview: ""
  };

  try {
    const response = await fetch(svgUrl, { cache: "no-store" });
    const contentType = response.headers.get("content-type") || "";
    diagnostics.responseStatus = `${response.status} ${response.statusText}`.trim();
    diagnostics.responseOk = response.ok;
    diagnostics.responseUrl = response.url;
    diagnostics.contentType = contentType;
    const svgText = await response.text();
    diagnostics.textPreview = svgText.slice(0, 100);

    if (!response.ok) {
      throw new Error(`HTTPエラー: ${diagnostics.responseStatus}`);
    }
    if (!isSvgContentType(contentType)) {
      throw new Error(`SVGではないcontent-typeです: ${contentType || "未設定"}`);
    }
    if (!/<svg(?:\s|>)/i.test(svgText)) {
      throw new Error("取得内容に<svgが含まれていません");
    }

    const normalizedSvgText = normalizeSvgText(svgText);
    const parsed = parseKanjiVgSvg(normalizedSvgText, item.kanji);

    const result = {
      ...parsed,
      diagnostics,
      error: null,
      usedFallback: false
    };
    strokeCache.set(filename, result);
    return result;
  } catch (error) {
    const normalizedError = error instanceof Error ? error : new Error(String(error));
    console.error("KanjiVG SVGの読み込みに失敗しました", {
      ...diagnostics,
      error: normalizedError
    });

    const fallback = getEmbeddedStrokeData(item);
    const result = {
      ...fallback,
      diagnostics,
      error: normalizedError.message,
      usedFallback: fallback.paths.length > 0
    };
    strokeCache.set(filename, result);
    return result;
  }
}

function setStrokeLoadingState(item) {
  strokeStatus.textContent = "書き順データを読み込み中...";
  strokeLoadInfo.classList.remove("error");
  strokeLoadInfo.replaceChildren();
}

function showStrokeLoadResult(strokeData) {
  strokeLoadInfo.classList.toggle("error", Boolean(strokeData.error));
  strokeLoadInfo.replaceChildren();

  if (!strokeData.error) {
    return;
  }

  const message = document.createElement("p");
  message.className = "stroke-load-message";
  message.textContent = strokeData.usedFallback
    ? "書き順SVGを読み込めませんでした。現在は内蔵データで表示しています。"
    : "書き順SVGを読み込めませんでした。";

  const details = document.createElement("details");
  details.className = "stroke-load-details";
  const summary = document.createElement("summary");
  summary.textContent = "詳細";
  const list = document.createElement("dl");
  const diagnostics = strokeData.diagnostics;

  appendStrokeDiagnostic(list, "対象漢字", diagnostics.kanji);
  appendStrokeDiagnosticLink(list, "読み込みURL", diagnostics.fetchUrl);
  appendStrokeDiagnostic(list, "HTTPステータス", diagnostics.responseStatus);
  appendStrokeDiagnostic(list, "response.url", diagnostics.responseUrl || "取得できませんでした");
  appendStrokeDiagnostic(list, "content-type", diagnostics.contentType || "取得できませんでした");
  appendStrokeDiagnostic(list, "エラー", strokeData.error);

  details.append(summary, list);
  strokeLoadInfo.append(message, details);
}

function appendStrokeDiagnostic(list, label, value) {
  const term = document.createElement("dt");
  const description = document.createElement("dd");
  term.textContent = label;
  description.textContent = value;
  list.append(term, description);
}

function appendStrokeDiagnosticLink(list, label, url) {
  const term = document.createElement("dt");
  const description = document.createElement("dd");
  const link = document.createElement("a");
  term.textContent = label;
  link.href = url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = url;
  description.appendChild(link);
  list.append(term, description);
}

function normalizeSvgText(svgText) {
  const text = svgText.trim();
  const svgRoot = text.match(/<svg\b[^>]*>/i)?.[0] || "";

  if (text.includes("kvg:") && !/\bxmlns:kvg\s*=/.test(svgRoot)) {
    return text.replace(
      /<svg\b/i,
      '<svg xmlns:kvg="http://kanjivg.tagaini.net"'
    );
  }

  return text;
}

function parseKanjiVgSvg(svgText, kanji) {
  const doc = new DOMParser().parseFromString(svgText, "image/svg+xml");
  const parserError = doc.querySelector("parsererror");
  if (parserError) {
    throw new Error(`SVG XML parse error: ${parserError.textContent.trim().slice(0, 160)}`);
  }

  const svg = doc.documentElement;
  const svgNamespace = "http://www.w3.org/2000/svg";
  if (svg.localName !== "svg" || svg.namespaceURI !== svgNamespace) {
    throw new Error("SVGルートの名前空間が不正です");
  }

  const filename = getKanjiSvgFileName(kanji);
  const code = filename.slice(0, -4);
  const pathsRoot = doc.getElementById(`kvg:StrokePaths_${code}`);
  if (pathsRoot?.parentElement !== svg || pathsRoot.localName !== "g" ||
      pathsRoot.namespaceURI !== svgNamespace) {
    throw new Error(`対象漢字の書き順グループがありません: ${filename}`);
  }

  const strokeElements = [...pathsRoot.getElementsByTagNameNS(svgNamespace, "path")];
  if (strokeElements.length === 0) {
    throw new Error(`書き順pathがありません: ${filename}`);
  }
  const paths = strokeElements.map((path, index) => {
    const stroke = index + 1;
    const drawing = path.getAttribute("d");
    if (path.id !== `kvg:${code}-s${stroke}` || !drawing?.trim()) {
      throw new Error(`第${stroke}画の書き順pathが不正です: ${filename}`);
    }
    return drawing;
  });

  return {
    viewBox: svg.getAttribute("viewBox") || "0 0 109 109",
    paths
  };
}

function getEmbeddedStrokeData(item) {
  if (item.kanjiVg && Array.isArray(item.kanjiVg.paths)) {
    return {
      viewBox: item.kanjiVg.viewBox || "0 0 109 109",
      paths: item.kanjiVg.paths
    };
  }

  return {
    viewBox: "0 0 109 109",
    paths: []
  };
}

function makeSvgElement(name, attrs) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", name);
  Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, value));
  return node;
}

function animatePathSafely(path, index, item) {
  try {
    const length = path.getTotalLength();
    path.style.strokeDasharray = length;
    path.style.strokeDashoffset = length;
    path.animate(
      [{ strokeDashoffset: length }, { strokeDashoffset: 0 }],
      { duration: 520, easing: "ease-out", fill: "forwards" }
    );
  } catch (error) {
    console.warn("書き順pathのアニメーション初期化をスキップしました", {
      kanji: item.kanji,
      unicode: getKanjiUnicodeCode(item.kanji),
      pathIndex: index,
      error
    });
    path.remove();
  }
}

function drawStrokeNumberSafely(path, number, opacity, item) {
  try {
    drawStrokeNumber(path, number, opacity);
  } catch (error) {
    console.warn("書き順pathの番号表示をスキップしました", {
      kanji: item.kanji,
      unicode: getKanjiUnicodeCode(item.kanji),
      pathIndex: number - 1,
      error
    });
  }
}

function drawStrokeNumber(path, number, opacity) {
  const point = getNumberPoint(path);
  const circle = makeSvgElement("circle", {
    cx: point.x,
    cy: point.y,
    r: "5.5",
    class: "stroke-number",
    opacity: opacity
  });
  const text = makeSvgElement("text", {
    x: point.x,
    y: point.y + 0.5,
    class: "stroke-number-text",
    opacity: opacity
  });
  text.textContent = number;
  strokeSvg.append(circle, text);
}

function getNumberPoint(path) {
  const start = path.getPointAtLength(0);
  const box = strokeSvg.viewBox.baseVal;
  const centerX = box.x + box.width / 2;
  const centerY = box.y + box.height / 2;
  const dx = start.x - centerX;
  const dy = start.y - centerY;
  const distance = Math.hypot(dx, dy) || 1;
  const offset = 8;

  return {
    x: clamp(start.x + (dx / distance) * offset, box.x + 6, box.x + box.width - 6),
    y: clamp(start.y + (dy / distance) * offset, box.y + 6, box.y + box.height - 6)
  };
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function markLearned(id) {
  const progress = getProgress(id);
  progress.learned = true;
  progress.learnedCount += 1;
  progress.lastStudiedAt = todayText();
  saveProgress();
  renderHome();
  openDetail(id);
}

function toggleWeak(id) {
  const progress = getProgress(id);
  progress.weak = !progress.weak;
  saveProgress();
  openDetail(id);
}

function openPractice() {
  const item = getKanji(state.currentKanjiId);
  practiceGuide.textContent = item.kanji;
  showScreen("practice");
  clearCanvas();
}

function resizeCanvas() {
  const rect = practiceCanvas.getBoundingClientRect();
  const scale = window.devicePixelRatio || 1;
  practiceCanvas.width = Math.round(rect.width * scale);
  practiceCanvas.height = Math.round(rect.height * scale);
  practiceContext.setTransform(scale, 0, 0, scale, 0, 0);
  practiceContext.lineCap = "round";
  practiceContext.lineJoin = "round";
  practiceContext.lineWidth = 12;
  practiceContext.strokeStyle = "#263238";
}

function clearCanvas() {
  resizeCanvas();
  const rect = practiceCanvas.getBoundingClientRect();
  practiceContext.clearRect(0, 0, rect.width, rect.height);
}

function canvasPoint(event) {
  const rect = practiceCanvas.getBoundingClientRect();
  const pointer = event.touches ? event.touches[0] : event;
  return {
    x: pointer.clientX - rect.left,
    y: pointer.clientY - rect.top
  };
}

function startDrawing(event) {
  event.preventDefault();
  state.drawing = true;
  const point = canvasPoint(event);
  practiceContext.beginPath();
  practiceContext.moveTo(point.x, point.y);
}

function draw(event) {
  if (!state.drawing) return;
  event.preventDefault();
  const point = canvasPoint(event);
  practiceContext.lineTo(point.x, point.y);
  practiceContext.stroke();
}

function stopDrawing() {
  state.drawing = false;
}

async function openStrokeTest() {
  const item = getKanji(state.currentKanjiId);
  if (state.currentScreen !== "detail" || item.kanji !== STROKE_TEST_KANJI) return;

  const session = {
    detailOrigin: state.previousScreen,
    source: `kanjivg/${getKanjiSvgFileName(item.kanji)}`,
    referenceStrokes: [],
    inputStrokes: [],
    tolerances: { ...DEFAULT_STROKE_TOLERANCES },
    selectedStroke: 0,
    activeStroke: null
  };
  strokeTestSession = session;
  strokeTestUi.model.replaceChildren();
  strokeTestUi.input.replaceChildren();
  strokeTestUi.markers.replaceChildren();
  strokeTestUi.data.open = false;
  strokeTestUi.settings.closest("details").open = false;
  writeStrokeTestSettings(session.tolerances);
  strokeTestUi.status.textContent = "お手本を読み込んでいます…";
  renderStrokeTestResults();
  showScreen("strokeTest");
  window.scrollTo(0, 0);
  strokeTestUi.heading.focus({ preventScroll: true });

  const data = await getStrokeData(item, { forceReload: true });
  if (strokeTestSession !== session) return;

  try {
    if (data.error) throw new Error(data.error);
    if (data.paths.length !== STROKE_TEST_PATH_COUNT) {
      throw new Error(`お手本は${STROKE_TEST_PATH_COUNT}画必要です。取得できた画数は${data.paths.length}画です。`);
    }

    strokeTestUi.svg.setAttribute("viewBox", data.viewBox);
    session.referenceStrokes = data.paths.map((drawing, index) => {
      const path = makeSvgElement("path", { d: drawing });
      strokeTestUi.model.append(path);
      const totalLength = path.getTotalLength();
      if (!Number.isFinite(totalLength) || totalLength <= 0) {
        throw new Error(`第${index + 1}画の長さを取得できませんでした。`);
      }

      const points = Array.from({ length: STROKE_TEST_SAMPLE_COUNT }, (_, sample) => {
        // 等しい弧長間隔で始点と終点を含める。
        const { x, y } = path.getPointAtLength(totalLength * sample / (STROKE_TEST_SAMPLE_COUNT - 1));
        return { x, y };
      });
      const start = points[0];
      const end = points[points.length - 1];
      strokeTestUi.markers.append(
        makeSvgElement("circle", { class: "stroke-test-start", cx: start.x, cy: start.y, r: 1.75 }),
        makeSvgElement("circle", { class: "stroke-test-end", cx: end.x, cy: end.y, r: 1.75 })
      );
      return { stroke: index + 1, start, end, points, totalLength };
    });
    strokeTestUi.status.textContent = "灰色のお手本に重ねて書いてください。";
  } catch (error) {
    strokeTestUi.model.replaceChildren();
    strokeTestUi.markers.replaceChildren();
    strokeTestUi.status.textContent = `お手本を読み込めませんでした。 ${error.message}`;
  }
  renderStrokeTest();
}

function closeStrokeTest() {
  const { detailOrigin, activeStroke } = strokeTestSession;
  strokeTestSession = null;
  if (activeStroke && strokeTestUi.svg.hasPointerCapture(activeStroke.pointerId)) {
    strokeTestUi.svg.releasePointerCapture(activeStroke.pointerId);
  }
  showScreen("detail");
  state.previousScreen = detailOrigin;
  strokeTestUi.button.focus();
}

function renderStrokeTest() {
  const { activeStroke, inputStrokes } = strokeTestSession;
  strokeTestUi.count.textContent = `入力 ${inputStrokes.length}画`;
  strokeTestUi.undo.disabled = strokeTestUi.clear.disabled = Boolean(activeStroke) || inputStrokes.length === 0;
  if (strokeTestUi.data.open) renderStrokeTestJson();
}

function renderStrokeTestJson() {
  if (!strokeTestSession || !strokeTestUi.data.open) return;
  const { source, referenceStrokes, inputStrokes, tolerances } = strokeTestSession;
  strokeTestUi.json.textContent = JSON.stringify({
    kanji: STROKE_TEST_KANJI,
    source,
    viewBox: strokeTestUi.svg.getAttribute("viewBox"),
    tolerances,
    referenceStrokes,
    inputStrokes
  }, null, 2);
}

function judgeStrokeTestInput(input) {
  return judgeStroke(
    strokeTestSession.referenceStrokes[input.stroke - 1],
    input.points,
    strokeTestUi.svg.viewBox.baseVal.width,
    strokeTestSession.tolerances
  );
}

function renderStrokeTestResults() {
  const { inputStrokes } = strokeTestSession;
  const rows = inputStrokes.map(({ stroke, judgment }) => {
    const row = document.createElement("tr");
    const heading = document.createElement("th");
    heading.scope = "row";
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.strokeNumber = stroke;
    button.setAttribute("aria-controls", "strokeTestMetrics");
    button.textContent = `${stroke}画目`;
    heading.append(button);
    row.append(heading);

    const { start, end, direction, length, overall } = judgment.results;
    [start, end, direction, length, overall].forEach((result, index) => {
      const cell = row.insertCell();
      cell.dataset.result = result;
      cell.textContent = index === 4 ? STROKE_OVERALL_LABELS[result] : STROKE_RESULT_MARKS[result];
      if (index < 4) cell.setAttribute("aria-label", {
        pass: "合格", fail: "不合格", hold: "判定困難"
      }[result]);
    });
    return row;
  });
  strokeTestUi.resultRows.replaceChildren(...rows);
  strokeTestUi.resultTable.classList.toggle("hidden", rows.length === 0);
  renderStrokeTestSelection();
  renderStrokeTest();
}

function formatStrokeMeasurement(value, digits = 1, unit = "") {
  return value === null ? "—" : `${value.toFixed(digits)}${unit}`;
}

function setStrokeTestMetric(element, description, result, label) {
  const badge = document.createElement("span");
  badge.dataset.result = result;
  badge.textContent = label;
  element.replaceChildren(description, badge);
}

function renderStrokeTestSelection() {
  const { selectedStroke, inputStrokes } = strokeTestSession;
  const input = inputStrokes[selectedStroke - 1];
  strokeTestUi.metrics.classList.toggle("hidden", !input);
  if (!input) {
    strokeTestUi.resultSummary.textContent = "1画書くと結果が表示されます。";
    delete strokeTestUi.resultSummary.dataset.result;
    return;
  }

  for (const button of strokeTestUi.resultRows.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", Number(button.dataset.strokeNumber) === selectedStroke);
  }
  const { measurements, results, tolerances } = input.judgment;
  const noReference = measurements.referenceLength === null;
  strokeTestUi.resultSummary.dataset.result = results.overall;
  const summary = `${selectedStroke}画目　${STROKE_OVERALL_LABELS[results.overall]}`;
  strokeTestUi.resultSummary.textContent = noReference ? `${summary}（お手本なし）` : summary;

  const format = formatStrokeMeasurement;
  const percent = (value) => format(value, 1, "%");
  const mark = (status) => status === "hold" ? "判定困難" : STROKE_RESULT_MARKS[status];
  setStrokeTestMetric(strokeTestUi.startResult,
    `${percent(measurements.startPercent)}（SVG座標 ${format(measurements.startDistance)}）・許容 ${percent(tolerances.startPercent)}`,
    results.start, mark(results.start));
  setStrokeTestMetric(strokeTestUi.endResult,
    `${percent(measurements.endPercent)}（SVG座標 ${format(measurements.endDistance)}）・許容 ${percent(tolerances.endPercent)}`,
    results.end, mark(results.end));
  let directionText = `正方向の平均 ${format(measurements.forwardError)} / 逆方向の平均 ${format(measurements.reverseError)} / スコア ${format(measurements.directionScore, 3)}`;
  if (!noReference && measurements.directionScore === null) {
    directionText += "（線が短いか、座標点が不足）";
  }
  setStrokeTestMetric(strokeTestUi.directionResult, directionText, results.direction,
    STROKE_DIRECTION_LABELS[results.direction]);
  const lengthPercent = measurements.lengthRatio === null ? null : measurements.lengthRatio * 100;
  setStrokeTestMetric(strokeTestUi.lengthResult,
    `お手本 ${format(measurements.referenceLength)} / 入力 ${format(measurements.inputLength)} / 比率 ${percent(lengthPercent)}（許容 ${percent(tolerances.minLengthPercent)}〜${percent(tolerances.maxLengthPercent)}）`,
    results.length, mark(results.length));
}

function clearStrokeTestSettingsError() {
  strokeTestUi.settingsError.textContent = "";
  strokeTestUi.settings.querySelector("[aria-invalid]")?.removeAttribute("aria-invalid");
}

function writeStrokeTestSettings(tolerances) {
  for (const [field, value] of Object.entries(tolerances)) {
    strokeTestUi.settings.elements.namedItem(field).value = value;
  }
  clearStrokeTestSettingsError();
}

function rejudgeStrokeTest(tolerances) {
  strokeTestSession.tolerances = tolerances;
  for (const input of strokeTestSession.inputStrokes) {
    input.judgment = judgeStrokeTestInput(input);
  }
  renderStrokeTestResults();
}

function applyStrokeTestSettings(event) {
  event.preventDefault();
  const tolerances = Object.fromEntries(Object.keys(DEFAULT_STROKE_TOLERANCES).map((field) => [
    field, strokeTestUi.settings.elements.namedItem(field).valueAsNumber
  ]));
  clearStrokeTestSettingsError();
  const error = validateStrokeTolerances(tolerances);
  if (error) {
    const field = strokeTestUi.settings.elements.namedItem(error.field);
    strokeTestUi.settingsError.textContent = error.reason === "invalidRange"
      ? "長さの下限は上限以下にしてください。"
      : `「${field.labels[0].textContent}」に0以上の数値を入力してください。`;
    field.setAttribute("aria-invalid", "true");
    field.focus();
    return;
  }
  rejudgeStrokeTest(tolerances);
}

function appendStrokeTestPoints(stroke, events) {
  const screenMatrix = strokeTestUi.svg.getScreenCTM();
  if (!screenMatrix) return;

  const toSvg = screenMatrix.inverse();
  let drawing = stroke.trace.getAttribute("d") || "";
  for (const { clientX, clientY } of events) {
    // clientX/clientY と getScreenCTM は同じビューポートを基準にする。
    const { x, y } = new DOMPoint(clientX, clientY).matrixTransform(toSvg);
    if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
    const lastPoint = stroke.points[stroke.points.length - 1];
    if (lastPoint?.x === x && lastPoint.y === y) continue;

    // 移動のないタップも丸い線端で見えるようにする。
    drawing += lastPoint ? ` L${x} ${y}` : `M${x} ${y} h0`;
    stroke.points.push({ x, y });
  }
  stroke.trace.setAttribute("d", drawing);
}

function startStrokeTestInput(event) {
  const session = strokeTestSession;
  if (!session?.referenceStrokes.length || session.activeStroke || event.button !== 0) return;
  const stroke = {
    pointerId: event.pointerId,
    pointerType: event.pointerType,
    points: [],
    trace: makeSvgElement("path", {})
  };
  appendStrokeTestPoints(stroke, [event]);
  if (!stroke.points.length) return;

  strokeTestUi.svg.setPointerCapture(event.pointerId);
  session.activeStroke = stroke;
  strokeTestUi.input.append(stroke.trace);
  renderStrokeTest();
}

function moveStrokeTestInput(event) {
  const stroke = strokeTestSession?.activeStroke;
  if (stroke?.pointerId !== event.pointerId) return;
  appendStrokeTestPoints(stroke, [...(event.getCoalescedEvents?.() ?? []), event]);
}

function finishStrokeTestInput(event) {
  const session = strokeTestSession;
  const stroke = session?.activeStroke;
  if (stroke?.pointerId !== event.pointerId) return;
  // マウスは同じIDを使うため、前の画の解放通知が次の押下後に届くことがある。
  if (event.type === "lostpointercapture" && (event.buttons & 1) !== 0) {
    if (!strokeTestUi.svg.hasPointerCapture(event.pointerId)) {
      strokeTestUi.svg.setPointerCapture(event.pointerId);
    }
    return;
  }

  session.activeStroke = null;
  if (event.type === "pointerup") {
    appendStrokeTestPoints(stroke, [event]);
    const input = {
      stroke: session.inputStrokes.length + 1,
      pointerType: stroke.pointerType,
      points: stroke.points
    };
    input.judgment = judgeStrokeTestInput(input);
    session.inputStrokes.push(input);
    session.selectedStroke = input.stroke;
    renderStrokeTestResults();
  } else {
    stroke.trace.remove();
    renderStrokeTest();
  }
}

document.addEventListener("click", (event) => {
  const action = event.target.closest("[data-action]")?.dataset.action;
  if (!action) return;

  if (action === "today") openDetail(chooseTodayKanji().id);
  if (action === "list") showScreen("list");
  if (action === "weak") showScreen("weak");
  if (action === "history") showScreen("history");
  if (action === "play-strokes" || action === "replay-strokes") playStrokes();
  if (action === "reload-strokes") {
    drawStrokePreview(getKanji(state.currentKanjiId), { forceReload: true });
  }
  if (action === "stroke-test") openStrokeTest();
  if (action === "practice") openPractice();
  if (action === "learned") markLearned(state.currentKanjiId);
  if (action === "toggle-weak") toggleWeak(state.currentKanjiId);
  if (action === "clear-canvas") clearCanvas();
  if (action === "practice-done") markLearned(state.currentKanjiId);
  if (action === "back-detail") openDetail(state.currentKanjiId);
});

backButton.addEventListener("click", goBack);
kanjiSearch.addEventListener("input", renderKanjiList);
kanjiFilter.addEventListener("change", renderKanjiList);
clearKanjiSearch.addEventListener("click", () => {
  kanjiSearch.value = "";
  kanjiSearch.focus();
  renderKanjiList();
});
window.addEventListener("resize", () => {
  if (state.currentScreen === "practice") resizeCanvas();
});

practiceCanvas.addEventListener("pointerdown", startDrawing);
practiceCanvas.addEventListener("pointermove", draw);
practiceCanvas.addEventListener("pointerup", stopDrawing);
practiceCanvas.addEventListener("pointercancel", stopDrawing);
practiceCanvas.addEventListener("pointerleave", stopDrawing);

strokeTestUi.svg.addEventListener("pointerdown", startStrokeTestInput);
strokeTestUi.svg.addEventListener("pointermove", moveStrokeTestInput);
strokeTestUi.svg.addEventListener("pointerup", finishStrokeTestInput);
strokeTestUi.svg.addEventListener("pointercancel", finishStrokeTestInput);
strokeTestUi.svg.addEventListener("lostpointercapture", finishStrokeTestInput);
strokeTestUi.undo.addEventListener("click", () => {
  strokeTestSession.inputStrokes.pop();
  strokeTestSession.selectedStroke = Math.min(strokeTestSession.selectedStroke, strokeTestSession.inputStrokes.length);
  strokeTestUi.input.lastElementChild.remove();
  renderStrokeTestResults();
});
strokeTestUi.clear.addEventListener("click", () => {
  strokeTestSession.inputStrokes.length = 0;
  strokeTestSession.selectedStroke = 0;
  strokeTestUi.input.replaceChildren();
  renderStrokeTestResults();
});
strokeTestUi.resultRows.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-stroke-number]");
  if (!button) return;
  strokeTestSession.selectedStroke = Number(button.dataset.strokeNumber);
  renderStrokeTestSelection();
});
strokeTestUi.settings.addEventListener("submit", applyStrokeTestSettings);
strokeTestUi.settings.addEventListener("input", clearStrokeTestSettingsError);
strokeTestUi.resetSettings.addEventListener("click", () => {
  const tolerances = { ...DEFAULT_STROKE_TOLERANCES };
  writeStrokeTestSettings(tolerances);
  rejudgeStrokeTest(tolerances);
});
strokeTestUi.data.addEventListener("toggle", renderStrokeTestJson);

renderHome();
renderKanjiList();
