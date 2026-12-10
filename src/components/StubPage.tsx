import type { ReactNode } from 'react';
import { Alert, Button, Tag } from 'tdesign-react';
import { Link, useSearchParams } from 'react-router-dom';

interface StubPageProps {
  kind: 'opportunity' | 'activity';
  module: string;
  code: string;
  title: string;
  status: string;
  rows: { label: string; value: ReactNode }[];
  note: string;
}

/** 时间线跳转落点：商机详情 / 活动详情示意页（仅演示跳转与关键字段，完整页面属于其他模块）。 */
export function StubPage({ kind, module, code, title, status, rows, note }: StubPageProps) {
  const [searchParams] = useSearchParams();
  const from = searchParams.get('from');
  const backTo = from ? `/members/${from}/timeline` : '/members/M-2001/timeline';

  return (
    <article className="page stub-page" data-testid="stub-page" data-stub={kind}>
      <p className="page-head__crumb">会员空间平台 / {module} / {code}</p>
      <header className="stub-head">
        <h1 className="stub-head__title" data-testid="stub-title">
          {title}
        </h1>
        <Tag theme="primary" variant="light" data-testid="stub-code">
          {code}
        </Tag>
        <Tag variant="outline">{status}</Tag>
      </header>

      <Alert
        theme="info"
        title="示意页：仅用于验证时间线跳转落点"
        message={note}
      />

      <section className="stub-card">
        <dl className="kv kv--wide">
          {rows.map((row) => (
            <div key={row.label}>
              <dt>{row.label}</dt>
              <dd data-testid={`stub-row-${row.label}`}>{row.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <p className="stub-back">
        <Link to={backTo} data-testid="stub-back">
          <Button variant="outline" size="small">
            返回会员 360 时间线
          </Button>
        </Link>
      </p>
    </article>
  );
}
