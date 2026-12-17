"use client";

import { useWatchlist } from "@/components/watchlist-provider";
import type { Movie } from "@/lib/types";

type WatchlistButtonProps = { movie: Movie; variant?: "card" | "detail" };

export default function WatchlistButton({
  movie,
  variant = "card",
}: WatchlistButtonProps) {
  const { movies, isReady, canEdit, addMovie, removeMovie } = useWatchlist();
  const isSaved = movies.some((item) => item.id === movie.id);

  return (
    <button
      type="button"
      className={`watchlist-button${variant === "detail" ? " detail-watchlist-button" : ""}`}
      disabled={!canEdit}
      aria-busy={!isReady}
      aria-pressed={isSaved}
      aria-label={`${movie.title} filmini ${isSaved ? "listemden çıkar" : "listeme ekle"}`}
      onClick={() => (isSaved ? removeMovie(movie.id) : addMovie(movie))}
    >
      <span aria-hidden="true">{isSaved ? "✓" : "+"}</span>
      {isSaved ? "Listemden Çıkar" : "Listeme Ekle"}
    </button>
  );
}
