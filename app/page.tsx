import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowIcon, FilmIcon } from "@/components/icons";
import MovieCard from "@/components/movie-card";
import MovieFilters from "@/components/movie-filters";
import Pagination from "@/components/pagination";
import {
  createMovieUrl,
  readMovieFilters,
  SORT_OPTIONS,
  type SearchParams,
} from "@/lib/search-params";
import { getGenres, getMovies } from "@/lib/tmdb";

type HomePageProps = { searchParams: Promise<SearchParams> };

// App Router sayfaları varsayılan olarak Server Component'tir.
export default async function HomePage({ searchParams }: HomePageProps) {
  const filters = readMovieFilters(await searchParams);

  // İstekler paralel çalışır. Tür isteği hata verse de filmleri gösterebiliriz.
  const [moviesResult, genresResult] = await Promise.allSettled([
    getMovies(filters),
    getGenres(),
  ]);

  const movies =
    moviesResult.status === "fulfilled" ? moviesResult.value : null;
  const genres =
    genresResult.status === "fulfilled" ? genresResult.value.genres : [];
  const totalPages = Math.min(movies?.total_pages ?? 0, 500);
  const genre = genres.find((item) => String(item.id) === filters.genre);
  const sort = SORT_OPTIONS.find((option) => option.value === filters.sort)!;

  // Sonuç sayısı azalmışsa kullanıcıyı mevcut son sayfaya yönlendiririz.
  if (movies && totalPages > 0 && filters.page > totalPages) {
    redirect(createMovieUrl({ ...filters, page: totalPages }));
  }

  return (
    <main id="ana-icerik" className="container main-content">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow">
            <span />
            IŞIKLAR KAPANSIN, HİKÂYE BAŞLASIN
          </p>
          <h1 id="hero-title">
            Sıradaki favori
            <br />
            filmini <em>keşfet.</em>
          </h1>
          <p className="hero-description">
            Bazen tek ihtiyacın iyi bir filmdir. Türünü seç,
            <br className="desktop-break" /> yeni hikâyelere yer aç.
          </p>
          <a href="#filmler" className="hero-link">
            Sana göre bir film var <ArrowIcon />
          </a>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="art-orbit orbit-one" />
          <div className="art-orbit orbit-two" />
          <div className="art-frame frame-back">
            <FilmIcon />
          </div>
          <div className="art-frame frame-front">
            <span className="frame-mark">K</span>
            <span className="frame-caption">
              HER FİLM
              <br />
              YENİ BİR DÜNYA.
            </span>
            <span className="frame-star">✳</span>
          </div>
          <span className="art-caption">BİR SONRAKİ HİKÂYEN BURADA</span>
        </div>
      </section>

      <section id="filmler" className="catalog" aria-labelledby="catalog-title">
        <div className="catalog-heading">
          <div>
            <p className="section-kicker">KEŞİF ZAMANI</p>
            <h2 id="catalog-title">
              {genre
                ? `${genre.name} filmleri`
                : filters.genre
                  ? `Tür #${filters.genre} filmleri`
                  : "Film koleksiyonu"}
            </h2>
          </div>
          <p className="results-count">
            {movies ? (
              <>
                <strong>{movies.total_results.toLocaleString("tr-TR")}</strong>{" "}
                film keşfedilmeyi bekliyor
              </>
            ) : (
              "Yeni hikâyeler seni bekliyor"
            )}
          </p>
        </div>

        <MovieFilters
          genres={genres}
          filters={filters}
          genresUnavailable={genresResult.status === "rejected"}
        />

        {genresResult.status === "rejected" ? (
          <p id="genre-warning" className="notice" role="status">
            Film türleri şu anda yüklenemiyor. Sıralamayı kullanabilir veya
            sayfayı yenileyebilirsin.
          </p>
        ) : null}

        {!movies ? (
          <div className="empty-state" role="alert">
            <span className="empty-icon">
              <FilmIcon />
            </span>
            <h3>Film arası veriyoruz.</h3>
            <p>
              Filmler şu anda yüklenemiyor. Biraz sonra yeniden deneyebilirsin.
            </p>
            <a href={createMovieUrl(filters)} className="button">
              Yeniden dene <ArrowIcon />
            </a>
          </div>
        ) : movies.results.length === 0 ? (
          <div className="empty-state" role="status">
            <span className="empty-icon">
              <FilmIcon />
            </span>
            <h3>Bu sahnede henüz film yok.</h3>
            <p>
              Seçtiğin filtrelerle bir film bulamadık. Farklı bir türe şans ver.
            </p>
            <Link href="/" className="button">
              Tüm filmleri keşfet <ArrowIcon />
            </Link>
          </div>
        ) : (
          <>
            <div className="collection-meta">
              <span>
                <span className="status-dot" />
                {sort.label}
              </span>
              <span>
                Sayfa {filters.page} / {totalPages}
              </span>
            </div>
            <div className="movie-grid">
              {movies.results.map((movie, index) => (
                <MovieCard
                  key={movie.id}
                  movie={movie}
                  genres={genres}
                  priority={index < 2}
                />
              ))}
            </div>
            <Pagination filters={filters} totalPages={totalPages} />
          </>
        )}
      </section>
    </main>
  );
}
