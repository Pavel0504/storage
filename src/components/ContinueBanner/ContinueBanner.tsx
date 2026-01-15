import { useState } from 'react';
import { Play, X } from 'lucide-react';
import { formatDuration } from '../../utils/formatters';

interface ContinueBannerProps {
  fileName: string;
  fileId: string;
  positionSeconds: number;
  durationSeconds: number;
  onContinue: (fileId: string) => void;
}

export default function ContinueBanner({
  fileName,
  fileId,
  positionSeconds,
  durationSeconds,
  onContinue,
}: ContinueBannerProps) {
  const [isVisible, setIsVisible] = useState(true);

  const handleClose = () => {
    setIsVisible(false);
    localStorage.setItem('continueBannerHidden', 'true');
  };

  const handleContinue = () => {
    onContinue(fileId);
  };

  if (!isVisible) {
    return null;
  }

  const progress = (positionSeconds / durationSeconds) * 100;

  return (
    <div className="bg-bg-elevated border-b border-border-primary shadow-md animate-slide-in-down">
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex items-center gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-text-secondary text-sm font-medium">
                Продолжить просмотр
              </span>
            </div>
            <h3 className="text-text-primary font-semibold truncate mb-2">
              {fileName}
            </h3>
            <div className="flex items-center gap-3 text-sm text-text-tertiary">
              <span>
                {formatDuration(positionSeconds)} / {formatDuration(durationSeconds)}
              </span>
              <div className="flex-1 max-w-xs h-1.5 bg-bg-secondary rounded-full overflow-hidden">
                <div
                  className="h-full bg-accent-primary rounded-full transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>

          <button
            onClick={handleContinue}
            className="flex items-center gap-2 px-6 py-3 rounded-md bg-accent-primary hover:bg-accent-hover text-text-inverse font-semibold transition-all shadow-sm hover:shadow-md transform hover:-translate-y-0.5"
          >
            <Play size={18} />
            <span className="mobile:hidden">Продолжить</span>
          </button>

          <button
            onClick={handleClose}
            className="p-2 rounded-md text-text-tertiary hover:text-text-primary hover:bg-bg-hover transition-colors"
            title="Закрыть"
          >
            <X size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}
