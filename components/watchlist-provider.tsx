"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import {
  getMovieSummary,
  parseWatchlist,
  WATCHLIST_STORAGE_KEY,
  type SavedMovie,
} from "@/lib/watchlist";
import type { Movie } from "@/lib/types";

const CHANGE_EVENT = "kare-watchlist-change";

type WatchlistContextValue = {
  movies: SavedMovie[];
  isReady: boolean;
  canEdit: boolean;
  addMovie: (movie: Movie) => void;
  removeMovie: (id: number) => void;
  setWatched: (id: number, watched: boolean) => void;
};

const WatchlistContext = createContext<WatchlistContextValue | null>(null);

// Sunucuda ve ilk hydration sırasında aynı başlangıç değeri kullanılır.
function getServerSnapshot() {
  return undefined;
}

function readStorage(): string | null | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    return window.localStorage.getItem(WATCHLIST_STORAGE_KEY) ?? "[]";
  } catch {
    return null;
  }
}

function subscribe(onChange: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === WATCHLIST_STORAGE_KEY || event.key === null) onChange();
  }

  // storage diğer sekmeleri, özel olay ise aynı sekmedeki bileşenleri günceller.
  window.addEventListener("storage", onStorage);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

export default function WatchlistProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const snapshot = useSyncExternalStore(
    subscribe,
    readStorage,
    getServerSnapshot,
  );
  const [saveError, setSaveError] = useState("");

  const { movies, readError } = useMemo(() => {
    if (snapshot === null) {
      return {
        movies: [],
        readError:
          "Tarayıcı depolamasına erişilemiyor. Listem özelliğini kullanmak için tarayıcı ayarlarınızı kontrol edin.",
      };
    }
    try {
      return { movies: parseWatchlist(snapshot ?? "[]"), readError: "" };
    } catch {
      return {
        movies: [],
        readError:
          "Kaydedilmiş film listesi okunamadı. Mevcut kayıtların üzerine yazılmadı; tarayıcı depolamasını kontrol edip sayfayı yenileyin.",
      };
    }
  }, [snapshot]);

  const isReady = snapshot !== undefined;
  const canEdit = isReady && !readError;

  function updateList(change: (current: SavedMovie[]) => SavedMovie[]) {
    try {
      // Her işlemde son kaydı okuruz; hızlı işlemler önceki değişikliği kaybetmez.
      const stored = readStorage();
      if (typeof stored !== "string")
        throw new Error("Depolama kullanılamıyor.");
      const current = parseWatchlist(stored);
      const next = change(current);
      if (next !== current) {
        window.localStorage.setItem(
          WATCHLIST_STORAGE_KEY,
          JSON.stringify(next),
        );
        window.dispatchEvent(new Event(CHANGE_EVENT));
      }
      setSaveError("");
    } catch {
      setSaveError(
        "Değişiklik kaydedilemedi. Tarayıcı depolamasını kontrol edip yeniden deneyin.",
      );
    }
  }

  function addMovie(movie: Movie) {
    updateList((current) =>
      current.some((item) => item.id === movie.id)
        ? current
        : [...current, { ...getMovieSummary(movie), watched: false }],
    );
  }

  function removeMovie(id: number) {
    updateList((current) => current.filter((movie) => movie.id !== id));
  }

  function setWatched(id: number, watched: boolean) {
    updateList((current) =>
      current.map((movie) => (movie.id === id ? { ...movie, watched } : movie)),
    );
  }

  return (
    <WatchlistContext.Provider
      value={{ movies, isReady, canEdit, addMovie, removeMovie, setWatched }}
    >
      {readError || saveError ? (
        <div className="container notice watchlist-notice" role="alert">
          {readError || saveError}
        </div>
      ) : null}
      {children}
    </WatchlistContext.Provider>
  );
}

export function useWatchlist() {
  const context = useContext(WatchlistContext);
  if (!context)
    throw new Error(
      "Liste bileşenleri WatchlistProvider içinde kullanılmalıdır.",
    );
  return context;
}
