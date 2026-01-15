import { FolderOpen, Upload, FileX } from 'lucide-react';

interface EmptyStateProps {
  title?: string;
  description?: string;
  icon?: 'folder' | 'files' | 'search';
  actionLabel?: string;
  onAction?: () => void;
  showUploadHint?: boolean;
}

export default function EmptyState({
  title = 'Нет файлов',
  description = 'Загрузите первый файл или создайте папку',
  icon = 'files',
  actionLabel,
  onAction,
  showUploadHint = true,
}: EmptyStateProps) {
  const icons = {
    folder: FolderOpen,
    files: FileX,
    search: FileX,
  };

  const Icon = icons[icon];

  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 animate-fade-in">
      <div className="relative mb-6 animate-scale-in">
        <div className="absolute inset-0 bg-accent-primary opacity-10 blur-3xl rounded-full"></div>
        <div className="relative bg-bg-secondary rounded-full p-8 border-2 border-border-primary">
          <Icon size={64} className="text-text-tertiary" strokeWidth={1.5} />
        </div>
      </div>

      <h3 className="text-xl font-semibold text-text-primary mb-2 text-center">
        {title}
      </h3>

      <p className="text-text-secondary text-center mb-6 max-w-md">
        {description}
      </p>

      {showUploadHint && (
        <div className="flex flex-col sm:flex-row items-center gap-3 text-sm text-text-tertiary">
          <div className="flex items-center gap-2">
            <Upload size={16} />
            <span>Нажмите "Загрузить" чтобы добавить файлы</span>
          </div>
          <span className="mobile:hidden">или</span>
          <div className="flex items-center gap-2">
            <FolderOpen size={16} />
            <span>Создайте папку для организации</span>
          </div>
        </div>
      )}

      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="mt-6 px-6 py-3 rounded-md bg-accent-primary hover:bg-accent-hover text-text-inverse font-semibold transition-all shadow-sm hover:shadow-md transform hover:-translate-y-0.5"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
