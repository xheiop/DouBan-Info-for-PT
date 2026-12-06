// 从 CHANGELOG.md 取出某个版本的内容作为 Release 说明（去掉版本标题行）。
// 发版 workflow 调用：node scripts/release-notes.js 1.12.0
const fs = require('fs');
const path = require('path');

const CHANGELOG_PATH = path.resolve(__dirname, '../CHANGELOG.md');

const getReleaseNotes = (version, changelog = fs.readFileSync(CHANGELOG_PATH, 'utf-8')) => {
  const lines = changelog.split('\n');
  const isHeading = (line) => /^#{1,2} \[?\d+\.\d+\.\d+/.test(line);
  const escaped = version.replace(/\./g, '\\.');
  const start = lines.findIndex(line => isHeading(line) && new RegExp(`^#{1,2} \\[?${escaped}\\]?[\\s(]`).test(line));
  if (start === -1) {
    throw new Error(`CHANGELOG.md 里没有 ${version} 的条目`);
  }
  const next = lines.findIndex((line, index) => index > start && isHeading(line));
  return lines.slice(start + 1, next === -1 ? lines.length : next).join('\n').trim();
};

if (require.main === module) {
  const version = process.argv[2];
  if (!version) {
    console.error('用法：node scripts/release-notes.js <version>');
    process.exit(1);
  }
  process.stdout.write(`${getReleaseNotes(version)}\n`);
}

module.exports = { getReleaseNotes };
