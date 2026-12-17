import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowIcon, FilmIcon, StarIcon } from "@/components/icons";
import MovieCard from "@/components/movie-card";
import WatchlistButton from "@/components/watchlist-button";
import { getMovieDetails } from "@/lib/tmdb";

export const metadata: Metadata = {
  title: "Film detayı — Kare",
  description: "Film özeti, puanı, oyuncuları ve benzer filmler.",
};

type MoviePageProps = { params: Promise<{ id: string }> };

export default async function MoviePage({ params }: MoviePageProps) {
  const { id } = await params;
  const movie = await getMovieDetails(id);

  // Bu çağrı try/catch içinde tutulmaz; Next.js bulunamadı ekranını açar.
  if (!movie) notFound();

  const turkishOverview = movie.overview?.trim();
  const englishOverview = movie.translations.translations
    .find(
      (translation) =>
        translation.iso_639_1 === "en" && translation.data.overview?.trim(),
    )
    ?.data.overview?.trim();
  const overview = turkishOverview || englishOverview;
  const overviewLanguage = turkishOverview ? "tr" : "en";
  const cast = movie.credits.cast.slice(0, 5);
  const rating =
    movie.vote_count > 0
      ? movie.vote_average.toLocaleString("tr-TR", {
          minimumFractionDigits: 1,
          maximumFractionDigits: 1,
        })
      : "—";

  return (
    <main id="ana-icerik" className="container detail-page">
      <Link href="/#filmler" className="detail-back-link">
        <ArrowIcon className="arrow-left" />
        Filmleri keşfet
      </Link>

      <article className="detail-hero" aria-labelledby="movie-title">
        <div className="movie-poster detail-poster">
          {movie.poster_path ? (
            <Image
              src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
              alt={`${movie.title} film afişi`}
              width={500}
              height={750}
              sizes="(max-width: 599px) 220px, (max-width: 899px) 240px, 300px"
              preload
            />
          ) : (
            <div className="poster-placeholder">
              <FilmIcon />
              <span>Afiş henüz yok</span>
            </div>
          )}
        </div>

        <div className="detail-content">
          <p className="eyebrow">
            <span />
            HER FİLM YENİ BİR DÜNYA
          </p>
          <h1 id="movie-title">{movie.title}</h1>
          <dl className="detail-facts">
            <div>
              <dt>Çıkış yılı</dt>
              <dd>{movie.release_date?.slice(0, 4) || "Tarih belirsiz"}</dd>
            </div>
            <div>
              <dt>Süre</dt>
              <dd>
                {movie.runtime ? `${movie.runtime} dakika` : "Süre bilgisi yok"}
              </dd>
            </div>
            <div>
              <dt>TMDB puanı</dt>
              <dd className="detail-score">
                <StarIcon />
                {rating}
                {movie.vote_count > 0 ? <span>/ 10</span> : null}
              </dd>
            </div>
          </dl>

          {movie.genres.length > 0 ? (
            <ul className="detail-genres" aria-label="Film türleri">
              {movie.genres.map((genre) => (
                <li key={genre.id}>{genre.name}</li>
              ))}
            </ul>
          ) : null}

          <WatchlistButton
            variant="detail"
            movie={{
              id: movie.id,
              title: movie.title,
              poster_path: movie.poster_path,
              release_date: movie.release_date,
              vote_average: movie.vote_average,
              vote_count: movie.vote_count,
              genre_ids: movie.genres.map((genre) => genre.id),
            }}
          />

          <section className="detail-overview" aria-labelledby="overview-title">
            <h2 id="overview-title">Filmin hikâyesi</h2>
            {overview ? (
              <p lang={overviewLanguage}>{overview}</p>
            ) : (
              <p>Bu film için henüz bir özet bulunmuyor.</p>
            )}
            {!turkishOverview && englishOverview ? (
              <p className="overview-note">
                Türkçe özet bulunamadığı için İngilizce özet gösteriliyor.
              </p>
            ) : null}
          </section>
        </div>
      </article>

      <section className="detail-section" aria-labelledby="cast-title">
        <div className="catalog-heading">
          <div>
            <p className="section-kicker">HİKÂYEYE HAYAT VERENLER</p>
            <h2 id="cast-title">Oyuncular</h2>
          </div>
        </div>
        {cast.length === 0 ? (
          <p className="detail-notice">Oyuncu bilgisi henüz bulunmuyor.</p>
        ) : (
          <ul className="cast-list">
            {cast.map((actor) => (
              <li key={actor.id} className="cast-card">
                <div className="cast-photo">
                  {actor.profile_path ? (
                    <Image
                      src={`https://image.tmdb.org/t/p/w185${actor.profile_path}`}
                      alt={`${actor.name} fotoğrafı`}
                      width={185}
                      height={185}
                      sizes="80px"
                    />
                  ) : (
                    <span aria-hidden="true">{actor.name.charAt(0)}</span>
                  )}
                </div>
                <h3>{actor.name}</h3>
                <p>{actor.character || "Rol bilgisi yok"}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="detail-section" aria-labelledby="similar-title">
        <div className="catalog-heading">
          <div>
            <p className="section-kicker">YENİ HİKÂYELERE YER AÇ</p>
            <h2 id="similar-title">Benzer filmler</h2>
          </div>
        </div>
        {movie.similar.results.length === 0 ? (
          <p className="detail-notice">
            Bu film için benzer film önerisi bulunmuyor.
          </p>
        ) : (
          <div className="movie-grid">
            {movie.similar.results.map((similarMovie) => (
              <MovieCard
                key={similarMovie.id}
                movie={similarMovie}
                genres={movie.genres}
                priority={false}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
