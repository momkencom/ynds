import type { ReactNode } from "react";

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  label?: string;
  previousLabel?: ReactNode;
  nextLabel?: ReactNode;
  previousAriaLabel?: string;
  nextAriaLabel?: string;
}

export function Pagination({
  currentPage, totalPages, onPageChange, label = "Pagination",
  previousLabel = "Previous", nextLabel = "Next",
  previousAriaLabel = "Previous page", nextAriaLabel = "Next page",
}: PaginationProps) {
  const count = Number.isFinite(totalPages) ? Math.max(1, Math.floor(totalPages)) : 1;
  const requestedPage = Number.isFinite(currentPage) ? Math.floor(currentPage) : 1;
  const page = Math.min(Math.max(1, requestedPage), count);

  return (
    <nav aria-label={label} className="ynds-pagination">
      <button type="button" onClick={() => onPageChange(page - 1)} disabled={page <= 1} aria-label={previousAriaLabel}>
        {previousLabel}
      </button>
      <button type="button" aria-current="page" aria-label={`Page ${page} of ${count}`} disabled>
        {page} / {count}
      </button>
      <button type="button" onClick={() => onPageChange(page + 1)} disabled={page >= count} aria-label={nextAriaLabel}>
        {nextLabel}
      </button>
    </nav>
  );
}
