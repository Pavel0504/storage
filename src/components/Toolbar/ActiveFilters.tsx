import { X } from 'lucide-react';
import { DateRange } from './DateFilter';
import { SortField, SortOrder } from '../../hooks/useSort';
import { formatDate } from '../../utils/formatters';

interface ActiveFiltersProps {
  searchQuery: string;
  dateFilter: DateRange | null;
  sortField: SortField;
  sortOrder: SortOrder;
  onClearSearch?: () => void;
  onClearDateFilter?: () => void;
  onClearSort?: () => void;
  onClearAll?: () => void;
}

export default function ActiveFilters({
  searchQuery,
  dateFilter,
  sortField,
  sortOrder,
  onClearSearch,
  onClearDateFilter,
  onClearSort,
  onClearAll,
}: ActiveFiltersProps) {
  const hasSearch = searchQuery.length > 0;
  const hasDateFilter = dateFilter !== null && dateFilter.from !== null;
  const hasSort = sortField !== 'created_at' || sortOrder !== 'desc';

  const hasAnyFilter = hasSearch || hasDateFilter || hasSort;

  if (!hasAnyFilter) {
    return null;
  }

  const getSortLabel = (field: SortField): string => {
    const labels: Record<SortField, string> = {
      name: 'имени',
      created_at: 'дате создания',
      updated_at: 'дате изменения',
      size: 'размеру',
    };
    return labels[field];
  };

  const getOrderLabel = (order: SortOrder): string => {
    return order === 'asc' ? 'по возрастанию' : 'по убыванию';
  };

  return (
    <div className="bg-bg-secondary border-b border-border-primary">
      <div className="max-w-7xl mx-auto px-4 py-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-text-secondary font-medium">
            Активные фильтры:
          </span>

          {hasSearch && (
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent-primary bg-opacity-10 border border-accent-primary text-sm">
              <span className="text-accent-primary font-medium">
                Поиск: "{searchQuery}"
              </span>
              {onClearSearch && (
                <button
                  onClick={onClearSearch}
                  className="hover:bg-accent-primary hover:bg-opacity-20 rounded-full p-0.5 transition-colors"
                  title="Очистить поиск"
                >
                  <X size={14} className="text-accent-primary" />
                </button>
              )}
            </div>
          )}

          {hasDateFilter && dateFilter?.from && (
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-info bg-opacity-10 border border-info text-sm">
              <span className="text-info font-medium">
                Дата: {formatDate(dateFilter.from)}
                {dateFilter.to && ` - ${formatDate(dateFilter.to)}`}
              </span>
              {onClearDateFilter && (
                <button
                  onClick={onClearDateFilter}
                  className="hover:bg-info hover:bg-opacity-20 rounded-full p-0.5 transition-colors"
                  title="Очистить фильтр по дате"
                >
                  <X size={14} className="text-info" />
                </button>
              )}
            </div>
          )}

          {hasSort && (
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-warning bg-opacity-10 border border-warning text-sm">
              <span className="text-warning font-medium">
                Сортировка: по {getSortLabel(sortField)} {getOrderLabel(sortOrder)}
              </span>
              {onClearSort && (
                <button
                  onClick={onClearSort}
                  className="hover:bg-warning hover:bg-opacity-20 rounded-full p-0.5 transition-colors"
                  title="Сбросить сортировку"
                >
                  <X size={14} className="text-warning" />
                </button>
              )}
            </div>
          )}

          {onClearAll && hasAnyFilter && (
            <button
              onClick={onClearAll}
              className="ml-auto text-sm text-text-tertiary hover:text-text-primary transition-colors underline"
            >
              Очистить все
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
