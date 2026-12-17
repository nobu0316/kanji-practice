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
$missingKanji = $svgPresent = $svgMissing = $filenameErrors = $xmlErrors = $namespaceErrors = $pathErrors = 0
$readingMissing = $wordMissing = $sentenceMissing = 0
$onyomiErrors = $kunyomiErrors = $readingErrors = $wordErrors = $sentenceErrors = 0

foreach ($kanji in $assigned) {
    $item = $itemsByKanji[$kanji]
    if ($null -eq $item) {
        $missingKanji++
        $issues.Add("${kanji}：漢字データが未登録")
    }

    $onyomiMissing = $null -eq $item.onyomi
    $kunyomiMissing = $null -eq $item.kunyomi
    if ($onyomiMissing -or $kunyomiMissing) { $readingMissing++ }

    $onyomiInvalid = $item.onyomi -isnot [array] -or $item.onyomi.Count -eq 0 -or
        @($item.onyomi | Where-Object { $_ -isnot [string] -or $_ -cnotmatch '^[ァ-ヺー]+$' }).Count -gt 0
    $kunyomiInvalid = $item.kunyomi -isnot [array] -or
        (($item.kunyomi.Count -eq 0) -ne $noCommonKunyomi.Contains($kanji)) -or
        @($item.kunyomi | Where-Object { $_ -isnot [string] -or $_ -cnotmatch '^[ぁ-ゖ]+(-[ぁ-ゖ]+)?$' }).Count -gt 0
    if ($onyomiInvalid) {
        $onyomiErrors++
        $reason = if ($onyomiMissing) { '未登録' } else { '形式不正または空欄' }
        $issues.Add("${kanji}：音読みが$reason")
    }
    if ($kunyomiInvalid) {
        $kunyomiErrors++
        $reason = if ($kunyomiMissing) { '未登録' } else { '形式不正または常用の訓読みの有無と不一致' }
        $issues.Add("${kanji}：訓読みが$reason")
    }
    if ($onyomiInvalid -or $kunyomiInvalid) { $readingErrors++ }
    if ($null -eq $item.words -or ($item.words -is [array] -and $item.words.Count -eq 0)) {
        $wordMissing++
        $wordErrors++
        $issues.Add("${kanji}：ことばが未登録")
    } elseif ($item.words -isnot [array] -or @($item.words | Sort-Object -Unique).Count -ne 3 -or
        $item.words.Count -ne 3 -or
        @($item.words | Where-Object { $_ -isnot [string] -or !$_.Contains($kanji) }).Count -gt 0) {
        $wordErrors++
        $issues.Add("${kanji}：ことばの形式不正、3つでない、重複、または対象漢字を含まない")
    }
    if ($null -eq $item.exampleSentence -or
        ($item.exampleSentence -is [string] -and [string]::IsNullOrWhiteSpace($item.exampleSentence))) {
        $sentenceMissing++
        $sentenceErrors++
        $issues.Add("${kanji}：例文が未登録")
    } elseif ($item.exampleSentence -isnot [string] -or !$item.exampleSentence.Contains($kanji)) {
        $sentenceErrors++
        $issues.Add("${kanji}：例文の形式不正または対象漢字を含まない")
    }

    $code = [int][char]$kanji
    $stem = '{0:x5}' -f $code
    $filename = "$stem.svg"
    $file = $svgFiles[$filename]
    $similar = @($svgFiles.Keys | Where-Object {
        $_ -cne $filename -and $_ -match ('^0*{0:x}\.svg$' -f $code)
    })
    if ($similar.Count) {
        $filenameErrors++
        $issues.Add("$kanji ($filename)：ファイル名不正 ($($similar -join ', '))")
    }
    if (!$file) {
        $svgMissing++
        if (!$similar.Count) { $issues.Add("$kanji ($filename)：ファイル不足") }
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
    $xmlnsNamespace = 'http://www.w3.org/2000/xmlns/'
    $kvg = $svg.GetAttribute('kvg', $xmlnsNamespace)
    $kvgAttributes = @($doc.SelectNodes('//@*') | Where-Object { $_.Prefix -ceq 'kvg' })
    if ($svg.LocalName -cne 'svg' -or $svg.NamespaceURI -cne $svgNamespace -or
        (($kvg -or $kvgAttributes.Count) -and $kvg -cne $kvgNamespace) -or
        @($kvgAttributes | Where-Object { $_.NamespaceURI -cne $kvgNamespace }).Count -gt 0) {
        $namespaceErrors++
        $issues.Add("$kanji ($filename)：SVGまたはKanjiVG名前空間が不正")
        continue
    }
    $nestedKvgDeclarations = @($svg.SelectNodes('.//*') | Where-Object {
        $_.HasAttribute('kvg', $xmlnsNamespace)
    })
    if ($nestedKvgDeclarations.Count) {
        $namespaceErrors++
        $issues.Add("$kanji ($filename)：xmlns:kvg がルートと子要素で重複")
        continue
    }

    $namespaces = [System.Xml.XmlNamespaceManager]::new($doc.NameTable)
    $namespaces.AddNamespace('svg', $svgNamespace)
    $groups = $svg.SelectNodes("./svg:g[@id='kvg:StrokePaths_$stem']", $namespaces)
    if ($groups.Count -ne 1) {
        $pathErrors++
        $issues.Add("$kanji ($filename)：対応する書き順グループがない、または重複")
        continue
    }
    $paths = $groups[0].SelectNodes('.//svg:path', $namespaces)
    if ($paths.Count -eq 0) {
        $pathErrors++
        $issues.Add("$kanji ($filename)：書き順pathがない")
        continue
    }
    # SVG内の画番号と照合し、末尾のpathが欠けても検出する。
    $numbers = $svg.SelectNodes("./svg:g[@id='kvg:StrokeNumbers_$stem']/svg:text", $namespaces)
    if ($numbers.Count -ne $paths.Count) {
        $pathErrors++
        $issues.Add("$kanji ($filename)：画番号 ($($numbers.Count)) とpath ($($paths.Count)) の数が不一致")
        continue
    }
    for ($index = 0; $index -lt $paths.Count; $index++) {
        $stroke = $index + 1
        if ([string]::IsNullOrWhiteSpace($paths[$index].GetAttribute('d')) -or
            $paths[$index].GetAttribute('id') -cne "kvg:$stem-s$stroke" -or
            $numbers[$index].InnerText.Trim() -cne [string]$stroke) {
            $pathErrors++
            $issues.Add("$kanji ($filename)：第${stroke}画のpathのID・d属性、または画番号の順序が不正")
            break
        }
    }
}

$svgValid = $svgPresent - $xmlErrors - $namespaceErrors
$strokesValid = $svgValid - $pathErrors
Write-Output @(
    "登録漢字数 $($data.Count) / $($assigned.Count)"
    "漢字の重複 $duplicates 件、配当漢字の不足 $missingKanji 字"
    "SVG登録済み $svgPresent / $($assigned.Count)、正しい名前のSVGが不足 $svgMissing 字、ファイル名不正 $filenameErrors 字"
    "SVG正常解析 $svgValid / $($assigned.Count)、構文エラー $xmlErrors 字、名前空間エラー $namespaceErrors 字"
    "書き順データ登録済み $strokesValid / $($assigned.Count)、正常解析済みSVGのpath不足・不正 $pathErrors 字"
    "読み方登録済み $($assigned.Count - $readingErrors) / $($assigned.Count)、未登録 $readingMissing 字、未登録・不正の合計 $readingErrors 字（音 $onyomiErrors、訓 $kunyomiErrors）"
    "ことば登録済み $($assigned.Count - $wordErrors) / $($assigned.Count)、未登録 $wordMissing 字、形式不正 $($wordErrors - $wordMissing) 字"
    "例文登録済み $($assigned.Count - $sentenceErrors) / $($assigned.Count)、未登録 $sentenceMissing 字、形式不正 $($sentenceErrors - $sentenceMissing) 字"
    "不足・エラー $($issues.Count) 件"
)
if ($issues.Count -gt 0) {
    $issues | ForEach-Object { Write-Output "- $_" }
    exit 1
}
