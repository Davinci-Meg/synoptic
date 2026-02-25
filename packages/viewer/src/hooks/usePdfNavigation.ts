'use client';

import { useState, useCallback } from 'react';

/**
 * Hook for managing PDF page navigation state.
 * Provides the current page, total pages, and helpers to navigate
 * between PDF pages from any component or visualization.
 */
export function usePdfNavigation() {
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);

  const goToPage = useCallback(
    (page: number) => {
      setCurrentPage(Math.max(1, Math.min(page, totalPages)));
    },
    [totalPages],
  );

  return {
    currentPage,
    totalPages,
    setTotalPages,
    goToPage,
    setCurrentPage,
  };
}
