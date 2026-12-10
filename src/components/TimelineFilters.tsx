import { Button, Checkbox, Radio, RadioGroup } from 'tdesign-react';
import { CATEGORY_META, CATEGORY_ORDER } from '../lib/mockData';
import { RANGE_LABEL } from '../lib/format';
import type { EventCategory, TimeRange } from '../lib/types';

interface TimelineFiltersProps {
  categories: EventCategory[];
  range: TimeRange;
  onCategoriesChange: (categories: EventCategory[]) => void;
  onRangeChange: (range: TimeRange) => void;
  onReset: () => void;
}

const RANGES: TimeRange[] = ['d30', 'd90', 'all'];

/** 事件类型多选（空选视为不限，等同全选）+ 时间范围单选。 */
export function TimelineFilters({
  categories,
  range,
  onCategoriesChange,
  onRangeChange,
  onReset,
}: TimelineFiltersProps) {
  const toggleCategory = (category: EventCategory, checked: boolean) => {
    const next = checked ? [...categories, category] : categories.filter((item) => item !== category);
    onCategoriesChange(CATEGORY_ORDER.filter((item) => next.includes(item)));
  };

  return (
    <div className="tl-filters" data-testid="timeline-filters">
      <div className="tl-filters__row">
        <span className="tl-filters__label">事件类型</span>
        <div className="tl-filters__chips">
          {CATEGORY_ORDER.map((category) => {
            const meta = CATEGORY_META[category];
            const checked = categories.includes(category);
            return (
              <label
                className={`cat-check${checked ? ' cat-check--on' : ''}`}
                key={category}
                style={{ borderColor: checked ? meta.color : undefined }}
              >
                <Checkbox
                  checked={checked}
                  data-testid={`filter-cat-${category}`}
                  onChange={(value) => toggleCategory(category, Boolean(value))}
                >
                  <span className="cat-check__dot" style={{ background: meta.color }} />
                  {meta.label}
                </Checkbox>
              </label>
            );
          })}
        </div>
      </div>
      <div className="tl-filters__row">
        <span className="tl-filters__label">时间范围</span>
        <RadioGroup
          value={range}
          data-testid="filter-range"
          onChange={(value) => onRangeChange(value as TimeRange)}
        >
          {RANGES.map((item) => (
            <Radio key={item} value={item} data-testid={`range-${item}`}>
              {RANGE_LABEL[item]}
            </Radio>
          ))}
        </RadioGroup>
        <Button size="small" variant="text" data-testid="filter-reset" onClick={onReset}>
          重置筛选
        </Button>
      </div>
    </div>
  );
}
