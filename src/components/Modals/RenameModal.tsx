import { useState, useEffect } from 'react';
import { FileEdit, AlertCircle } from 'lucide-react';
import Modal from '../Modal';
import { validateFolderName, validateFileName } from '../../utils/validators';

interface RenameModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (newName: string) => Promise<void>;
  currentName: string;
  itemType: 'folder' | 'file';
}

export default function RenameModal({
  isOpen,
  onClose,
  onSubmit,
  currentName,
  itemType,
}: RenameModalProps) {
  const [newName, setNewName] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setNewName(currentName);
      setError('');
      setIsSubmitting(false);
    }
  }, [isOpen, currentName]);

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setNewName(value);

    if (error) {
      const validation = itemType === 'folder'
        ? validateFolderName(value)
        : validateFileName(value);

      if (validation.valid) {
        setError('');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (newName === currentName) {
      setError('Новое имя совпадает с текущим');
      return;
    }

    const validation = itemType === 'folder'
      ? validateFolderName(newName)
      : validateFileName(newName);

    if (!validation.valid) {
      setError(validation.error || 'Недопустимое имя');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      await onSubmit(newName);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : `Не удалось переименовать ${itemType === 'folder' ? 'папку' : 'файл'}`
      );
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    if (!isSubmitting) {
      onClose();
    }
  };

  const validation = itemType === 'folder'
    ? validateFolderName(newName)
    : validateFileName(newName);

  const isValid = validation.valid && newName !== currentName;

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleCancel}
      size="md"
      closeOnOverlayClick={!isSubmitting}
      closeOnEscape={!isSubmitting}
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="flex items-center gap-3 pb-4 border-b border-border-primary">
          <div className="p-3 rounded-lg bg-info bg-opacity-10">
            <FileEdit size={28} className="text-info" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-text-primary">
              Переименовать {itemType === 'folder' ? 'папку' : 'файл'}
            </h2>
            <p className="text-text-secondary text-sm mt-1">
              Введите новое имя для "{currentName}"
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="item-name"
            className="block text-sm font-medium text-text-primary"
          >
            Новое имя
          </label>
          <input
            id="item-name"
            type="text"
            value={newName}
            onChange={handleNameChange}
            placeholder="Новое имя"
            disabled={isSubmitting}
            autoFocus
            className={`w-full px-4 py-3 rounded-md bg-bg-secondary border-2 text-text-primary placeholder-text-tertiary
              focus:outline-none focus:ring-2 focus:ring-opacity-50 transition-all
              disabled:opacity-50 disabled:cursor-not-allowed
              ${
                error
                  ? 'border-error focus:border-error focus:ring-error'
                  : 'border-border-primary focus:border-info focus:ring-info'
              }
            `}
          />

          {error && (
            <div className="flex items-start gap-2 p-3 rounded-md bg-error bg-opacity-10 border border-error animate-slide-in-down">
              <AlertCircle size={18} className="text-error flex-shrink-0 mt-0.5" />
              <p className="text-sm text-error">{error}</p>
            </div>
          )}

          {newName && !error && (
            <p className="text-xs text-text-tertiary">
              {newName.length} / 255 символов
            </p>
          )}

          {newName === currentName && !error && (
            <div className="flex items-start gap-2 p-3 rounded-md bg-warning bg-opacity-10 border border-warning">
              <AlertCircle size={18} className="text-warning flex-shrink-0 mt-0.5" />
              <p className="text-sm text-warning">
                Новое имя совпадает с текущим
              </p>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-border-primary">
          <button
            type="button"
            onClick={handleCancel}
            disabled={isSubmitting}
            className="px-5 py-2.5 rounded-md border border-border-primary text-text-primary hover:bg-bg-hover transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Отмена
          </button>
          <button
            type="submit"
            disabled={!isValid || isSubmitting}
            className="px-5 py-2.5 rounded-md bg-info hover:bg-opacity-90 text-text-inverse font-semibold transition-all shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-info disabled:hover:shadow-sm flex items-center gap-2"
          >
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 border-2 border-text-inverse border-t-transparent rounded-full animate-spin" />
                <span>Изменение...</span>
              </>
            ) : (
              <>
                <FileEdit size={18} />
                <span>Изменить</span>
              </>
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}
