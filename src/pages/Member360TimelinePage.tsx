import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Button, MessagePlugin, Select, Tag } from 'tdesign-react';
import { AddIcon } from 'tdesign-icons-react';
import { CategoryLegend } from '../components/CategoryLegend';
import { InteractionDrawer } from '../components/InteractionDrawer';
import { TimelineFilters } from '../components/TimelineFilters';
import { TimelineItem } from '../components/TimelineItem';
import {
  LoadMoreBar,
  TimelineEmptyState,
  TimelineFilterEmpty,
  TimelineLoadError,
  TimelineLoading,
} from '../components/statePanels';
import { DEMO_NOW, formatDate, formatDateTime } from '../lib/format';
import { CATEGORY_META, CATEGORY_ORDER, eventsOfMember, findMember } from '../lib/mockData';
import { applyScenario, fetchTimeline, scenarioMemberId, submitInteraction } from '../lib/mockApi';
import type { DemoScenario, EventCategory, InteractionDraft, MemberEvent, TimeRange } from '../lib/types';
import { hasErrors, validateDraft } from '../lib/validation';
import type { InteractionErrors } from '../lib/validation';

const PAGE_SIZE = 8;

const SCENARIO_OPTIONS: { label: string; value: DemoScenario }[] = [
  { label: '演示情景：正常数据', value: 'normal' },
  { label: '演示情景：无任何事件会员', value: 'empty' },
  { label: '演示情景：加载失败', value: 'loadError' },
  { label: '演示情景：提交失败', value: 'submitError' },
];

const TABS = ['概览', '时间线', '合同', '服务', '联系人', '商机'];

function emptyDraft(): InteractionDraft {
  return {
    channel: '拜访',
    occurredAt: formatDateTime(DEMO_NOW),
    participants: '',
    summary: '',
    nextFollowUp: '',
  };
}

export function Member360TimelinePage() {
  const params = useParams<{ memberId: string }>();
  const memberId = params.memberId ?? 'M-2001';
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const scenario = (searchParams.get('scenario') ?? 'normal') as DemoScenario;

  const member = findMember(memberId);

  const [categories, setCategories] = useState<EventCategory[]>([]);
  const [range, setRange] = useState<TimeRange>('all');
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [loadingMore, setLoadingMore] = useState(false);
  const [errorText, setErrorText] = useState('');
  const [items, setItems] = useState<MemberEvent[]>([]);
  const [total, setTotal] = useState(0);
  const [loaded, setLoaded] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [expanded, setExpanded] = useState<string[]>([]);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [draft, setDraft] = useState<InteractionDraft>(emptyDraft);
  const [fieldErrors, setFieldErrors] = useState<InteractionErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const categoryKey = categories.join(',');
  const inflight = useRef(false);
  const appliedScenario = useRef<DemoScenario | null>(null);

  // 情景只在切换时应用一次：若每次取数都重置，「加载失败后重试」会永远失败。
  if (appliedScenario.current !== scenario) {
    appliedScenario.current = scenario;
    applyScenario(scenario);
    if (page !== 1) setPage(1);
    if (categories.length > 0) setCategories([]);
    if (range !== 'all') setRange('all');
  }


  // 切换会员时清空列表与展开态，避免出现上一位会员的残留事件
  useEffect(() => {
    setItems([]);
    setTotal(0);
    setLoaded(0);
    setHasMore(false);
    setExpanded([]);
    setPage(1);
  }, [memberId]);

  useEffect(() => {
    let cancelled = false;
    inflight.current = true;
    if (page === 1) {
      setStatus('loading');
    } else {
      setLoadingMore(true);
    }
    fetchTimeline({ memberId, categories, range, page, pageSize: PAGE_SIZE })
      .then((result) => {
        if (cancelled) return;
        setItems((previous) => (page === 1 ? result.items : [...previous, ...result.items]));
        setTotal(result.total);
        setLoaded(result.loaded);
        setHasMore(result.hasMore);
        setStatus('ready');
        setLoadingMore(false);
        inflight.current = false;
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setLoadingMore(false);
        inflight.current = false;
        setStatus('error');
        setErrorText(error instanceof Error ? error.message : '时间线加载失败，请稍后重试。');
      });
    return () => {
      cancelled = true;
    };
    // categories 通过 categoryKey 参与依赖，避免数组引用抖动导致重复请求
  }, [memberId, categoryKey, range, page, reloadKey, scenario]);

  // 滚动到底部附近自动加载下一页（与「加载更多」按钮等价）
  useEffect(() => {
    if (status !== 'ready' || !hasMore || loadingMore) return;
    const onScroll = () => {
      const doc = document.documentElement;
      const nearBottom = window.innerHeight + window.scrollY >= doc.scrollHeight - 180;
      if (!nearBottom) return;
      // 一次只允许一个续取请求在飞：按钮进入视口时浏览器会先滚动，同一个动作不应触发第二页请求
      if (inflight.current) return;
      inflight.current = true;
      setPage((current) => current + 1);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [status, hasMore, loadingMore, page]);

  const stats = useMemo(() => {
    const source = eventsOfMember(memberId);
    return CATEGORY_ORDER.map((category) => ({
      category,
      count: source.filter((event) => event.category === category).length,
    }));
  }, [memberId]);

  const resetList = () => {
    setPage(1);
  };

  const handleCategoryChange = (next: EventCategory[]) => {
    setCategories(next);
    resetList();
  };

  const handleRangeChange = (next: TimeRange) => {
    setRange(next);
    resetList();
  };

  const handleReset = () => {
    setCategories([]);
    setRange('all');
    resetList();
  };

  const handleRetry = () => {
    resetList();
    setReloadKey((key) => key + 1);
  };

  const handleLoadMore = () => {
    if (!hasMore || loadingMore || inflight.current) return;
    inflight.current = true;
    setPage((current) => current + 1);
  };

  const handleToggle = (id: string) => {
    setExpanded((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  };

  const handleOpenLink = (event: MemberEvent) => {
    if (!event.link) return;
    const prefix = event.link.kind === 'opportunity' ? '/opportunities/' : '/activities/';
    navigate(`${prefix}${event.link.id}?from=${memberId}&event=${event.id}`);
  };

  const openDrawer = () => {
    setDraft(emptyDraft());
    setFieldErrors({});
    setSubmitError(null);
    setDrawerOpen(true);
  };

  const handleDraftChange = (patch: Partial<InteractionDraft>) => {
    setDraft((current) => ({ ...current, ...patch }));
  };

  const handleSubmit = async () => {
    const errors = validateDraft(draft);
    setFieldErrors(errors);
    if (hasErrors(errors)) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const result = await submitInteraction(memberId, draft);
      MessagePlugin.success(`已记录互动（${result.event.subtype}），时间线已刷新`);
      setDrawerOpen(false);
      setDraft(emptyDraft());
      setFieldErrors({});
      handleRetry();
    } catch (error: unknown) {
      setSubmitError(error instanceof Error ? error.message : '提交失败，请稍后重试。');
    } finally {
      setSubmitting(false);
    }
  };

  const handleScenarioChange = (value: unknown) => {
    const next = String(value) as DemoScenario;
    navigate(`/members/${scenarioMemberId(next)}/timeline?scenario=${next}`);
  };

  const isFiltering = categories.length > 0 || range !== 'all';
  const showList = status === 'ready' && items.length > 0;

  return (
    <div className="page">
      <header className="page-head">
        <div className="page-head__main">
          <p className="page-head__crumb">会员空间平台 / 会员 360 / 时间线</p>
          <h1 className="page-head__title">
            {member ? member.name : '未知会员'}
            {member ? (
              <Tag size="small" theme="primary" variant="light">
                {member.level}
              </Tag>
            ) : null}
          </h1>
          <p className="page-head__meta" data-testid="member-meta">
            {member
              ? `会员编号 ${member.code} · 负责人 ${member.owner} · 入会 ${formatDate(member.joinedAt)}`
              : '未找到该会员档案，请返回会员列表重新进入'}
          </p>
        </div>
        <div className="page-head__actions">
          <Select
            className="scenario-select"
            value={scenario}
            options={SCENARIO_OPTIONS}
            data-testid="scenario-select"
            onChange={handleScenarioChange}
          />
          <Button theme="primary" icon={<AddIcon />} data-testid="record-interaction" onClick={openDrawer}>
            记录互动
          </Button>
        </div>
      </header>

      <nav className="tabstrip" aria-label="会员 360 标签页">
        {TABS.map((tab) => {
          const active = tab === '时间线';
          return (
            <button
              type="button"
              key={tab}
              className={`tabstrip__item${active ? ' tabstrip__item--active' : ''}`}
              aria-current={active ? 'page' : undefined}
              data-testid={`tab-${tab}`}
              disabled={!active}
            >
              {tab}
            </button>
          );
        })}
        <span className="tabstrip__note">原型仅覆盖「时间线」标签</span>
      </nav>

      <div className="layout">
        <main className="layout__main">
          <TimelineFilters
            categories={categories}
            range={range}
            onCategoriesChange={handleCategoryChange}
            onRangeChange={handleRangeChange}
            onReset={handleReset}
          />

          <div className="timeline-head">
            <h2>时间线</h2>
            <span data-testid="timeline-count">
              {status === 'ready' ? `共 ${total} 条事件，按发生时间倒序` : '按发生时间倒序'}
            </span>
          </div>

          {status === 'loading' ? <TimelineLoading /> : null}

          {status === 'error' ? (
            <TimelineLoadError message={errorText} onRetry={handleRetry} pageSize={PAGE_SIZE} />
          ) : null}

          {status === 'ready' && total === 0 && !isFiltering ? (
            <TimelineEmptyState onRecord={openDrawer} />
          ) : null}

          {status === 'ready' && total === 0 && isFiltering ? (
            <TimelineFilterEmpty onClear={handleReset} />
          ) : null}

          {showList ? (
            <>
              <ol className="timeline" data-testid="timeline-list">
                {items.map((event) => (
                  <li key={event.id}>
                    <TimelineItem
                      event={event}
                      expanded={expanded.includes(event.id)}
                      onToggle={handleToggle}
                      onOpenLink={handleOpenLink}
                    />
                  </li>
                ))}
              </ol>
              <LoadMoreBar
                loaded={loaded}
                total={total}
                hasMore={hasMore}
                loading={loadingMore}
                onLoadMore={handleLoadMore}
                pageSize={PAGE_SIZE}
              />
            </>
          ) : null}
        </main>

        <aside className="layout__aside">
          <section className="aside-card">
            <h2 className="aside-card__title">会员概况</h2>
            <dl className="kv">
              <div>
                <dt>会员等级</dt>
                <dd>{member ? member.level : '—'}</dd>
              </div>
              <div>
                <dt>会员编号</dt>
                <dd>{member ? member.code : '—'}</dd>
              </div>
              <div>
                <dt>负责人</dt>
                <dd>{member ? member.owner : '—'}</dd>
              </div>
              <div>
                <dt>入会时间</dt>
                <dd>{member ? formatDate(member.joinedAt) : '—'}</dd>
              </div>
            </dl>
          </section>

          <section className="aside-card">
            <h2 className="aside-card__title">事件构成</h2>
            <ul className="stat-list">
              {stats.map(({ category, count }) => (
                <li key={category} data-testid={`stat-${category}`}>
                  <span className="stat-list__dot" style={{ background: CATEGORY_META[category].color }} />
                  <span className="stat-list__label">{CATEGORY_META[category].label}</span>
                  <span className="stat-list__value">{count} 条</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="aside-card">
            <h2 className="aside-card__title">5 类事件样式</h2>
            <CategoryLegend />
            <p className="aside-card__link">
              <Link to="/boards">查看 4 种状态画板与全部样式说明 →</Link>
            </p>
          </section>
        </aside>
      </div>

      <InteractionDrawer
        visible={drawerOpen}
        values={draft}
        errors={fieldErrors}
        submitError={submitError}
        submitting={submitting}
        onChange={handleDraftChange}
        onClose={() => setDrawerOpen(false)}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
