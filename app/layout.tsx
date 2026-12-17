import type { Metadata } from "next";
import Link from "next/link";
import { FilmIcon } from "@/components/icons";
import WatchlistProvider from "@/components/watchlist-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kare — Sıradaki favori filmini keşfet",
  description:
    "Popüler filmleri keşfet, türüne göre filtrele; puanına veya vizyon tarihine göre sırala. Sıradaki güzel hikâyeni Kare'de bul.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="tr">
      <body>
        <a href="#ana-icerik" className="skip-link">
          İçeriğe geç
        </a>
        <header className="site-header">
          <div className="container header-inner">
            <Link href="/" className="brand" aria-label="Kare ana sayfa">
              <span className="brand-icon">
                <FilmIcon />
              </span>
              kare<span className="brand-period">.</span>
            </Link>
            <nav aria-label="Ana menü" className="main-nav">
              <Link href="/#filmler" className="nav-link">
                Filmleri keşfet <span aria-hidden="true">↗</span>
              </Link>
              <Link href="/ara" className="nav-link">
                Film ara <span aria-hidden="true">↗</span>
              </Link>
              <Link href="/listem" className="nav-link">
                Listem <span aria-hidden="true">↗</span>
              </Link>
            </nav>
            <span className="header-note">
              <span className="status-dot" />
              Sinema hiç bitmez.
            </span>
          </div>
        </header>
        <WatchlistProvider>{children}</WatchlistProvider>
        <footer className="site-footer">
          <div className="container footer-inner">
            <p className="footer-tagline">Her karede başka bir hikâye.</p>
            <div className="attribution">
              <p>
                Film verileri ve görseller{" "}
                <a
                  href="https://www.themoviedb.org/"
                  target="_blank"
                  rel="noreferrer"
                >
                  TMDB <span aria-hidden="true">↗</span>
                </a>{" "}
                tarafından sağlanır.
              </p>
              <p className="tmdb-notice">
                This product uses the TMDB API but is not endorsed or certified
                by TMDB.
              </p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
