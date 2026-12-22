# 发布清单

## 1. 发版

1. 确认 `main` 工作区干净、CI 通过。
2. 运行 `node scripts/release.mjs <x.y.z>`。它会更新 `package.json`、`README.md`、`CHANGELOG.md` 和 `dsh-market-catalog.json`，跑测试，然后提交并打 `v<版本>` tag 推送。
   - 没有 git push 权限时可加 `--no-push`，再手动推送 `main` 和 tag。
   - 预发布版使用 `--prerelease`；`--dry-run` 只预览。
3. 等 GitHub Actions 的 **GitHub Release** 工作流完成（它会发布 npm 并创建 Release 附件）。

## 2. 发版后收尾

```sh
node scripts/release-followup.mjs
```

- 自动把本仓库完整开发源（代码、脚本、测试、工作流和文档）同步到同级的 `../dsh-composer-beam` DSH 开发副本；不会删除副本里的额外文件。
- 检查 npm `latest`、GitHub Release、awesome-dsh-plugin PR/页面、dsh-plugin.org issue/页面。
- 选项：`--dry-run`、`--no-local`、`--local-dir <目录>`、`--no-network`。
- npm 刚发布时可能显示“正在处理”，等几十秒再运行一次即可。

## 3. 插件市场

- **awesome-dsh-plugin**：条目的 `tarball` 使用 `releases/latest/download/dsh-composer-beam.tgz` 稳定别名，发布新版不需要改版本字段。只有介绍/功能文案变化时，才更新 `data/plugins/BOlantha__dsh-composer-beam.yml` 的 PR。
- **dsh-plugin.org**：由仓库的 `dsh-plugin` topic、README 收录声明和提交流程收录，不能自行上架。已提交后等待自动扫描；若 issue 仍开放，可补一条当前版本链接。
