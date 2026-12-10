import { CATEGORY_META, CATEGORY_ORDER } from '../lib/mockData';
import { CategoryIcon } from './CategoryIcon';

const SAMPLE: Record<string, { subtype: string; sample: string }> = {
  interaction: { subtype: '拜访 / 电话沟通 / 微信沟通', sample: '客户确认扩租，等待报价单回签' },
  activity: { subtype: '报名 / 签到 / 缺席', sample: '报名「产业对接沙龙（第 12 期）」' },
  match: { subtype: '发起 / 对方接受 / 撮合成功 / 关闭', sample: '与云栖材料完成首批撮合' },
  service: { subtype: '报修 / 访客登记 / 会议室预订', sample: '预订 A 栋 12F 路演厅 4 小时' },
  contract: { subtype: '续约 / 扩租 / 退租', sample: '续约 12 个月（HT-2026-0417）' },
};

/** 5 类事件样式示例：图标、主色、子类型与列表里的一行摘要。 */
export function CategoryLegend() {
  return (
    <div className="legend" data-testid="category-legend">
      {CATEGORY_ORDER.map((category) => {
        const meta = CATEGORY_META[category];
        return (
          <div className="legend__row" key={category} data-testid={`legend-${category}`}>
            <CategoryIcon category={category} />
            <div className="legend__body">
              <div className="legend__title">
                <strong style={{ color: meta.color }}>{meta.label}</strong>
                <span className="legend__sub">{SAMPLE[category].subtype}</span>
              </div>
              <p className="legend__sample">{SAMPLE[category].sample}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
