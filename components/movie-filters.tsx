"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { SlidersIcon } from "@/components/icons";
import {
  createMovieUrl,
  SORT_OPTIONS,
  type MovieFilters as Filters,
  type SortOrder,
} from "@/lib/search-params";
import type { Genre } from "@/lib/types";

type MovieFiltersProps = {
  genres: Genre[];
  filters: Filters;
  genresUnavailable: boolean;
};

export default function MovieFilters({
  genres,
  filters,
  genresUnavailable,
}: MovieFiltersProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const unknownGenre =
    filters.genre &&
    !genres.some((genre) => String(genre.id) === filters.genre);

  function updateFilters(changes: Partial<Filters>) {
    // Yeni bir filtre seçildiğinde önceki sayfa numarasını kullanmayız.
    const url = createMovieUrl({ ...filters, ...changes, page: 1 });
    startTransition(() => router.push(url, { scroll: false }));
  }

  return (
    <div className="filters-bar" aria-busy={isPending}>
      <div className="filters-heading">
        <SlidersIcon />
        <span>Görünümü özelleştir</span>
      </div>

      <form action="/" method="get" className="filters-form">
        <input type="hidden" name="sayfa" value="1" />
        <fieldset className="filter-fields" disabled={isPending}>
          <legend className="sr-only">Film filtreleri</legend>
          <div className="filter-field">
            <label htmlFor="genre">Film türü</label>
            <select
              id="genre"
              name="tur"
              value={filters.genre}
              disabled={genresUnavailable}
              aria-describedby={genresUnavailable ? "genre-warning" : undefined}
              onChange={(event) => updateFilters({ genre: event.target.value })}
            >
              <option value="">Tüm türler</option>
              {unknownGenre ? (
                <option value={filters.genre}>Tür #{filters.genre}</option>
              ) : null}
              {genres.map((genre) => (
                <option key={genre.id} value={genre.id}>
                  {genre.name}
                </option>
              ))}
            </select>
          </div>
          <div className="filter-field">
            <label htmlFor="sort">Sıralama</label>
            <select
              id="sort"
              name="sirala"
              value={filters.sort}
              onChange={(event) =>
                updateFilters({ sort: event.target.value as SortOrder })
              }
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </fieldset>
        <noscript>
          <button type="submit" className="button">
            Filtreleri uygula
          </button>
        </noscript>
      </form>

      <div className="filter-status" role="status" aria-live="polite">
        {isPending ? (
          <span>Filmler yükleniyor…</span>
        ) : filters.genre || filters.sort !== "populer" ? (
          <Link href="/" scroll={false} prefetch={false} className="reset-link">
            Filtreleri temizle <span aria-hidden="true">×</span>
          </Link>
        ) : (
          <span className="filter-hint">Tüm hikâyelere açık</span>
        )}
      </div>
    </div>
  );
}
