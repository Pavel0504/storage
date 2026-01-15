import { AlertTriangle } from 'lucide-react';
import Modal from '../Modal';
import { ContentItem } from '../../types';
import { truncateText } from '../../utils/formatters';

interface DeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  items: ContentItem[];
  isDeleting?: boolean;
}

export default function DeleteModal({
  isOpen,
  onClose,
  onConfirm,
  items,
  isDeleting = false,
}: DeleteModalProps) {
  const itemCount = items.length;
  const showList = itemCount <= 5;

  const handleConfirm = () => {
    onConfirm();
  };

  const handleCancel = () => {
    if (!isDeleting) {
      onClose();
    }
  };

  const getFolderCount = () => items.filter(item => item.type === 'folder').length;
  const getFileCount = () => items.filter(item => item.type === 'file').length;

  const getSummaryText = () => {
    const folders = getFolderCount();
    const files = getFileCount();

    const parts: string[] = [];
    if (folders > 0) {
      parts.push(`${folders} ${folders === 1 ? 'папку' : folders < 5 ? 'папки' : 'папок'}`);
    }
    if (files > 0) {
      parts.push(`${files} ${files === 1 ? 'файл' : files < 5 ? 'файла' : 'файлов'}`);
    }

    return parts.join(' и ');
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleCancel}
      size="md"
      closeOnOverlayClick={!isDeleting}
      closeOnEscape={!isDeleting}
    >
      <div className="space-y-6">
        <div className="flex items-start gap-4 pb-4 border-b border-border-primary">
          <div className="p-3 rounded-lg bg-error bg-opacity-10 flex-shrink-0">
            <AlertTriangle size={28} className="text-error" />
          </div>
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-text-primary mb-2">
              Подтвердите удаление
            </h2>
            <p className="text-text-secondary text-sm">
              Это действие нельзя будет отменить
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <p className="text-text-primary">
            {itemCount === 1 ? (
              <>
                Вы точно хотите удалить{' '}
                <span className="font-semibold text-error">
                  {items[0].type === 'folder' ? 'папку' : 'файл'} "{items[0].name}"
                </span>
                ?
              </>
            ) : (
              <>
                Вы точно хотите удалить{' '}
                <span className="font-semibold text-error">
                  {getSummaryText()}
                </span>
                ?
              </>
            )}
          </p>

          {showList && itemCount > 1 && (
            <div className="bg-bg-secondary rounded-lg border border-border-primary p-4 max-h-48 overflow-y-auto">
              <p className="text-sm text-text-secondary mb-3 font-medium">
                Будут удалены:
              </p>
              <ul className="space-y-2">
                {items.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center gap-2 text-sm text-text-primary"
                  >
                    <div className="w-1.5 h-1.5 rounded-full bg-error flex-shrink-0" />
                    <span className="truncate">
                      {truncateText(item.name, 50)}
                    </span>
                    <span className="text-text-tertiary text-xs">
                      ({item.type === 'folder' ? 'папка' : 'файл'})
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {!showList && itemCount > 1 && (
            <div className="bg-error bg-opacity-5 rounded-lg border-2 border-error border-opacity-30 p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle size={20} className="text-error flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm text-text-primary font-medium mb-1">
                    Множественное удаление
                  </p>
                  <p className="text-sm text-text-secondary">
                    Выбрано элементов: <span className="font-semibold text-error">{itemCount}</span>
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="bg-warning bg-opacity-10 rounded-lg border border-warning p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle size={18} className="text-warning flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm text-warning font-medium mb-1">
                  Внимание
                </p>
                <p className="text-sm text-text-secondary">
                  {items.some(item => item.type === 'folder')
                    ? 'При удалении папок будет удалено всё их содержимое. '
                    : ''}
                  Восстановить удаленные элементы будет невозможно.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-border-primary">
          <button
            type="button"
            onClick={handleCancel}
            disabled={isDeleting}
            className="px-6 py-2.5 rounded-md border border-border-primary text-text-primary hover:bg-bg-hover transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Отмена
          </button>
          <button
            onClick={handleConfirm}
            disabled={isDeleting}
            className="px-6 py-2.5 rounded-md bg-error hover:bg-opacity-90 text-text-inverse font-semibold transition-all shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-error disabled:hover:shadow-sm flex items-center gap-2"
          >
            {isDeleting ? (
              <>
                <div className="w-4 h-4 border-2 border-text-inverse border-t-transparent rounded-full animate-spin" />
                <span>Удаление...</span>
              </>
            ) : (
              <>
                <AlertTriangle size={18} />
                <span>Подтвердить удаление</span>
              </>
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
}
