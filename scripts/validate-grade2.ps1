#requires -Version 5.1
$ErrorActionPreference = 'Stop'

# 文部科学省「小学校学習指導要領（平成29年告示）比較対照表」の第二学年。
# アプリの一覧を編集しても比較できるよう、配当表の160字をここに持つ。
$assigned = (-join @(
    '引羽雲園遠何科夏家歌画回会海絵外角楽活間丸岩顔汽記帰弓牛魚京'
    '強教近兄形計元言原戸古午後語工公広交光考行高黄合谷国黒今才細'
    '作算止市矢姉思紙寺自時室社弱首秋週春書少場色食心新親図数西声'
    '星晴切雪船線前組走多太体台地池知茶昼長鳥朝直通弟店点電刀冬当'
    '東答頭同道読内南肉馬売買麦半番父風分聞米歩母方北毎妹万明鳴毛'
    '門夜野友用曜来里理話'
)).ToCharArray() | ForEach-Object { [string]$_ }
if ($assigned.Count -ne 160 -or @($assigned | Sort-Object -Unique).Count -ne 160) {
    throw '検証用の配当漢字は重複のない160字である必要があります。'
}

$root = Split-Path -Parent $PSScriptRoot
$dataFile = Join-Path $root 'kanji-data.js'
$svgDirectory = Join-Path $root 'kanjivg'

# Windows PowerShell でも文字化けしないよう、JSON は ASCII で受け取る。
$json = @'
const fs = require("node:fs");
const vm = require("node:vm");
const source = fs.readFileSync(process.argv[2], "utf8");
const data = vm.runInNewContext(source + "\nKANJI_DATA", {}, { filename: process.argv[2] });
console.log(JSON.stringify(data).replace(/[^\x00-\x7f]/g, (char) =>
  "\\u" + char.charCodeAt(0).toString(16).padStart(4, "0")));
'@ | node - $dataFile
if ($LASTEXITCODE -ne 0) { throw 'kanji-data.js を実行できませんでした。' }
$data = @((ConvertFrom-Json -InputObject $json))
$itemsByKanji = @{}
$issues = [System.Collections.Generic.List[string]]::new()
$duplicates = 0
foreach ($item in $data) {
    $kanji = [string]$item.kanji
    if ($itemsByKanji.ContainsKey($kanji)) {
        $duplicates++
        $issues.Add("${kanji}：漢字データが重複")
    } else {
        $itemsByKanji.Add($kanji, $item)
    }
    if ($kanji -notin $assigned) { $issues.Add("「$kanji」：第二学年の配当表にない漢字") }
}

$svgFiles = [hashtable]::new([System.StringComparer]::Ordinal)
if (Test-Path -LiteralPath $svgDirectory -PathType Container) {
    foreach ($file in Get-ChildItem -LiteralPath $svgDirectory -File) {
        $svgFiles[$file.Name] = $file
    }
}
$svgNamespace = 'http://www.w3.org/2000/svg'
$kvgNamespace = 'http://kanjivg.tagaini.net'
# DTD の既定属性や外部取得に頼らず、保存された SVG 自体を解析する。
$xmlSettings = [System.Xml.XmlReaderSettings]::new()
$xmlSettings.DtdProcessing = [System.Xml.DtdProcessing]::Ignore
$xmlSettings.XmlResolver = $null

# 文化庁「常用漢字表の音訓索引」で訓読みが掲げられていない字。
$noCommonKunyomi = '科画絵活汽京午工才算週線台地茶点電肉番毎万曜理'
$missingKanji = $svgPresent = $xmlErrors = $namespaceErrors = $pathErrors = 0
$onyomiErrors = $kunyomiErrors = $readingErrors = $wordErrors = $sentenceErrors = 0

foreach ($kanji in $assigned) {
    $item = $itemsByKanji[$kanji]
    if ($null -eq $item) {
        $missingKanji++
        $issues.Add("${kanji}：漢字データが未登録")
    }

    $onyomiInvalid = $item.onyomi -isnot [array] -or $item.onyomi.Count -eq 0 -or
        @($item.onyomi | Where-Object { $_ -isnot [string] -or $_ -cnotmatch '^[ァ-ヺー]+$' }).Count -gt 0
    $kunyomiInvalid = $item.kunyomi -isnot [array] -or
        (($item.kunyomi.Count -eq 0) -ne $noCommonKunyomi.Contains($kanji)) -or
        @($item.kunyomi | Where-Object { $_ -isnot [string] -or $_ -cnotmatch '^[ぁ-ゖ]+(-[ぁ-ゖ]+)?$' }).Count -gt 0
    if ($onyomiInvalid) {
        $onyomiErrors++
        $issues.Add("${kanji}：音読みが未登録または形式不正")
    }
    if ($kunyomiInvalid) {
        $kunyomiErrors++
        $issues.Add("${kanji}：訓読みが未登録、形式不正、または常用の訓読みの有無と不一致")
    }
    if ($onyomiInvalid -or $kunyomiInvalid) { $readingErrors++ }
    if ($item.words -isnot [array] -or @($item.words | Sort-Object -Unique).Count -ne 3 -or
        $item.words.Count -ne 3 -or
        @($item.words | Where-Object { $_ -isnot [string] -or !$_.Contains($kanji) }).Count -gt 0) {
        $wordErrors++
        $issues.Add("${kanji}：ことばが未登録、3つでない、重複、または対象漢字を含まない")
    }
    if ($item.exampleSentence -isnot [string] -or !$item.exampleSentence.Contains($kanji)) {
        $sentenceErrors++
        $issues.Add("${kanji}：例文が未登録または対象漢字を含まない")
    }

    $code = [int][char]$kanji
    $stem = '{0:x5}' -f $code
    $filename = "$stem.svg"
    $file = $svgFiles[$filename]
    if (!$file) {
        $similar = @($svgFiles.Keys | Where-Object { $_ -match ('^0*{0:x}\.svg$' -f $code) })
        $reason = if ($similar.Count) { "ファイル名不正 ($($similar -join ', '))" } else { 'ファイル不足' }
        $issues.Add("$kanji ($filename)：$reason")
        continue
    }
    $svgPresent++

    $reader = $null
    try {
        $reader = [System.Xml.XmlReader]::Create($file.FullName, $xmlSettings)
        $doc = [System.Xml.XmlDocument]::new()
        $doc.XmlResolver = $null
        $doc.Load($reader)
    } catch {
        $xmlErrors++
        $issues.Add("$kanji ($filename)：XML解析エラー $($_.Exception.GetBaseException().Message)")
        continue
    } finally {
        if ($null -ne $reader) { $reader.Dispose() }
    }

    $svg = $doc.DocumentElement
    $kvg = $svg.GetAttribute('kvg', 'http://www.w3.org/2000/xmlns/')
    $kvgAttributes = @($doc.SelectNodes('//@*') | Where-Object { $_.Prefix -ceq 'kvg' })
    if ($svg.LocalName -cne 'svg' -or $svg.NamespaceURI -cne $svgNamespace -or
        (($kvg -or $kvgAttributes.Count) -and $kvg -cne $kvgNamespace) -or
        @($kvgAttributes | Where-Object { $_.NamespaceURI -cne $kvgNamespace }).Count -gt 0) {
        $namespaceErrors++
        $issues.Add("$kanji ($filename)：SVGまたはKanjiVG名前空間が不正")
        continue
    }

    $namespaces = [System.Xml.XmlNamespaceManager]::new($doc.NameTable)
    $namespaces.AddNamespace('svg', $svgNamespace)
    $paths = $svg.SelectNodes(".//svg:g[@id='kvg:StrokePaths_$stem']//svg:path", $namespaces)
    if ($paths.Count -eq 0) {
        $pathErrors++
        $issues.Add("$kanji ($filename)：対応する書き順グループまたはpathがない")
        continue
    }
    for ($index = 0; $index -lt $paths.Count; $index++) {
        $stroke = $index + 1
        if ([string]::IsNullOrWhiteSpace($paths[$index].GetAttribute('d')) -or
            $paths[$index].GetAttribute('id') -cne "kvg:$stem-s$stroke") {
            $pathErrors++
            $issues.Add("$kanji ($filename)：第${stroke}画のpathの順序、ID、またはd属性が不正")
            break
        }
    }
}

$svgMissing = $assigned.Count - $svgPresent
$svgValid = $svgPresent - $xmlErrors - $namespaceErrors
$strokesValid = $svgValid - $pathErrors
Write-Output @(
    "登録漢字数 $($data.Count) / $($assigned.Count)"
    "漢字の重複 $duplicates 件、配当漢字の不足 $missingKanji 字"
    "SVG登録済み $svgPresent / $($assigned.Count)、不足・ファイル名不正 $svgMissing 字"
    "SVG正常解析 $svgValid / $($assigned.Count)、構文エラー $xmlErrors 字、名前空間エラー $namespaceErrors 字"
    "書き順データ登録済み $strokesValid / $($assigned.Count)、正常解析済みSVGのpath不足・不正 $pathErrors 字"
    "読み方登録済み $($assigned.Count - $readingErrors) / $($assigned.Count)、未登録・不正 $readingErrors 字（音 $onyomiErrors、訓 $kunyomiErrors）"
    "ことば登録済み $($assigned.Count - $wordErrors) / $($assigned.Count)、未登録・不正 $wordErrors 字"
    "例文登録済み $($assigned.Count - $sentenceErrors) / $($assigned.Count)、未登録・不正 $sentenceErrors 字"
    "不足・エラー $($issues.Count) 件"
)
if ($issues.Count -gt 0) {
    $issues | ForEach-Object { Write-Output "- $_" }
    exit 1
}
