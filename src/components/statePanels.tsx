import { Alert, Button } from 'tdesign-react';
import { AddIcon, RefreshIcon, SearchIcon, ViewListIcon } from 'tdesign-icons-react';

export function TimelineEmptyState({ onRecord }: { onRecord: () => void }) {
  return (
    <section className="state-panel" data-testid="empty-state">
      <span className="state-panel__glyph">
        <ViewListIcon size="44px" />
      </span>
      <h3>该会员暂无任何时间线事件</h3>
      <p>新入会会员还没有互动、活动、对接、服务与合同记录。第一次上门拜访后点「记录互动」，时间线会自动开始累积。</p>
      <div className="state-panel__actions">
        <Button theme="primary" icon={<AddIcon />} data-testid="empty-record" onClick={onRecord}>
          记录互动
        </Button>
      </div>
    </section>
  );
}

export function TimelineFilterEmpty({ onClear }: { onClear: () => void }) {
  return (
    <section className="state-panel" data-testid="filter-empty">
      <span className="state-panel__glyph">
        <SearchIcon size="44px" />
      </span>
      <h3>当前筛选条件下没有事件</h3>
      <p>所选事件类型在该时间范围内没有记录。可以放宽时间范围，或清空类型筛选看全部事件。</p>
      <div className="state-panel__actions">
        <Button variant="outline" data-testid="filter-empty-clear" onClick={onClear}>
          清除筛选
        </Button>
      </div>
    </section>
  );
}

export function TimelineLoadError({
  message,
  onRetry,
  pageSize,
}: {
  message: string;
  onRetry: () => void;
  /** 每页条数：让「重试只重取第 1 页」在错误态里看得见，而不是隐含约定。 */
  pageSize?: number;
}) {
  return (
    <section className="state-panel state-panel--error" data-testid="load-error">
      <Alert theme="error" title="时间线加载失败" message={message} />
      <p className="state-panel__hint" data-testid="load-error-hint">
        {`重新加载只重取第 1 页${pageSize ? `（每页 ${pageSize} 条）` : ''}，其余事件继续用列表底部的「加载更多」续取；已填写的表单内容与筛选条件不会因重新加载丢失。`}
      </p>
      <div className="state-panel__actions">
        <Button theme="primary" icon={<RefreshIcon />} data-testid="load-error-retry" onClick={onRetry}>
          重新加载
        </Button>
      </div>
    </section>
  );
}

export function TimelineLoading({ rows = 3 }: { rows?: number }) {
  return (
    <div className="tl-skeleton" data-testid="timeline-loading" aria-busy="true">
      {Array.from({ length: rows }).map((_, index) => (
        <div className="tl-skeleton__row" key={index}>
          <span className="tl-skeleton__dot" />
          <span className="tl-skeleton__bar" />
        </div>
      ))}
      <span className="tl-skeleton__text">正在加载时间线…</span>
    </div>
  );
}

interface LoadMoreBarProps {
  loaded: number;
  total: number;
  hasMore: boolean;
  loading: boolean;
  onLoadMore: () => void;
  /** 每页条数：把「首屏 8 条 / 共 32 条」的口径写进进度文案。 */
  pageSize?: number;
}

export function LoadMoreBar({ loaded, total, hasMore, loading, onLoadMore, pageSize }: LoadMoreBarProps) {
  return (
    <div className="tl-loadmore" data-testid="load-more">
      <span className="tl-loadmore__count" data-testid="load-more-count">
        已加载 {loaded} / {total} 条{pageSize ? ` · 每页 ${pageSize} 条` : ''}
      </span>
      {hasMore ? (
        <Button
          size="small"
          variant="outline"
          loading={loading}
          data-testid="load-more-btn"
          onClick={onLoadMore}
        >
          {loading ? '加载中' : '加载更多'}
        </Button>
      ) : (
        <span className="tl-loadmore__done" data-testid="load-more-done">
          已全部加载
        </span>
      )}
    </div>
  );
}
