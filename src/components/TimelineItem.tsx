import type { CSSProperties, KeyboardEvent } from 'react';
import { Button, Tag } from 'tdesign-react';
import { ChevronDownIcon } from 'tdesign-icons-react';
import { formatDateTime, formatMoneyCents, relativeLabel } from '../lib/format';
import { CATEGORY_META } from '../lib/mockData';
import type { MemberEvent } from '../lib/types';
import { CategoryIcon } from './CategoryIcon';

interface TimelineItemProps {
  event: MemberEvent;
  expanded: boolean;
  onToggle: (id: string) => void;
  onOpenLink: (event: MemberEvent) => void;
}

export function TimelineItem({ event, expanded, onToggle, onOpenLink }: TimelineItemProps) {
  const meta = CATEGORY_META[event.category];
  const linked = Boolean(event.link);
  const surfaceRole = linked ? 'link' : 'button';

  const surfaceClick = () => {
    if (linked) onOpenLink(event);
    else onToggle(event.id);
  };

  const surfaceKey = (keyboardEvent: KeyboardEvent<HTMLDivElement>) => {
    if (keyboardEvent.key === 'Enter' || keyboardEvent.key === ' ') {
      keyboardEvent.preventDefault();
      surfaceClick();
    }
  };

  return (
    <article
      className={`tl-item${linked ? ' tl-item--linked' : ''}`}
      data-testid="timeline-item"
      data-event-id={event.id}
      data-category={event.category}
      style={{ '--tl-accent': meta.color } as CSSProperties}
    >
      <div className="tl-item__rail">
        <CategoryIcon category={event.category} />
      </div>
      <div
        className="tl-item__main"
        data-testid={`surface-${event.id}`}
        role={surfaceRole}
        tabIndex={0}
        aria-label={linked ? `打开${event.link?.label}详情` : `${event.title}，按回车展开详情`}
        onClick={surfaceClick}
        onKeyDown={surfaceKey}
      >
        <header className="tl-item__head">
          <Tag size="small" style={{ color: meta.color, borderColor: `${meta.color}66`, background: `${meta.color}14` }}>
            {meta.label}
          </Tag>
          <Tag size="small" variant="light">
            {event.subtype}
          </Tag>
          <h3 className="tl-item__title" data-testid="item-title">
            {event.title}
          </h3>
        </header>
        <div className="tl-item__meta">
          <time dateTime={event.occurredAt} data-testid="item-time">
            {formatDateTime(event.occurredAt)}
          </time>
          <span className="tl-item__relative">{relativeLabel(event.occurredAt)}</span>
          <span className="tl-item__sep">·</span>
          <span className="tl-item__operator" data-testid="item-operator">
            操作人 {event.operator}
          </span>
        </div>
        <p className="tl-item__summary" data-testid="item-summary">
          {event.summary}
        </p>
        {expanded ? (
          <div className="tl-item__details" data-testid={`details-${event.id}`}>
            <dl>
              {event.details.map((row) => (
                <div className="tl-item__row" key={row.label}>
                  <dt>{row.label}</dt>
                  <dd data-testid={`detail-${event.id}-${row.label}`}>
                    {row.cents === undefined ? row.value : formatMoneyCents(row.cents)}
                  </dd>
                </div>
              ))}
            </dl>
            {event.link ? (
              <Button
                size="small"
                theme="primary"
                variant="outline"
                data-testid={`open-link-${event.id}`}
                onClick={(clickEvent) => {
                  clickEvent.stopPropagation();
                  onOpenLink(event);
                }}
              >
                {event.link.kind === 'opportunity' ? '查看商机详情' : '查看活动详情'}
              </Button>
            ) : null}
          </div>
        ) : null}
        <button
          type="button"
          className="tl-item__toggle"
          data-testid={`toggle-${event.id}`}
          aria-expanded={expanded}
          aria-controls={`details-${event.id}`}
          onClick={(clickEvent) => {
            clickEvent.stopPropagation();
            onToggle(event.id);
          }}
        >
          {expanded ? '收起详情' : '展开详情'}
          <ChevronDownIcon size="16px" className={expanded ? 'tl-chevron tl-chevron--up' : 'tl-chevron'} />
        </button>
      </div>
    </article>
  );
}
