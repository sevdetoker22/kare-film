"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

export default function MovieError({ reset }: { reset: () => void }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function retry() {
    // Server Component'in API isteğini tekrar çalıştırır ve hata ekranını sıfırlarız.
    startTransition(() => {
      router.refresh();
      reset();
    });
  }

  return (
    <main id="ana-icerik" className="container error-page">
      <div className="empty-state" role="alert">
        <p className="eyebrow">KISA BİR ARA</p>
        <h1>Film bilgileri yüklenemedi.</h1>
        <p>
          Film servisine şu anda ulaşılamıyor. Biraz sonra yeniden
          deneyebilirsin.
        </p>
        <button className="button" onClick={retry} disabled={isPending}>
          {isPending ? "Tekrar deneniyor…" : "Yeniden dene"}
        </button>
      </div>
    </main>
  );
}
