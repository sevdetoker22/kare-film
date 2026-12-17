import type { Movie } from "@/lib/types";

export const WATCHLIST_STORAGE_KEY = "kare:watchlist:v1";

export type SavedMovie = Movie & { watched: boolean };

// API'nin bütün yanıtı yerine yalnızca kartta gereken alanları saklarız.
export function getMovieSummary(movie: Movie): Movie {
  return {
    id: movie.id,
    title: movie.title,
    poster_path: movie.poster_path,
    release_date: movie.release_date,
    vote_average: movie.vote_average,
    vote_count: movie.vote_count,
    genre_ids: [...movie.genre_ids],
  };
}

function isSavedMovie(value: unknown): value is SavedMovie {
  if (!value || typeof value !== "object") return false;
  const movie = value as SavedMovie;

  return (
    Number.isSafeInteger(movie.id) &&
    movie.id > 0 &&
    typeof movie.title === "string" &&
    (movie.poster_path === null || typeof movie.poster_path === "string") &&
    typeof movie.release_date === "string" &&
    Number.isFinite(movie.vote_average) &&
    movie.vote_average >= 0 &&
    movie.vote_average <= 10 &&
    Number.isSafeInteger(movie.vote_count) &&
    movie.vote_count >= 0 &&
    Array.isArray(movie.genre_ids) &&
    movie.genre_ids.every((id) => Number.isSafeInteger(id) && id > 0) &&
    typeof movie.watched === "boolean"
  );
}

export function parseWatchlist(value: string): SavedMovie[] {
  const data: unknown = JSON.parse(value);
  if (!Array.isArray(data)) throw new Error("Liste biçimi geçerli değil.");

  const movies: SavedMovie[] = [];
  for (const item of data) {
    if (!isSavedMovie(item)) throw new Error("Film kaydı geçerli değil.");
    // Eski veya elle değiştirilmiş kayıtlardaki tekrarları da önleriz.
    if (!movies.some((movie) => movie.id === item.id)) {
      movies.push({ ...getMovieSummary(item), watched: item.watched });
    }
  }

  return movies;
}
