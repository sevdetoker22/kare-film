import type { Metadata } from "next";
import MyList from "@/components/my-list";

export const metadata: Metadata = {
  title: "Listem — Kare",
  description:
    "Kendi film listenizi oluşturun, filmlerinizi izledim veya izlemedim olarak işaretleyin.",
};

export default function MyListPage() {
  return (
    <main id="ana-icerik" className="container search-page watchlist-page">
      <section className="search-intro" aria-labelledby="watchlist-title">
        <p className="eyebrow">
          <span />
          HER LİSTE BİR HİKÂYE ANLATIR
        </p>
        <h1 id="watchlist-title">
          Listem<em>.</em>
        </h1>
        <p className="search-description">
          İzlemek istediklerin, izleyip sevdiklerin. Bütün hikâyelerin bir
          arada.
        </p>
      </section>
      <MyList />
    </main>
  );
}
