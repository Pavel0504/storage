import { useEffect, useRef } from 'react';
import {
  FolderOpen,
  Edit,
  Trash2,
  FileEdit,
  Info,
} from 'lucide-react';

export interface ContextMenuItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  onClick: () => void;
  danger?: boolean;
  disabled?: boolean;
}

interface ContextMenuProps {
  x: number;
  y: number;
  items: ContextMenuItem[];
  onClose: () => void;
}

export default function ContextMenu({ x, y, items, onClose }: ContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const handleContextMenu = (event: MouseEvent) => {
      event.preventDefault();
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    document.addEventListener('contextmenu', handleContextMenu);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
      document.removeEventListener('contextmenu', handleContextMenu);
    };
  }, [onClose]);

  useEffect(() => {
    if (menuRef.current) {
      const menu = menuRef.current;
      const rect = menu.getBoundingClientRect();
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;

      let adjustedX = x;
      let adjustedY = y;

      if (x + rect.width > viewportWidth) {
        adjustedX = viewportWidth - rect.width - 10;
      }

      if (y + rect.height > viewportHeight) {
        adjustedY = viewportHeight - rect.height - 10;
      }

      menu.style.left = `${adjustedX}px`;
      menu.style.top = `${adjustedY}px`;
    }
  }, [x, y]);

  const handleItemClick = (item: ContextMenuItem) => {
    if (!item.disabled) {
      item.onClick();
      onClose();
    }
  };

  const needsDivider = (index: number) => {
    if (index === 0) return false;
    const currentItem = items[index];
    const previousItem = items[index - 1];
    return currentItem.danger && !previousItem.danger;
  };

  return (
    <div
      ref={menuRef}
      className="fixed z-50 min-w-[200px] bg-bg-elevated rounded-lg shadow-2xl border border-border-primary overflow-hidden animate-scale-in backdrop-blur-sm"
      style={{
        left: `${x}px`,
        top: `${y}px`,
        animationDuration: '150ms',
        animationTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      <div className="py-1.5">
        {items.map((item, index) => {
          const Icon = item.icon;
          const showDivider = needsDivider(index);

          return (
            <div key={item.id}>
              {showDivider && (
                <div className="my-1.5 h-px bg-border-secondary" />
              )}
              <button
                onClick={() => handleItemClick(item)}
                disabled={item.disabled}
                className={`w-full flex items-center gap-3 px-4 py-2.5 text-left text-sm
                  transition-all duration-150 ease-out
                  ${
                    item.disabled
                      ? 'opacity-40 cursor-not-allowed'
                      : item.danger
                      ? 'text-error hover:bg-error hover:bg-opacity-10 hover:pl-5 active:bg-error active:bg-opacity-15'
                      : 'text-text-primary hover:bg-bg-hover hover:pl-5 active:bg-bg-tertiary'
                  }
                `}
                style={{
                  transition: 'all 150ms cubic-bezier(0.4, 0, 0.2, 1)',
                }}
              >
                <Icon
                  size={18}
                  className={`flex-shrink-0 transition-transform duration-150 ${
                    item.disabled
                      ? ''
                      : 'group-hover:scale-110'
                  }`}
                  strokeWidth={item.danger ? 2 : 1.5}
                />
                <span className="font-medium flex-1">{item.label}</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function useContextMenu() {
  const handleContextMenu = (
    event: React.MouseEvent,
    callback: (x: number, y: number) => void
  ) => {
    event.preventDefault();
    callback(event.clientX, event.clientY);
  };

  return { handleContextMenu };
}

export function createContextMenuItems(
  type: 'folder' | 'file',
  handlers: {
    onOpen?: () => void;
    onEdit?: () => void;
    onRename?: () => void;
    onDelete?: () => void;
    onProperties?: () => void;
  }
): ContextMenuItem[] {
  const items: ContextMenuItem[] = [];

  if (handlers.onOpen) {
    items.push({
      id: 'open',
      label: 'Открыть',
      icon: FolderOpen,
      onClick: handlers.onOpen,
    });
  }

  if (handlers.onEdit) {
    items.push({
      id: 'edit',
      label: 'Редактировать',
      icon: Edit,
      onClick: handlers.onEdit,
    });
  }

  if (handlers.onRename) {
    items.push({
      id: 'rename',
      label: 'Переименовать',
      icon: FileEdit,
      onClick: handlers.onRename,
    });
  }

  if (handlers.onDelete) {
    items.push({
      id: 'delete',
      label: 'Удалить',
      icon: Trash2,
      onClick: handlers.onDelete,
      danger: true,
    });
  }

  if (handlers.onProperties) {
    items.push({
      id: 'properties',
      label: 'Свойства',
      icon: Info,
      onClick: handlers.onProperties,
    });
  }

  return items;
}
