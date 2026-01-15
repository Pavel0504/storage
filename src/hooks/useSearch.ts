import { useState, useEffect, useCallback } from 'react';
import { useDebounce } from './useDebounce';

interface UseSearchOptions {
  initialQuery?: string;
  debounceDelay?: number;
  minLength?: number;
  onSearch?: (query: string) => void;
}

interface UseSearchReturn {
  query: string;
  debouncedQuery: string;
  setQuery: (query: string) => void;
  clearQuery: () => void;
  isSearching: boolean;
  isActive: boolean;
}

export function useSearch(options: UseSearchOptions = {}): UseSearchReturn {
  const {
    initialQuery = '',
    debounceDelay = 250,
    minLength = 0,
    onSearch,
  } = options;

  const [query, setQueryState] = useState(initialQuery);
  const debouncedQuery = useDebounce(query, debounceDelay);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    if (query !== debouncedQuery) {
      setIsSearching(true);
    } else {
      setIsSearching(false);
    }
  }, [query, debouncedQuery]);

  useEffect(() => {
    if (onSearch && debouncedQuery.length >= minLength) {
      onSearch(debouncedQuery);
    }
  }, [debouncedQuery, minLength, onSearch]);

  const setQuery = useCallback((newQuery: string) => {
    setQueryState(newQuery);
  }, []);

  const clearQuery = useCallback(() => {
    setQueryState('');
  }, []);

  const isActive = debouncedQuery.length > 0;

  return {
    query,
    debouncedQuery,
    setQuery,
    clearQuery,
    isSearching,
    isActive,
  };
}
