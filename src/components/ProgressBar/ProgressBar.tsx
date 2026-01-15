import { CheckCircle, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';

export type ProgressVariant = 'determinate' | 'indeterminate' | 'success' | 'error';
export type ProgressSize = 'sm' | 'md' | 'lg';

interface ProgressBarProps {
  variant?: ProgressVariant;
  value?: number;
  size?: ProgressSize;
  showPercentage?: boolean;
  showIcon?: boolean;
  className?: string;
  color?: 'primary' | 'success' | 'warning' | 'error' | 'info';
  animated?: boolean;
  shimmer?: boolean;
}

export default function ProgressBar({
  variant = 'determinate',
  value = 0,
  size = 'md',
  showPercentage = false,
  showIcon = true,
  className = '',
  color = 'primary',
  animated = true,
  shimmer = false,
}: ProgressBarProps) {
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (variant === 'success' || variant === 'error') {
      setIsAnimating(true);
      const timeout = setTimeout(() => setIsAnimating(false), 600);
      return () => clearTimeout(timeout);
    }
  }, [variant]);

  const heightClasses = {
    sm: 'h-1',
    md: 'h-2',
    lg: 'h-3',
  };

  const iconSizes = {
    sm: 16,
    md: 20,
    lg: 24,
  };

  const colorClasses = {
    primary: 'bg-accent-primary',
    success: 'bg-success',
    warning: 'bg-warning',
    error: 'bg-error',
    info: 'bg-info',
  };

  const gradientClasses = {
    primary: 'from-accent-primary to-accent-secondary',
    success: 'from-success to-success',
    warning: 'from-warning to-warning',
    error: 'from-error to-error',
    info: 'from-info to-info',
  };

  if (variant === 'success' && showIcon) {
    return (
      <div className={`flex items-center justify-center ${className}`}>
        <div
          className={`rounded-full bg-success p-2 ${
            isAnimating ? 'animate-scale-in' : ''
          }`}
        >
          <CheckCircle
            size={iconSizes[size] * 2}
            className="text-text-inverse animate-[checkmark_600ms_cubic-bezier(0.16,1,0.3,1)]"
          />
        </div>
      </div>
    );
  }

  if (variant === 'error' && showIcon) {
    return (
      <div className={`flex items-center justify-center ${className}`}>
        <div
          className={`rounded-full bg-error p-2 ${
            isAnimating ? 'animate-shake' : ''
          }`}
        >
          <XCircle
            size={iconSizes[size] * 2}
            className="text-text-inverse"
          />
        </div>
      </div>
    );
  }

  const clampedValue = Math.min(Math.max(value, 0), 100);

  return (
    <div className={`w-full ${className}`}>
      <div className="flex items-center gap-3">
        <div className={`flex-1 ${heightClasses[size]} bg-bg-secondary rounded-full overflow-hidden shadow-inner relative`}>
          {variant === 'indeterminate' ? (
            <div
              className={`h-full bg-gradient-to-r ${gradientClasses[color]} rounded-full absolute inset-0 animate-[indeterminate_1.5s_ease-in-out_infinite]`}
              style={{
                width: '40%',
              }}
            />
          ) : (
            <div
              className={`h-full ${
                animated ? 'transition-all duration-300 ease-out' : ''
              } ${
                shimmer
                  ? `bg-gradient-to-r ${gradientClasses[color]} relative overflow-hidden`
                  : colorClasses[color]
              } rounded-full`}
              style={{ width: `${clampedValue}%` }}
            >
              {shimmer && (
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-[shimmer_2s_infinite]" />
              )}
            </div>
          )}
        </div>
        {showPercentage && variant === 'determinate' && (
          <span className="text-sm font-semibold text-text-primary min-w-[3ch] text-right">
            {Math.round(clampedValue)}%
          </span>
        )}
      </div>
    </div>
  );
}
