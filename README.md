# 会员空间平台 · 会员 360「时间线」原型

订单 3098 的可点击前端原型：会员 360 详情页的「时间线」标签，覆盖 5 类事件展示、类型多选与时间范围筛选、
「记录互动」抽屉、4 种状态（空态 / 筛选无结果 / 加载失败 / 提交失败）、以及对接事件与活动事件的跳转落点。

全部数据为内存桩（`src/lib/mockApi.ts`），不发起任何真实网络请求，不含真实客户信息。

## 技术栈

| 类别 | 选型 | 版本 |
| --- | --- | --- |
| 框架 | React + TypeScript | 18.3.1 / 5.9.3 |
| 组件库 | TDesign React + 图标 | 1.19.0 / 0.6.12 |
| 路由 | react-router-dom（HashRouter） | 6.30.1 |
| 构建 | Vite | 7.3.8 |
| 测试 | Vitest + Testing Library + jsdom | 3.2.7 / 16.3.3 / 26.1.0 |
| 截图取证 | playwright-core 驱动本机 Edge | 1.65.2 |

## 运行与验证

```bash
npm install          # 安装依赖（版本已锁定在 package.json）
npm run typecheck    # 类型检查
npm test             # 18 条用例：AC1/AC2/AC3/AC4 + 筛选 + 分页
npm run build        # 生产构建，产物在 dist/
npm run preview      # 本地预览构建产物
```

截图与证据日志（需要本机 Edge，且先把 preview 打印出的本地地址写进环境变量）：

```bash
$env:PREVIEW_ORIGIN='<preview 打印出来的本地地址>'
npm run screenshots  # 写入 docs/evidence/*.png 与 docs/checks/*.log
```

## 原型入口（hash 路由）

| 入口 | 说明 |
| --- | --- |
| `#/members/M-2001/timeline` | 正常数据：19 条事件、5 类齐全、分页 8 条/页 |
| `#/members/M-2999/timeline?scenario=empty` | 新入会会员，0 条事件的空态 |
| `#/members/M-2001/timeline?scenario=loadError` | 首屏取数失败（503），可点「重新加载」 |
| `#/members/M-2001/timeline?scenario=submitError` | 记录互动提交失败，已填内容保留 |
| `#/opportunities/opp-3101?from=M-2001` | 商机详情示意页（资源对接事件落点） |
| `#/activities/act-4101?from=M-2001` | 活动详情示意页（活动事件落点） |
| `#/boards` | 4 种状态画板 + 5 类事件样式示例 + 全部入口 |

页面右上角「演示情景」下拉可直接切换四种情景；切换后地址栏的 `scenario` 参数同步变化，便于分享复现。

## 目录结构

```
src/
  lib/           类型、格式化（金额按分）、校验、演示数据、内存接口桩
  components/    时间线项、筛选条、状态面板、记录互动表单与抽屉、5 类样式示例
  pages/         会员 360 时间线页、画板页、商机与活动示意页
  __tests__/     AC1/AC2/AC3/AC4、筛选、分页用例
  test/          测试环境桩与查询助手
scripts/         capture-screenshots.mjs（现场取证）
docs/checks/     命令行与取值日志
docs/evidence/   截图
```

## 约定与边界

- 金额一律以「分」为单位存储（`cents` 字段），展示时统一格式化为两位小数，例如 `1280000 分（¥12,800.00）`。
- 事件按发生时间倒序；列表首屏 8 条，滚动到底部或点「加载更多」续取。
- 演示时钟固定为 2026-12-10 10:00（`src/lib/format.ts` 的 `DEMO_NOW`），保证用例与截图可复现。
- 本原型只实现「时间线」标签页；概览、合同、服务、联系人、商机等标签在原型中置灰。
- 商机详情与活动详情为示意页，只保证跳转落点正确，完整页面属于对应业务模块。
- 不引入任何境外 SDK 或外部字体；构建产物除 TDesign 与 React 外无第三方运行时依赖。
