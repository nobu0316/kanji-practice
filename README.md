# かきじゅんれんしゅう

## 使用データについて

このアプリでは、漢字の書き順表示に KanjiVG のデータを使用しています。

KanjiVG  
Copyright © 2009-2026 Ulrich Apel  
Licensed under Creative Commons Attribution-Share Alike 3.0  
https://kanjivg.tagaini.net/  
https://creativecommons.org/licenses/by-sa/3.0/

SVGの取得元は [KanjiVGの公式リポジトリ](https://github.com/KanjiVG/kanjivg) です。
`kanjivg/` のファイル名は漢字のUnicodeコードポイントを小文字5桁の16進数にしたものです。既存の160ファイルには、ルートの `<svg>` に `xmlns:kvg="http://kanjivg.tagaini.net"` が明示されています。今回の更新ではSVGの追加・変更はありません。

## 小学2年生のデータ

配当漢字は[文部科学省の学年別漢字配当表（比較対照表の43ページ）](https://www.mext.go.jp/content/1384661_4_1_1.pdf#page=43)と照合しています。読みは[文化庁の常用漢字表の音訓索引](https://www.bunka.go.jp/kokugo_nihongo/sisaku/joho/joho/kijun/naikaku/kanji/joyokanjisakuin/index.html)を参照し、低学年で使いやすい代表的なものを掲載しています。

`kanji-data.js` では `null` が未登録、空の配列 `[]` が常用漢字表にその種類の読みがないことを表します。訓読みが常用漢字表にない23字の詳細画面には「常用の読みなし」と表示します。

## データの検証

Node.js と PowerShell（Windows PowerShell 5.1 以上、または PowerShell 7）が入った環境で、アプリのフォルダーから実行します。

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\validate-grade2.ps1
```

PowerShell 7 では `pwsh -NoProfile -File ./scripts/validate-grade2.ps1` でも実行できます。配当漢字、SVGのファイル名・XML・名前空間・書き順path、読み方・ことば・例文を確認します。不足や不正があれば対象漢字と原因を表示し、終了コード `1` を返します。

## GitHub Pagesへの反映

今回の公開用変更は `index.html`、`kanji-data.js`、`script.js` です。既存の公開元で同じ相対パスのファイルを更新してください。`README.md` と `scripts/validate-grade2.ps1` はリポジトリに含めると、更新内容の確認と再検証に使えます。

`index.html` のCSS・JSのキャッシュ用バージョンは `20261213-01`、SVGの読み込みURLに使うバージョンは `2026-12-13-01` です。公開後は、スマホで画・園・春などの詳細を開き、書き順の再生と番号、音読み・訓読み、ことば・例文を確認してください。
