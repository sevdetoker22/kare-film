import "server-only";

import { SORT_OPTIONS, type MovieFilters } from "@/lib/search-params";
import type { GenresResponse, MovieDetails, MoviesResponse } from "@/lib/types";

const API_URL = "https://api.themoviedb.org/3";

// Yalnızca 404 yanıtını diğer API hatalarından ayırmak için durum kodunu saklarız.
class TmdbHttpError extends Error {
  status: number;

  constructor(status: number) {
    super(`TMDB isteği başarısız oldu (${status}).`);
    this.name = "TmdbHttpError";
    this.status = status;
  }
}

// Bu modül server-only olduğu için token istemci koduna dahil edilemez.
async function fetchTmdb<T>(
  endpoint: string,
  params: URLSearchParams,
  revalidate: number,
): Promise<T> {
  const token = process.env.TMDB_READ_ACCESS_TOKEN?.trim();

  if (!token) {
    throw new Error("TMDB erişim bilgisi sunucuda tanımlanmamış.");
  }

  const response = await fetch(`${API_URL}${endpoint}?${params.toString()}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
    },
    cache: "force-cache",
    next: { revalidate },
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok) {
    // API'nin ham yanıtını veya erişim bilgilerini kullanıcıya aktarmayız.
    throw new TmdbHttpError(response.status);
  }

  return response.json();
}

export async function getMovies(
  filters: MovieFilters,
): Promise<MoviesResponse> {
  const sort = SORT_OPTIONS.find((option) => option.value === filters.sort)!;
  const params = new URLSearchParams({
    language: "tr-TR",
    include_adult: "false",
    include_video: "false",
    sort_by: sort.tmdbValue,
    page: String(filters.page),
  });

  if (filters.genre) params.set("with_genres", filters.genre);

  // Film listesi: 3600 saniye = 1 saat.
  const data = await fetchTmdb<MoviesResponse>("/discover/movie", params, 3600);

  if (
    !Array.isArray(data.results) ||
    !Number.isInteger(data.total_pages) ||
    data.total_pages < 0 ||
    !Number.isInteger(data.total_results) ||
    data.total_results < 0
  ) {
    throw new Error("TMDB film yanıtı beklenen biçimde değil.");
  }

  return data;
}

export async function searchMovies(
  query: string,
  page = 1,
): Promise<MoviesResponse> {
  const searchQuery = query.trim();

  // Boş bir arama için TMDB'ye istek göndermeyiz.
  if (!searchQuery) {
    return { page: 1, results: [], total_pages: 0, total_results: 0 };
  }

  const params = new URLSearchParams({
    query: searchQuery,
    language: "tr-TR",
    include_adult: "false",
    page: String(page),
  });

  const data = await fetchTmdb<MoviesResponse>("/search/movie", params, 3600);

  if (
    !Array.isArray(data.results) ||
    !Number.isInteger(data.total_pages) ||
    data.total_pages < 0 ||
    !Number.isInteger(data.total_results) ||
    data.total_results < 0
  ) {
    throw new Error("TMDB arama yanıtı beklenen biçimde değil.");
  }

  return data;
}

export async function getMovieDetails(
  id: string,
): Promise<MovieDetails | null> {
  const movieId = Number(id);

  // Geçersiz ID'ler için token okunmaz ve TMDB'ye istek gönderilmez.
  if (
    !/^\d+$/.test(id) ||
    !Number.isSafeInteger(movieId) ||
    movieId < 1 ||
    movieId > 2_147_483_647
  ) {
    return null;
  }

  const params = new URLSearchParams({
    language: "tr-TR",
    // İngilizce özet için translations da aynı HTTP yanıtına eklenir.
    append_to_response: "credits,similar,translations",
  });

  let movie: MovieDetails;

  try {
    movie = await fetchTmdb<MovieDetails>(`/movie/${movieId}`, params, 3600);
  } catch (error) {
    if (error instanceof TmdbHttpError && error.status === 404) return null;
    // Bağlantı, zaman aşımı ve diğer HTTP hatalarını error.tsx ele alır.
    throw error;
  }

  if (
    !movie ||
    movie.id !== movieId ||
    typeof movie.title !== "string" ||
    !Array.isArray(movie.genres) ||
    !Array.isArray(movie.credits?.cast) ||
    !Array.isArray(movie.similar?.results) ||
    !Array.isArray(movie.translations?.translations)
  ) {
    throw new Error("TMDB film detayı yanıtı beklenen biçimde değil.");
  }

  return movie;
}

export async function getGenres(): Promise<GenresResponse> {
  const params = new URLSearchParams({ language: "tr-TR" });

  // Tür listesi: 86400 saniye = 1 gün.
  const data = await fetchTmdb<GenresResponse>(
    "/genre/movie/list",
    params,
    86400,
  );

  if (!Array.isArray(data.genres)) {
    throw new Error("TMDB tür yanıtı beklenen biçimde değil.");
  }

  return data;
}
