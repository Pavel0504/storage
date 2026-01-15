import { useState, useMemo } from 'react';

export type DateFilterOption = 'today' | 'week' | 'month' | 'all' | 'custom';

export interface DateRange {
  from: Date | null;
  to: Date | null;
}

export interface DateFilterState {
  option: DateFilterOption;
  range: DateRange | null;
}

interface UseDateFilterReturn {
  option: DateFilterOption;
  range: DateRange | null;
  setOption: (option: DateFilterOption) => void;
  setCustomRange: (from: Date | null, to: Date | null) => void;
  clearFilter: () => void;
  getQueryParams: () => { dateFrom?: string; dateTo?: string };
  isActive: boolean;
}

export function useDateFilter(initialOption: DateFilterOption = 'all'): UseDateFilterReturn {
  const [option, setOptionState] = useState<DateFilterOption>(initialOption);
  const [customRange, setCustomRangeState] = useState<DateRange | null>(null);

  const range = useMemo((): DateRange | null => {
    const now = new Date();

    switch (option) {
      case 'today': {
        const startOfDay = new Date(now);
        startOfDay.setHours(0, 0, 0, 0);
        return { from: startOfDay, to: now };
      }
      case 'week': {
        const weekAgo = new Date(now);
        weekAgo.setDate(now.getDate() - 7);
        return { from: weekAgo, to: now };
      }
      case 'month': {
        const monthAgo = new Date(now);
        monthAgo.setMonth(now.getMonth() - 1);
        return { from: monthAgo, to: now };
      }
      case 'custom':
        return customRange;
      case 'all':
      default:
        return null;
    }
  }, [option, customRange]);

  const setOption = (newOption: DateFilterOption) => {
    setOptionState(newOption);
    if (newOption !== 'custom') {
      setCustomRangeState(null);
    }
  };

  const setCustomRange = (from: Date | null, to: Date | null) => {
    setCustomRangeState({ from, to });
    setOptionState('custom');
  };

  const clearFilter = () => {
    setOptionState('all');
    setCustomRangeState(null);
  };

  const getQueryParams = (): { dateFrom?: string; dateTo?: string } => {
    if (!range || !range.from) {
      return {};
    }

    const params: { dateFrom?: string; dateTo?: string } = {};

    if (range.from) {
      params.dateFrom = range.from.toISOString();
    }

    if (range.to) {
      params.dateTo = range.to.toISOString();
    }

    return params;
  };

  const isActive = option !== 'all';

  return {
    option,
    range,
    setOption,
    setCustomRange,
    clearFilter,
    getQueryParams,
    isActive,
  };
}
