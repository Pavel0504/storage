import { useState, useEffect } from 'react';
import { FolderPlus, AlertCircle } from 'lucide-react';
import Modal from '../Modal';
import { validateFolderName } from '../../utils/validators';

interface CreateFolderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (name: string) => Promise<void>;
  parentFolderId?: string | null;
}

export default function CreateFolderModal({
  isOpen,
  onClose,
  onSubmit,
  parentFolderId,
}: CreateFolderModalProps) {
  const [folderName, setFolderName] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setFolderName('');
      setError('');
      setIsSubmitting(false);
    }
  }, [isOpen]);

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setFolderName(value);

    if (error) {
      const validation = validateFolderName(value);
      if (validation.valid) {
        setError('');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validation = validateFolderName(folderName);
    if (!validation.valid) {
      setError(validation.error || 'Недопустимое имя папки');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      await onSubmit(folderName);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось создать папку');
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    if (!isSubmitting) {
      onClose();
    }
  };

  const validation = validateFolderName(folderName);
  const isValid = validation.valid;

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
          <div className="p-3 rounded-lg bg-accent-primary bg-opacity-10">
            <FolderPlus size={28} className="text-accent-primary" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-text-primary">
              Создать папку
            </h2>
            <p className="text-text-secondary text-sm mt-1">
              Введите название для новой папки
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="folder-name"
            className="block text-sm font-medium text-text-primary"
          >
            Название папки
          </label>
          <input
            id="folder-name"
            type="text"
            value={folderName}
            onChange={handleNameChange}
            placeholder="Моя папка"
            disabled={isSubmitting}
            autoFocus
            className={`w-full px-4 py-3 rounded-md bg-bg-secondary border-2 text-text-primary placeholder-text-tertiary
              focus:outline-none focus:ring-2 focus:ring-opacity-50 transition-all
              disabled:opacity-50 disabled:cursor-not-allowed
              ${
                error
                  ? 'border-error focus:border-error focus:ring-error'
                  : 'border-border-primary focus:border-accent-primary focus:ring-accent-primary'
              }
            `}
          />

          {error && (
            <div className="flex items-start gap-2 p-3 rounded-md bg-error bg-opacity-10 border border-error animate-slide-in-down">
              <AlertCircle size={18} className="text-error flex-shrink-0 mt-0.5" />
              <p className="text-sm text-error">{error}</p>
            </div>
          )}

          {folderName && !error && (
            <p className="text-xs text-text-tertiary">
              {folderName.length} / 255 символов
            </p>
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
            className="px-5 py-2.5 rounded-md bg-accent-primary hover:bg-accent-hover text-text-inverse font-semibold transition-all shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-accent-primary disabled:hover:shadow-sm flex items-center gap-2"
          >
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 border-2 border-text-inverse border-t-transparent rounded-full animate-spin" />
                <span>Создание...</span>
              </>
            ) : (
              <>
                <FolderPlus size={18} />
                <span>Создать</span>
              </>
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}
