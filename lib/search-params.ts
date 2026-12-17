export const SORT_OPTIONS = [
  { value: "populer", label: "En popüler", tmdbValue: "popularity.desc" },
  { value: "puan", label: "En yüksek puan", tmdbValue: "vote_average.desc" },
  {
    value: "yeni",
    label: "Yeniden eskiye",
    tmdbValue: "primary_release_date.desc",
  },
] as const;

export type SortOrder = (typeof SORT_OPTIONS)[number]["value"];

export type MovieFilters = {
  genre: string;
  sort: SortOrder;
  page: number;
};

export type SearchParams = Record<string, string | string[] | undefined>;

// Aynı parametre birden çok kez yazılmışsa ilk değerini kullanırız.
function firstValue(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

// Listeleme ve arama, TMDB'nin aynı sayfa sınırını kullanır.
export function readPageNumber(value: string | string[] | undefined): number {
  const pageText = firstValue(value);
  const page = Number(pageText);

  return /^\d+$/.test(pageText) && Number.isSafeInteger(page) && page > 0
    ? Math.min(page, 500)
    : 1;
}

export function readMovieFilters(params: SearchParams): MovieFilters {
  const genre = firstValue(params.tur);
  const sort = SORT_OPTIONS.find(
    (option) => option.value === firstValue(params.sirala),
  );
  return {
    genre:
      /^\d+$/.test(genre) &&
      Number.isSafeInteger(Number(genre)) &&
      Number(genre) > 0
        ? String(Number(genre))
        : "",
    sort: sort?.value ?? "populer",
    page: readPageNumber(params.sayfa),
  };
}

// Filtreler ve sayfalama aynı URL yapısını kullanır.
export function createMovieUrl(filters: MovieFilters): string {
  const params = new URLSearchParams();

  if (filters.genre) params.set("tur", filters.genre);
  params.set("sirala", filters.sort);
  params.set("sayfa", String(filters.page));

  return `/?${params.toString()}`;
}

export function createSearchUrl(query: string, page = 1): string {
  const params = new URLSearchParams({ q: query });

  if (page > 1) params.set("sayfa", String(page));

  return `/ara?${params.toString()}`;
}
