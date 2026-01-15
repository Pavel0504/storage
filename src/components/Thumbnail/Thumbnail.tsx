import { useState, useEffect, useRef } from 'react';
import FileIcon from '../FileIcon/FileIcon';
import { FileType } from '../../types';

interface ThumbnailProps {
  src?: string | null;
  alt: string;
  type: 'folder' | FileType;
  mimeType?: string;
  className?: string;
  iconSize?: number;
  lazyLoad?: boolean;
}

export default function Thumbnail({
  src,
  alt,
  type,
  mimeType = '',
  className = '',
  iconSize = 48,
  lazyLoad = true,
}: ThumbnailProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isInView, setIsInView] = useState(!lazyLoad);
  const [hasError, setHasError] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!lazyLoad || !containerRef.current) {
      setIsInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsInView(true);
            observer.disconnect();
          }
        });
      },
      {
        rootMargin: '50px',
      }
    );

    observer.observe(containerRef.current);

    return () => {
      observer.disconnect();
    };
  }, [lazyLoad]);

  const handleLoad = () => {
    setIsLoaded(true);
  };

  const handleError = () => {
    setHasError(true);
  };

  const showImage = src && isInView && !hasError;

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full flex items-center justify-center ${className}`}
    >
      {showImage ? (
        <>
          {!isLoaded && (
            <div className="absolute inset-0 flex items-center justify-center">
              <FileIcon
                type={type}
                mimeType={mimeType}
                size={iconSize}
                className="animate-pulse opacity-50"
              />
            </div>
          )}
          <img
            ref={imgRef}
            src={src}
            alt={alt}
            onLoad={handleLoad}
            onError={handleError}
            className={`w-full h-full object-cover rounded-lg transition-opacity duration-300 ${
              isLoaded ? 'opacity-100' : 'opacity-0'
            }`}
            loading={lazyLoad ? 'lazy' : 'eager'}
          />
        </>
      ) : (
        <FileIcon type={type} mimeType={mimeType} size={iconSize} />
      )}
    </div>
  );
}
