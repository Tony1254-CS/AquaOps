"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface PaginationProps {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  pageSizeOptions?: number[];
  className?: string;
  itemLabel?: string;
}

export function Pagination({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [5, 10, 20],
  className,
  itemLabel = "records",
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);

  const startItem = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endItem = Math.min(safePage * pageSize, totalItems);

  // Generate page numbers with intelligent truncation
  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (safePage <= 3) {
        pages.push(1, 2, 3, 4, "...", totalPages);
      } else if (safePage >= totalPages - 2) {
        pages.push(1, "...", totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
      } else {
        pages.push(1, "...", safePage - 1, safePage, safePage + 1, "...", totalPages);
      }
    }
    return pages;
  };

  return (
    <div
      className={cn(
        "flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-[var(--workspace-border)] px-4 py-3 bg-[var(--workspace-surface)] rounded-b-xl select-none",
        className
      )}
    >
      {/* Records Count Info */}
      <div className="flex items-center gap-2 text-sm text-[var(--workspace-muted)]">
        <span>
          Showing{" "}
          <span className="font-bold font-mono text-[var(--workspace-ink)]">{startItem}</span> to{" "}
          <span className="font-bold font-mono text-[var(--workspace-ink)]">{endItem}</span> of{" "}
          <span className="font-bold font-mono text-[var(--workspace-ink)]">{totalItems}</span> {itemLabel}
        </span>
      </div>

      {/* Controls: Rows Per Page + Navigation Buttons */}
      <div className="flex items-center gap-3">
        {onPageSizeChange && (
          <div className="flex items-center gap-1.5 text-sm text-[var(--workspace-muted)]">
            <span className="hidden sm:inline text-[12px]">Rows per page:</span>
            <select
              value={pageSize}
              onChange={(e) => {
                onPageSizeChange(Number(e.target.value));
                onPageChange(1);
              }}
              className="h-8 rounded-lg border border-[var(--workspace-border)] bg-[var(--workspace-canvas)] px-2 py-1 text-sm font-mono font-medium text-[var(--workspace-text)] outline-none transition-colors hover:border-[var(--workspace-accent)] focus:border-[var(--workspace-accent)] focus:ring-1 focus:ring-[var(--workspace-accent)]"
            >
              {pageSizeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Page Nav Buttons */}
        <div className="flex items-center gap-1">
          {/* Jump to first */}
          <button
            onClick={() => onPageChange(1)}
            disabled={safePage === 1}
            title="First page"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--workspace-border)] bg-[var(--workspace-surface)] text-[var(--workspace-muted)] transition-all hover:bg-[var(--workspace-soft)] hover:text-[var(--workspace-ink)] disabled:pointer-events-none disabled:opacity-40"
          >
            <ChevronsLeft className="h-3.5 w-3.5" />
          </button>

          {/* Previous */}
          <button
            onClick={() => onPageChange(safePage - 1)}
            disabled={safePage === 1}
            title="Previous page"
            className="flex h-8 px-2.5 items-center gap-1 rounded-lg border border-[var(--workspace-border)] bg-[var(--workspace-surface)] text-sm font-medium text-[var(--workspace-muted)] transition-all hover:bg-[var(--workspace-soft)] hover:text-[var(--workspace-ink)] disabled:pointer-events-none disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Prev</span>
          </button>

          {/* Page numbers */}
          <div className="flex items-center gap-1">
            {getPageNumbers().map((p, idx) => {
              if (p === "...") {
                return (
                  <span
                    key={`ellipsis-${idx}`}
                    className="flex h-8 w-6 items-center justify-center text-sm text-[var(--workspace-muted)]"
                  >
                    ...
                  </span>
                );
              }

              const isCurrent = p === safePage;
              return (
                <button
                  key={`page-${p}`}
                  onClick={() => onPageChange(p as number)}
                  className={cn(
                    "flex h-8 min-w-[32px] items-center justify-center rounded-lg px-2 text-sm font-mono font-bold transition-all",
                    isCurrent
                      ? "bg-[var(--workspace-ink)] text-[var(--workspace-surface)] shadow-xs"
                      : "border border-[var(--workspace-border)] bg-[var(--workspace-surface)] text-[var(--workspace-muted)] hover:bg-[var(--workspace-soft)] hover:text-[var(--workspace-ink)]"
                  )}
                >
                  {p}
                </button>
              );
            })}
          </div>

          {/* Next */}
          <button
            onClick={() => onPageChange(safePage + 1)}
            disabled={safePage === totalPages}
            title="Next page"
            className="flex h-8 px-2.5 items-center gap-1 rounded-lg border border-[var(--workspace-border)] bg-[var(--workspace-surface)] text-sm font-medium text-[var(--workspace-muted)] transition-all hover:bg-[var(--workspace-soft)] hover:text-[var(--workspace-ink)] disabled:pointer-events-none disabled:opacity-40"
          >
            <span className="hidden sm:inline">Next</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>

          {/* Jump to last */}
          <button
            onClick={() => onPageChange(totalPages)}
            disabled={safePage === totalPages}
            title="Last page"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--workspace-border)] bg-[var(--workspace-surface)] text-[var(--workspace-muted)] transition-all hover:bg-[var(--workspace-soft)] hover:text-[var(--workspace-ink)] disabled:pointer-events-none disabled:opacity-40"
          >
            <ChevronsRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
