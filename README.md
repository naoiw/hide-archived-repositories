# Hide Archived Repositories

GitHubのアーカイブ済みリポジトリを半透明化・非表示にする非公式Chrome拡張機能です。

## インストール

1. [Releases](https://github.com/naoiw/hide-archived-repositories/releases) からビルド済みZIPを取得（初回リリース前は未公開）。
2. ZIPを展開し、Chromeで `chrome://extensions/` を開く。
3. デベロッパーモードを有効にし、「パッケージ化されていない拡張機能を読み込む」で展開した `dist/` を指定。
4. 開いているGitHubのタブを再読み込みする。

利用時はNode.js、pnpm、外部サービス、APIキー不要です。更新時は同じフォルダの内容を新版で置き換え、拡張機能とGitHubのタブを再読み込みします。自動更新はありません。

## 機能

- 個人プロフィールのRepositoriesタブ、OrganizationのRepositories一覧、リポジトリ検索結果を対象とする。
- 初期状態は半透明（30%）。ポップアップで非表示、有効/無効、不透明度（10–90%、5%刻み）、ホバー時の復元を変更可能。
- キーボードフォーカス時は半透明を解除。設定は端末内に保存し、開いている対象ページにも反映。
- MutationObserverでDOM更新を検知し、定期ポーリングしない。

GitHubのDOMに依存します。判定できない要素には適用しません。検索結果などでアーカイブ状態が明示されていない場合は検出できません。各画面での実ブラウザ動作確認は別途必要です。

## 開発

Node.js 26以上、pnpm 10。TypeScript + CSS + esbuild、Manifest V3。Reactやバックエンドは不要。

```sh
pnpm install --frozen-lockfile
pnpm verify
pnpm dev
```

`pnpm build` で `dist/` を生成、`pnpm typecheck` と `pnpm test` で個別検証。開発中はChromeの拡張機能とGitHubタブを再読み込みします。manifestやpackageのバージョン変更時はビルドを再起動してください。

- [仕様](docs/specification.md)
- [設計](docs/architecture.md)
- [リリース手順](docs/release.md)

発想の参考：[GitHubのアーカイブ済みのリポジトリを目立たなくするUser Script](https://zenn.dev/eduidl/articles/hide-archived-repository)。実装は独自のManifest V3拡張機能です。
