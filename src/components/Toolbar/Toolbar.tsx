import { FolderPlus, Upload } from 'lucide-react';
import { ViewMode } from '../../types';
import { SortField, SortOrder } from '../../hooks/useSort';
import DateFilter, { DateRange } from './DateFilter';
import SearchInput from './SearchInput';
import ViewModeToggle from './ViewModeToggle';
import SortDropdown from './SortDropdown';

interface ToolbarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  dateFilter: DateRange | null;
  onDateFilterChange: (range: DateRange | null) => void;
  sortField: SortField;
  sortOrder: SortOrder;
  onSortChange: (field: SortField, order: SortOrder) => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  onCreateFolder: () => void;
  onUploadFiles: () => void;
}

export default function Toolbar({
  searchQuery,
  onSearchChange,
  dateFilter,
  onDateFilterChange,
  sortField,
  sortOrder,
  onSortChange,
  viewMode,
  onViewModeChange,
  onCreateFolder,
  onUploadFiles,
}: ToolbarProps) {
  return (
    <div className="bg-bg-elevated border-b border-border-primary shadow-sm">
      <div className="max-w-7xl mx-auto px-4 py-3">
        <div className="flex flex-wrap items-center gap-3">
          <DateFilter value={dateFilter} onChange={onDateFilterChange} />

          <SortDropdown
            sortField={sortField}
            sortOrder={sortOrder}
            onSortChange={onSortChange}
          />

          <SearchInput
            value={searchQuery}
            onChange={onSearchChange}
            placeholder="Поиск по названию..."
          />

          <div className="flex items-center gap-2 mobile:w-full mobile:justify-end tablet:w-auto">
            <ViewModeToggle value={viewMode} onChange={onViewModeChange} />

            <button
              onClick={onCreateFolder}
              className="flex items-center gap-2 px-4 py-2 rounded-md bg-bg-secondary border border-border-primary text-text-primary hover:bg-bg-hover hover:border-accent-primary transition-all"
              title="Создать папку"
            >
              <FolderPlus size={18} />
              <span className="mobile:hidden">Создать</span>
            </button>

            <button
              onClick={onUploadFiles}
              className="flex items-center gap-2 px-4 py-2 rounded-md bg-accent-primary hover:bg-accent-hover text-text-inverse transition-all shadow-sm hover:shadow-md"
              title="Загрузить файлы"
            >
              <Upload size={18} />
              <span className="mobile:hidden">Загрузить</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
