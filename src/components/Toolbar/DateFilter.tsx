import { useState, useRef, useEffect } from 'react';
import { Calendar, ChevronDown, X } from 'lucide-react';

export interface DateRange {
  from: Date | null;
  to: Date | null;
}

interface DateFilterProps {
  value: DateRange | null;
  onChange: (range: DateRange | null) => void;
}

type FilterOption = 'today' | 'week' | 'month' | 'all' | 'custom';

export default function DateFilter({ value, onChange }: DateFilterProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedOption, setSelectedOption] = useState<FilterOption>('all');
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

  const handleOptionClick = (option: FilterOption) => {
    setSelectedOption(option);

    const now = new Date();
    let range: DateRange | null = null;

    switch (option) {
      case 'today':
        const startOfDay = new Date(now);
        startOfDay.setHours(0, 0, 0, 0);
        range = { from: startOfDay, to: now };
        break;
      case 'week':
        const weekAgo = new Date(now);
        weekAgo.setDate(now.getDate() - 7);
        range = { from: weekAgo, to: now };
        break;
      case 'month':
        const monthAgo = new Date(now);
        monthAgo.setMonth(now.getMonth() - 1);
        range = { from: monthAgo, to: now };
        break;
      case 'all':
        range = null;
        break;
      case 'custom':
        return;
    }

    onChange(range);
    setIsOpen(false);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedOption('all');
    onChange(null);
  };

  const options: { value: FilterOption; label: string }[] = [
    { value: 'today', label: 'Сегодня' },
    { value: 'week', label: 'За неделю' },
    { value: 'month', label: 'За месяц' },
    { value: 'all', label: 'За всё время' },
  ];

  const isActive = selectedOption !== 'all';

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 px-3 py-2 rounded-md border transition-all ${
          isActive
            ? 'bg-accent-primary bg-opacity-10 border-accent-primary text-accent-primary'
            : 'bg-bg-secondary border-border-primary text-text-primary hover:bg-bg-hover'
        }`}
        title="Фильтр по дате"
      >
        <Calendar size={18} />
        <span className="mobile:hidden">Дата</span>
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
        <div className="absolute left-0 mt-2 w-48 bg-bg-elevated rounded-md shadow-xl border border-border-primary overflow-hidden animate-scale-in origin-top-left z-50">
          {options.map((option) => (
            <button
              key={option.value}
              onClick={() => handleOptionClick(option.value)}
              className={`w-full text-left px-4 py-2 transition-colors ${
                selectedOption === option.value
                  ? 'bg-accent-primary bg-opacity-10 text-accent-primary'
                  : 'text-text-primary hover:bg-bg-hover'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
