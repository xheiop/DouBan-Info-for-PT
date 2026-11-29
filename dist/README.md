# dist/

这里的 `douban-info-for-pt.user.js` 只是给老版本用户过渡用的，**不要修改，也不要提交构建产物到这里**。

- 1.11.2 及更早版本的 `@updateURL` 指向 `raw/main/dist/douban-info-for-pt.user.js`。
- 新版本改从 GitHub Release 分发（`releases/latest/download/douban-info-for-pt.user.js`）。
  `scripts/release.js` 在第一次按新流程发版时，会把带新更新地址的版本写到这里一次；
  老用户更新到它之后就改从 Release 更新，这个文件之后不再变动。
- 本地构建输出在 `build/`（已 gitignore），CI 会拒绝修改 `dist/` 的 PR。
