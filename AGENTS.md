# Repository guidelines

- Node.js 26以上、pnpm。lockfileを維持し、CIはfrozen-lockfile。
- TypeScript strict、Manifest V3。依存追加は必要最小限。
- GitHub DOMの検出はdetectorに集約し、MutationObserverを用いる。定期ポーリング禁止。
- GitHub APIや外部通信、不要な権限を追加しない。
- 変更時は関連テスト、README、docsを更新する。pnpm verifyで検証する。
- distは生成物でありコミットしない。
- mainは安定版、developは開発版。正式公開はmain上のバージョンタグから行う。
