/**
 * AC4 录屏取证脚本：真实浏览器 + 真实鼠标事件走完两条跳转路径，并用 ffmpeg 抓取浏览器窗口
 * （含地址栏，跳转后的 hash 路由可以直接看到），最后合成 GIF。
 *
 * 用法：
 *   1) 另开终端执行 `npm run preview`，记下打印出的本地访问地址
 *   2) PowerShell: $env:PREVIEW_ORIGIN='<第 1 步的地址>'
 *   3) node scripts/record-ac4-clicks.mjs
 *
 * 可选环境变量：
 *   BROWSER_PATH      浏览器可执行文件（默认本机 Edge）
 *   FFMPEG_PATH       ffmpeg 可执行文件（默认从 PATH 查找）
 *   RECORD_KEEP_MP4=1 保留中间 mp4（默认只保留 GIF）
 *
 * 环境要求：Windows + 可交互桌面 + ffmpeg（gdigrab 采集）+ 本机 Edge。
 * 脚本只驱动本机浏览器访问本地静态预览，不连接任何外部网络与后端。
 */
import { spawn } from 'node:child_process';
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
const FFMPEG = process.env.FFMPEG_PATH || 'ffmpeg';

const evidenceDir = path.resolve('docs/evidence');
const checkDir = path.resolve('docs/checks');
const workDir = path.resolve('docs/checks/.record-work');
for (const dir of [evidenceDir, checkDir, workDir]) fs.mkdirSync(dir, { recursive: true });

const gifFile = path.join(evidenceDir, '13-ac4-clickthrough.gif');
const mp4File = path.join(workDir, 'ac4-clickthrough.mp4');
const logFile = path.join(checkDir, 'ac4-recording.log');

const steps = [];
let flowOk = false;
function step(name, expected, observed) {
  steps.push({ name, expected, observed });
  console.log(`[step] ${name} | 期望 ${expected} | 实测 ${observed}`);
}

function routeOf(hash) {
  // 只记录 hash 路由，不把本机预览地址写进仓库日志。
  const index = hash.indexOf('#');
  return index >= 0 ? hash.slice(index) : hash;
}

const browser = await chromium.launch({
  executablePath: BROWSER_PATH,
  headless: false,
  args: ['--window-position=0,0', '--window-size=1300,880'],
});
const context = await browser.newContext({ viewport: null });
const page = await context.newPage();

// 录制辅助层：跟随指针的高亮圆环 + 按下时的点击波纹，只由本脚本注入，产品代码不含该层。
await page.addInitScript(() => {
  document.addEventListener('DOMContentLoaded', () => {
    const ring = document.createElement('div');
    ring.setAttribute('data-recording-overlay', 'cursor');
    ring.style.cssText = [
      'position:fixed', 'left:0', 'top:0', 'width:17px', 'height:17px',
      'border:2px solid #d54941', 'border-radius:50%', 'background:rgba(213,73,65,.22)',
      'box-shadow:0 0 0 1px rgba(255,255,255,.85)', 'pointer-events:none',
      'z-index:2147483647', 'transform:translate(-50%,-50%)',
      'transition:left .06s linear,top .06s linear',
    ].join(';');
    document.body.appendChild(ring);
    const move = (event) => {
      ring.style.left = `${event.clientX}px`;
      ring.style.top = `${event.clientY}px`;
    };
    window.addEventListener('mousemove', move, true);
    window.addEventListener('mousedown', (event) => {
      move(event);
      const ripple = document.createElement('div');
      ripple.style.cssText = [
        'position:fixed', `left:${event.clientX}px`, `top:${event.clientY}px`, 'width:14px', 'height:14px',
        'border:2px solid #d54941', 'border-radius:50%', 'pointer-events:none',
        'z-index:2147483647', 'transform:translate(-50%,-50%) scale(1)', 'opacity:.95',
        'transition:transform .38s ease-out,opacity .38s ease-out',
      ].join(';');
      document.body.appendChild(ripple);
      requestAnimationFrame(() => {
        ripple.style.transform = 'translate(-50%,-50%) scale(3.2)';
        ripple.style.opacity = '0';
      });
      setTimeout(() => ripple.remove(), 520);
    }, true);
  });
});

await page.goto(`${origin}/#/members/M-2001/timeline`, { waitUntil: 'load' });
await page.waitForSelector('[data-testid="timeline-item"]');
await page.waitForTimeout(400);

const cdp = await context.newCDPSession(page);
const { bounds } = await cdp.send('Browser.getWindowForTarget');
const dpr = await page.evaluate(() => devicePixelRatio);
const rect = {
  x: Math.round(bounds.left * dpr),
  y: Math.round(bounds.top * dpr),
  width: Math.floor((bounds.width * dpr) / 2) * 2,
  height: Math.floor((bounds.height * dpr) / 2) * 2,
};
const captureArgs = [
  '-hide_banner', '-loglevel', 'error', '-y',
  '-f', 'gdigrab', '-framerate', '15', '-draw_mouse', '0',
  '-offset_x', String(rect.x), '-offset_y', String(rect.y),
  '-video_size', `${rect.width}x${rect.height}`, '-i', 'desktop',
  '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p',
  mp4File,
];
console.log(`[record] window=${bounds.width}x${bounds.height} dpr=${dpr} capture=${rect.width}x${rect.height}@(${rect.x},${rect.y})`);

const ffmpeg = spawn(FFMPEG, captureArgs, { stdio: ['pipe', 'ignore', 'pipe'] });
let ffmpegStderr = '';
ffmpeg.stderr.on('data', (chunk) => { ffmpegStderr += chunk.toString(); });
const ffmpegExit = new Promise((resolve) => ffmpeg.on('close', (code, signal) => resolve({ code, signal })));
await page.waitForTimeout(700);

async function moveTo(locator) {
  const box = await locator.boundingBox();
  if (!box) throw new Error('目标不可见，无法定位指针');
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 14 });
  await page.waitForTimeout(420);
  return box;
}
async function clickAt(locator) {
  const box = await moveTo(locator);
  await page.mouse.down();
  await page.waitForTimeout(130);
  await page.mouse.up();
  await page.waitForTimeout(160);
  return box;
}

try {
  // 0. 起始画面：时间线（前三条即本单两条目标事件所在区域）
  await page.waitForTimeout(1100);
  const startCount = await page.locator('[data-testid="timeline-item"]').count();
  step('起始时间线', '时间线已渲染且含「报名…」「与云栖材料完成首批撮合」两条事件',
    `首屏事件卡片 ${startCount} 条，第 2 条为${await page.locator('[data-testid="item-title"]').nth(1).innerText()}，第 3 条为${await page.locator('[data-testid="item-title"]').nth(2).innerText()}`);

  // 1. 轻微下滚，让对接事件的展开详情整块进入画面
  await page.evaluate(() => window.scrollTo({ top: 200, behavior: 'smooth' }));
  await page.waitForTimeout(950);

  // 2. 路径①：展开对接事件 → 点「查看商机详情」
  await clickAt(page.locator('[data-testid="toggle-ev-m-1901"]'));
  await page.waitForTimeout(1500);
  const detailText = (await page.locator('[data-testid="details-ev-m-1901"]').innerText()).replace(/\n/g, ' ');
  step('① 展开对接事件「与云栖材料完成首批撮合」', '展开后出现商机编号/对接对象/金额与「查看商机详情」按钮',
    `详情区文本：${detailText}`);

  await clickAt(page.locator('[data-testid="open-link-ev-m-1901"]'));
  await page.waitForSelector('[data-testid="stub-page"]');
  await page.waitForTimeout(2900);
  const oppRoute = routeOf(await page.evaluate(() => location.href));
  const oppTitle = await page.locator('[data-testid="stub-title"]').innerText();
  const oppAddr = await page.locator('[data-testid="stub-code"]').innerText();
  step('① 点击「查看商机详情」', '跳转商机示意页，地址栏 hash 为商机详情路由，标题含「云栖材料」',
    `hash=${oppRoute}；标题=${oppTitle}；编号=${oppAddr}`);

  // 3. 返回时间线
  await clickAt(page.locator('[data-testid="stub-back"]'));
  await page.waitForSelector('[data-testid="timeline-item"]');
  await page.waitForTimeout(1300);
  step('返回会员 360 时间线', '回到时间线列表',
    `hash=${routeOf(await page.evaluate(() => location.href))}；事件卡片 ${await page.locator('[data-testid="timeline-item"]').count()} 条`);

  // 4. 路径②：点活动事件「报名「产业对接沙龙（第 12 期）」」卡片主体
  await clickAt(page.locator('[data-testid="surface-ev-a-1901"] [data-testid="item-title"]'));
  await page.waitForSelector('[data-testid="stub-page"]');
  await page.waitForTimeout(3400);
  const actRoute = routeOf(await page.evaluate(() => location.href));
  const actTitle = await page.locator('[data-testid="stub-title"]').innerText();
  const actCode = await page.locator('[data-testid="stub-code"]').innerText();
  step('② 点击活动事件卡片主体', '跳转活动示意页，地址栏 hash 为活动详情路由，标题含「产业对接沙龙」',
    `hash=${actRoute}；标题=${actTitle}；编号=${actCode}`);

  flowOk = true;
  step('录制画面说明', '两段跳转在同一段录屏内，地址栏可见跳转前后路由',
    `同一段录屏包含 ① 商机示意页与 ② 活动示意页两次跳转；地址栏 hash 随跳转变化`);
} catch (error) {
  console.error('[record] 录制流程失败：', error);
  process.exitCode = 1;
} finally {
  try {
    ffmpeg.stdin.write('q');
  } catch {
    // ffmpeg 可能已自行退出，忽略管道写入失败
  }
  const result = await ffmpegExit;
  if (result.code !== 0 && result.code !== null) {
    console.error(`[record] ffmpeg 退出码 ${result.code}；stderr: ${ffmpegStderr.slice(-400)}`);
  }
  await browser.close();
}

if (!flowOk) {
  console.error('[record] 录制流程未完整走完两条路径，不产出证据文件。');
  process.exit(1);
}

const mp4Bytes = fs.existsSync(mp4File) ? fs.statSync(mp4File).size : 0;
if (!mp4Bytes) {
  console.error('[record] 未产出录制源文件，终止。');
  process.exit(1);
}

function runFfmpeg(args) {
  return new Promise((resolve) => {
    const child = spawn(FFMPEG, args, { stdio: ['ignore', 'ignore', 'pipe'] });
    let stderr = '';
    child.stderr.on('data', (chunk) => { stderr += chunk.toString(); });
    child.on('close', (code) => resolve({ code, stderr }));
  });
}
function probe(args) {
  return new Promise((resolve) => {
    const child = spawn(FFMPEG.replace(/ffmpeg(\.exe)?$/i, (match) => match.replace('ffmpeg', 'ffprobe')), args, {
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let stdout = '';
    child.stdout.on('data', (chunk) => { stdout += chunk.toString(); });
    child.on('close', () => resolve(stdout.trim()));
  });
}

const duration = await probe(['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', mp4File]);
const sourceProbe = await probe(['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,nb_frames', '-of', 'csv=p=0', mp4File]);
console.log(`[record] 源视频 ${mp4Bytes} 字节，时长 ${duration}s，${sourceProbe}`);

const candidates = [
  { fps: 12, width: 1280, colors: 200 },
  { fps: 11, width: 1150, colors: 180 },
  { fps: 10, width: 1000, colors: 160 },
];
let chosen = null;
for (const candidate of candidates) {
  const filter =
    `[0:v]fps=${candidate.fps},scale=${candidate.width}:-2:flags=lanczos,split[s0][s1];` +
    `[s0]palettegen=max_colors=${candidate.colors}:stats_mode=diff[p];` +
    `[s1][p]paletteuse=dither=sierra2_4a:diff_mode=rectangle[out]`;
  const result = await runFfmpeg([
    '-hide_banner', '-loglevel', 'error', '-y', '-i', mp4File,
    '-filter_complex', filter, '-map', '[out]', '-loop', '0', gifFile,
  ]);
  if (result.code !== 0) {
    console.error('[record] GIF 合成失败：', result.stderr.slice(-400));
    continue;
  }
  const bytes = fs.statSync(gifFile).size;
  chosen = { ...candidate, bytes };
  if (bytes <= 7.5 * 1024 * 1024) break;
}
if (!chosen) {
  console.error('[record] 未生成可用的 GIF');
  process.exit(1);
}

const gifProbe = await probe(['-v', 'error', '-count_frames', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,nb_read_frames', '-of', 'csv=p=0', gifFile]);
console.log(`[record] GIF ${chosen.bytes} 字节，${chosen.width} 宽，${chosen.fps}fps，${gifProbe}`);

if (!process.env.RECORD_KEEP_MP4) {
  fs.rmSync(mp4File, { force: true });
}

const stamp = `${new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai', hour12: false })} GMT+0800`;
const gifRel = 'docs/evidence/13-ac4-clickthrough.gif';
const lines = [
  '# AC4 录屏取证（真实浏览器 + 真实鼠标事件）',
  `AC|状态项|期望值|实测值|证据文件`,
  `4|录屏文件|仓库内存在 GIF 录屏|${gifRel}，${chosen.bytes} 字节，${chosen.width}x${gifProbe.split(',')[1]}，${chosen.fps}fps|${gifRel}`,
  `4|录制方式|真实浏览器窗口录屏，不是静态截图拼接|本机 Edge 有头窗口 + ffmpeg gdigrab 抓取窗口区域（含地址栏）；鼠标事件为真实指针移动与按下|${gifRel}`,
  ...steps.map((item, index) => `4|${index + 1}. ${item.name}|${item.expected}|${item.observed}|${gifRel}`),
];
lines.push('');
lines.push(`# 录制时间：${stamp}`);
lines.push(`# 源视频：${mp4Bytes} 字节，时长 ${duration}s，${sourceProbe}（合成 GIF 后删除中间文件）`);
lines.push('# 指针高亮圆环与点击波纹由录制脚本注入，仅用于看清点击位置；产品代码与页面不含该层。');
fs.writeFileSync(logFile, `${lines.join('\n')}\n`, 'utf8');

console.log(`[record] 完成：${gifRel} ${chosen.bytes} 字节；日志 ${path.relative(process.cwd(), logFile)}`);