import { useState, useCallback, useMemo } from 'react';

export type SortField = 'name' | 'created_at' | 'updated_at' | 'size';
export type SortOrder = 'asc' | 'desc';

export interface SortState {
  field: SortField;
  order: SortOrder;
}

interface UseSortOptions {
  initialField?: SortField;
  initialOrder?: SortOrder;
  onSort?: (field: SortField, order: SortOrder) => void;
}

interface UseSortReturn {
  sortField: SortField;
  sortOrder: SortOrder;
  setSortField: (field: SortField) => void;
  setSortOrder: (order: SortOrder) => void;
  toggleSortOrder: () => void;
  setSort: (field: SortField, order: SortOrder) => void;
  clearSort: () => void;
  getSortLabel: (field: SortField) => string;
  isActive: boolean;
}

const DEFAULT_FIELD: SortField = 'created_at';
const DEFAULT_ORDER: SortOrder = 'desc';

const SORT_LABELS: Record<SortField, string> = {
  name: 'По имени',
  created_at: 'По дате создания',
  updated_at: 'По дате изменения',
  size: 'По размеру',
};

export function useSort(options: UseSortOptions = {}): UseSortReturn {
  const {
    initialField = DEFAULT_FIELD,
    initialOrder = DEFAULT_ORDER,
    onSort,
  } = options;

  const [sortField, setSortFieldState] = useState<SortField>(initialField);
  const [sortOrder, setSortOrderState] = useState<SortOrder>(initialOrder);

  const setSortField = useCallback(
    (field: SortField) => {
      setSortFieldState(field);
      if (onSort) {
        onSort(field, sortOrder);
      }
    },
    [sortOrder, onSort]
  );

  const setSortOrder = useCallback(
    (order: SortOrder) => {
      setSortOrderState(order);
      if (onSort) {
        onSort(sortField, order);
      }
    },
    [sortField, onSort]
  );

  const toggleSortOrder = useCallback(() => {
    const newOrder = sortOrder === 'asc' ? 'desc' : 'asc';
    setSortOrderState(newOrder);
    if (onSort) {
      onSort(sortField, newOrder);
    }
  }, [sortField, sortOrder, onSort]);

  const setSort = useCallback(
    (field: SortField, order: SortOrder) => {
      setSortFieldState(field);
      setSortOrderState(order);
      if (onSort) {
        onSort(field, order);
      }
    },
    [onSort]
  );

  const clearSort = useCallback(() => {
    setSortFieldState(DEFAULT_FIELD);
    setSortOrderState(DEFAULT_ORDER);
    if (onSort) {
      onSort(DEFAULT_FIELD, DEFAULT_ORDER);
    }
  }, [onSort]);

  const getSortLabel = useCallback((field: SortField): string => {
    return SORT_LABELS[field];
  }, []);

  const isActive = useMemo(() => {
    return sortField !== DEFAULT_FIELD || sortOrder !== DEFAULT_ORDER;
  }, [sortField, sortOrder]);

  return {
    sortField,
    sortOrder,
    setSortField,
    setSortOrder,
    toggleSortOrder,
    setSort,
    clearSort,
    getSortLabel,
    isActive,
  };
}
