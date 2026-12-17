"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main id="ana-icerik" className="container error-page">
      <div className="empty-state" role="alert">
        <p className="eyebrow">KISA BİR ARA</p>
        <h1>Bir şeyler yolunda gitmedi.</h1>
        <p>Sayfayı yeniden yükleyerek tekrar deneyebilirsin.</p>
        <button className="button" onClick={() => reset()}>
          Yeniden dene
        </button>
      </div>
    </main>
  );
}
