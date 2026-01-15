import { CheckCircle } from 'lucide-react';
import { ContentItem } from '../../types';
import { truncateText } from '../../utils/formatters';
import { useLongPress } from '../../hooks';
import Thumbnail from '../Thumbnail/Thumbnail';
import FileIcon from '../FileIcon/FileIcon';

interface GridCardProps {
  item: ContentItem;
  isSelected: boolean;
  onClick: (item: ContentItem) => void;
  onDoubleClick: (item: ContentItem) => void;
  onLongPress?: (item: ContentItem) => void;
  onContextMenu?: (event: React.MouseEvent, item: ContentItem) => void;
  isSelectionMode?: boolean;
  isMobile?: boolean;
}

export default function GridCard({
  item,
  isSelected,
  onClick,
  onDoubleClick,
  onLongPress,
  onContextMenu,
  isSelectionMode = false,
  isMobile = false,
}: GridCardProps) {

  const handleClick = () => {
    onClick(item);
  };

  const handleDoubleClick = () => {
    onDoubleClick(item);
  };

  const handleContextMenu = (event: React.MouseEvent) => {
    if (onContextMenu) {
      onContextMenu(event, item);
    }
  };

  const longPressHandlers = useLongPress({
    onLongPress: () => {
      if (onLongPress) {
        onLongPress(item);
      }
    },
    onClick: handleClick,
    delay: 600,
  });

  const displayName = truncateText(item.name, 30);
  const showTooltip = item.name.length > 30;

  return (
    <div
      onClick={isMobile ? undefined : handleClick}
      onDoubleClick={isMobile ? undefined : handleDoubleClick}
      onContextMenu={isMobile ? undefined : handleContextMenu}
      {...(isMobile ? longPressHandlers : {})}
      tabIndex={0}
      className={`
        relative p-4 rounded-lg border-2 cursor-pointer group
        transition-all
        hover:shadow-xl hover:-translate-y-[3px]
        focus:outline-none focus:ring-2 focus:ring-accent-primary focus:ring-offset-2 focus:ring-offset-bg-primary
        active:scale-[0.98] active:shadow-md
        ${
          isSelected
            ? 'border-accent-primary bg-accent-primary bg-opacity-10 shadow-lg'
            : 'border-border-primary bg-bg-elevated hover:border-accent-primary shadow-sm'
        }
      `}
      title={showTooltip ? item.name : undefined}
      style={{
        transition: 'transform 250ms cubic-bezier(0.4, 0, 0.2, 1), box-shadow 300ms cubic-bezier(0.4, 0, 0.2, 1), border-color 250ms ease-out, background-color 250ms ease-out',
      }}
    >
      {item.isViewed && item.type === 'file' && (
        <div className="absolute top-2 right-2 z-10 animate-scale-in">
          <div className="bg-success rounded-full p-1 shadow-md hover:shadow-lg hover:scale-110 transition-all duration-200">
            <CheckCircle size={16} className="text-text-inverse" />
          </div>
        </div>
      )}

      {isSelected && (
        <div className="absolute top-2 left-2 z-10 animate-scale-in">
          <div className="w-5 h-5 bg-accent-primary rounded border-2 border-text-inverse flex items-center justify-center shadow-md">
            <CheckCircle size={14} className="text-text-inverse" />
          </div>
        </div>
      )}

      <div className="aspect-square bg-bg-secondary rounded-lg mb-3 flex items-center justify-center transition-all duration-300 group-hover:bg-bg-hover group-hover:scale-[1.02] overflow-hidden">
        <Thumbnail
          src={item.thumbnail}
          alt={item.name}
          type={item.type === 'folder' ? 'folder' : item.file?.type || 'other'}
          mimeType={item.file?.mime_type}
          iconSize={48}
          lazyLoad={true}
        />
      </div>

      <div className="space-y-1">
        <p
          className="text-text-primary text-sm font-medium truncate group-hover:text-accent-primary transition-colors duration-200"
          title={showTooltip ? item.name : undefined}
        >
          {displayName}
        </p>

        <div className="flex items-center justify-between text-xs text-text-tertiary">
          <span className="transition-colors duration-200 group-hover:text-text-secondary">
            {new Date(item.created_at).toLocaleDateString('ru-RU', {
              day: 'numeric',
              month: 'short',
            })}
          </span>

          {item.file && item.type === 'file' && (
            <span className="flex items-center gap-1 transition-transform duration-200 group-hover:scale-110">
              <FileIcon
                type={item.file.type}
                mimeType={item.file.mime_type}
                size={12}
              />
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
