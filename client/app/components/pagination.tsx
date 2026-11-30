import Link from "next/link";
import { btnSmall } from "../constants";


export function Pagination({
  page,
  pageSize,
  total,
  hrefFor,
}: {
  page: number;
  pageSize: number;
  total: number;
  hrefFor: (page: number) => string;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages <= 1) return null;

  return (
    <nav className="mt-10 flex items-center justify-between" aria-label="Pages">
      {page > 1 ? (
        <Link href={hrefFor(page - 1)} className={btnSmall}>
          Previous
        </Link>
      ) : (
        <span />
      )}
      <span className="text-muted text-sm">
        Page {page} of {pages}
      </span>
      {page < pages ? (
        <Link href={hrefFor(page + 1)} className={btnSmall}>
          Next
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}
