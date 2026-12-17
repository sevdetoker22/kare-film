"use client";

import Link from "next/link";
import { ArrowIcon, FilmIcon } from "@/components/icons";
import MovieCard from "@/components/movie-card";
import { useWatchlist } from "@/components/watchlist-provider";

export default function MyList() {
  const { movies, isReady, canEdit, setWatched } = useWatchlist();

  if (!isReady) {
    return (
      <p className="watchlist-loading" role="status">
        Listeniz yükleniyor…
      </p>
    );
  }

  if (!canEdit) {
    return (
      <div className="empty-state">
        <h2>Listeniz şu anda yüklenemiyor.</h2>
        <p>
          Tarayıcı depolamasına erişim sağlandığında kayıtlı filmleriniz burada
          gösterilir.
        </p>
      </div>
    );
  }

  if (movies.length === 0) {
    return (
      <div className="empty-state" role="status">
        <span className="empty-icon">
          <FilmIcon />
        </span>
        <h2>Henüz listenize film eklemediniz.</h2>
        <p>
          Beğendiğiniz filmlerde “Listeme Ekle” düğmesini kullanarak kendi
          listenizi oluşturabilirsiniz.
        </p>
        <Link href="/#filmler" className="button">
          Filmleri keşfet <ArrowIcon />
        </Link>
      </div>
    );
  }

  const watchedCount = movies.filter((movie) => movie.watched).length;

  return (
    <section className="catalog" aria-labelledby="saved-movies-title">
      <div className="catalog-heading">
        <div>
          <p className="section-kicker">SANA AİT BİR KOLEKSİYON</p>
          <h2 id="saved-movies-title">Filmlerin</h2>
        </div>
        <p className="results-count">
          {movies.length} film · {watchedCount} izlendi ·{" "}
          {movies.length - watchedCount} izlenecek
        </p>
      </div>
      <div className="movie-grid">
        {movies.map((movie, index) => (
          <div key={movie.id} className="saved-movie">
            <MovieCard movie={movie} genres={[]} priority={index < 2} />
            <div
              className="watched-controls"
              role="group"
              aria-label={`${movie.title} izlenme durumu`}
            >
              <button
                type="button"
                aria-pressed={!movie.watched}
                onClick={() => setWatched(movie.id, false)}
              >
                İzlemedim
              </button>
              <button
                type="button"
                aria-pressed={movie.watched}
                onClick={() => setWatched(movie.id, true)}
              >
                İzledim
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
