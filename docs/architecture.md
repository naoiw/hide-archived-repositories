# 設計

Manifest V3の静的Content Scriptをgithub.comに登録。追加権限はstorageのみ。Service Workerなし。

- detector.ts：URLで対象画面を限定し、リポジトリカード内の専用ラベルとリポジトリリンクを照合。曖昧な状態は無変更。
- observer.ts：初回走査とMutationObserver（childList、characterData、限定属性）。requestAnimationFrameで変更をまとめて再走査し、専用属性を付与・解除。自身が変更する属性は監視対象外。Turboイベントとpopstateも監視。
- style.css：専用属性でopacity/displayを変更。GitHub既存のクラスや個別styleを上書きしない。
- popup：設定UI。storage変更イベントで開いているタブへ即時反映。
- esbuild：Content Scriptとpopupを独立IIFEとして出力。manifest、CSS、HTMLをコピー、PNGアイコンを生成。
- テスト：jsdomの模擬DOMを用いた検出、動的変更、設定切り替えの検証。実サイトのE2E検証とは区別する。
