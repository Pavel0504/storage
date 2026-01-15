import { Trash2, Download, FolderInput, Edit, X, FileEdit } from 'lucide-react';

interface SelectionActionBarProps {
  selectedCount: number;
  onDelete: () => void;
  onMove?: () => void;
  onDownload?: () => void;
  onEdit?: () => void;
  onRename?: () => void;
  onClear: () => void;
}

export default function SelectionActionBar({
  selectedCount,
  onDelete,
  onMove,
  onDownload,
  onEdit,
  onRename,
  onClear,
}: SelectionActionBarProps) {
  if (selectedCount === 0) {
    return null;
  }

  const isSingleSelection = selectedCount === 1;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 animate-slide-in-up">
      <div className="bg-bg-elevated rounded-lg shadow-2xl border-2 border-accent-primary px-6 py-4 flex items-center gap-4">
        <div className="flex items-center gap-2 px-3 py-2 bg-accent-primary bg-opacity-10 rounded-md border border-accent-primary">
          <span className="text-accent-primary font-semibold text-sm">
            Выбрано: {selectedCount}
          </span>
        </div>

        <div className="h-8 w-px bg-border-primary" />

        <div className="flex items-center gap-2">
          {onEdit && (
            <button
              onClick={onEdit}
              disabled={!isSingleSelection}
              className={`flex items-center gap-2 px-4 py-2 rounded-md transition-all ${
                isSingleSelection
                  ? 'bg-info hover:bg-opacity-80 text-text-inverse'
                  : 'bg-bg-secondary text-text-tertiary cursor-not-allowed opacity-50'
              }`}
              title={isSingleSelection ? 'Редактировать' : 'Выберите один элемент'}
            >
              <Edit size={18} />
              <span className="mobile:hidden">Редактировать</span>
            </button>
          )}

          {onRename && (
            <button
              onClick={onRename}
              disabled={!isSingleSelection}
              className={`flex items-center gap-2 px-4 py-2 rounded-md transition-all ${
                isSingleSelection
                  ? 'bg-info hover:bg-opacity-80 text-text-inverse'
                  : 'bg-bg-secondary text-text-tertiary cursor-not-allowed opacity-50'
              }`}
              title={isSingleSelection ? 'Переименовать' : 'Выберите один элемент'}
            >
              <FileEdit size={18} />
              <span className="mobile:hidden">Переименовать</span>
            </button>
          )}

          {onMove && (
            <button
              onClick={onMove}
              className="flex items-center gap-2 px-4 py-2 rounded-md bg-warning hover:bg-opacity-80 text-text-inverse transition-all"
              title="Переместить"
            >
              <FolderInput size={18} />
              <span className="mobile:hidden">Переместить</span>
            </button>
          )}

          {onDownload && (
            <button
              onClick={onDownload}
              className="flex items-center gap-2 px-4 py-2 rounded-md bg-success hover:bg-opacity-80 text-text-inverse transition-all"
              title="Скачать"
            >
              <Download size={18} />
              <span className="mobile:hidden">Скачать</span>
            </button>
          )}

          <button
            onClick={onDelete}
            className="flex items-center gap-2 px-4 py-2 rounded-md bg-error hover:bg-opacity-80 text-text-inverse transition-all"
            title="Удалить"
          >
            <Trash2 size={18} />
            <span className="mobile:hidden">Удалить</span>
          </button>
        </div>

        <div className="h-8 w-px bg-border-primary" />

        <button
          onClick={onClear}
          className="p-2 rounded-md hover:bg-bg-hover text-text-tertiary hover:text-text-primary transition-colors"
          title="Отменить выделение"
        >
          <X size={20} />
        </button>
      </div>
    </div>
  );
}
