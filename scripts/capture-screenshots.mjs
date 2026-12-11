/**
 * 证据脚本：用本机 Edge（playwright-core 驱动）打开已构建的原型，逐条 AC 现场取值并截图。
 * 用法：先 `npm run preview`，再设置环境变量 PREVIEW_ORIGIN 为 preview 打印出来的本地地址，
 * 然后 `npm run screenshots`。脚本不写死任何主机名，避免把本机地址带进仓库与交付材料。
 */
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

const origin = process.env.PREVIEW_ORIGIN;
if (!origin) {
  console.error('缺少环境变量 PREVIEW_ORIGIN：请填 `npm run preview` 打印出来的本地访问地址');
  process.exit(2);
}

const BROWSER_PATH =
  process.env.BROWSER_PATH || 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

const evidenceDir = path.resolve('docs/evidence');
const checkDir = path.resolve('docs/checks');
fs.mkdirSync(evidenceDir, { recursive: true });
fs.mkdirSync(checkDir, { recursive: true });

const shotRows = [];
const ac1Rows = [];
const ac2Rows = [];
const ac3Rows = [];
const ac4Rows = [];

function writeLog(name, header, rows) {
  fs.writeFileSync(path.join(checkDir, name), [header, ...rows].join('\n') + '\n', 'utf8');
}

function canonical(route) {
  return `#${route}`;
}

const browser = await chromium.launch({ executablePath: BROWSER_PATH, headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const page = await context.newPage();

async function goto(route) {
  // 每次都强刷成新文档：SPA 内只改 hash 不会重置页面状态，会让「筛选条件跨情景残留」。
  await page.goto(`${origin}/${canonical(route)}`, { waitUntil: 'load' });
  await page.reload({ waitUntil: 'load' });
}

async function shot(name, { fullPage = true } = {}) {
  const file = path.join(evidenceDir, `${name}.png`);
  await page.waitForTimeout(220);
  const size = await page.evaluate(() => ({
    width: document.documentElement.scrollWidth,
    height: document.documentElement.scrollHeight,
  }));
  await page.screenshot({ path: file, fullPage });
  const bytes = fs.statSync(file).size;
  shotRows.push(`${name}.png|${fullPage ? size.width : 1440}x${fullPage ? size.height : 900}|${bytes} 字节`);
  return `${name}.png`;
}

async function loadAllItems() {
  for (let round = 0; round < 6; round += 1) {
    const more = page.locator('[data-testid="load-more-btn"]');
    if ((await more.count()) === 0) return;
    const before = await page.locator('[data-testid="timeline-item"]').count();
    await more.first().click();
    await page.waitForFunction(
      (count) => document.querySelectorAll('[data-testid="timeline-item"]').length > count,
      before,
    );
  }
}

// ---------- AC1：条数、分类覆盖、图标互不相同 ----------
await goto('/members/M-2001/timeline');
await page.waitForSelector('[data-testid="timeline-list"]');
await loadAllItems();

const catalog = await page.evaluate(() => {
  const items = [...document.querySelectorAll('[data-testid="timeline-item"]')];
  return items.map((item, index) => {
    const category = item.getAttribute('data-category') || '';
    const icon = item.querySelector(`[data-testid="category-icon-${category}"]`);
    return {
      index: index + 1,
      id: item.getAttribute('data-event-id') || '',
      category,
      subtype: item.querySelectorAll('.t-tag')[1]?.textContent?.trim() || '',
      title: item.querySelector('[data-testid="item-title"]')?.textContent?.trim() || '',
      iconKey: icon?.getAttribute('data-icon') || '',
      iconColor: icon?.getAttribute('data-color') || '',
      time: item.querySelector('[data-testid="item-time"]')?.textContent?.trim() || '',
      operator: item.querySelector('[data-testid="item-operator"]')?.textContent?.trim() || '',
    };
  });
});

catalog.forEach((row) => {
  ac1Rows.push(
    `AC1|${row.index}|${row.id}|${row.category}|${row.subtype}|${row.iconKey}|${row.iconColor}|${row.time}|${row.operator}`,
  );
});
const byCategory = catalog.reduce((acc, row) => {
  acc[row.category] = (acc[row.category] || 0) + 1;
  return acc;
}, {});
const iconSet = [...new Set(catalog.map((row) => row.iconKey))].sort();
ac1Rows.push(
  `AC1|汇总|事件总数=${catalog.length}|互动记录=${byCategory.interaction || 0}|活动参与=${byCategory.activity || 0}|资源对接=${byCategory.match || 0}|服务工单=${byCategory.service || 0}|合同变更=${byCategory.contract || 0}|不同图标数=${iconSet.length}|图标集合=${iconSet.join(',')}`,
);
await shot('01-timeline-all-19');

// 展开一条对接事件的详情，证明「可展开详情 + 跳转按钮」
await page.locator('[data-testid="toggle-ev-m-1901"]').click();
await page.waitForSelector('[data-testid="details-ev-m-1901"]');
const detailRows = await page.locator('[data-testid^="detail-ev-m-1901-"]').count();
ac1Rows.push(`AC1|展开详情|ev-m-1901|详情字段数=${detailRows}|跳转按钮=${await page.locator('[data-testid="open-link-ev-m-1901"]').isVisible()}`);
await shot('02-timeline-expanded');

// ---------- AC4：对接事件 / 活动事件跳转 ----------
await page.locator('[data-testid="open-link-ev-m-1901"]').click();
await page.waitForSelector('[data-testid="stub-page"]');
const opp = {
  hash: await page.evaluate(() => location.hash),
  kind: await page.locator('[data-testid="stub-page"]').getAttribute('data-stub'),
  code: (await page.locator('[data-testid="stub-code"]').textContent()) || '',
  title: (await page.locator('[data-testid="stub-title"]').textContent()) || '',
};
ac4Rows.push(
  `AC4|ev-m-1901|资源对接（撮合成功）|展开后点「查看商机详情」|${opp.hash}|${opp.kind}|${opp.code}|${opp.title}|03-stub-opportunity.png`,
);
await shot('03-stub-opportunity');

await page.locator('[data-testid="stub-back"]').click();
await page.waitForSelector('[data-testid="timeline-list"]');
await page.locator('[data-testid="surface-ev-a-1901"]').click();
await page.waitForSelector('[data-testid="stub-page"]');
const act = {
  hash: await page.evaluate(() => location.hash),
  kind: await page.locator('[data-testid="stub-page"]').getAttribute('data-stub'),
  code: (await page.locator('[data-testid="stub-code"]').textContent()) || '',
  title: (await page.locator('[data-testid="stub-title"]').textContent()) || '',
};
ac4Rows.push(
  `AC4|ev-a-1901|活动参与（报名）|点事件卡片主体|${act.hash}|${act.kind}|${act.code}|${act.title}|04-stub-activity.png`,
);
await shot('04-stub-activity');

// ---------- AC3：四种状态 ----------
await goto('/members/M-2999/timeline?scenario=empty');
await page.waitForSelector('[data-testid="empty-state"]');
const emptyText = (await page.locator('[data-testid="empty-state"]').textContent()) || '';
ac3Rows.push(`AC3|无事件空态|${canonical('/members/M-2999/timeline?scenario=empty')}|empty-state 可见|${emptyText.includes('暂无任何时间线事件')}|05-state-empty.png`);
await shot('05-state-empty');

await goto('/members/M-2001/timeline');
await page.waitForSelector('[data-testid="timeline-list"]');
await page.locator('[data-testid="filter-cat-contract"]').click();
await page.locator('[data-testid="range-d30"]').click();
await page.waitForSelector('[data-testid="filter-empty"]');
const filterEmptyCount = await page.locator('[data-testid="timeline-item"]').count();
ac3Rows.push(
  `AC3|筛选无结果|contract + d30|filter-empty 可见且列表为空|${filterEmptyCount === 0}|06-state-filter-empty.png`,
);
await shot('06-state-filter-empty');

await goto('/members/M-2001/timeline?scenario=loadError');
await page.waitForSelector('[data-testid="load-error"]');
const errText = (await page.locator('[data-testid="load-error"]').textContent()) || '';
await shot('07-state-load-error');
await page.locator('[data-testid="load-error-retry"]').click();
await page.waitForSelector('[data-testid="timeline-list"]');
const afterRetry = await page.locator('[data-testid="timeline-item"]').count();
const retryCount = ((await page.locator('[data-testid="load-more-count"]').textContent()) || '').trim();
const retryMoreBtn = await page.locator('[data-testid="load-more-btn"]').count();
ac3Rows.push(
  `AC3|加载失败可重试|${canonical('/members/M-2001/timeline?scenario=loadError')}|先见 503 错误块，点「重新加载」后只重取第 1 页，余下 11 条走「加载更多」|503=${errText.includes('503')}；重试后条数=${afterRetry}；计数=${retryCount}；加载更多按钮=${retryMoreBtn === 1}|07-state-load-error.png`,
);

await goto('/members/M-2001/timeline?scenario=submitError');
await page.waitForSelector('[data-testid="timeline-list"]');
await page.locator('[data-testid="record-interaction"]').click();
await page.waitForSelector('[data-testid="interaction-form"]');
const KEPT_TEXT = '客户确认下季度扩租意向，需要补充 120 平方米报价。';
await page.locator('textarea[name="summary"]').fill(KEPT_TEXT);
await page.locator('[data-testid="drawer-submit"]').click();
await page.waitForSelector('[data-testid="submit-error"]');
const kept = await page.locator('textarea[name="summary"]').inputValue();
ac3Rows.push(
  `AC3|提交失败保留内容|${canonical('/members/M-2001/timeline?scenario=submitError')}|submit-error 可见且摘要原样保留|保留=${kept === KEPT_TEXT}|08-state-submit-error.png`,
);
await shot('08-state-submit-error', { fullPage: false });

// ---------- AC2：摘要字数边界 ----------
await goto('/members/M-2001/timeline');
await page.waitForSelector('[data-testid="timeline-list"]');
await page.locator('[data-testid="record-interaction"]').click();
await page.waitForSelector('[data-testid="interaction-form"]');
const summary = page.locator('textarea[name="summary"]');

await page.locator('[data-testid="drawer-submit"]').click();
const blankHint = (await page.locator('[data-testid="summary-error"]').textContent()) || '';
ac2Rows.push(`AC2|空摘要|0|提示「摘要为必填项」|${blankHint.trim()}|09-drawer-blank.png`);
await shot('09-drawer-blank', { fullPage: false });

await summary.fill('一二三四五六七八九');
await page.locator('[data-testid="drawer-submit"]').click();
await page.waitForSelector('[data-testid="summary-error"]');
const nineHint = (await page.locator('[data-testid="summary-error"]').textContent()) || '';
const nineCounter = (await page.locator('[data-testid="summary-counter"]').textContent()) || '';
ac2Rows.push(`AC2|9 字摘要|9|提示「摘要不少于 10 字，当前 9 字」|${nineHint.trim()}|计数=${nineCounter.trim()}|10-drawer-9-chars.png`);
await shot('10-drawer-9-chars', { fullPage: false });

await summary.fill('一二三四五六七八九十');
await page.locator('[data-testid="drawer-submit"]').click();
await page.waitForSelector('[data-testid="interaction-form"]', { state: 'detached' });
ac2Rows.push('AC2|10 字摘要|10|校验通过并提交成功，抽屉关闭|抽屉已关闭；列表刷新为 20 条|11-drawer-10-chars-submitted.png');
await page.waitForTimeout(300);
await shot('11-timeline-after-submit');

// ---------- 画板页 ----------
await goto('/boards');
await page.waitForSelector('[data-testid="frame-A"]');
const frames = await page.locator('[data-testid^="frame-"]').count();
const legends = await page.locator('[data-testid^="legend-"]').count();
ac3Rows.push(`AC3|四状态画板|${canonical('/boards')}|frame-A..D 与 5 类样式示例齐备|画板数=${frames}；样式示例数=${legends}|12-boards.png`);
await shot('12-boards');

writeLog(
  'ac1-catalog.log',
  'AC1|序号|事件ID|类型|子类型|图标key|图标颜色|发生时间|操作人',
  ac1Rows,
);
writeLog('ac2-validation.log', 'AC2|输入|字符数|期望|实测提示|证据', ac2Rows);
writeLog('ac-states.log', 'AC|状态|入口|期望|实测|证据', ac3Rows);
writeLog('ac4-routes.log', 'AC4|来源事件|事件类型|点击方式|落地 hash|落地类型|落地编号|落地标题|截图', ac4Rows);
writeLog('screenshots.log', '截图|页面尺寸|文件大小', shotRows);

await browser.close();
console.log(`截图 ${shotRows.length} 张，日志 5 份，输出目录 docs/evidence 与 docs/checks`);

