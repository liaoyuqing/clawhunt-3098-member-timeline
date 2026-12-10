import { useParams } from 'react-router-dom';
import { StubPage } from '../components/StubPage';
import { findActivity } from '../lib/linkTargets';

export function ActivityStubPage() {
  const { activityId } = useParams<{ activityId: string }>();
  const record = findActivity(activityId ?? '');

  if (!record) {
    return (
      <article className="page stub-page" data-testid="stub-page" data-stub="activity">
        <h1 className="stub-head__title" data-testid="stub-title">活动不存在</h1>
        <p>未找到编号为 {activityId} 的活动，可能已下架。</p>
      </article>
    );
  }

  return (
    <StubPage
      kind="activity"
      module="活动运营 · 活动详情"
      code={record.code}
      title={record.name}
      status={record.status}
      rows={[
        { label: '活动编号', value: record.code },
        { label: '所属会员', value: '普澜精工（M-2001）' },
        { label: '活动时间', value: record.startAt },
        { label: '活动地点', value: record.location },
        { label: '活动状态', value: record.status },
        { label: '报名人数', value: `${record.registeredSeats} 人` },
        { label: '实到人数', value: `${record.attendedSeats} 人` },
        { label: '主办方', value: record.host },
      ]}
      note="完整活动详情（议程、签到名单、活动纪要与线索）由活动运营模块承载，本页只保证时间线点击后落在正确的活动上。"
    />
  );
}
