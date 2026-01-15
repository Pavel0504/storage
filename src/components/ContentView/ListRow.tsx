import { CheckCircle } from 'lucide-react';
import { ContentItem } from '../../types';
import { formatFileSize, formatRelativeTime } from '../../utils/formatters';
import { useLongPress } from '../../hooks';
import FileIcon from '../FileIcon/FileIcon';

interface ListRowProps {
  item: ContentItem;
  isSelected: boolean;
  onClick: (item: ContentItem) => void;
  onDoubleClick: (item: ContentItem) => void;
  onLongPress?: (item: ContentItem) => void;
  onContextMenu?: (event: React.MouseEvent, item: ContentItem) => void;
  isSelectionMode?: boolean;
  isMobile?: boolean;
}

export default function ListRow({
  item,
  isSelected,
  onClick,
  onDoubleClick,
  onLongPress,
  onContextMenu,
  isSelectionMode = false,
  isMobile = false,
}: ListRowProps) {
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

  return (
    <tr
      onClick={isMobile ? undefined : handleClick}
      onDoubleClick={isMobile ? undefined : handleDoubleClick}
      onContextMenu={isMobile ? undefined : handleContextMenu}
      {...(isMobile ? longPressHandlers : {})}
      tabIndex={0}
      className={`
        border-b border-border-secondary cursor-pointer
        transition-all
        focus:outline-none focus:ring-2 focus:ring-accent-primary focus:ring-inset
        active:scale-[0.995]
        ${
          isSelected
            ? 'bg-accent-primary bg-opacity-10 hover:bg-accent-primary hover:bg-opacity-15 shadow-sm'
            : 'hover:bg-bg-hover hover:shadow-md'
        }
      `}
      style={{
        transition: 'background-color 250ms cubic-bezier(0.4, 0, 0.2, 1), box-shadow 250ms cubic-bezier(0.4, 0, 0.2, 1), transform 150ms cubic-bezier(0.4, 0, 0.2, 1)',
      }}
    >
      <td className="px-4 py-3">
        <div className="flex items-center justify-center">
          {isSelected ? (
            <div className="w-5 h-5 bg-accent-primary rounded border-2 border-text-inverse flex items-center justify-center shadow-md animate-scale-in">
              <CheckCircle size={14} className="text-text-inverse" />
            </div>
          ) : (
            <FileIcon
              type={item.type === 'folder' ? 'folder' : item.file?.type || 'other'}
              mimeType={item.file?.mime_type}
              size={20}
            />
          )}
        </div>
      </td>

      <td className="px-4 py-3">
        <div className="flex items-center gap-3 group-hover:translate-x-[2px] transition-transform duration-200">
          <FileIcon
            type={item.type === 'folder' ? 'folder' : item.file?.type || 'other'}
            mimeType={item.file?.mime_type}
            size={24}
          />
          <span className="text-text-primary font-medium truncate">
            {item.name}
          </span>
        </div>
      </td>

      <td className="px-4 py-3 mobile:hidden">
        <span className="text-text-secondary text-sm">
          {formatRelativeTime(item.updated_at)}
        </span>
      </td>

      <td className="px-4 py-3 mobile:hidden tablet:hidden">
        <span className="text-text-secondary text-sm">
          {item.file?.size ? formatFileSize(item.file.size) : '—'}
        </span>
      </td>

      <td className="px-4 py-3 text-center mobile:hidden">
        {item.isViewed && item.type === 'file' && (
          <div className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-success bg-opacity-10 text-success text-xs font-medium transition-all hover:bg-opacity-20 hover:scale-105">
            <CheckCircle size={14} />
            <span>Просмотрено</span>
          </div>
        )}
      </td>
    </tr>
  );
}
