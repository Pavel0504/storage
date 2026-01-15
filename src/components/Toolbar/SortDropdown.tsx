import { useState, useRef, useEffect } from 'react';
import { ArrowUpDown, ArrowUp, ArrowDown, ChevronDown, X } from 'lucide-react';
import { SortField, SortOrder } from '../../hooks/useSort';

interface SortDropdownProps {
  sortField: SortField;
  sortOrder: SortOrder;
  onSortChange: (field: SortField, order: SortOrder) => void;
}

interface SortOption {
  value: SortField;
  label: string;
}

const sortOptions: SortOption[] = [
  { value: 'name', label: 'По имени' },
  { value: 'created_at', label: 'По дате создания' },
  { value: 'updated_at', label: 'По дате изменения' },
  { value: 'size', label: 'По размеру' },
];

export default function SortDropdown({
  sortField,
  sortOrder,
  onSortChange,
}: SortDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleOptionClick = (field: SortField) => {
    if (field === sortField) {
      const newOrder = sortOrder === 'asc' ? 'desc' : 'asc';
      onSortChange(field, newOrder);
    } else {
      onSortChange(field, 'desc');
    }
    setIsOpen(false);
  };

  const handleToggleOrder = (e: React.MouseEvent) => {
    e.stopPropagation();
    const newOrder = sortOrder === 'asc' ? 'desc' : 'asc';
    onSortChange(sortField, newOrder);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSortChange('created_at', 'desc');
  };

  const currentOption = sortOptions.find(opt => opt.value === sortField);
  const isActive = sortField !== 'created_at' || sortOrder !== 'desc';

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 px-3 py-2 rounded-md border transition-all ${
          isActive
            ? 'bg-accent-primary bg-opacity-10 border-accent-primary text-accent-primary'
            : 'bg-bg-secondary border-border-primary text-text-primary hover:bg-bg-hover'
        }`}
        title="Сортировка"
      >
        <ArrowUpDown size={18} />
        <span className="mobile:hidden">
          {currentOption?.label || 'Сортировка'}
        </span>
        {sortOrder === 'asc' ? (
          <ArrowUp size={14} className="mobile:hidden" />
        ) : (
          <ArrowDown size={14} className="mobile:hidden" />
        )}
        {isActive && (
          <button
            onClick={handleClear}
            className="ml-1 hover:bg-accent-primary hover:bg-opacity-20 rounded-full p-0.5 transition-colors"
          >
            <X size={14} />
          </button>
        )}
        <ChevronDown
          size={16}
          className={`transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && (
        <div className="absolute left-0 mt-2 w-64 bg-bg-elevated rounded-md shadow-xl border border-border-primary overflow-hidden animate-scale-in origin-top-left z-50">
          <div className="py-1.5">
            {sortOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => handleOptionClick(option.value)}
                className={`w-full flex items-center justify-between px-4 py-2 transition-colors ${
                  sortField === option.value
                    ? 'bg-accent-primary bg-opacity-10 text-accent-primary'
                    : 'text-text-primary hover:bg-bg-hover'
                }`}
              >
                <span>{option.label}</span>
                {sortField === option.value && (
                  <button
                    onClick={handleToggleOrder}
                    className="p-1 rounded hover:bg-accent-primary hover:bg-opacity-20 transition-colors"
                    title={sortOrder === 'asc' ? 'По возрастанию' : 'По убыванию'}
                  >
                    {sortOrder === 'asc' ? (
                      <ArrowUp size={16} />
                    ) : (
                      <ArrowDown size={16} />
                    )}
                  </button>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
