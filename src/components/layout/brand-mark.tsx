import Link from "next/link";

export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="workspace-brand" aria-label="AquaOps home">
      <svg
        viewBox="0 0 38 38"
        fill="none"
        width="34"
        height="36"
        aria-hidden="true"
      >
        <path
          d="M19 3C15 9 7 16 7 23a12 12 0 0 0 24 0c0-7-8-14-12-20Z"
          stroke="currentColor"
          strokeWidth="2.2"
        />
        <path
          d="M8 24c4-6 8 6 13 0s7-2 10-2M12 30c4-3 6 3 11-1"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
      {!compact && (
        <span>
          AquaOps<span className="workspace-brand-period">.</span>
        </span>
      )}
    </Link>
  );
}
