import { useParams } from 'react-router-dom';
import { StubPage } from '../components/StubPage';
import { formatDateTime, formatMoneyCents } from '../lib/format';
import { findOpportunity } from '../lib/linkTargets';

export function OpportunityStubPage() {
  const { opportunityId } = useParams<{ opportunityId: string }>();
  const record = findOpportunity(opportunityId ?? '');

  if (!record) {
    return (
      <article className="page stub-page" data-testid="stub-page" data-stub="opportunity">
        <h1 className="stub-head__title" data-testid="stub-title">商机不存在</h1>
        <p>未找到编号为 {opportunityId} 的商机，可能已在资源对接模块被合并或删除。</p>
      </article>
    );
  }

  return (
    <StubPage
      kind="opportunity"
      module="资源对接 · 商机详情"
      code={record.code}
      title={record.name}
      status={record.stage}
      rows={[
        { label: '商机编号', value: record.code },
        { label: '所属会员', value: '普澜精工（M-2001）' },
        { label: '对接对象', value: record.counterparty },
        { label: '当前阶段', value: record.stage },
        { label: '预计金额', value: record.amountCents === null ? '未报价' : formatMoneyCents(record.amountCents) },
        { label: '负责人', value: record.owner },
        { label: '最近更新', value: formatDateTime(record.updatedAt) },
        { label: '下一步', value: record.nextAction },
      ]}
      note="完整商机详情（报价、合同、履约节点）由资源对接模块承载，本页只保证时间线点击后落在正确的商机上。"
    />
  );
}
