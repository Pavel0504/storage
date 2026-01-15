import { ContentItem } from '../../types';
import ListRow from './ListRow';
import EmptyState from '../EmptyState/EmptyState';

interface ListViewProps {
  items: ContentItem[];
  onItemClick?: (item: ContentItem) => void;
  onItemDoubleClick?: (item: ContentItem) => void;
  onItemLongPress?: (item: ContentItem) => void;
  onItemContextMenu?: (event: React.MouseEvent, item: ContentItem) => void;
  selectedIds?: Set<string>;
  isSelectionMode?: boolean;
  isMobile?: boolean;
}

export default function ListView({
  items,
  onItemClick,
  onItemDoubleClick,
  onItemLongPress,
  onItemContextMenu,
  selectedIds = new Set(),
  isSelectionMode = false,
  isMobile = false,
}: ListViewProps) {
  const handleClick = (item: ContentItem) => {
    if (onItemClick) {
      onItemClick(item);
    }
  };

  const handleDoubleClick = (item: ContentItem) => {
    if (onItemDoubleClick) {
      onItemDoubleClick(item);
    }
  };

  const handleLongPress = (item: ContentItem) => {
    if (onItemLongPress) {
      onItemLongPress(item);
    }
  };

  const handleContextMenu = (event: React.MouseEvent, item: ContentItem) => {
    if (onItemContextMenu) {
      onItemContextMenu(event, item);
    }
  };

  if (items.length === 0) {
    return <EmptyState />;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-bg-secondary border-b border-border-primary sticky top-0">
          <tr>
            <th className="w-12 px-4 py-3"></th>
            <th className="text-left px-4 py-3 text-text-primary font-semibold text-sm">
              Название
            </th>
            <th className="text-left px-4 py-3 text-text-primary font-semibold text-sm mobile:hidden">
              Дата изменения
            </th>
            <th className="text-left px-4 py-3 text-text-primary font-semibold text-sm mobile:hidden tablet:hidden">
              Размер
            </th>
            <th className="w-24 px-4 py-3 text-center text-text-primary font-semibold text-sm mobile:hidden">
              Статус
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <ListRow
              key={item.id}
              item={item}
              isSelected={selectedIds.has(item.id)}
              onClick={handleClick}
              onDoubleClick={handleDoubleClick}
              onLongPress={handleLongPress}
              onContextMenu={handleContextMenu}
              isSelectionMode={isSelectionMode}
              isMobile={isMobile}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
