import { useState, useRef, useEffect } from 'react';
import { Upload, X, FileIcon as FileIconLucide, Image, Video, AlertCircle, CheckCircle, RefreshCw } from 'lucide-react';
import Modal from '../Modal';
import { formatFileSize } from '../../utils/formatters';
import { getFileTypeFromMimeType } from '../../utils/fileHelpers';
import { uploadService } from '../../services/uploadService';
import { File as FileType } from '../../types';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpload: (files: File[]) => Promise<void>;
  folderId?: string | null;
}

interface SelectedFile {
  file: File;
  id: string;
  preview?: string;
  error?: string;
  valid: boolean;
  progress: number;
  status: 'pending' | 'uploading' | 'completed' | 'failed';
}

const MAX_FILE_SIZE = 5 * 1024 * 1024 * 1024;
const ALLOWED_TYPES = {
  video: ['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime', 'video/x-msvideo'],
  image: ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'],
  document: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
             'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
             'text/plain', 'text/csv'],
};

export default function UploadModal({
  isOpen,
  onClose,
  onUpload,
  folderId,
}: UploadModalProps) {
  const [selectedFiles, setSelectedFiles] = useState<SelectedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) {
      setSelectedFiles([]);
      setIsDragging(false);
    }
  }, [isOpen]);

  useEffect(() => {
    return () => {
      selectedFiles.forEach(selectedFile => {
        if (selectedFile.preview && selectedFile.preview.startsWith('blob:')) {
          URL.revokeObjectURL(selectedFile.preview);
        }
      });
    };
  }, [selectedFiles]);

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files);
    addFiles(files);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      addFiles(files);
      e.target.value = '';
    }
  };

  const validateFile = (file: File): { valid: boolean; error?: string } => {
    if (file.size > MAX_FILE_SIZE) {
      return {
        valid: false,
        error: `Размер файла превышает ${formatFileSize(MAX_FILE_SIZE)}`,
      };
    }

    const allAllowedTypes = [
      ...ALLOWED_TYPES.video,
      ...ALLOWED_TYPES.image,
      ...ALLOWED_TYPES.document,
    ];

    if (!allAllowedTypes.includes(file.type)) {
      return {
        valid: false,
        error: 'Неподдерживаемый тип файла',
      };
    }

    return { valid: true };
  };

  const addFiles = (files: File[]) => {
    const existingNames = new Set(selectedFiles.map(f => f.file.name));

    const newFiles: SelectedFile[] = files
      .filter(file => !existingNames.has(file.name))
      .map((file) => {
        const id = Math.random().toString(36).substring(7);
        const validation = validateFile(file);

        const selectedFile: SelectedFile = {
          file,
          id,
          valid: validation.valid,
          error: validation.error,
          progress: 0,
          status: 'pending',
        };

        if (validation.valid && file.type.startsWith('image/')) {
          const reader = new FileReader();
          reader.onload = (e) => {
            setSelectedFiles((prev) =>
              prev.map((f) =>
                f.id === id ? { ...f, preview: e.target?.result as string } : f
              )
            );
          };
          reader.readAsDataURL(file);
        }

        if (validation.valid && file.type.startsWith('video/')) {
          const video = document.createElement('video');
          video.preload = 'metadata';
          video.onloadedmetadata = () => {
            video.currentTime = 1;
          };
          video.onseeked = () => {
            const canvas = document.createElement('canvas');
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const ctx = canvas.getContext('2d');
            if (ctx) {
              ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
              const preview = canvas.toDataURL();
              setSelectedFiles((prev) =>
                prev.map((f) =>
                  f.id === id ? { ...f, preview } : f
                )
              );
            }
            URL.revokeObjectURL(video.src);
          };
          video.src = URL.createObjectURL(file);
        }

        return selectedFile;
      });

    setSelectedFiles((prev) => [...prev, ...newFiles]);
  };

  const removeFile = (id: string) => {
    setSelectedFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const handleBrowseClick = () => {
    fileInputRef.current?.click();
  };

  const handleClose = () => {
    setSelectedFiles([]);
    onClose();
  };

  const uploadFile = async (selectedFile: SelectedFile) => {
    setSelectedFiles(prev =>
      prev.map(f =>
        f.id === selectedFile.id
          ? { ...f, status: 'uploading' as const, progress: 0, error: undefined }
          : f
      )
    );

    uploadService.uploadFile(
      selectedFile.file,
      folderId || null,
      (progressEvent) => {
        setSelectedFiles(prev =>
          prev.map(f =>
            f.id === selectedFile.id
              ? { ...f, progress: progressEvent.progress }
              : f
          )
        );
      },
      (completeEvent) => {
        setSelectedFiles(prev =>
          prev.map(f =>
            f.id === selectedFile.id
              ? { ...f, status: 'completed' as const, progress: 100 }
              : f
          )
        );

        if (onUpload) {
          onUpload([selectedFile.file]);
        }
      },
      (errorEvent) => {
        setSelectedFiles(prev =>
          prev.map(f =>
            f.id === selectedFile.id
              ? {
                  ...f,
                  status: 'failed' as const,
                  error: errorEvent.error,
                }
              : f
          )
        );
      }
    );
  };

  const handleUpload = async () => {
    const filesToUpload = validFiles.filter(f => f.status === 'pending');

    if (filesToUpload.length === 0) return;

    for (const selectedFile of filesToUpload) {
      await uploadFile(selectedFile);
    }
  };

  const handleRetry = async (selectedFile: SelectedFile) => {
    await uploadFile(selectedFile);
  };

  const handleRetryAll = async () => {
    for (const selectedFile of failedFiles) {
      await uploadFile(selectedFile);
    }
  };

  const getFileIcon = (file: File) => {
    if (file.type.startsWith('image/')) {
      return <Image size={20} className="text-success" />;
    }
    if (file.type.startsWith('video/')) {
      return <Video size={20} className="text-info" />;
    }
    return <FileIconLucide size={20} className="text-text-tertiary" />;
  };

  const getFileTypeLabel = (file: File): string => {
    const type = getFileTypeFromMimeType(file.type);
    const labels: Record<string, string> = {
      video: 'Видео',
      image: 'Изображение',
      document: 'Документ',
      other: 'Файл',
    };
    return labels[type] || 'Файл';
  };

  const validFiles = selectedFiles.filter(f => f.valid);
  const invalidFiles = selectedFiles.filter(f => !f.valid);
  const totalSize = validFiles.reduce((sum, f) => sum + f.file.size, 0);

  const isUploading = selectedFiles.some(f => f.status === 'uploading');
  const uploadingFiles = selectedFiles.filter(f => f.status === 'uploading');
  const completedFiles = selectedFiles.filter(f => f.status === 'completed');
  const failedFiles = selectedFiles.filter(f => f.status === 'failed');
  const pendingFiles = selectedFiles.filter(f => f.status === 'pending' && f.valid);

  const overallProgress = validFiles.length > 0
    ? Math.round(validFiles.reduce((sum, f) => sum + f.progress, 0) / validFiles.length)
    : 0;

  const allCompleted = validFiles.length > 0 && completedFiles.length === validFiles.length && !isUploading;

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      size="lg"
      closeOnOverlayClick={!isUploading}
      closeOnEscape={!isUploading}
    >
      <div className="space-y-6">
        <div className="flex items-center gap-3 pb-4 border-b border-border-primary">
          <div className="p-3 rounded-lg bg-accent-primary bg-opacity-10">
            <Upload size={28} className="text-accent-primary" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-text-primary">
              Загрузить файлы
            </h2>
            <p className="text-text-secondary text-sm mt-1">
              Выберите файлы для загрузки или перетащите их сюда
            </p>
          </div>
        </div>

        <div
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          className={`
            relative border-2 border-dashed rounded-lg p-8 transition-all
            ${
              isDragging
                ? 'border-accent-primary bg-accent-primary bg-opacity-10'
                : 'border-border-primary bg-bg-secondary hover:border-accent-primary hover:bg-bg-hover'
            }
          `}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept={[
              ...ALLOWED_TYPES.video,
              ...ALLOWED_TYPES.image,
              ...ALLOWED_TYPES.document,
            ].join(',')}
            onChange={handleFileSelect}
            className="hidden"
          />

          <div className="flex flex-col items-center justify-center text-center">
            <div
              className={`mb-4 p-4 rounded-full transition-colors ${
                isDragging
                  ? 'bg-accent-primary text-text-inverse'
                  : 'bg-bg-elevated text-accent-primary'
              }`}
            >
              <Upload size={32} />
            </div>

            <h3 className="text-lg font-semibold text-text-primary mb-2">
              {isDragging
                ? 'Отпустите файлы для загрузки'
                : 'Перетащите файлы сюда'}
            </h3>

            <p className="text-text-secondary mb-4">
              или
            </p>

            <button
              onClick={handleBrowseClick}
              className="px-6 py-3 rounded-md bg-accent-primary hover:bg-accent-hover text-text-inverse font-semibold transition-all shadow-sm hover:shadow-md"
            >
              Выбрать файлы
            </button>

            <p className="text-text-tertiary text-sm mt-4">
              Поддерживаются видео, изображения и документы
            </p>
            <p className="text-text-tertiary text-xs mt-2">
              Максимальный размер файла: {formatFileSize(MAX_FILE_SIZE)}
            </p>
          </div>
        </div>

        {selectedFiles.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-text-primary">
                  Выбранные файлы ({selectedFiles.length})
                </h3>
                {validFiles.length > 0 && (
                  <p className="text-sm text-text-secondary mt-0.5">
                    {validFiles.length} файлов, {formatFileSize(totalSize)}
                  </p>
                )}
              </div>
              <button
                onClick={() => setSelectedFiles([])}
                disabled={isUploading}
                className="text-sm text-text-tertiary hover:text-text-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Очистить все
              </button>
            </div>

            {isUploading && (
              <div className="p-4 rounded-lg bg-accent-primary bg-opacity-5 border-2 border-accent-primary animate-fade-in">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <p className="text-sm font-semibold text-text-primary">
                      Загрузка файлов
                    </p>
                    <p className="text-xs text-text-secondary mt-0.5">
                      {completedFiles.length} из {validFiles.length} загружено
                      {failedFiles.length > 0 && `, ${failedFiles.length} ошибок`}
                    </p>
                  </div>
                  <span className="text-2xl font-bold text-accent-primary">
                    {overallProgress}%
                  </span>
                </div>
                <div className="h-2.5 bg-bg-elevated rounded-full overflow-hidden shadow-inner">
                  <div
                    className="h-full bg-gradient-to-r from-accent-primary to-accent-secondary rounded-full transition-all duration-300 ease-out relative overflow-hidden"
                    style={{ width: `${overallProgress}%` }}
                  >
                    <div className="absolute inset-0 bg-white opacity-20 animate-pulse"></div>
                  </div>
                </div>
              </div>
            )}

            {invalidFiles.length > 0 && (
              <div className="flex items-start gap-2 p-3 rounded-md bg-warning bg-opacity-10 border border-warning">
                <AlertCircle size={18} className="text-warning flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm text-warning font-medium">
                    {invalidFiles.length} файл(ов) не будут загружены
                  </p>
                  <p className="text-xs text-warning opacity-80 mt-1">
                    Проверьте размер и тип файлов
                  </p>
                </div>
              </div>
            )}

            {!isUploading && (completedFiles.length > 0 || failedFiles.length > 0) && (
              <div className="grid grid-cols-2 gap-3 animate-slide-in-up">
                {completedFiles.length > 0 && (
                  <div className="flex items-start gap-2 p-3 rounded-md bg-success bg-opacity-10 border border-success">
                    <CheckCircle size={18} className="text-success flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-sm text-success font-medium">
                        Успешно загружено
                      </p>
                      <p className="text-xs text-success opacity-80 mt-1">
                        {completedFiles.length} {completedFiles.length === 1 ? 'файл' : 'файлов'}
                      </p>
                    </div>
                  </div>
                )}

                {failedFiles.length > 0 && (
                  <div className="flex items-start gap-2 p-3 rounded-md bg-error bg-opacity-10 border border-error">
                    <AlertCircle size={18} className="text-error flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-sm text-error font-medium">
                        Ошибка загрузки
                      </p>
                      <p className="text-xs text-error opacity-80 mt-1">
                        {failedFiles.length} {failedFiles.length === 1 ? 'файл' : 'файлов'}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {allCompleted && failedFiles.length === 0 && (
              <div className="p-4 rounded-lg bg-success bg-opacity-10 border-2 border-success animate-scale-in">
                <div className="flex items-center justify-center gap-3">
                  <div className="p-2 rounded-full bg-success">
                    <CheckCircle size={24} className="text-text-inverse" />
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-bold text-success">
                      Файлы успешно загружены!
                    </p>
                    <p className="text-sm text-text-secondary mt-1">
                      Нажмите "Готово" чтобы закрыть окно
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="max-h-64 overflow-y-auto space-y-2 pr-2">
              {selectedFiles.map((selectedFile) => (
                <div
                  key={selectedFile.id}
                  className={`flex items-center gap-3 p-3 rounded-lg border transition-all ${
                    selectedFile.status === 'failed'
                      ? 'bg-error bg-opacity-5 border-error'
                      : !selectedFile.valid
                      ? 'bg-error bg-opacity-5 border-error border-opacity-30'
                      : 'bg-bg-secondary border-border-primary hover:bg-bg-hover'
                  }`}
                >
                  <div className="relative">
                    {selectedFile.preview ? (
                      <div className="relative">
                        <img
                          src={selectedFile.preview}
                          alt={selectedFile.file.name}
                          className="w-12 h-12 object-cover rounded"
                        />
                        {selectedFile.valid && (
                          <div className="absolute -top-1 -right-1 bg-success rounded-full p-0.5">
                            <CheckCircle size={12} className="text-text-inverse" />
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className={`w-12 h-12 flex items-center justify-center rounded ${
                        selectedFile.valid ? 'bg-bg-elevated' : 'bg-error bg-opacity-10'
                      }`}>
                        {getFileIcon(selectedFile.file)}
                      </div>
                    )}
                    {!selectedFile.valid && (
                      <div className="absolute -top-1 -right-1 bg-error rounded-full p-0.5">
                        <AlertCircle size={12} className="text-text-inverse" />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <p className={`font-medium truncate ${
                        selectedFile.valid ? 'text-text-primary' : 'text-error'
                      }`}>
                        {selectedFile.file.name}
                      </p>
                      <span className={`text-xs px-1.5 py-0.5 rounded ${
                        selectedFile.valid
                          ? 'bg-accent-primary bg-opacity-10 text-accent-primary'
                          : 'bg-error bg-opacity-10 text-error'
                      }`}>
                        {getFileTypeLabel(selectedFile.file)}
                      </span>
                    </div>

                    {selectedFile.status === 'uploading' && (
                      <div className="mb-1.5">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs text-accent-primary font-medium">
                            Загрузка...
                          </span>
                          <span className="text-xs text-accent-primary font-semibold">
                            {selectedFile.progress}%
                          </span>
                        </div>
                        <div className="h-1.5 bg-bg-elevated rounded-full overflow-hidden">
                          <div
                            className="h-full bg-accent-primary rounded-full transition-all duration-300 ease-out"
                            style={{ width: `${selectedFile.progress}%` }}
                          />
                        </div>
                      </div>
                    )}

                    {selectedFile.status === 'completed' && (
                      <div className="flex items-center gap-1.5 mb-1">
                        <CheckCircle size={14} className="text-success" />
                        <span className="text-xs text-success font-medium">
                          Загружено
                        </span>
                      </div>
                    )}

                    {selectedFile.status === 'failed' && (
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5">
                          <AlertCircle size={14} className="text-error" />
                          <span className="text-xs text-error font-medium">
                            Ошибка загрузки
                          </span>
                        </div>
                        {selectedFile.error && (
                          <p className="text-error text-xs">
                            {selectedFile.error}
                          </p>
                        )}
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      <p className="text-text-tertiary text-sm">
                        {formatFileSize(selectedFile.file.size)}
                      </p>
                      {selectedFile.error && selectedFile.status === 'pending' && (
                        <>
                          <span className="text-text-tertiary">•</span>
                          <p className="text-error text-xs truncate">
                            {selectedFile.error}
                          </p>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {selectedFile.status === 'failed' && (
                      <button
                        onClick={() => handleRetry(selectedFile)}
                        className="p-2 rounded-md text-warning hover:text-text-inverse hover:bg-warning transition-all"
                        title="Повторить загрузку"
                      >
                        <RefreshCw size={18} />
                      </button>
                    )}
                    <button
                      onClick={() => removeFile(selectedFile.id)}
                      disabled={selectedFile.status === 'uploading'}
                      className="p-2 rounded-md text-text-tertiary hover:text-error hover:bg-error hover:bg-opacity-10 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:text-text-tertiary disabled:hover:bg-transparent"
                      title={selectedFile.status === 'uploading' ? 'Идет загрузка' : 'Удалить'}
                    >
                      <X size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex items-center justify-between pt-4 border-t border-border-primary">
          <div className="text-sm text-text-secondary">
            {allCompleted ? (
              <div className="flex items-center gap-2 text-success animate-fade-in">
                <CheckCircle size={16} />
                <span className="font-semibold">
                  Все файлы успешно загружены!
                </span>
              </div>
            ) : validFiles.length > 0 && !isUploading && pendingFiles.length > 0 ? (
              <span>
                Готово к загрузке: <span className="font-semibold text-accent-primary">{pendingFiles.length}</span> {pendingFiles.length === 1 ? 'файл' : 'файлов'}
              </span>
            ) : isUploading ? (
              <span>
                Загружается: <span className="font-semibold text-accent-primary">{uploadingFiles.length}</span> {uploadingFiles.length === 1 ? 'файл' : 'файлов'}
              </span>
            ) : null}
          </div>
          <div className="flex items-center gap-3">
            {!allCompleted && (
              <button
                onClick={handleClose}
                disabled={isUploading}
                className="px-5 py-2.5 rounded-md border border-border-primary text-text-primary hover:bg-bg-hover transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Отмена
              </button>
            )}
            {failedFiles.length > 0 && !isUploading && (
              <button
                onClick={handleRetryAll}
                className="px-5 py-2.5 rounded-md bg-warning hover:bg-opacity-80 text-text-inverse font-semibold transition-all shadow-sm hover:shadow-md flex items-center gap-2"
              >
                <RefreshCw size={18} />
                <span>Повторить все ({failedFiles.length})</span>
              </button>
            )}
            {allCompleted ? (
              <button
                onClick={handleClose}
                className="px-6 py-2.5 rounded-md bg-success hover:bg-opacity-90 text-text-inverse font-semibold transition-all shadow-sm hover:shadow-md flex items-center gap-2 animate-scale-in"
              >
                <CheckCircle size={18} />
                <span>Готово</span>
              </button>
            ) : (
              <button
                onClick={handleUpload}
                disabled={pendingFiles.length === 0 || isUploading}
                className="px-5 py-2.5 rounded-md bg-accent-primary hover:bg-accent-hover text-text-inverse font-semibold transition-all shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-accent-primary disabled:hover:shadow-sm flex items-center gap-2"
              >
                {isUploading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-text-inverse border-t-transparent rounded-full animate-spin" />
                    <span>Загрузка...</span>
                  </>
                ) : (
                  <>
                    <Upload size={18} />
                    <span>Загрузить ({pendingFiles.length})</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
