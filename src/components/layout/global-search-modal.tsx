"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Search, X, AlertTriangle, Cpu, Activity, FileCheck, ArrowRight, CornerDownLeft } from "lucide-react";
import { useAppStore } from "@/lib/store/app-store";
import { GlobalSearchResult } from "@/types";

export function GlobalSearchModal() {
  const router = useRouter();
  const { isGlobalSearchOpen, setIsGlobalSearchOpen, globalSearch, setSelectedIncidentId } = useAppStore();
  const [query, setQuery] = React.useState("");
  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const results: GlobalSearchResult[] = React.useMemo(() => {
    return globalSearch(query);
  }, [query, globalSearch]);

  React.useEffect(() => {
    if (isGlobalSearchOpen) {
      const timer = setTimeout(() => {
        setQuery("");
        setSelectedIndex(0);
        inputRef.current?.focus();
      }, 10);
      return () => clearTimeout(timer);
    }
  }, [isGlobalSearchOpen]);

  const handleSelect = React.useCallback((item: GlobalSearchResult) => {
    setIsGlobalSearchOpen(false);
    if (item.category === "incident") {
      setSelectedIncidentId(item.id);
    }
    router.push(item.url);
  }, [router, setIsGlobalSearchOpen, setSelectedIncidentId]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (results.length > 0 ? (prev - 1 + results.length) % results.length : 0));
    } else if (e.key === "Enter" && results.length > 0) {
      e.preventDefault();
      handleSelect(results[selectedIndex]);
    } else if (e.key === "Escape") {
      setIsGlobalSearchOpen(false);
    }
  };

  if (!isGlobalSearchOpen) return null;

  const getCategoryIcon = (category: GlobalSearchResult["category"]) => {
    switch (category) {
      case "incident":
        return <AlertTriangle className="h-4 w-4 text-[#D45F5F]" />;
      case "sensor":
        return <Cpu className="h-4 w-4 text-[var(--workspace-accent)]" />;
      case "equipment":
        return <Activity className="h-4 w-4 text-[var(--workspace-ink)]" />;
      case "work_order":
        return <FileCheck className="h-4 w-4 text-[#438BB5]" />;
      default:
        return <Search className="h-4 w-4 text-[var(--workspace-muted)]" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 sm:p-6 md:pt-20">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[var(--workspace-ink)]/30 backdrop-blur-xs transition-opacity"
        onClick={() => setIsGlobalSearchOpen(false)}
      />

      {/* Dialog Window */}
      <div
        onKeyDown={handleKeyDown}
        className="relative w-full max-w-2xl rounded-2xl border border-[var(--workspace-border)] bg-[var(--workspace-surface)] shadow-2xl z-10 overflow-hidden animate-in fade-in-0 zoom-in-95 duration-150"
      >
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 border-b border-[var(--workspace-border)] px-4 py-3.5">
          <Search className="h-5 w-5 text-[var(--workspace-accent)] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Search incidents (e.g. INC-1189, DO), sensors, equipment, work orders..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            className="w-full bg-transparent text-sm text-[var(--workspace-text)] placeholder:text-[var(--workspace-muted)] focus:outline-hidden font-sans"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className="text-[var(--workspace-muted)] hover:text-[var(--workspace-text)] p-1"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <span className="hidden sm:inline-flex items-center text-[12px] font-mono text-[var(--workspace-muted)] bg-[var(--workspace-canvas)] px-2 py-0.5 rounded border border-[var(--workspace-border)]">
            ESC to close
          </span>
        </div>

        {/* Results Container */}
        <div className="max-h-[380px] overflow-y-auto p-2">
          {query.trim() === "" ? (
            <div className="p-6 text-center text-sm text-[var(--workspace-muted)]">
              <div className="flex justify-center gap-2 mb-3">
                <span className="bg-[var(--workspace-canvas)] border border-[var(--workspace-border)] px-2 py-1 rounded text-[12px] font-mono text-[var(--workspace-ink)]">
                  Type &quot;INC&quot; for incidents
                </span>
                <span className="bg-[var(--workspace-canvas)] border border-[var(--workspace-border)] px-2 py-1 rounded text-[12px] font-mono text-[var(--workspace-ink)]">
                  Type &quot;DO&quot; for oxygen
                </span>
                <span className="bg-[var(--workspace-canvas)] border border-[var(--workspace-border)] px-2 py-1 rounded text-[12px] font-mono text-[var(--workspace-ink)]">
                  Type &quot;CAPA&quot; for work orders
                </span>
              </div>
              <p>Type to search across the entire wastewater operational dataset.</p>
            </div>
          ) : results.length === 0 ? (
            <div className="p-8 text-center text-sm text-[var(--workspace-muted)]">
              <Search className="h-8 w-8 text-[var(--workspace-muted)]/40 mx-auto mb-2" />
              <p className="font-semibold text-[var(--workspace-text)]">No operational records found</p>
              <p className="mt-1 text-[12px]">No matches found for &quot;{query}&quot;. Try searching by tag ID or parameter name.</p>
            </div>
          ) : (
            <div className="space-y-1">
              <div className="px-3 py-1 text-[12px] font-mono uppercase text-[var(--workspace-muted)] flex justify-between">
                <span>Matching Records ({results.length})</span>
                <span>Use ↑↓ to navigate, Enter to select</span>
              </div>
              {results.map((item, idx) => {
                const isSelected = idx === selectedIndex;
                return (
                  <div
                    key={item.id}
                    onClick={() => handleSelect(item)}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    className={`flex items-center justify-between p-2.5 rounded-xl cursor-pointer transition-colors ${
                      isSelected ? "bg-[var(--workspace-soft)] text-[var(--workspace-ink)]" : "hover:bg-[var(--workspace-canvas)] text-[var(--workspace-text)]"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--workspace-surface)] border border-[var(--workspace-border)]">
                        {getCategoryIcon(item.category)}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-bold truncate flex items-center gap-2">
                          <span>{item.title}</span>
                          {item.badge && (
                            <span className={`text-[12px] font-mono px-1.5 py-0.2 rounded border ${item.badgeColor || "bg-[var(--workspace-canvas)] text-[var(--workspace-muted)]"}`}>
                              {item.badge}
                            </span>
                          )}
                        </div>
                        <div className="text-[12px] text-[var(--workspace-muted)] truncate font-sans mt-0.5">
                          {item.subtitle}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 ml-3">
                      {isSelected && (
                        <span className="hidden sm:inline-flex items-center gap-1 text-[12px] font-mono text-[var(--workspace-accent)]">
                          <span>Open</span>
                          <CornerDownLeft className="h-3 w-3" />
                        </span>
                      )}
                      <ArrowRight className="h-4 w-4 text-[var(--workspace-muted)]" />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="flex items-center justify-between border-t border-[var(--workspace-border)] bg-[var(--workspace-canvas)] px-4 py-2 text-[12px] text-[var(--workspace-muted)] font-mono">
          <span>AquaOps Operational Intelligence</span>
          <span>7 Connected Modules Active</span>
        </div>
      </div>
    </div>
  );
}
