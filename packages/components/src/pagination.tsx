import type { ReactNode } from "react";

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  label?: string;
  previousLabel?: ReactNode;
  nextLabel?: ReactNode;
}

export function Pagination({
  currentPage, totalPages, onPageChange, label = "Pagination",
  previousLabel = "Previous", nextLabel = "Next",
}: PaginationProps) {
  const page = Math.min(Math.max(1, currentPage), Math.max(1, totalPages));
  const count = Math.max(1, Math.floor(totalPages));

  return (
    <nav aria-label={label} className="ynds-pagination">
      <button type="button" onClick={() => onPageChange(page - 1)} disabled={page <= 1} aria-label="Previous page">
        {previousLabel}
      </button>
      <button type="button" aria-current="page" aria-label={`Page ${page} of ${count}`} disabled>
        {page} / {count}
      </button>
      <button type="button" onClick={() => onPageChange(page + 1)} disabled={page >= count} aria-label="Next page">
        {nextLabel}
      </button>
    </nav>
  );
}
