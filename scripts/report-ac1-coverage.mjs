// AC1 子类型覆盖自检日志生成器：npm run check:ac1-coverage
// 只读 src/lib 的 mock 数据，不启动浏览器、不联网；输出 docs/checks/ac1-coverage.log。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildCoverage, REQUIRED_SUBTYPES } from '../src/lib/coverage.ts';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const outFile = path.join(root, 'docs', 'checks', 'ac1-coverage.log');

const report = buildCoverage('M-2001');
const lines = [];
const verdict = (pass) => (pass ? 'PASS' : 'FAIL');

lines.push('# AC1 子类型覆盖自检（机器生成，勿手改）');
lines.push('# 生成命令：npm run check:ac1-coverage（即 tsx scripts/report-ac1-coverage.mjs；tsx 已声明在 package.json 的 devDependencies，Node ≥18 均可跑）');
lines.push('# 数据源：src/lib/mockData.ts 的 EVENTS，会员 M-2001；子类型清单见 src/lib/coverage.ts 的 REQUIRED_SUBTYPES');
lines.push(`# 结论：${report.categoryTotal} 大类 · ${report.requiredSubtypeTotal} 子类型 · ${report.eventTotal} 条事件 · 每类每子类型 ≥2 条 —— ${verdict(report.ok)}`);
lines.push('');

lines.push('断言|检查项|期望|实测|结论');
lines.push(`断言|类别数|5|${report.categoryTotal}|${verdict(report.categoryTotal === 5)}`);
lines.push(`断言|需求点名子类型数|16|${report.requiredSubtypeTotal}|${verdict(report.requiredSubtypeTotal === 16)}`);
lines.push(`断言|数据中出现的子类型数（不得越界）|16|${report.subtypeTotal}|${verdict(report.subtypeTotal === 16)}`);
const thinCells = report.cells.filter((cell) => cell.eventIds.length < 2);
lines.push(`断言|每类每子类型至少 2 条事件|0 个不足 2 条的格子|${thinCells.length} 个不足 2 条的格子|${verdict(thinCells.length === 0)}`);
const thinCategories = report.perCategory.filter((row) => row.count < 2);
lines.push(`断言|每类事件 ≥2 条|0 个类不满足|${thinCategories.length} 个类不满足|${verdict(thinCategories.length === 0)}`);
lines.push(`断言|事件总数（16 子类型 × 2；首屏 8 条 / 每页 8 条）|32|${report.eventTotal}|${verdict(report.eventTotal === 32)}`);
lines.push('');

lines.push('类别|子类型数|事件数');
for (const row of report.perCategory) lines.push(`类别|${row.label}|${row.subtypes}|${row.count}`);
lines.push('');

lines.push('明细|类别|子类型|条数|事件 id');
for (const cell of report.cells) {
  lines.push(`明细|${cell.label}|${cell.subtype}|${cell.eventIds.length}|${cell.eventIds.join('、')}`);
}

if (report.issues.length > 0) {
  lines.push('');
  for (const issue of report.issues) lines.push(`问题|${issue}`);
}

lines.push('');
lines.push(`结果|${report.ok ? 'PASS' : 'FAIL'}|退出码 ${report.ok ? 0 : 1}`);

fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, `${lines.join('\n')}\n`, 'utf8');
console.log(lines.join('\n'));
console.log('');
console.log(`已写入 docs/checks/ac1-coverage.log（${Buffer.byteLength(lines.join('\n') + '\n', 'utf8')} 字节）`);
void REQUIRED_SUBTYPES;
process.exitCode = report.ok ? 0 : 1;
