import { Fragment } from "react";
import Link from "next/link";
import { ArrowIcon } from "@/components/icons";
import { createMovieUrl, type MovieFilters } from "@/lib/search-params";

type PaginationProps = { filters: MovieFilters; totalPages: number };

export default function Pagination({ filters, totalPages }: PaginationProps) {
  if (totalPages <= 1) return null;

  const current = filters.page;
  // İlk, son ve geçerli sayfanın yakınındaki sayfaları gösteririz.
  const pages = [...new Set([1, current - 1, current, current + 1, totalPages])]
    .filter((page) => page >= 1 && page <= totalPages)
    .sort((a, b) => a - b);

  function pageUrl(page: number) {
    return createMovieUrl({ ...filters, page });
  }

  return (
    <nav className="pagination" aria-label="Film sayfaları">
      {current > 1 ? (
        <Link
          href={pageUrl(current - 1)}
          prefetch={false}
          className="page-direction"
          aria-label="Önceki sayfa"
        >
          <ArrowIcon className="arrow-left" />
          <span>Önceki</span>
        </Link>
      ) : (
        <span className="page-direction disabled" aria-disabled="true">
          <ArrowIcon className="arrow-left" />
          <span>Önceki</span>
        </span>
      )}

      <div className="page-numbers">
        {pages.map((page, index) => (
          <Fragment key={page}>
            {index > 0 && page - pages[index - 1] > 1 ? (
              <span className="page-ellipsis" aria-hidden="true">
                …
              </span>
            ) : null}
            <Link
              href={pageUrl(page)}
              prefetch={false}
              className={`page-number${page === current ? " active" : ""}`}
              aria-label={`${page}. sayfa`}
              aria-current={page === current ? "page" : undefined}
            >
              {page}
            </Link>
          </Fragment>
        ))}
      </div>

      {current < totalPages ? (
        <Link
          href={pageUrl(current + 1)}
          prefetch={false}
          className="page-direction"
          aria-label="Sonraki sayfa"
        >
          <span>Sonraki</span>
          <ArrowIcon />
        </Link>
      ) : (
        <span className="page-direction disabled" aria-disabled="true">
          <span>Sonraki</span>
          <ArrowIcon />
        </span>
      )}
    </nav>
  );
}
