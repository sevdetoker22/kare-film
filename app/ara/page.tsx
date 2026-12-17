import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowIcon, FilmIcon } from "@/components/icons";
import MovieCard from "@/components/movie-card";
import {
  createSearchUrl,
  readPageNumber,
  type SearchParams,
} from "@/lib/search-params";
import { searchMovies } from "@/lib/tmdb";
import type { MoviesResponse } from "@/lib/types";

export const metadata: Metadata = {
  title: "Film ara — Kare",
  description: "Film adını yazarak ara; afişleri, isimleri ve puanları keşfet.",
};

type SearchPageProps = { searchParams: Promise<SearchParams> };

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const queryValue = Array.isArray(params.q) ? params.q[0] : params.q;
  const query = queryValue?.trim() ?? "";
  const page = readPageNumber(params.sayfa);
  let movies: MoviesResponse | null = null;

  // Sayfa bir Server Component'tir. Form da API isteği de istemci kodu gerektirmez.
  if (query) {
    try {
      movies = await searchMovies(query, page);
    } catch {
      // Ham API hatası yerine aşağıdaki açıklayıcı mesajı gösteririz.
      movies = null;
    }
  }

  const totalPages = Math.min(movies?.total_pages ?? 0, 500);

  if (totalPages > 0 && page > totalPages) {
    redirect(createSearchUrl(query, totalPages));
  }

  return (
    <main id="ana-icerik" className="container search-page">
      <section className="search-intro" aria-labelledby="search-title">
        <p className="eyebrow">
          <span />
          AKLINDA BİR FİLM Mİ VAR?
        </p>
        <h1 id="search-title">
          Hikâyeni <em>bul.</em>
        </h1>
        <p className="search-description">
          Film adını yaz, aradığın hikâyeye bir adım yaklaş.
        </p>

        <form
          action="/ara"
          method="get"
          role="search"
          className="search-form"
          key={query}
        >
          <label htmlFor="movie-search">Film adı</label>
          <div className="search-controls">
            <input
              id="movie-search"
              name="q"
              type="search"
              placeholder="Örneğin Batman"
              defaultValue={query}
              required
            />
            <button type="submit" className="button">
              Film ara <ArrowIcon />
            </button>
          </div>
        </form>
      </section>

      <section className="catalog" aria-labelledby="search-results-title">
        <div className="catalog-heading">
          <div>
            <p className="section-kicker">ARAMA</p>
            <h2 id="search-results-title">Arama sonuçları</h2>
          </div>
          {query ? (
            <Link href="/ara" className="reset-link">
              Aramayı temizle <span aria-hidden="true">×</span>
            </Link>
          ) : null}
        </div>

        {!query ? (
          <div className="empty-state" role="status">
            <span className="empty-icon">
              <FilmIcon />
            </span>
            <h3>Hangi filmi arıyorsun?</h3>
            <p>Arama yapmak için bir film adı girin.</p>
          </div>
        ) : !movies ? (
          <div className="empty-state" role="alert">
            <span className="empty-icon">
              <FilmIcon />
            </span>
            <h3>Arama şu anda yapılamıyor.</h3>
            <p>Filmler yüklenemedi. Biraz sonra yeniden deneyebilirsin.</p>
            <a href={createSearchUrl(query, page)} className="button">
              Yeniden dene <ArrowIcon />
            </a>
          </div>
        ) : movies.results.length === 0 ? (
          <div className="empty-state" role="status">
            <span className="empty-icon">
              <FilmIcon />
            </span>
            <h3>Aramanıza uygun film bulunamadı.</h3>
            <p>
              “{query}” için sonuç yok. Farklı bir film adıyla tekrar deneyin.
            </p>
          </div>
        ) : (
          <>
            <p className="search-summary">
              “{query}” için{" "}
              <strong>{movies.total_results.toLocaleString("tr-TR")}</strong>{" "}
              film bulundu.
            </p>
            <div className="movie-grid">
              {movies.results.map((movie, index) => (
                <MovieCard
                  key={movie.id}
                  movie={movie}
                  genres={[]}
                  priority={index < 2}
                />
              ))}
            </div>
            {totalPages > 1 ? (
              <nav className="pagination" aria-label="Arama sonuç sayfaları">
                {page > 1 ? (
                  <Link
                    href={createSearchUrl(query, page - 1)}
                    prefetch={false}
                    className="page-direction"
                    aria-label="Önceki sayfa"
                  >
                    <ArrowIcon className="arrow-left" />
                    <span>Önceki</span>
                  </Link>
                ) : (
                  <span
                    className="page-direction disabled"
                    aria-disabled="true"
                  >
                    <ArrowIcon className="arrow-left" />
                    <span>Önceki</span>
                  </span>
                )}
                <span className="search-page-number">
                  Sayfa {page} / {totalPages}
                </span>
                {page < totalPages ? (
                  <Link
                    href={createSearchUrl(query, page + 1)}
                    prefetch={false}
                    className="page-direction"
                    aria-label="Sonraki sayfa"
                  >
                    <span>Sonraki</span>
                    <ArrowIcon />
                  </Link>
                ) : (
                  <span
                    className="page-direction disabled"
                    aria-disabled="true"
                  >
                    <span>Sonraki</span>
                    <ArrowIcon />
                  </span>
                )}
              </nav>
            ) : null}
          </>
        )}
      </section>
    </main>
  );
}
