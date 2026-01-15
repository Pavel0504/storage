import { ContentItem } from '../../types';
import GridCard from './GridCard';
import EmptyState from '../EmptyState/EmptyState';

interface GridViewProps {
  items: ContentItem[];
  onItemClick?: (item: ContentItem) => void;
  onItemDoubleClick?: (item: ContentItem) => void;
  onItemLongPress?: (item: ContentItem) => void;
  onItemContextMenu?: (event: React.MouseEvent, item: ContentItem) => void;
  selectedIds?: Set<string>;
  isSelectionMode?: boolean;
  isMobile?: boolean;
}

export default function GridView({
  items,
  onItemClick,
  onItemDoubleClick,
  onItemLongPress,
  onItemContextMenu,
  selectedIds = new Set(),
  isSelectionMode = false,
  isMobile = false,
}: GridViewProps) {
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
    <div className="grid grid-cols-2 tablet:grid-cols-3 desktop:grid-cols-4 desktop:grid-cols-5 xl:grid-cols-6 gap-4 p-4">
      {items.map((item) => (
        <GridCard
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
    </div>
  );
}
