const GRADE2_KANJI = "引 羽 雲 園 遠 何 科 夏 家 歌 画 回 会 海 絵 外 角 楽 活 間 丸 岩 顔 汽 記 帰 弓 牛 魚 京 強 教 近 兄 形 計 元 言 原 戸 古 午 後 語 工 公 広 交 光 考 行 高 黄 合 谷 国 黒 今 才 細 作 算 止 市 矢 姉 思 紙 寺 自 時 室 社 弱 首 秋 週 春 書 少 場 色 食 心 新 親 図 数 西 声 星 晴 切 雪 船 線 前 組 走 多 太 体 台 地 池 知 茶 昼 長 鳥 朝 直 通 弟 店 点 電 刀 冬 当 東 答 頭 同 道 読 内 南 肉 馬 売 買 麦 半 番 父 風 分 聞 米 歩 母 方 北 毎 妹 万 明 鳴 毛 門 夜 野 友 用 曜 来 里 理 話".split(" ");

const KANJI_OVERRIDES = {
  引: {
    onyomi: ["イン"],
    kunyomi: ["ひ-く"],
    words: ["引く", "引き出し", "引力"],
    exampleSentence: "ドアを引く。"
  },
  羽: {
    onyomi: ["ウ"],
    kunyomi: ["は", "はね"],
    words: ["羽", "羽根", "羽毛"],
    exampleSentence: "鳥の羽を見る。"
  },
  雲: {
    onyomi: ["ウン"],
    kunyomi: ["くも"],
    words: ["雲", "白雲", "雨雲"],
    exampleSentence: "空に白い雲がある。"
  },
  園: {
    onyomi: ["エン"],
    kunyomi: ["その"],
    words: ["園", "公園", "学園"],
    exampleSentence: "公園で遊ぶ。"
  },
  遠: {
    onyomi: ["エン"],
    kunyomi: ["とお-い"],
    words: ["遠い", "遠足", "遠方"],
    exampleSentence: "学校までは遠い。"
  },
  何: {
    onyomi: ["カ"],
    kunyomi: ["なに", "なん"],
    words: ["何", "何人", "何日"],
    exampleSentence: "これは何ですか。"
  },
  科: {
    onyomi: ["カ"],
    kunyomi: [],
    words: ["理科", "教科", "科学"],
    exampleSentence: "理科の時間に実験をする。"
  },
  春: {
    onyomi: ["シュン"],
    kunyomi: ["はる"],
    words: ["春", "春休み", "青春"],
    exampleSentence: "春になると花がさく。",
    kanjiVg: {
      source: "KanjiVG",
      viewBox: "0 0 109 109",
      paths: [
        "M28.31,25.18c1.46,0.37,4.15,0.5,5.61,0.37c12.83-1.18,22.33-2.3,36.29-3.51c2.43-0.21,4.29-0.04,6.12,0.36",
        "M28.5,38.67c1.54,0.38,4.11,0.3,5.65,0.13c11.6-1.3,22.23-2.92,35.13-4.38c2.7-0.31,4.72-0.16,5.88,0.12",
        "M15.38,53.48c3.09,1.06,6.46,0.72,9.62,0.27c20.13-2.87,36.38-5.75,54.15-7.79c3.03-0.35,5.97-0.37,8.98,0.11",
        "M52.75,11.25c1,1.5,1.02,3.53,0.54,5.9C50.12,32.62,39.5,68,12.5,80.75",
        "M53.25,41.25c2.29,0.15,29.6,28.08,35.99,32.9c2.21,1.67,5.05,2.38,7.26,2.85",
        "M37.77,64.94c0.83,0.83,1.28,1.93,1.28,2.97c0,0.87-0.18,22.16-0.24,29.84c-0.01,1.59-0.02,2.59-0.02,2.68",
        "M39.76,67.17c6.94-0.86,24.26-3.55,25.85-3.68c1.67-0.13,3.11,1.38,3.11,2.72c0,1.26-0.16,20.65-0.24,29.04c-0.02,2.16-0.03,3.57-0.03,3.73",
        "M40.08,80.98c4.54-0.35,23.04-1.98,27.22-2.31",
        "M40.08,96.98c4.29-0.23,22.79-1.73,27.47-1.81"
      ]
    }
  },
  知: {
    onyomi: ["チ"],
    kunyomi: ["し-る"],
    words: ["知る", "知人", "知恵"],
    exampleSentence: "あたらしいことを知る。",
    kanjiVg: {
      source: "KanjiVG",
      viewBox: "0 0 109 109",
      paths: [
        "M30.39,16.21c0.61,1.29,0.5,2.73,0.07,4.09C28.5,26.5,25,35.25,18.01,44.16",
        "M28.91,33.73c1.79,0,2.19,0.14,3.08,0c4.13-0.63,8.18-1.52,14.78-2.89c1.91-0.39,3.86-0.47,5.48-0.1",
        "M12.22,57.18c2.49,0.51,4.9,0.46,7.41,0.15c7.62-0.95,19.62-2.58,29.51-3.78c1.72-0.21,3.85-0.05,5.35,0.26",
        "M37.98,36c0.4,1.32,0.59,2.61,0.58,4.24c-0.18,25.01-8.68,42.88-24.75,51.93",
        "M39.25,65.75c6,4.25,11.62,10.88,14.25,16.75",
        "M59,44.94c0.97,0.97,1.74,1.85,2.09,3.35c1.19,4.97,2.18,15.35,3.25,24.19c0.16,1.32,0.31,2.58,0.45,3.77",
        "M61.73,46.38c8.56-1.22,21.16-2.76,27.52-3.48c2.02-0.23,4.12,0.97,3.69,3.33c-0.86,4.66-3.05,17.02-4.36,23.59",
        "M65,73.56c6.55-0.93,14.12-1.62,22.04-2.45c1.14-0.12,2.29-0.24,3.46-0.37"
      ]
    }
  },
  家: {
    onyomi: ["カ", "ケ"],
    kunyomi: ["いえ", "や"],
    words: ["家", "家族", "家来"],
    exampleSentence: "家に帰る。"
  },
  歌: {
    onyomi: ["カ"],
    kunyomi: ["うた", "うた-う"],
    words: ["歌", "歌う", "校歌"],
    exampleSentence: "みんなで歌を歌う。"
  },
  会: {
    onyomi: ["カイ", "エ"],
    kunyomi: ["あ-う"],
    words: ["会う", "会社", "会話"],
    exampleSentence: "友だちに会う。"
  },
  海: {
    onyomi: ["カイ"],
    kunyomi: ["うみ"],
    words: ["海", "海外", "海水"],
    exampleSentence: "夏に海へ行く。"
  },
  絵: {
    onyomi: ["カイ", "エ"],
    kunyomi: [],
    words: ["絵", "絵本", "絵画"],
    exampleSentence: "絵をかく。"
  },
  外: {
    onyomi: ["ガイ", "ゲ"],
    kunyomi: ["そと", "ほか", "はず-す"],
    words: ["外", "外国", "外す"],
    exampleSentence: "外で遊ぶ。"
  },
  楽: {
    onyomi: ["ガク", "ラク"],
    kunyomi: ["たの-しい", "たの-しむ"],
    words: ["楽しい", "音楽", "楽器"],
    exampleSentence: "音楽の時間が楽しい。"
  },
  間: {
    onyomi: ["カン", "ケン"],
    kunyomi: ["あいだ", "ま"],
    words: ["間", "時間", "人間"],
    exampleSentence: "少しの間、待つ。"
  },
  夏: {
    onyomi: ["カ", "ゲ"],
    kunyomi: ["なつ"],
    words: ["夏", "夏休み", "初夏"],
    exampleSentence: "夏休みに海へ行く。"
  },
  魚: {
    onyomi: ["ギョ"],
    kunyomi: ["さかな", "うお"],
    words: ["魚", "金魚", "魚市場"],
    exampleSentence: "川で魚を見る。"
  },
  書: {
    onyomi: ["ショ"],
    kunyomi: ["か-く"],
    words: ["書く", "読書", "図書"],
    exampleSentence: "ノートに字を書く。"
  },
  画: {
    onyomi: ["ガ", "カク"],
    kunyomi: [],
    words: ["えい画", "図画", "画家"],
    exampleSentence: "家でえい画を見る。"
  },
  回: {
    onyomi: ["カイ"],
    kunyomi: ["まわ-る", "まわ-す"],
    words: ["回る", "一回", "回てん"],
    exampleSentence: "こまがくるくる回る。"
  },
  角: {
    onyomi: ["カク"],
    kunyomi: ["かど", "つの"],
    words: ["角", "三角", "四角"],
    exampleSentence: "紙を三角におる。"
  },
  活: {
    onyomi: ["カツ"],
    kunyomi: [],
    words: ["活やく", "活どう", "生活"],
    exampleSentence: "友だちとクラブ活どうをする。"
  },
  丸: {
    onyomi: ["ガン"],
    kunyomi: ["まる", "まる-い", "まる-める"],
    words: ["丸", "丸い", "丸める"],
    exampleSentence: "紙を小さく丸める。"
  },
  岩: {
    onyomi: ["ガン"],
    kunyomi: ["いわ"],
    words: ["岩", "岩山", "大岩"],
    exampleSentence: "川のそばに大きな岩がある。"
  },
  顔: {
    onyomi: ["ガン"],
    kunyomi: ["かお"],
    words: ["顔", "え顔", "横顔"],
    exampleSentence: "朝、顔をあらう。"
  },
  汽: {
    onyomi: ["キ"],
    kunyomi: [],
    words: ["汽車", "汽せん", "汽てき"],
    exampleSentence: "汽車が山をこえる。"
  },
  記: {
    onyomi: ["キ"],
    kunyomi: ["しる-す"],
    words: ["日記", "記ろく", "記ごう"],
    exampleSentence: "今日のできごとを日記に書く。"
  },
  帰: {
    onyomi: ["キ"],
    kunyomi: ["かえ-る", "かえ-す"],
    words: ["帰る", "帰り", "帰り道"],
    exampleSentence: "友だちと家に帰る。"
  },
  弓: {
    onyomi: ["キュウ"],
    kunyomi: ["ゆみ"],
    words: ["弓", "弓矢", "弓道"],
    exampleSentence: "むかしの弓矢を見る。"
  },
  牛: {
    onyomi: ["ギュウ"],
    kunyomi: ["うし"],
    words: ["牛", "牛にゅう", "牛肉"],
    exampleSentence: "牛にゅうを一ぱいのむ。"
  },
  京: {
    onyomi: ["キョウ", "ケイ"],
    kunyomi: [],
    words: ["東京", "京都", "上京"],
    exampleSentence: "東京へ電車で行く。"
  },
  強: {
    onyomi: ["キョウ", "ゴウ"],
    kunyomi: ["つよ-い", "つよ-まる", "つよ-める"],
    words: ["強い", "強火", "べん強"],
    exampleSentence: "強い風がふく。"
  },
  教: {
    onyomi: ["キョウ"],
    kunyomi: ["おし-える", "おそ-わる"],
    words: ["教える", "教室", "教科書"],
    exampleSentence: "先生に歌を教わる。"
  },
  近: {
    onyomi: ["キン"],
    kunyomi: ["ちか-い"],
    words: ["近い", "近く", "近道"],
    exampleSentence: "学校の近くに公園がある。"
  },
  兄: {
    onyomi: ["ケイ", "キョウ"],
    kunyomi: ["あに"],
    words: ["兄", "お兄さん", "兄弟"],
    exampleSentence: "兄といっしょに本を読む。"
  },
  形: {
    onyomi: ["ケイ", "ギョウ"],
    kunyomi: ["かたち", "かた"],
    words: ["形", "人形", "三角形"],
    exampleSentence: "星の形をかく。"
  },
  計: {
    onyomi: ["ケイ"],
    kunyomi: ["はか-る"],
    words: ["時計", "計算", "計画"],
    exampleSentence: "時計を見て時間をたしかめる。"
  },
  元: {
    onyomi: ["ゲン", "ガン"],
    kunyomi: ["もと"],
    words: ["元気", "元日", "元通り"],
    exampleSentence: "朝から元気にあそぶ。"
  },
  言: {
    onyomi: ["ゲン", "ゴン"],
    kunyomi: ["い-う", "こと"],
    words: ["言う", "言葉", "言い方"],
    exampleSentence: "友だちにありがとうと言う。"
  },
  原: {
    onyomi: ["ゲン"],
    kunyomi: ["はら"],
    words: ["野原", "草原", "原っぱ"],
    exampleSentence: "野原で虫をさがす。"
  },
  戸: {
    onyomi: ["コ"],
    kunyomi: ["と"],
    words: ["戸", "雨戸", "戸口"],
    exampleSentence: "へやの戸をしめる。"
  },
  古: {
    onyomi: ["コ"],
    kunyomi: ["ふる-い"],
    words: ["古い", "古本", "古いけ"],
    exampleSentence: "古い本を見つける。"
  },
  午: {
    onyomi: ["ゴ"],
    kunyomi: [],
    words: ["午前", "午後", "正午"],
    exampleSentence: "午前中に公園へ行く。"
  },
  後: {
    onyomi: ["ゴ", "コウ"],
    kunyomi: ["うし-ろ", "あと", "のち", "おく-れる"],
    words: ["後ろ", "後で", "午後"],
    exampleSentence: "いすの後ろにかばんがある。"
  },
  語: {
    onyomi: ["ゴ"],
    kunyomi: ["かた-る"],
    words: ["国語", "えい語", "物語"],
    exampleSentence: "国語の時間に文を読む。"
  },
  工: {
    onyomi: ["コウ", "ク"],
    kunyomi: [],
    words: ["工作", "大工", "工場"],
    exampleSentence: "紙と糸で工作をする。"
  },
  公: {
    onyomi: ["コウ"],
    kunyomi: ["おおやけ"],
    words: ["公園", "公立", "公共"],
    exampleSentence: "公園で友だちとあそぶ。"
  },
  広: {
    onyomi: ["コウ"],
    kunyomi: ["ひろ-い", "ひろ-がる", "ひろ-げる"],
    words: ["広い", "広場", "広げる"],
    exampleSentence: "広い校ていを走る。"
  },
  交: {
    onyomi: ["コウ"],
    kunyomi: ["まじ-わる", "ま-じる", "ま-ぜる", "か-わす"],
    words: ["交通", "交代", "交ばん"],
    exampleSentence: "一人ずつ交代でぶらんこにのる。"
  },
  光: {
    onyomi: ["コウ"],
    kunyomi: ["ひか-る", "ひかり"],
    words: ["光", "光る", "日光"],
    exampleSentence: "まどから朝の光が入る。"
  },
  考: {
    onyomi: ["コウ"],
    kunyomi: ["かんが-える"],
    words: ["考える", "考え", "考え方"],
    exampleSentence: "どうすればよいか考える。"
  },
  行: {
    onyomi: ["コウ", "ギョウ"],
    kunyomi: ["い-く", "ゆ-く", "おこな-う"],
    words: ["行く", "行き先", "行事"],
    exampleSentence: "明日、友だちの家に行く。"
  },
  高: {
    onyomi: ["コウ"],
    kunyomi: ["たか-い", "たか"],
    words: ["高い", "高さ", "高台"],
    exampleSentence: "高い木の上に鳥がいる。"
  },
  黄: {
    onyomi: ["コウ", "オウ"],
    kunyomi: ["き", "こ"],
    words: ["黄色", "黄ばむ", "黄金"],
    exampleSentence: "黄色の色えんぴつをつかう。"
  },
  合: {
    onyomi: ["ゴウ", "ガッ", "カッ"],
    kunyomi: ["あ-う", "あ-わせる"],
    words: ["合う", "合わせる", "合図"],
    exampleSentence: "先生の合図で走り出す。"
  },
  谷: {
    onyomi: ["コク"],
    kunyomi: ["たに"],
    words: ["谷", "谷川", "谷間"],
    exampleSentence: "谷に水の音がひびく。"
  },
  国: {
    onyomi: ["コク"],
    kunyomi: ["くに"],
    words: ["国", "外国", "国語"],
    exampleSentence: "いろいろな国のことを知りたい。"
  },
  黒: {
    onyomi: ["コク"],
    kunyomi: ["くろ", "くろ-い"],
    words: ["黒", "黒い", "黒ばん"],
    exampleSentence: "黒いねこが道をわたる。"
  },
  今: {
    onyomi: ["コン"],
    kunyomi: ["いま"],
    words: ["今", "今日", "今週"],
    exampleSentence: "今から朝ごはんを食べる。"
  },
  才: {
    onyomi: ["サイ"],
    kunyomi: [],
    words: ["天才", "才のう", "多才"],
    exampleSentence: "走る才のうをのばしたい。"
  },
  細: {
    onyomi: ["サイ"],
    kunyomi: ["ほそ-い", "こま-かい"],
    words: ["細い", "細かい", "細道"],
    exampleSentence: "細い糸をつかう。"
  },
  作: {
    onyomi: ["サク", "サ"],
    kunyomi: ["つく-る"],
    words: ["作る", "作文", "工作"],
    exampleSentence: "色紙で花を作る。"
  },
  算: {
    onyomi: ["サン"],
    kunyomi: [],
    words: ["算数", "計算", "引き算"],
    exampleSentence: "算数で引き算をする。"
  },
  止: {
    onyomi: ["シ"],
    kunyomi: ["と-まる", "と-める"],
    words: ["止まる", "止める", "行き止まり"],
    exampleSentence: "赤しんごうで止まる。"
  },
  市: {
    onyomi: ["シ"],
    kunyomi: ["いち"],
    words: ["市", "市場", "市長"],
    exampleSentence: "となりの市へバスで行く。"
  },
  矢: {
    onyomi: ["シ"],
    kunyomi: ["や"],
    words: ["矢", "弓矢", "矢じるし"],
    exampleSentence: "矢じるしの方へ歩く。"
  },
  姉: {
    onyomi: ["シ"],
    kunyomi: ["あね"],
    words: ["姉", "お姉さん", "姉妹"],
    exampleSentence: "姉とおやつを食べる。"
  },
  思: {
    onyomi: ["シ"],
    kunyomi: ["おも-う"],
    words: ["思う", "思い出", "思い出す"],
    exampleSentence: "夏休みのことを思い出す。"
  },
  紙: {
    onyomi: ["シ"],
    kunyomi: ["かみ"],
    words: ["紙", "手紙", "色紙"],
    exampleSentence: "友だちに手紙を書く。"
  },
  寺: {
    onyomi: ["ジ"],
    kunyomi: ["てら"],
    words: ["寺", "お寺", "寺まいり"],
    exampleSentence: "お寺のかねの音を聞く。"
  },
  自: {
    onyomi: ["ジ", "シ"],
    kunyomi: ["みずか-ら"],
    words: ["自分", "自由", "自てん車"],
    exampleSentence: "自分のことは自分でする。"
  },
  時: {
    onyomi: ["ジ"],
    kunyomi: ["とき"],
    words: ["時", "時間", "時計"],
    exampleSentence: "時計が七時をさす。"
  },
  室: {
    onyomi: ["シツ"],
    kunyomi: ["むろ"],
    words: ["教室", "図書室", "音楽室"],
    exampleSentence: "教室で友だちをまつ。"
  },
  社: {
    onyomi: ["シャ"],
    kunyomi: ["やしろ"],
    words: ["会社", "社会", "神社"],
    exampleSentence: "父は会社へ行く。"
  },
  弱: {
    onyomi: ["ジャク"],
    kunyomi: ["よわ-い", "よわ-る"],
    words: ["弱い", "弱火", "弱まる"],
    exampleSentence: "雨が弱くなるまでまつ。"
  },
  首: {
    onyomi: ["シュ"],
    kunyomi: ["くび"],
    words: ["首", "手首", "足首"],
    exampleSentence: "首にマフラーをまく。"
  },
  秋: {
    onyomi: ["シュウ"],
    kunyomi: ["あき"],
    words: ["秋", "秋風", "秋空"],
    exampleSentence: "秋になると木のはが赤くなる。"
  },
  週: {
    onyomi: ["シュウ"],
    kunyomi: [],
    words: ["今週", "来週", "毎週"],
    exampleSentence: "来週、遠足に行く。"
  },
  少: {
    onyomi: ["ショウ"],
    kunyomi: ["すく-ない", "すこ-し"],
    words: ["少ない", "少し", "少年"],
    exampleSentence: "お茶をもう少しのむ。"
  },
  場: {
    onyomi: ["ジョウ"],
    kunyomi: ["ば"],
    words: ["場所", "広場", "工場"],
    exampleSentence: "広場でおにごっこをする。"
  },
  色: {
    onyomi: ["ショク", "シキ"],
    kunyomi: ["いろ"],
    words: ["色", "色紙", "水色"],
    exampleSentence: "水色の紙をつかう。"
  },
  食: {
    onyomi: ["ショク"],
    kunyomi: ["た-べる", "く-う"],
    words: ["食べる", "食べ物", "食事"],
    exampleSentence: "朝ごはんを食べる。"
  },
  心: {
    onyomi: ["シン"],
    kunyomi: ["こころ"],
    words: ["心", "安心", "中心"],
    exampleSentence: "母の顔を見て安心した。"
  },
  新: {
    onyomi: ["シン"],
    kunyomi: ["あたら-しい", "あら-た"],
    words: ["新しい", "新聞", "新年"],
    exampleSentence: "新しいくつをはく。"
  },
  親: {
    onyomi: ["シン"],
    kunyomi: ["おや", "した-しい"],
    words: ["親", "親子", "親友"],
    exampleSentence: "親子で絵本を読む。"
  },
  図: {
    onyomi: ["ズ", "ト"],
    kunyomi: ["はか-る"],
    words: ["地図", "図書", "図工"],
    exampleSentence: "地図を見て道をさがす。"
  },
  数: {
    onyomi: ["スウ"],
    kunyomi: ["かず", "かぞ-える"],
    words: ["数", "数える", "算数"],
    exampleSentence: "りんごの数を数える。"
  },
  西: {
    onyomi: ["セイ", "サイ"],
    kunyomi: ["にし"],
    words: ["西", "西日", "西口"],
    exampleSentence: "日が西にしずむ。"
  },
  声: {
    onyomi: ["セイ"],
    kunyomi: ["こえ"],
    words: ["声", "歌声", "大声"],
    exampleSentence: "大きな声で名前をよぶ。"
  },
  星: {
    onyomi: ["セイ"],
    kunyomi: ["ほし"],
    words: ["星", "星空", "流れ星"],
    exampleSentence: "夜空に星が光る。"
  },
  晴: {
    onyomi: ["セイ"],
    kunyomi: ["は-れる", "は-らす"],
    words: ["晴れ", "晴れる", "晴れ間"],
    exampleSentence: "空が晴れたので外へ出る。"
  },
  切: {
    onyomi: ["セツ", "サイ"],
    kunyomi: ["き-る", "き-れる"],
    words: ["切る", "切手", "大切"],
    exampleSentence: "はさみで紙を切る。"
  },
  雪: {
    onyomi: ["セツ"],
    kunyomi: ["ゆき"],
    words: ["雪", "雪だるま", "大雪"],
    exampleSentence: "雪で白いだるまを作る。"
  },
  船: {
    onyomi: ["セン"],
    kunyomi: ["ふね", "ふな"],
    words: ["船", "船出", "船のり"],
    exampleSentence: "船にのって海をわたる。"
  },
  線: {
    onyomi: ["セン"],
    kunyomi: [],
    words: ["線", "直線", "線ろ"],
    exampleSentence: "じょうぎでまっすぐな線を引く。"
  },
  前: {
    onyomi: ["ゼン"],
    kunyomi: ["まえ"],
    words: ["前", "名前", "午前"],
    exampleSentence: "学校の前で友だちに会う。"
  },
  組: {
    onyomi: ["ソ"],
    kunyomi: ["くみ", "く-む"],
    words: ["組", "組む", "組み立てる"],
    exampleSentence: "二人で組を作る。"
  },
  走: {
    onyomi: ["ソウ"],
    kunyomi: ["はし-る"],
    words: ["走る", "走り出す", "走り方"],
    exampleSentence: "校ていを元気に走る。"
  },
  多: {
    onyomi: ["タ"],
    kunyomi: ["おお-い"],
    words: ["多い", "多すぎる", "多数"],
    exampleSentence: "今日は人が多い。"
  },
  太: {
    onyomi: ["タイ", "タ"],
    kunyomi: ["ふと-い", "ふと-る"],
    words: ["太い", "太る", "太字"],
    exampleSentence: "太いえだに鳥がとまる。"
  },
  体: {
    onyomi: ["タイ", "テイ"],
    kunyomi: ["からだ"],
    words: ["体", "体そう", "体温"],
    exampleSentence: "朝の体そうで体をうごかす。"
  },
  台: {
    onyomi: ["ダイ", "タイ"],
    kunyomi: [],
    words: ["台", "台所", "台風"],
    exampleSentence: "台の上に本をおく。"
  },
  地: {
    onyomi: ["チ", "ジ"],
    kunyomi: [],
    words: ["地図", "地面", "地下"],
    exampleSentence: "地面に絵をかく。"
  },
  池: {
    onyomi: ["チ"],
    kunyomi: ["いけ"],
    words: ["池", "ため池", "池そうじ"],
    exampleSentence: "池でこいがおよいでいる。"
  },
  茶: {
    onyomi: ["チャ", "サ"],
    kunyomi: [],
    words: ["お茶", "茶わん", "茶色"],
    exampleSentence: "お茶を少しのむ。"
  },
  昼: {
    onyomi: ["チュウ"],
    kunyomi: ["ひる"],
    words: ["昼", "昼ごはん", "昼休み"],
    exampleSentence: "昼休みに校ていであそぶ。"
  },
  長: {
    onyomi: ["チョウ"],
    kunyomi: ["なが-い"],
    words: ["長い", "長さ", "校長"],
    exampleSentence: "長いひもをむすぶ。"
  },
  鳥: {
    onyomi: ["チョウ"],
    kunyomi: ["とり"],
    words: ["鳥", "小鳥", "白鳥"],
    exampleSentence: "小鳥が木の上で鳴く。"
  },
  朝: {
    onyomi: ["チョウ"],
    kunyomi: ["あさ"],
    words: ["朝", "朝日", "毎朝"],
    exampleSentence: "朝早くおきる。"
  },
  直: {
    onyomi: ["チョク", "ジキ"],
    kunyomi: ["なお-す", "なお-る", "ただ-ちに"],
    words: ["直す", "直る", "直線"],
    exampleSentence: "こわれたおもちゃを直す。"
  },
  通: {
    onyomi: ["ツウ", "ツ"],
    kunyomi: ["とお-る", "とお-す", "かよ-う"],
    words: ["通る", "通う", "通学"],
    exampleSentence: "毎日、この道を通る。"
  },
  弟: {
    onyomi: ["テイ", "ダイ"],
    kunyomi: ["おとうと"],
    words: ["弟", "兄弟", "弟子"],
    exampleSentence: "弟といっしょにあそぶ。"
  },
  店: {
    onyomi: ["テン"],
    kunyomi: ["みせ"],
    words: ["店", "店先", "店長"],
    exampleSentence: "店でパンを買う。"
  },
  点: {
    onyomi: ["テン"],
    kunyomi: [],
    words: ["点", "点数", "百点"],
    exampleSentence: "文の終わりに点をつける。"
  },
  電: {
    onyomi: ["デン"],
    kunyomi: [],
    words: ["電車", "電話", "電気"],
    exampleSentence: "電車にのって出かける。"
  },
  刀: {
    onyomi: ["トウ"],
    kunyomi: ["かたな"],
    words: ["刀", "小刀", "木刀"],
    exampleSentence: "むかしの刀を見た。"
  },
  冬: {
    onyomi: ["トウ"],
    kunyomi: ["ふゆ"],
    words: ["冬", "冬休み", "冬空"],
    exampleSentence: "冬に雪がふる。"
  },
  当: {
    onyomi: ["トウ"],
    kunyomi: ["あ-たる", "あ-てる"],
    words: ["当たる", "当てる", "当番"],
    exampleSentence: "今日は日直の当番だ。"
  },
  東: {
    onyomi: ["トウ"],
    kunyomi: ["ひがし"],
    words: ["東", "東口", "東西"],
    exampleSentence: "朝日が東からのぼる。"
  },
  答: {
    onyomi: ["トウ"],
    kunyomi: ["こた-える", "こた-え"],
    words: ["答え", "答える", "回答"],
    exampleSentence: "ノートに答えを書く。"
  },
  頭: {
    onyomi: ["トウ", "ズ"],
    kunyomi: ["あたま"],
    words: ["頭", "頭上", "先頭"],
    exampleSentence: "れつの先頭に立つ。"
  },
  同: {
    onyomi: ["ドウ"],
    kunyomi: ["おな-じ"],
    words: ["同じ", "同時", "同じ年"],
    exampleSentence: "友だちと同じ色をぬる。"
  },
  道: {
    onyomi: ["ドウ"],
    kunyomi: ["みち"],
    words: ["道", "道ろ", "帰り道"],
    exampleSentence: "学校への道を歩く。"
  },
  読: {
    onyomi: ["ドク"],
    kunyomi: ["よ-む"],
    words: ["読む", "読書", "音読"],
    exampleSentence: "ねる前に本を読む。"
  },
  内: {
    onyomi: ["ナイ"],
    kunyomi: ["うち"],
    words: ["内がわ", "校内", "あん内"],
    exampleSentence: "白い線の内がわに立つ。"
  },
  南: {
    onyomi: ["ナン"],
    kunyomi: ["みなみ"],
    words: ["南", "南口", "南風"],
    exampleSentence: "学校の南に川がある。"
  },
  肉: {
    onyomi: ["ニク"],
    kunyomi: [],
    words: ["肉", "牛肉", "とり肉"],
    exampleSentence: "肉と野さいをやく。"
  },
  馬: {
    onyomi: ["バ"],
    kunyomi: ["うま", "ま"],
    words: ["馬", "子馬", "馬車"],
    exampleSentence: "白い馬が草を食べる。"
  },
  売: {
    onyomi: ["バイ"],
    kunyomi: ["う-る", "う-れる"],
    words: ["売る", "売り場", "売り切れ"],
    exampleSentence: "店で花を売っている。"
  },
  買: {
    onyomi: ["バイ"],
    kunyomi: ["か-う"],
    words: ["買う", "買い物", "買い物かご"],
    exampleSentence: "お店でりんごを買う。"
  },
  麦: {
    onyomi: ["バク"],
    kunyomi: ["むぎ"],
    words: ["麦", "小麦", "麦茶"],
    exampleSentence: "つめたい麦茶をのむ。"
  },
  半: {
    onyomi: ["ハン"],
    kunyomi: ["なか-ば"],
    words: ["半分", "前半", "半日"],
    exampleSentence: "パンを半分に切る。"
  },
  番: {
    onyomi: ["バン"],
    kunyomi: [],
    words: ["番ごう", "当番", "一番"],
    exampleSentence: "今日はきゅう食当番だ。"
  },
  父: {
    onyomi: ["フ"],
    kunyomi: ["ちち"],
    words: ["父", "お父さん", "父の日"],
    exampleSentence: "父といっしょにさんぽをする。"
  },
  風: {
    onyomi: ["フウ", "フ"],
    kunyomi: ["かぜ", "かざ"],
    words: ["風", "風車", "台風"],
    exampleSentence: "風で木の葉がゆれる。"
  },
  分: {
    onyomi: ["ブン", "フン", "ブ"],
    kunyomi: ["わ-ける", "わ-かる", "わ-かれる"],
    words: ["分ける", "半分", "十分"],
    exampleSentence: "おやつを二人で分ける。"
  },
  聞: {
    onyomi: ["ブン", "モン"],
    kunyomi: ["き-く", "き-こえる"],
    words: ["聞く", "聞こえる", "新聞"],
    exampleSentence: "外から鳥の声が聞こえる。"
  },
  米: {
    onyomi: ["ベイ", "マイ"],
    kunyomi: ["こめ"],
    words: ["米", "米つぶ", "新米"],
    exampleSentence: "お米をたいてごはんを作る。"
  },
  歩: {
    onyomi: ["ホ", "ブ"],
    kunyomi: ["ある-く", "あゆ-む"],
    words: ["歩く", "さん歩", "一歩"],
    exampleSentence: "友だちと歩いて学校へ行く。"
  },
  母: {
    onyomi: ["ボ"],
    kunyomi: ["はは"],
    words: ["母", "お母さん", "母の日"],
    exampleSentence: "母といっしょに買い物に行く。"
  },
  方: {
    onyomi: ["ホウ"],
    kunyomi: ["かた"],
    words: ["方", "夕方", "方角"],
    exampleSentence: "夕方に家へ帰る。"
  },
  北: {
    onyomi: ["ホク"],
    kunyomi: ["きた"],
    words: ["北", "北風", "北口"],
    exampleSentence: "北風がふいてさむくなった。"
  },
  毎: {
    onyomi: ["マイ"],
    kunyomi: [],
    words: ["毎日", "毎朝", "毎週"],
    exampleSentence: "毎朝、自分でおきる。"
  },
  妹: {
    onyomi: ["マイ"],
    kunyomi: ["いもうと"],
    words: ["妹", "姉妹", "妹さん"],
    exampleSentence: "妹に絵本を読んであげる。"
  },
  万: {
    onyomi: ["マン", "バン"],
    kunyomi: [],
    words: ["一万", "万年", "万が一"],
    exampleSentence: "一万まで数えてみたい。"
  },
  明: {
    onyomi: ["メイ", "ミョウ"],
    kunyomi: ["あか-るい", "あ-ける", "あ-く", "あ-かす", "あ-かり"],
    words: ["明るい", "明かり", "明日"],
    exampleSentence: "朝になると空が明るくなる。"
  },
  鳴: {
    onyomi: ["メイ"],
    kunyomi: ["な-く", "な-る", "な-らす"],
    words: ["鳴く", "鳴る", "鳴らす"],
    exampleSentence: "木の上で鳥が鳴く。"
  },
  毛: {
    onyomi: ["モウ"],
    kunyomi: ["け"],
    words: ["毛", "毛糸", "毛布"],
    exampleSentence: "毛糸でかざりを作る。"
  },
  門: {
    onyomi: ["モン"],
    kunyomi: ["かど"],
    words: ["門", "正門", "校門"],
    exampleSentence: "校門の前で友だちに会う。"
  },
  夜: {
    onyomi: ["ヤ"],
    kunyomi: ["よる", "よ"],
    words: ["夜", "夜空", "夜中"],
    exampleSentence: "夜に星を見に行く。"
  },
  野: {
    onyomi: ["ヤ"],
    kunyomi: ["の"],
    words: ["野原", "野さい", "野球"],
    exampleSentence: "野原で花を見つける。"
  },
  友: {
    onyomi: ["ユウ"],
    kunyomi: ["とも"],
    words: ["友だち", "親友", "友人"],
    exampleSentence: "友だちと公園であそぶ。"
  },
  用: {
    onyomi: ["ヨウ"],
    kunyomi: ["もち-いる"],
    words: ["用事", "用紙", "用意"],
    exampleSentence: "明日の用意をする。"
  },
  曜: {
    onyomi: ["ヨウ"],
    kunyomi: [],
    words: ["曜日", "日曜日", "月曜日"],
    exampleSentence: "日曜日に公園へ行く。"
  },
  来: {
    onyomi: ["ライ"],
    kunyomi: ["く-る"],
    words: ["来る", "来週", "来年"],
    exampleSentence: "来週、おばあちゃんが家に来る。"
  },
  里: {
    onyomi: ["リ"],
    kunyomi: ["さと"],
    words: ["里", "ふる里", "里山"],
    exampleSentence: "里山で虫を見つける。"
  },
  理: {
    onyomi: ["リ"],
    kunyomi: [],
    words: ["理科", "理由", "料理"],
    exampleSentence: "理科の本で虫のことをしらべる。"
  },
  話: {
    onyomi: ["ワ"],
    kunyomi: ["はな-す", "はなし"],
    words: ["話す", "話", "電話"],
    exampleSentence: "友だちと学校で話す。"
  }
};

const KANJI_DATA = GRADE2_KANJI.map((kanji) => ({
  id: `g2-${kanji.codePointAt(0).toString(16).padStart(5, "0")}`,
  kanji,
  grade: 2,
  // null は未登録、空の配列は常用漢字表にない読み。
  onyomi: null,
  kunyomi: null,
  words: [],
  exampleSentence: "",
  learnedCount: 0,
  lastStudiedAt: "",
  ...KANJI_OVERRIDES[kanji]
}));
