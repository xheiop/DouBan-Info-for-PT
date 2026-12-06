// 本地发版：改版本号、生成 changelog、提交、打 tag 并推送。
// 构建与创建 GitHub Release 由推送 tag 触发的 .github/workflows/release.yml 完成，
// 产物作为 Release 附件分发，不再提交进仓库
const fs = require('fs');
const path = require('path');
const chalk = require('chalk');
const bump = require('@jsdevtools/version-bump-prompt');
const execa = require('execa');
const ora = require('ora');

const CURRENT_BRANCH = 'main';
const ROOT = path.resolve(__dirname, '..');
// 旧版本的 @updateURL 指向 main 分支上的这个文件。最后提交一次带新更新地址的版本，
// 老用户更新到它之后就改从 GitHub Release 更新，之后这个文件不再变动
const LEGACY_SCRIPT = path.join(ROOT, 'dist/douban-info-for-pt.user.js');
const BUILT_SCRIPT = path.join(ROOT, 'build/douban-info-for-pt.user.js');
const log = console.log;

const fail = (message) => {
  log(chalk.red('ERR!'), message);
  process.exit(1);
};
const checkBranch = () => {
  const branch = execa.sync('git', ['branch', '--show-current']).stdout;
  if (branch !== CURRENT_BRANCH) {
    fail(`请先切换到「${CURRENT_BRANCH}」分支再进行发布操作`);
  }
};
const checkGitTreeClean = () => {
  const { stdout } = execa.sync('git', ['status', '--porcelain']);
  if (stdout) {
    log(chalk.red('ERR!'), 'Git working directory is not clean.');
    stdout.split('\n').forEach(info => log(chalk.red('ERR!'), info.trim()));
    process.exit(1);
  }
};
// dist/ 里的老文件还指向 raw/main/dist 时，本次发版需要顺带更新它（只会发生一次）
const needsLegacyBridge = () => fs.existsSync(LEGACY_SCRIPT) &&
  /@updateURL\s+\S*\/raw\/main\/dist\//.test(fs.readFileSync(LEGACY_SCRIPT, 'utf-8'));

checkBranch();
checkGitTreeClean();
// 先在本地跑一遍检查，免得推了 tag 才在 CI 上失败
execa.sync('pnpm', ['lint'], { stdio: 'inherit' });
execa.sync('pnpm', ['typecheck'], { stdio: 'inherit' });
execa.sync('pnpm', ['test'], { stdio: 'inherit' });
bump({
  commit: false,
  tag: false,
  push: false,
}).then(({ newVersion }) => {
  const spinner = ora({ text: '📝 生成 changelog...', color: 'blue' }).start();
  try {
    execa.sync('pnpm', ['changelog']);
    const files = ['package.json', 'CHANGELOG.md'];
    if (needsLegacyBridge()) {
      spinner.text = '📦 更新 dist/ 下给老版本用户过渡的脚本...';
      execa.sync('pnpm', ['build']);
      fs.copyFileSync(BUILT_SCRIPT, LEGACY_SCRIPT);
      files.push(path.relative(ROOT, LEGACY_SCRIPT));
    }
    spinner.text = '🔨 提交代码...';
    spinner.color = 'green';
    execa.sync('git', ['add', ...files]);
    execa.sync('git', ['commit', '-m', `chore(release): ${newVersion}`]);
    execa.sync('git', ['pull', '--rebase']);
    execa.sync('git', ['push']);
    // 沿用已有的不带 v 前缀的 tag 格式，tag 打在 rebase 之后的 release commit 上
    spinner.text = '🏷  推送 tag...';
    execa.sync('git', ['tag', newVersion]);
    execa.sync('git', ['push', 'origin', newVersion]);
    spinner.succeed(`🎉 ${newVersion} 已推送，GitHub Actions 会构建并发布 Release`);
    log('   https://github.com/techmovie/DouBan-Info-for-PT/actions/workflows/release.yml');
  } catch (error) {
    spinner.fail(`${newVersion} 发布失败`);
    fail(error.shortMessage || error.message);
  }
});
