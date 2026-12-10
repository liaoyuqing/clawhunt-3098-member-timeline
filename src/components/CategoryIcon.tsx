import { CalendarIcon, ChatIcon, FileIcon, LinkIcon, ToolsIcon } from 'tdesign-icons-react';
import { CATEGORY_META } from '../lib/mockData';
import type { EventCategory } from '../lib/types';

const ICONS: Record<EventCategory, typeof ChatIcon> = {
  interaction: ChatIcon,
  activity: CalendarIcon,
  match: LinkIcon,
  service: ToolsIcon,
  contract: FileIcon,
};

interface CategoryIconProps {
  category: EventCategory;
  size?: string;
}

/** 5 类事件各一个 TDesign 图标 + 一种主色，data-icon 供断言「图标互不相同」。 */
export function CategoryIcon({ category, size = '20px' }: CategoryIconProps) {
  const meta = CATEGORY_META[category];
  const Icon = ICONS[category];
  return (
    <span
      className="cat-icon"
      data-testid={`category-icon-${category}`}
      data-icon={meta.iconKey}
      data-color={meta.color}
      style={{ color: meta.color, borderColor: meta.color, backgroundColor: `${meta.color}1a` }}
      title={meta.label}
    >
      <Icon size={size} />
    </span>
  );
}
