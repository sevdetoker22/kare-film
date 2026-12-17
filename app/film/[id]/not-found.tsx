import Link from "next/link";
import { ArrowIcon, FilmIcon } from "@/components/icons";

export default function MovieNotFound() {
  return (
    <main id="ana-icerik" className="container error-page">
      <div className="empty-state">
        <span className="empty-icon">
          <FilmIcon />
        </span>
        <p className="eyebrow">404 · KAYIP BİR KARE</p>
        <h1>Film bulunamadı.</h1>
        <p>Bu film mevcut değil veya adresi yanlış yazılmış olabilir.</p>
        <Link href="/" className="button">
          Filmleri keşfet <ArrowIcon />
        </Link>
      </div>
    </main>
  );
}
