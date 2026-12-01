# リリース

mainは安定版、developは開発版、featureブランチは個別作業。PRで変更をレビューする。

CIはmain/developのpushとPRで型検査・テスト・ビルドを行い、distをArtifactとして保存する。distはGit管理しない。

正式リリースはmainに含まれるコミットへのバージョンタグpushで行う。package.json、manifest.jsonのversionを同じ3部形式に更新し、CI確認後にタグを付与する。

```sh
git checkout main
git pull --ff-only
git tag v0.1.0
git push origin v0.1.0
```

release.ymlはタグとversionの一致、mainへの包含を確認し、検証・ビルド後にdist入りZIPをGitHub Releasesへ公開する。初回リリース前にChromeの実サイトで個人一覧、組織一覧、検索結果、ページ遷移、両テーマ、設定反映を確認する。
