import { ChevronRight, Home } from 'lucide-react';
import { BreadcrumbItem } from '../../types';

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  onNavigate: (item: BreadcrumbItem) => void;
}

export default function Breadcrumbs({ items, onNavigate }: BreadcrumbsProps) {
  const maxLength = 25;

  const truncate = (text: string) => {
    return text.length > maxLength ? text.slice(0, maxLength) + '...' : text;
  };

  const isLast = (index: number) => index === items.length - 1;

  return (
    <nav className="flex items-center gap-2 overflow-x-auto" aria-label="Breadcrumb">
      <button
        onClick={() => onNavigate(items[0])}
        className={`flex items-center gap-1 px-2 py-1 rounded-md transition-all ${
          items.length === 1
            ? 'text-accent-primary font-medium'
            : 'text-text-secondary hover:text-text-primary hover:bg-bg-hover active:bg-bg-tertiary'
        }`}
        title="Главная"
        aria-current={items.length === 1 ? 'page' : undefined}
      >
        <Home size={18} />
      </button>

      {items.slice(1).map((item, index) => {
        const isCurrentPage = isLast(index + 1);
        return (
          <div key={item.id || index} className="flex items-center gap-2">
            <ChevronRight size={16} className="text-text-tertiary flex-shrink-0" />
            <button
              onClick={() => onNavigate(item)}
              disabled={isCurrentPage}
              className={`px-2 py-1 rounded-md transition-all whitespace-nowrap ${
                isCurrentPage
                  ? 'text-accent-primary font-medium cursor-default'
                  : 'text-text-secondary hover:text-text-primary hover:bg-bg-hover active:bg-bg-tertiary'
              }`}
              title={item.name}
              aria-current={isCurrentPage ? 'page' : undefined}
            >
              {truncate(item.name)}
            </button>
          </div>
        );
      })}
    </nav>
  );
}
