import Image from "next/image";
import Link from "next/link";
import { FilmIcon, StarIcon } from "@/components/icons";
import WatchlistButton from "@/components/watchlist-button";
import { getMovieSummary } from "@/lib/watchlist";
import type { Genre, Movie } from "@/lib/types";

type MovieCardProps = {
  movie: Movie;
  genres: Genre[];
  priority: boolean;
};

export default function MovieCard({ movie, genres, priority }: MovieCardProps) {
  const genre = genres.find((item) => item.id === movie.genre_ids[0]);
  const rating =
    movie.vote_count > 0
      ? movie.vote_average.toLocaleString("tr-TR", {
          minimumFractionDigits: 1,
          maximumFractionDigits: 1,
        })
      : "—";

  return (
    <article className="movie-card">
      <Link
        href={`/film/${movie.id}`}
        prefetch={false}
        className="movie-card-link"
        aria-label={`${movie.title} film detayları`}
      >
        <div className="movie-poster">
          {movie.poster_path ? (
            <Image
              src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
              alt={`${movie.title} film afişi`}
              width={500}
              height={750}
              sizes="(max-width: 599px) 46vw, (max-width: 899px) 30vw, (max-width: 1199px) 23vw, 220px"
              preload={priority}
            />
          ) : (
            <div className="poster-placeholder">
              <FilmIcon />
              <span>Afiş henüz yok</span>
            </div>
          )}
          <span
            className="movie-rating"
            aria-label={
              movie.vote_count > 0
                ? `10 üzerinden ${rating} puan`
                : "Henüz puanlanmamış"
            }
          >
            <StarIcon /> {rating}
          </span>
        </div>
        <h3 className="movie-title">{movie.title}</h3>
        <p className="movie-meta">
          <span>{movie.release_date?.slice(0, 4) || "Tarih belirsiz"}</span>
          {genre ? (
            <>
              <span className="meta-dot" aria-hidden="true">
                ·
              </span>
              <span>{genre.name}</span>
            </>
          ) : null}
        </p>
      </Link>
      <WatchlistButton movie={getMovieSummary(movie)} />
    </article>
  );
}
