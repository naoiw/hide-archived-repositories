# リリース

mainは安定版、developは開発版、featureブランチは個別作業。PRで変更をレビューする。

CIはmain/developのpushとPRで型検査・テスト・ビルドを行い、distをArtifactとして保存する。distはGit管理しない。

正式リリースはmainに含まれるコミットへのバージョンタグpushで行う。package.json、manifest.jsonのversionを同じ3部形式に更新し、CI確認後にタグを付与する。

```sh
git checkout main
git pull --ff-only
git tag v1.0.0
git push origin v1.0.0
```

release.ymlはタグとversionの一致、mainへの包含を確認し、検証・ビルド後にdist入りZIPをGitHub Releasesへ公開する。初回リリース前にChromeの実サイトで個人一覧、組織一覧、検索結果、ページ遷移、両テーマ、設定反映を確認する。

## タグと配布ZIPの注意

タグを付ける前に、mainに反映済みのpackage.jsonとmanifest.jsonがタグのバージョンと一致することを確認する。GitHubが自動生成するSource code (zip)にはdistが含まれない。ReleasesのAssetsから `hide-archived-repositories-v1.0.0.zip` などのビルド済みZIPを取得する。

未公開のリリースでタグを誤って作成した場合のみ、バージョン修正をmainにマージした後、既存タグをローカル・リモートから削除して作成し直す。公開済みタグは原則変更せず、新しいバージョンを発行する。
