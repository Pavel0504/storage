import { useState, useEffect } from 'react';
import Lightbox from 'yet-another-react-lightbox';
import Zoom from 'yet-another-react-lightbox/plugins/zoom';
import Download from 'yet-another-react-lightbox/plugins/download';
import 'yet-another-react-lightbox/styles.css';
import { X, ZoomIn, ZoomOut, RotateCw, Download as DownloadIcon, Maximize } from 'lucide-react';

interface ImageLightboxProps {
  imageUrl: string;
  fileName: string;
  onClose: () => void;
}

export default function ImageLightbox({
  imageUrl,
  fileName,
  onClose,
}: ImageLightboxProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [rotation, setRotation] = useState(0);

  useEffect(() => {
    if (!isOpen) {
      onClose();
    }
  }, [isOpen, onClose]);

  const handleDownload = async () => {
    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading image:', error);
    }
  };

  const handleRotate = () => {
    setRotation((prev) => (prev + 90) % 360);
  };

  return (
    <>
      <style>{`
        .yarl__root {
          --yarl__color_backdrop: var(--overlay);
          --yarl__color_button: var(--text-primary);
          --yarl__color_button_active: var(--accent-primary);
          --yarl__color_button_disabled: var(--text-tertiary);
        }

        .yarl__toolbar {
          background: linear-gradient(to bottom, rgba(0, 0, 0, 0.9) 0%, rgba(0, 0, 0, 0.7) 50%, transparent 100%);
          backdrop-filter: blur(8px);
          padding: 1rem;
        }

        .yarl__button {
          background-color: rgba(255, 255, 255, 0.1);
          border-radius: 0.5rem;
          padding: 0.75rem;
          transition: all 200ms ease;
        }

        .yarl__button:hover {
          background-color: var(--accent-primary);
          transform: scale(1.1);
        }

        .yarl__slide_image {
          transform: rotate(${rotation}deg);
          transition: transform 300ms ease;
        }

        .yarl__icon {
          width: 24px;
          height: 24px;
        }

        @media (max-width: 768px) {
          .yarl__toolbar {
            padding: 0.5rem;
          }

          .yarl__button {
            padding: 0.5rem;
          }

          .yarl__icon {
            width: 20px;
            height: 20px;
          }
        }
      `}</style>

      <Lightbox
        open={isOpen}
        close={() => setIsOpen(false)}
        slides={[
          {
            src: imageUrl,
            alt: fileName,
          },
        ]}
        plugins={[Zoom, Download]}
        zoom={{
          maxZoomPixelRatio: 3,
          zoomInMultiplier: 2,
          doubleTapDelay: 300,
          doubleClickDelay: 300,
          doubleClickMaxStops: 2,
          keyboardMoveDistance: 50,
          wheelZoomDistanceFactor: 100,
          pinchZoomDistanceFactor: 100,
          scrollToZoom: true,
        }}
        toolbar={{
          buttons: [
            <button
              key="rotate"
              type="button"
              className="yarl__button"
              onClick={handleRotate}
              title="Повернуть"
            >
              <RotateCw className="yarl__icon" />
            </button>,
            <button
              key="download"
              type="button"
              className="yarl__button"
              onClick={handleDownload}
              title="Скачать"
            >
              <DownloadIcon className="yarl__icon" />
            </button>,
            'close',
          ],
        }}
        render={{
          buttonPrev: () => null,
          buttonNext: () => null,
        }}
        carousel={{
          finite: true,
        }}
        controller={{
          closeOnBackdropClick: true,
          closeOnPullDown: true,
          closeOnPullUp: false,
        }}
        animation={{
          fade: 250,
          swipe: 250,
          easing: {
            fade: 'ease',
            swipe: 'ease-out',
            navigation: 'ease-in-out',
          },
        }}
      />
    </>
  );
}
