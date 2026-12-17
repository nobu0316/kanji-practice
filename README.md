# かきじゅんれんしゅう

## 使用データについて

このアプリでは、漢字の書き順表示に KanjiVG のデータを使用しています。

KanjiVG  
Copyright © 2009-2026 Ulrich Apel  
Licensed under Creative Commons Attribution-Share Alike 3.0  
https://kanjivg.tagaini.net/  
https://creativecommons.org/licenses/by-sa/3.0/

SVGの取得元は [KanjiVGの公式リポジトリ](https://github.com/KanjiVG/kanjivg) です。
`kanjivg/` のファイル名は漢字のUnicodeコードポイントを小文字5桁の16進数にしたものです。収録済みの160ファイルでは、ブラウザがDTDの既定属性に頼らずXMLを解析できるよう、ルートの `<svg>` に `xmlns:kvg="http://kanjivg.tagaini.net"` を明示しています。全160字・1,318画の `path` の `d` 属性と描画順序をKanjiVG公式データと照合しました。今回のSVG差分は0件です。

## 小学2年生のデータ

配当漢字は[文部科学省の学年別漢字配当表（比較対照表の43ページ）](https://www.mext.go.jp/content/1384661_4_1_1.pdf#page=43)と照合しています。読みは[文化庁の常用漢字表の音訓索引](https://www.bunka.go.jp/kokugo_nihongo/sisaku/joho/joho/kijun/naikaku/kanji/joyokanjisakuin/index.html)を参照し、低学年で使いやすい代表的なものを掲載しています。

`kanji-data.js` では `null` が未登録、空の配列 `[]` が常用漢字表にその種類の読みがないことを表します。訓読みが常用漢字表にない23字の詳細画面には「常用の読みなし」と表示します。全160字の登録済みの音訓を文化庁の索引と照合しました。

## データの検証

Node.js と PowerShell（Windows PowerShell 5.1 以上、または PowerShell 7）が入った環境で、アプリのフォルダーから実行します。

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\validate-grade2.ps1
```

PowerShell 7 では `pwsh -NoProfile -File ./scripts/validate-grade2.ps1` でも実行できます。配当漢字、SVGのファイル名・XML・名前空間・書き順path、読み方・ことば・例文を確認します。SVG内の画番号とpathの数も照合します。不足や不正があれば対象漢字と原因を表示し、終了コード `1` を返します。

## GitHub Pagesへの反映

今回の公開用変更は `index.html` と `script.js` です。GitHubリポジトリの **Settings → Pages** にある公開元で、同じ相対パスのファイルを更新してください。`README.md` と `scripts/validate-grade2.ps1` もリポジトリに含めると、更新内容の確認と再検証に使えます。

公開元には `index.html` と同じ階層に `style.css`、`kanji-data.js`、`script.js`、`kanjivg/` が必要です。公開元の `kanji-data.js` が古い場合は、このフォルダーの検証済みファイルで更新してください。SVGが欠けている場合は、このフォルダーの `kanjivg/` から不足分を同じファイル名でGitの管理対象に加えてください。`index.html` のCSS・JSと、`script.js` のSVG読み込みURLは、キャッシュ用バージョン `20261217-01` を使用します。

公開後はPixel 8aで画・園・春などの詳細を開き、書き順の再生と番号、音読み・訓読み、ことば・例文を確認してください。SVGの取得に失敗した場合は、「詳細」で読み込みURLとHTTPステータス、解析時のエラーを確認できます。
