import { useMemo, useState } from "react";

interface UsePaginationOptions {
  totalItems: number;
  pageSize: number;
  initialPage?: number;
}

export function usePagination({
  totalItems,
  pageSize,
  initialPage = 1,
}: UsePaginationOptions) {
  const [currentPage, setCurrentPage] = useState(initialPage);
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedMeta = useMemo(() => {
    const startIndex =
      totalItems === 0 ? 0 : (safeCurrentPage - 1) * pageSize + 1;
    const endIndex = Math.min(safeCurrentPage * pageSize, totalItems);

    return {
      startIndex,
      endIndex,
    };
  }, [pageSize, safeCurrentPage, totalItems]);

  return {
    currentPage: safeCurrentPage,
    setCurrentPage: (page: number) =>
      setCurrentPage(Math.max(1, Math.min(page, totalPages))),
    totalPages,
    ...paginatedMeta,
  };
}
