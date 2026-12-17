export default function Loading() {
  return (
    <main
      id="ana-icerik"
      className="container loading-page"
      aria-busy="true"
      aria-label="Filmler yükleniyor"
    >
      <p className="eyebrow">YENİ HİKÂYELER HAZIRLANIYOR</p>
      <h1>Film koleksiyonu</h1>
      <p className="loading-description" role="status">
        Filmler yükleniyor…
      </p>
      <div className="movie-grid" aria-hidden="true">
        {Array.from({ length: 10 }, (_, index) => (
          <div key={index} className="skeleton-card">
            <div className="skeleton-poster" />
            <div className="skeleton-title" />
            <div className="skeleton-meta" />
          </div>
        ))}
      </div>
    </main>
  );
}
