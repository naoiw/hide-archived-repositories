# 仕様

- 対象：デスクトップChrome、github.comの個人Repositoriesタブ、Organization repositories、repository search（対応DOMのみ）。
- アーカイブ済み：半透明（初期30%）または非表示。通常リポジトリの表示は変更しない。
- 設定：有効、モード、不透明度（10–90%、5%刻み）、ホバー復元。キーボードフォーカス時は常に復元。初期設定復元ボタンあり。
- データ：chrome.storage.localの設定のみ。外部通信、API、認証情報の読み取り・収集なし。
- 対象外：GitHub Enterprise Server、Firefox、Chrome Web Store、アーカイブ操作そのもの。
- GitHubがラベルを表示しない場合や未知のHTML構造では無変更。現行実画面で検証し、必要に応じて検出を改善する。

Organization一覧では組織名と一致するリポジトリリンクを照合し、リスト項目・Primer系のラベル・繰り返しカード構造に対応する。個人一覧は従来の検出を維持する。実際のGitHub DOMでの再確認が必要。
