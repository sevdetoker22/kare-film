# Film projesi end-to-end testleri

End-to-end (uçtan uca) test, uygulamayı gerçek bir tarayıcıda kullanıcı gibi kullanır: alanlara yazar, düğmelere tıklar ve sonucu kontrol eder. `expect`, beklenen sonucun gerçekleşip gerçekleşmediğini denetler. `await expect(...)`, sonucu belirlenen süre boyunca bekleyebilir; testlerde sabit süreli beklemeler kullanılmaz.

## Çalıştırma

```bash
npm run test:e2e
```

Bu komut Chromium, Firefox ve WebKit üzerinde üç senaryoyu çalıştırır: toplam **9 test koşumu**. `playwright.config.ts`, `http://127.0.0.1:3000` adresini kullanır. Yerelde burada çalışan sunucu varsa onu kullanır; yoksa `npm run dev` ile sunucuyu başlatıp hazır olmasını bekler. Sunucu uygulamanın `.env.local` dosyasını okur. Testler TMDB token'ını okumaz ve tarayıcıya aktarmaz.

Yalnızca Chromium ile çalıştırmak için:

```bash
npm run test:e2e -- --project=chromium
```

HTML raporunu açmak için:

```bash
npm run test:e2e:report
```

Hata olursa ekran görüntüsü ve trace, `test-results/` altında; HTML raporu `playwright-report/` altında oluşturulur. Bu klasörler Git dışında tutulur.

## Son çalıştırma sonucu

`npm run test:e2e` ile **9 test koşumu 17,2 saniyede başarılı** tamamlandı. `npm run lint` ve `npm run typecheck` kontrolleri de geçti.

| Senaryo                               | Chromium | Firefox  | WebKit   |
| ------------------------------------- | -------- | -------- | -------- |
| Film arama ve doğru detaya geçiş      | Başarılı | Başarılı | Başarılı |
| Listem'in yenileme sonrası korunması  | Başarılı | Başarılı | Başarılı |
| URL'den tür, sıralama ve sayfa seçimi | Başarılı | Başarılı | Başarılı |

Bu sonuç mevcut çalışan yerel sunucu ve gerçek TMDB yanıtlarıyla elde edildi. Uygulamanın `app/`, `components/` ve `lib/` dosyaları değiştirilmedi.

## 1. Film arama — movie-search.spec.ts

**Kontrol ettiği şey:** Arama sonucundaki bağlantı doğru filmin detayını açıyor mu?

**İşlemler:** `/ara` sayfasını açar, “Film adı” alanına `shawshank` yazar ve “Film ara” düğmesine basar. Sonuçlardaki “Esaretin Bedeli” bağlantısına tıklar. URL'nin `/film/278` olduğunu ve sayfanın ana başlığında “Esaretin Bedeli” yazdığını doğrular.

**Ne zaman başarısız olur?** Arama formu çalışmazsa, film sonuçlarda bulunmazsa, bağlantı yanlış ID'ye giderse veya detay başlığı farklıysa test başarısız olur. Hem URL hem başlık kontrol edildiği için herhangi bir detay sayfasının açılması yeterli değildir.

## 2. LocalStorage — watchlist.spec.ts

**Kontrol ettiği şey:** Kullanıcının eklediği film sayfa yenilenince listede kalıyor mu?

**İşlemler:** `/film/278` sayfasından gerçek “Listeme Ekle” düğmesiyle filmi ekler. Menüden Listem'e gider ve filmi görür. `page.reload()` ile sayfayı yeniler; filmin hâlâ görünür ve tek kayıt olduğunu doğrular. Son olarak `page.evaluate()` ile tarayıcıdaki localStorage kaydını okur; filmin ID'sini, adını ve başlangıçtaki `watched: false` durumunu kontrol eder.

**Ne zaman başarısız olur?** Film eklenmezse, Listem'de görünmezse, yenilemede kaybolursa, birden fazla görünürse veya localStorage kaydı beklenen filmi içermiyorsa test başarısız olur. Test hazır kayıt ekleyerek uygulamanın ekleme işlemini atlamaz.

## 3. URL State — url-state.spec.ts

**Kontrol ettiği şey:** Doğrudan açılan URL, arayüzdeki seçimleri doğru oluşturuyor mu?

**İşlemler:** `/?tur=878&sirala=puan&sayfa=2` adresini açar. Tür alanının etkin ve `878` seçili olduğunu, sıralamanın `puan` olduğunu doğrular. Üstte “Sayfa 2 / …” yazdığını ve ikinci sayfa bağlantısında `aria-current="page"` bulunduğunu kontrol eder.

**Ne zaman başarısız olur?** Türler yüklenmezse, seçimler varsayılana dönerse, ikinci sayfa yerine farklı bir sayfa açılırsa veya ikinci sayfa aktif olarak işaretlenmezse test başarısız olur. Filtrelere tıklanmadığı için test doğrudan URL'den durum okuma davranışını sınar.

## Testlerin bağımsızlığı ve dış veri

Playwright her test için temiz bir browser context oluşturur. Böylece bir testin localStorage verisi diğerine geçmez ve kişisel tarayıcı listeniz kullanılmaz. Kayıt anahtarı uygulamanın ortak sabitinden alınır.

Testler gerçek TMDB yanıtlarını kullanır. Sunucunun geçerli token'a ve TMDB bağlantısına ihtiyacı vardır. Servis erişilemezse veya film verisi değişirse ilgili test de başarısız olabilir; raporda hangi adımın beklenen sonucu alamadığı görülebilir. Uygulama koduna bilerek hata veya API taklidi eklenmemiştir.
