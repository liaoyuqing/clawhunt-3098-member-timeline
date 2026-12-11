import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Tag } from 'tdesign-react';
import { CategoryLegend } from '../components/CategoryLegend';
import { InteractionForm } from '../components/InteractionForm';
import {
  TimelineEmptyState,
  TimelineFilterEmpty,
  TimelineLoadError,
} from '../components/statePanels';
import { formatDateTime, DEMO_NOW } from '../lib/format';
import type { InteractionDraft } from '../lib/types';

function Frame({
  id,
  title,
  caption,
  children,
}: {
  id: string;
  title: string;
  caption: string;
  children: ReactNode;
}) {
  return (
    <section className="frame" data-testid={`frame-${id}`}>
      <header className="frame__head">
        <Tag theme="primary" variant="outline">
          画板 {id}
        </Tag>
        <h2 className="frame__title">{title}</h2>
      </header>
      <div className="frame__body">{children}</div>
      <footer className="frame__foot">{caption}</footer>
    </section>
  );
}

const SUBMIT_FAILED_DRAFT: InteractionDraft = {
  channel: '拜访',
  occurredAt: formatDateTime(DEMO_NOW),
  participants: '许澜（客户方）、林书言',
  summary: '客户表示下季度有扩租意向，需要补充 120 平方米的报价与平面图。',
  nextFollowUp: '2026-12-15',
};

export function BoardsPage() {
  return (
    <div className="page boards-page">
      <header className="page-head">
        <div className="page-head__main">
          <p className="page-head__crumb">会员空间平台 / 会员 360 / 时间线原型画板</p>
          <h1 className="page-head__title">时间线 · 状态画板与事件样式</h1>
          <p className="page-head__meta">
            4 种状态各一帧，另附 5 类事件样式示例；可点击的原型入口见每帧下方链接。
          </p>
        </div>
      </header>

      <section className="board-section">
        <h2 className="board-section__title">一、4 种状态画板</h2>
        <div className="frame-grid">
          <Frame
            id="A"
            title="无事件空态"
            caption="新入会会员（M-2999）没有任何事件时的首屏：说明时间线如何累积，并给出「记录互动」入口。"
          >
            <TimelineEmptyState onRecord={() => undefined} />
          </Frame>

          <Frame
            id="B"
            title="筛选无结果"
            caption="示例条件：事件类型只勾选「合同变更」+ 时间范围「近 30 天」。合同事件最早也在 96 天前，因此命中 0 条。"
          >
            <TimelineFilterEmpty onClear={() => undefined} />
          </Frame>

          <Frame
            id="C"
            title="加载失败（可重试）"
            caption="时间线接口返回 503 时的整块错误态：保留筛选条件，点击「重新加载」重取一次即可恢复。"
          >
            <TimelineLoadError
              message="时间线服务暂时不可用（503），可点击重试再取一次。"
              onRetry={() => undefined}
              pageSize={8}
            />
          </Frame>

          <Frame
            id="D"
            title="提交失败（保留已填内容）"
            caption="记录互动提交返回失败时的抽屉表单：顶部错误提示 + 全部已填内容保留，修复后可直接再次提交。"
          >
            <div className="board-drawer">
              <div className="board-drawer__bar">记录互动</div>
              <InteractionForm
                values={SUBMIT_FAILED_DRAFT}
                errors={{}}
                submitError="记录互动提交失败（服务暂时不可用）。"
                onChange={() => undefined}
              />
            </div>
          </Frame>
        </div>
      </section>

      <section className="board-section">
        <h2 className="board-section__title">二、5 类事件样式示例</h2>
        <p className="board-section__hint">
          每类事件使用独立图标与主色，列表项固定展示：类型标签、子类型、标题、发生时间、操作人、摘要，以及可展开的详情字段。
        </p>
        <CategoryLegend />
      </section>

      <section className="board-section">
        <h2 className="board-section__title">三、可点击原型入口</h2>
        <ul className="board-links">
          <li>
            <Link to="/members/M-2001/timeline">正常数据：19 条事件、5 类事件类型 + 3 档时间范围筛选、滚动加载更多</Link>
          </li>
          <li>
            <Link to="/members/M-2999/timeline?scenario=empty">无任何事件会员：0 条事件空态</Link>
          </li>
          <li>
            <Link to="/members/M-2001/timeline?scenario=loadError">加载失败：首屏 503 与重新加载</Link>
          </li>
          <li>
            <Link to="/members/M-2001/timeline?scenario=submitError">提交失败：抽屉提交后错误提示并保留内容</Link>
          </li>
          <li>
            <Link to="/opportunities/opp-3101?from=M-2001">商机详情示意页（资源对接事件跳转落点）</Link>
          </li>
          <li>
            <Link to="/activities/act-4101?from=M-2001">活动详情示意页（活动事件跳转落点）</Link>
          </li>
        </ul>
      </section>
    </div>
  );
}
