import { useState, useEffect } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import {
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Download,
  X,
  Search,
  Maximize,
  Minimize,
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface PdfViewerProps {
  pdfUrl: string;
  fileName: string;
  onClose: () => void;
}

type ScaleMode = 'page-width' | 'page-fit' | 'custom';

export default function PdfViewer({
  pdfUrl,
  fileName,
  onClose,
}: PdfViewerProps) {
  const [numPages, setNumPages] = useState<number>(0);
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [scale, setScale] = useState<number>(1.0);
  const [scaleMode, setScaleMode] = useState<ScaleMode>('page-width');
  const [searchText, setSearchText] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [containerWidth, setContainerWidth] = useState<number>(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    const updateWidth = () => {
      const container = document.getElementById('pdf-container');
      if (container) {
        setContainerWidth(container.clientWidth - 48);
      }
    };

    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
  };

  const onDocumentLoadError = (error: Error) => {
    console.error('Error loading PDF:', error);
    showToast('error', 'Не удалось загрузить PDF файл', 5000);
  };

  const changePage = (offset: number) => {
    setPageNumber((prevPageNumber) => {
      const newPageNumber = prevPageNumber + offset;
      return Math.min(Math.max(1, newPageNumber), numPages);
    });
  };

  const previousPage = () => changePage(-1);
  const nextPage = () => changePage(1);

  const handleZoomIn = () => {
    setScaleMode('custom');
    setScale((prev) => Math.min(prev + 0.25, 3.0));
  };

  const handleZoomOut = () => {
    setScaleMode('custom');
    setScale((prev) => Math.max(prev - 0.25, 0.5));
  };

  const handleFitWidth = () => {
    setScaleMode('page-width');
  };

  const handleFitPage = () => {
    setScaleMode('page-fit');
  };

  const handleDownload = async () => {
    try {
      const response = await fetch(pdfUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      showToast('success', 'PDF файл загружен', 3000);
    } catch (error) {
      console.error('Error downloading PDF:', error);
      showToast('error', 'Не удалось скачать PDF файл', 5000);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchText.trim()) return;

    setIsSearching(true);
    showToast('info', 'Поиск в разработке', 3000);
    setTimeout(() => setIsSearching(false), 1000);
  };

  const toggleFullscreen = () => {
    const element = document.getElementById('pdf-viewer-container');
    if (!element) return;

    if (!isFullscreen) {
      if (element.requestFullscreen) {
        element.requestFullscreen();
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
    setIsFullscreen(!isFullscreen);
  };

  const getPageWidth = () => {
    if (scaleMode === 'page-width') {
      return containerWidth;
    }
    return undefined;
  };

  const getScale = () => {
    if (scaleMode === 'custom') {
      return scale;
    }
    if (scaleMode === 'page-fit') {
      return scale;
    }
    return undefined;
  };

  return (
    <div
      id="pdf-viewer-container"
      className="fixed inset-0 z-50 bg-bg-primary flex flex-col"
    >
      <div className="bg-bg-elevated border-b border-border-primary px-4 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <h2 className="text-text-primary font-semibold truncate">
            {fileName}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <form onSubmit={handleSearch} className="relative mobile:hidden">
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Поиск в документе..."
              className="w-64 px-3 py-2 pl-9 rounded-md bg-bg-secondary border border-border-primary text-text-primary placeholder-text-tertiary focus:outline-none focus:border-accent-primary text-sm"
            />
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary"
            />
          </form>

          <div className="flex items-center gap-1 bg-bg-secondary rounded-md p-1 border border-border-primary">
            <button
              onClick={handleZoomOut}
              disabled={scale <= 0.5}
              className="p-2 rounded-md text-text-primary hover:bg-bg-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              title="Уменьшить"
            >
              <ZoomOut size={18} />
            </button>
            <span className="px-3 text-text-primary text-sm font-medium min-w-[60px] text-center">
              {Math.round(scale * 100)}%
            </span>
            <button
              onClick={handleZoomIn}
              disabled={scale >= 3.0}
              className="p-2 rounded-md text-text-primary hover:bg-bg-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              title="Увеличить"
            >
              <ZoomIn size={18} />
            </button>
          </div>

          <div className="flex items-center gap-1 bg-bg-secondary rounded-md p-1 border border-border-primary mobile:hidden">
            <button
              onClick={handleFitWidth}
              className={`px-3 py-2 rounded-md text-sm transition-colors ${
                scaleMode === 'page-width'
                  ? 'bg-accent-primary text-text-inverse'
                  : 'text-text-primary hover:bg-bg-hover'
              }`}
              title="По ширине"
            >
              Ширина
            </button>
            <button
              onClick={handleFitPage}
              className={`px-3 py-2 rounded-md text-sm transition-colors ${
                scaleMode === 'page-fit'
                  ? 'bg-accent-primary text-text-inverse'
                  : 'text-text-primary hover:bg-bg-hover'
              }`}
              title="Страница целиком"
            >
              Страница
            </button>
          </div>

          <button
            onClick={toggleFullscreen}
            className="p-2 rounded-md text-text-primary hover:bg-bg-hover transition-colors mobile:hidden"
            title={isFullscreen ? 'Выйти из полноэкранного режима' : 'Полноэкранный режим'}
          >
            {isFullscreen ? <Minimize size={18} /> : <Maximize size={18} />}
          </button>

          <button
            onClick={handleDownload}
            className="p-2 rounded-md text-text-primary hover:bg-bg-hover transition-colors"
            title="Скачать PDF"
          >
            <Download size={18} />
          </button>

          <button
            onClick={onClose}
            className="p-2 rounded-md text-text-tertiary hover:text-text-primary hover:bg-bg-hover transition-colors"
            title="Закрыть"
          >
            <X size={20} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto bg-bg-secondary" id="pdf-container">
        <div className="flex flex-col items-center py-6 px-4">
          <Document
            file={pdfUrl}
            onLoadSuccess={onDocumentLoadSuccess}
            onLoadError={onDocumentLoadError}
            loading={
              <div className="flex items-center justify-center py-16">
                <div className="text-center">
                  <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-accent-primary border-t-transparent mb-4"></div>
                  <p className="text-text-secondary">Загрузка PDF...</p>
                </div>
              </div>
            }
            error={
              <div className="flex items-center justify-center py-16">
                <div className="text-center">
                  <p className="text-error text-lg font-semibold mb-2">
                    Не удалось загрузить PDF
                  </p>
                  <p className="text-text-secondary">
                    Проверьте файл и попробуйте снова
                  </p>
                </div>
              </div>
            }
          >
            <Page
              pageNumber={pageNumber}
              width={getPageWidth()}
              scale={getScale()}
              loading={
                <div className="flex items-center justify-center py-8">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-accent-primary border-t-transparent"></div>
                </div>
              }
              renderTextLayer={true}
              renderAnnotationLayer={true}
              className="shadow-2xl"
            />
          </Document>
        </div>
      </div>

      <div className="bg-bg-elevated border-t border-border-primary px-4 py-3">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-2">
            <button
              onClick={previousPage}
              disabled={pageNumber <= 1}
              className="p-2 rounded-md bg-bg-secondary border border-border-primary text-text-primary hover:bg-bg-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              title="Предыдущая страница"
            >
              <ChevronLeft size={20} />
            </button>

            <div className="flex items-center gap-2 px-4 py-2 bg-bg-secondary rounded-md border border-border-primary">
              <span className="text-text-primary text-sm">
                Страница
              </span>
              <input
                type="number"
                min={1}
                max={numPages}
                value={pageNumber}
                onChange={(e) => {
                  const page = parseInt(e.target.value);
                  if (page >= 1 && page <= numPages) {
                    setPageNumber(page);
                  }
                }}
                className="w-16 px-2 py-1 bg-bg-primary rounded border border-border-primary text-text-primary text-center text-sm focus:outline-none focus:border-accent-primary"
              />
              <span className="text-text-secondary text-sm">
                из {numPages}
              </span>
            </div>

            <button
              onClick={nextPage}
              disabled={pageNumber >= numPages}
              className="p-2 rounded-md bg-bg-secondary border border-border-primary text-text-primary hover:bg-bg-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              title="Следующая страница"
            >
              <ChevronRight size={20} />
            </button>
          </div>

          <div className="mobile:hidden text-text-secondary text-sm">
            {fileName}
          </div>
        </div>
      </div>
    </div>
  );
}
