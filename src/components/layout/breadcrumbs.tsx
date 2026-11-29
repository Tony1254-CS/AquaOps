"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Home } from "lucide-react";
import { MAIN_NAV_ITEMS } from "@/lib/navigation";

export function Breadcrumbs() {
  const pathname = usePathname();
  
  if (pathname === "/" || pathname === "/command-center") {
    return (
      <div className="flex items-center gap-2 text-xs text-[#71847E]">
        <Home className="h-3.5 w-3.5 text-[#38AFA0]" />
        <span>AquaOps Intelligence</span>
        <ChevronRight className="h-3.5 w-3.5 text-[#71847E]" />
        <span className="text-[#174F49] font-semibold">Command Center</span>
      </div>
    );
  }

  const segments = pathname.split("/").filter(Boolean);
  const matchedNav = MAIN_NAV_ITEMS.find((item) => item.href === `/${segments[0]}`);

  return (
    <nav className="flex items-center gap-2 text-xs text-[#71847E]">
      <Link
        href="/command-center"
        className="flex items-center gap-1.5 hover:text-[#174F49] transition-colors"
      >
        <Home className="h-3.5 w-3.5 text-[#38AFA0]" />
        <span className="hidden sm:inline">AquaOps</span>
      </Link>

      <ChevronRight className="h-3.5 w-3.5 text-[#71847E]" />

      {matchedNav ? (
        <span className="text-[#174F49] font-semibold">
          {matchedNav.label}
        </span>
      ) : (
        <span className="text-[#174F49] font-semibold capitalize">
          {segments[0].replace("-", " ")}
        </span>
      )}

      {segments.length > 1 && (
        <>
          <ChevronRight className="h-3.5 w-3.5 text-[#71847E]" />
          <span className="text-[#38AFA0] font-mono">
            {segments[1]}
          </span>
        </>
      )}
    </nav>
  );
}
