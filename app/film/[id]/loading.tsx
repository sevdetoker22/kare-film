export default function MovieLoading() {
  return (
    <main
      id="ana-icerik"
      className="container detail-page"
      aria-busy="true"
      aria-label="Film detayları yükleniyor"
    >
      <p className="detail-loading-status" role="status">
        Film detayları yükleniyor…
      </p>
      <div className="detail-hero" aria-hidden="true">
        <div className="detail-poster skeleton-poster" />
        <div className="detail-content detail-skeleton-content">
          <div className="skeleton-title" />
          <div className="skeleton-meta" />
          <div className="detail-skeleton-lines">
            {Array.from({ length: 5 }, (_, index) => (
              <div key={index} className="skeleton-title" />
            ))}
          </div>
        </div>
      </div>
      <div className="detail-section" aria-hidden="true">
        <div className="skeleton-title" />
        <div className="cast-list">
          {Array.from({ length: 5 }, (_, index) => (
            <div key={index} className="cast-card">
              <div className="cast-photo skeleton-poster" />
              <div className="skeleton-title" />
              <div className="skeleton-meta" />
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
