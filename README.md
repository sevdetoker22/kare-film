# Kare — Film keşfi, arama, detaylar ve Listem

Next.js App Router ve TypeScript ile hazırlanmış bir film projesi. Ana sayfada (`/`) TMDB filmleri türe göre filtrelenebilir ve sıralanabilir. Arama sayfasında (`/ara`) film adıyla arama yapılabilir. Film kartları, ilgili filmin `/film/[id]` adresindeki detay sayfasını açar. Kişisel filmler ve izlenme durumları `/listem` sayfasında yönetilir.

## Kurulum

Node.js 20.9 veya daha yeni bir sürüm gereklidir.

```bash
npm ci
cp .env.example .env.local
```

Mevcut `.env.local` dosyanız varsa kopyalama adımını atlayın. Dosyada TMDB hesabınızın **API Read Access Token** değerini tanımlayın:

```dotenv
TMDB_READ_ACCESS_TOKEN=buraya_kendi_token_degerinizi_yazin
```

```bash
npm run dev
```

Uygulama: [http://localhost:3000](http://localhost:3000).

Token yalnızca `lib/tmdb.ts` içinde okunur ve `Authorization: Bearer ...` başlığında TMDB'ye gönderilir. Bu modüldeki `import "server-only"`, istemci bileşenlerinin API modülünü içe aktarmasını engeller. Token prop olarak aktarılmaz, URL'ye eklenmez ve `NEXT_PUBLIC_` öneki kullanılmaz. `.env.local`, `.gitignore` ile Git dışında tutulur. Ortam değişkeni değiştiğinde geliştirme sunucusunu yeniden başlatın.

## Filtreler ve URL

```text
/?tur=35&sirala=puan&sayfa=2
```

Bu adres, komedi filmlerinin puana göre sıralanmış ikinci sayfasını açar.

| Parametre | Değer                                 | Varsayılan |
| --------- | ------------------------------------- | ---------- |
| `tur`     | TMDB tür kimliği; örneğin `35` komedi | Tüm türler |
| `sirala`  | `populer`, `puan` veya `yeni`         | `populer`  |
| `sayfa`   | Pozitif tam sayı, en fazla 500        | `1`        |

| Seçim          | TMDB `sort_by` değeri       |
| -------------- | --------------------------- |
| En popüler     | `popularity.desc`           |
| En yüksek puan | `vote_average.desc`         |
| Yeniden eskiye | `primary_release_date.desc` |

`app/page.tsx`, `searchParams` değerini `await` ile okuyan bir **Server Component**'tir. Tür ve film verileri, `/genre/movie/list` ile `/discover/movie` endpoint'lerinden sunucuda paralel alınır. Dil `tr-TR` olarak ayarlanır. Film türü, API'ye `with_genres` ile iletilir.

`MovieFilters` yalnızca seçim etkileşimlerini yönetir. Bir seçim değişince `router.push()` URL'yi günceller ve sayfa numarasını 1'e döndürür. Sayfa bağlantıları türü ve sıralamayı korur. Seçimler URL'den geldiği için yenileme, bağlantıyı paylaşma ve tarayıcıdaki geri/ileri hareketleri aynı seçimleri gösterir. Ek bir state deposu veya istemciden TMDB isteği kullanılmaz. JavaScript kapalıysa formdaki “Filtreleri uygula” düğmesi GET isteği gönderir.

Geçersiz sıralama veya sayfa değerleri varsayılanlara döner; 500'den büyük geçerli sayılar 500'e sınırlandırılır. Bir parametre tekrar ederse ilk değer kullanılır. Tür kimliği pozitif tam sayı olarak doğrulanır; bilinmeyen bir kimlik seçili tutulur ve TMDB'nin döndürdüğü sonuçlar gösterilir. İstenen sayfa mevcut son sayfayı aşarsa filtreler korunarak son sayfaya yönlendirilir.

## Film adıyla arama

Üst menüdeki **Film ara** bağlantısı `/ara` sayfasını açar. Örnek bir arama adresi:

```text
/ara?q=batman
```

`app/ara/page.tsx` bir Server Component'tir. Sayfa, `searchParams` içindeki `q` değerini okur ve başındaki/sonundaki boşlukları temizler. Parametre birden fazla kez yazılmışsa ilk değer kullanılır. Arama alanı boşsa kullanıcıdan film adı girmesi istenir ve TMDB'ye istek gönderilmez.

Arama formu `method="get"` ve `action="/ara"` kullanır. Film adıyla form gönderildiğinde URL güncellenir; sayfa yenilendiğinde veya adres paylaşıldığında aynı arama açılır. Bu işlem için ek bir Client Component veya kütüphane gerekmez.

`lib/tmdb.ts` içindeki `searchMovies`, TMDB'nin `/search/movie` endpoint'ine `query`, `language=tr-TR`, `include_adult=false` ve `page` parametreleriyle sunucudan istek gönderir. Mevcut Bearer yetkilendirmesini kullanır; token tarayıcıya aktarılmaz. Arama yanıtları da film listesi gibi 1 saat önbellekte tutulur.

Sonuçlarda ana sayfanın `MovieCard` bileşeni ve responsive ızgarası kullanılır. Arama için tür listesi istenmez. Sonuç bulunamazsa **“Aramanıza uygun film bulunamadı.”** mesajı gösterilir. API hatasında arama metnini koruyan bir tekrar deneme bağlantısı sunulur.

Birden fazla sonuç sayfası varsa önceki/sonraki bağlantıları arama metnini korur: `/ara?q=batman&sayfa=2`. Yeni bir arama gönderildiğinde sayfa numarası sıfırlanarak ilk sayfa açılır. Sayfa numarası ana sayfadaki kurallarla doğrulanır ve en fazla 500 olabilir. İstenen sayfa mevcut son sayfayı aşarsa aynı aramanın son sayfasına yönlendirilir.

### Arama sayfasında neden tür filtresi yok?

TMDB'nin [`/search/movie` endpoint'i](https://developer.themoviedb.org/reference/search-movie) film isimlerinde arama yapar ve doğrudan `with_genres` gibi bir tür filtresi desteklemez. Ana sayfanın kullandığı `/discover/movie` endpoint'i bu parametreyi destekler. Bu yüzden tür filtresi ana sayfada bulunur; arama sayfasına eklenmemiştir. Dönen tek sayfayı sonradan türe göre filtrelemek, diğer sayfalardaki eşleşmeleri gizleyip toplam sonuç sayısıyla uyumsuz bir liste oluşturabilir.

## Kişisel film listesi: Listem

Kartlardaki ve film detayındaki **Listeme Ekle** düğmesi filmi kişisel listeye kaydeder. Eklenen filmde düğme **Listemden Çıkar** olur. Düğme kart bağlantısının dışında yer aldığı için liste işlemi detay sayfasına gitmez. Üst menüdeki **Listem** bağlantısından listeye ulaşılır. Listem sayfasında filmler kaldırılabilir ve **İzledim / İzlemedim** seçeneklerinden biri işaretlenebilir. Boş listede **“Henüz listenize film eklemediniz.”** mesajı gösterilir.

### localStorage nedir, veriler nasıl korunur?

[`localStorage`](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage), tarayıcının aynı siteye ait verileri kalıcı olarak sakladığı anahtar/değer alanıdır. Değerler metin olarak saklandığından film dizisini `JSON.stringify()` ile JSON metnine dönüştürür, okurken `JSON.parse()` ile tekrar diziye çeviririz.

Liste, sürüm içeren `kare:watchlist:v1` anahtarında saklanır. Her kayıtta kart için gerekli film bilgileri ve `watched` adlı bir boolean bulunur: `true` izledim, `false` izlemedim demektir. Ekleme, çıkarma ve izlenme durumu değişikliği sırasında kayıt hemen güncellenir. Film ID'si zaten varsa tekrar eklenmez ve mevcut izlenme durumu korunur. Bu özellik için yeni API endpoint'i veya veritabanı kullanılmaz.

Sayfa yenilendiğinde veya normal tarayıcı oturumu kapatılıp yeniden açıldığında, aynı adreste kayıt tekrar okunur. Liste tarayıcıya ve site adresine özeldir; `localhost:3000` ile `127.0.0.1:3000` ayrı kayıt alanlarıdır. Başka bir cihaza otomatik aktarılmaz. Kullanıcı site verilerini temizlerse liste de silinir; gizli oturum verileri kalıcı değildir.

### Neden Client Component kullanıyoruz?

`localStorage` ve düğme olayları tarayıcıya aittir. Bu yüzden `WatchlistProvider`, `WatchlistButton` ve `MyList` bileşenlerinde `"use client"` kullanılır. Provider, React Context üzerinden ortak listeyi paylaşır. Sayfalar ve TMDB istekleri sunucuda çalışmaya devam eder; server bileşenleri provider'a `children` olarak verilir. Tarayıcıya film kartının küçük veri özeti aktarılır; TMDB token'ı aktarılmaz.

### SSR ve hydration nasıl yönetiliyor?

React'in [`useSyncExternalStore`](https://react.dev/reference/react/useSyncExternalStore) hook'u ile tarayıcıdaki depolamaya abone olunur. Sunucu ve ilk hydration render'ında aynı `undefined` başlangıç değeri kullanılır. Bu sırada Listem yükleniyor mesajı gösterir, liste düğmeleri devre dışıdır. Hydration sonrasında gerçek kayıt okunur. Böylece ilk HTML ile ilk istemci render'ı eşleşir ve mevcut liste başlangıçtaki boş diziyle ezilmez. İlk yüklemede depolamaya yazılmaz; yalnızca kullanıcı işlemleri kayıt yapar.

Aynı sekmedeki bileşenler özel bir olayla, diğer sekmeler ise tarayıcının `storage` olayıyla güncellenir. Her işlem öncesinde son kayıt okunur. JSON ve film alanları doğrulanır; erişim engeli, bozuk kayıt veya yazma hatasında anlaşılır mesaj gösterilir. Kaydetme başarısızsa işlem gerçekleşmiş gibi gösterilmez ve eski kayıt korunur.

## Film detay sayfası

### Dynamic Routing

`app/film/[id]/page.tsx` dosyasındaki `[id]`, URL'deki değişken film kimliğini temsil eder. Örneğin `/film/278` için sayfa, `await params` ile `id` değerini okur. Bir Server Component olan sayfa veriyi sunucuda alır. Ana sayfa, arama ve benzer film listeleri aynı bağlantılı `MovieCard` bileşenini kullanır. Kaynak: [Next.js Dynamic Route Segments](https://nextjs.org/docs/app/api-reference/file-conventions/dynamic-routes).

### Tek HTTP isteği: append_to_response

Film detayları, oyuncular ve benzer filmler için ayrı API istekleri gönderilmez. TMDB'nin [`append_to_response`](https://developer.themoviedb.org/docs/append-to-response) parametresiyle ek veriler aynı yanıt içinde alınır:

```text
GET /movie/278?language=tr-TR&append_to_response=credits,similar,translations
```

`credits` oyuncuları, `similar` benzer filmleri içerir. Türkçe özet yoksa ikinci bir HTTP isteği göndermeden İngilizce özeti bulabilmek için `translations` da aynı yanıta eklenmiştir. Önce Türkçe `overview`, boşsa çevirilerdeki dolu İngilizce özet gösterilir; iki dilde de özet yoksa açıklayıcı bir mesaj sunulur.

Sayfa afişi, adı, özeti, çıkış yılını, puanı, dakika cinsinden süreyi, API sırasındaki ilk 5 oyuncuyu ve benzer filmleri gösterir. Eksik afiş, oyuncu fotoğrafı, süre veya öneri bilgisi için yer tutucular kullanılır. Ayrı tür isteği yapılmaz; tür bilgileri detay yanıtından gelir. Bearer token sunucuda kalır. Detay yanıtı `next: { revalidate: 3600 }` ile 1 saat saklanır. Afiş ve oyuncu görsellerinin yüklenmesi, tek veri API isteğinden bağımsızdır.

### Yükleme ve hata yönetimi

- `app/film/[id]/loading.tsx`, veri beklenirken afiş, metin ve oyuncu alanlarının iskeletini gösterir. App Router bu dosyayla sayfa için otomatik bir Suspense sınırı oluşturur.
- `getMovieDetails`, pozitif tamsayı olmayan, `0` olan veya TMDB'nin 32 bit kimlik sınırını aşan ID'ler için API'ye gitmeden `null` döndürür. TMDB'nin **404** yanıtı da `null` olur. Sayfa bu durumda `notFound()` çağırır ve `not-found.tsx` gösterilir.
- Ağ/bağlantı hatası, 10 saniyelik zaman aşımı, yetkilendirme hatası, 429, 5xx veya bozuk API yanıtı **bulunamadı olarak değerlendirilmez**. Hata `error.tsx` sınırına iletilir; kullanıcı anlaşılır bir mesaj ve “Yeniden dene” düğmesi görür. Düğme `router.refresh()` ile sunucu verisini yeniden ister ve `reset()` ile hata sınırını sıfırlar. Ham hata ve token kullanıcıya aktarılmaz.

İlgili Next.js belgeleri: [loading](https://nextjs.org/docs/app/api-reference/file-conventions/loading), [notFound](https://nextjs.org/docs/app/api-reference/functions/not-found), [error](https://nextjs.org/docs/app/api-reference/file-conventions/error).

## Önbellek ve güncelleme

API istekleri Next.js Data Cache içinde tutulur. `lib/tmdb.ts` içindeki ortak `fetchTmdb` fonksiyonu verilen süreyi `next: { revalidate }` seçeneğine aktarır:

```ts
// Film listesi, arama sonuçları ve film detayları: 1 saat
fetch(url, { next: { revalidate: 3600 } });

// Film türleri: 1 gün
fetch(url, { next: { revalidate: 86400 } });
```

Gerçek isteklerde ayrıca Bearer başlığı, `cache: "force-cache"` ve 10 saniyelik zaman aşımı bulunur. Farklı tür, sıralama, arama metni ve sayfa kombinasyonları farklı istek URL'leri oluşturduğu için ayrı önbellek kayıtları kullanır. Ana sayfa ve arama sayfası `searchParams` nedeniyle istek sırasında oluşturulur; önbellekte tutulan şey TMDB yanıtlarıdır.

### Time-based revalidation: süreye bağlı güncelleme

Bir yanıt, belirlenen süre boyunca önbellekten kullanılır. Süre dolduktan sonraki bir istek, arka planda yenilemeyi tetikler. Bu sırada önceki veri sunulabilir; yenileme başarılı olunca sonraki istekler güncel veriyi alır. Yenileme başarısızsa mevcut önbellek korunur ve sonraki istekte yeniden denenir. Bu mekanizma, her saat çalışan bir cron görevi değildir ve açık sekmeleri kendiliğinden güncellemez.

Film projesindeki puanlar, popülerlik ve yeni filmler, kontrolümüzde olmayan TMDB üzerinde değişir. Her değişikliği uygulamamıza bildiren bir düzenleme işlemi veya webhook kullanmıyoruz. Saatlik yenileme, veri güncelliği ile API çağrısı sayısı arasında uygun bir denge sağlar: her ziyaretçi için aynı veriyi tekrar istemeyiz. Bu davranış, Next.js'in [fetch](https://nextjs.org/docs/app/api-reference/functions/fetch) ve [time-based revalidation](https://nextjs.org/docs/app/guides/incremental-static-regeneration#time-based-revalidation) belgelerinde açıklanır.

### On-demand revalidation: bir olayla tetiklenen güncelleme

On-demand revalidation'da belirli bir sürenin dolması beklenmez. Uygulamadaki bir değişiklik işlemi veya webhook, ilgili önbelleğin yenilenmesini tetikler. App Router'da bunun için örneğin `revalidatePath()` veya etiketlenmiş verilere yönelik `revalidateTag()` kullanılabilir. Çağrı ilgili önbelleği geçersiz veya eski olarak işaretler; yeni verinin ne zaman sunulacağı kullanılan işleve ve önbellek stratejisine bağlıdır. Her çağrı veriyi o anda yeniden indirmek anlamına gelmez. Kaynak: [Next.js on-demand revalidation](https://nextjs.org/docs/app/guides/incremental-static-regeneration#on-demand-revalidation-with-revalidatepath).

**Furks Kahve örneğinde** kahve adı, fiyatı veya açıklaması değiştirildiğinde, değişikliği kaydeden işlemden sonra ilgili kahve sayfasının/verisinin önbelleği yenilenebilir. Değişikliğin gerçekleştiği an uygulama tarafından bilindiğinden olayla tetiklenen güncelleme uygundur. Film projesinde ise TMDB'deki değişiklikleri biz yapmadığımız ve bunlar için bir bildirim almadığımız için güncelleme süreye bağlanmıştır. Bu projeye on-demand endpoint'i veya kahve projesiyle bir bağlantı eklenmemiştir.

### Türler neden daha uzun saklanıyor?

“Komedi”, “Dram” ve “Aksiyon” gibi türlerin kimlikleri ve isimleri nadiren değişir. Film listesindeki puanlar ve popülerlik daha sık değişir. Bu nedenle türleri **86400 saniye (1 gün)**, filmleri **3600 saniye (1 saat)** saklarız. Tür listesi tüm filtre kombinasyonlarında aynı olduğu için günlük önbellek tekrarlanan API çağrılarını da azaltır.

## Hata ve boş sonuç davranışı

- Eksik/geçersiz token, ağ hatası, zaman aşımı veya başarısız film isteğinde Türkçe hata mesajı ve aynı URL'yi yeniden açan “Yeniden dene” bağlantısı gösterilir. Ham API hatası ve token kullanıcıya aktarılmaz.
- Tür isteği başarısız olsa da başarılı film isteği gösterilir. Tür seçimi devre dışı bırakılır ve açıklama gösterilir; sıralama ve sayfalama çalışmaya devam eder.
- Sonuç boşsa filtreleri temizleyip tüm filmlere dönme bağlantısı gösterilir.
- Arama alanı boşsa film adı girmesi istenir; sonuç yoksa “Aramanıza uygun film bulunamadı.” mesajı gösterilir.
- Afişi olmayan filmde yer tutucu; oylanmamış filmde puan yerine `—` gösterilir.
- Beklenmeyen sayfa hataları `app/error.tsx`, geçiş sırasındaki yükleme görünümü `app/loading.tsx` ile ele alınır.
- Film detaylarında yükleme, bulunamadı ve API hatası durumları `/film/[id]` altındaki kendi dosyalarıyla yönetilir.

## Dosyalar ve görevleri

| Dosya                               | Görevi                                                                                                        |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `app/page.tsx`                      | Ana sayfa; URL'den filtreleri okur, sunucuda verileri çeker, listeyi ve durum mesajlarını gösterir.           |
| `app/ara/page.tsx`                  | Film adı arama formu, sunucuda arama, sonuçlar, sayfalama ve durum mesajları.                                 |
| `app/listem/page.tsx`               | Kişisel liste sayfasının sunucu iskeleti ve metadata bilgileri.                                               |
| `components/my-list.tsx`            | Kayıtlı filmler, boş/yükleme durumları ve İzledim/İzlemedim kontrolleri.                                      |
| `components/watchlist-provider.tsx` | Ortak liste, hydration güvenliği, depolama işlemleri ve sekmeler arası eşitleme.                              |
| `components/watchlist-button.tsx`   | Kart ve detay sayfasında ortak ekle/çıkar düğmesi.                                                            |
| `lib/watchlist.ts`                  | Depolama anahtarı, kayıt tipi, küçük film özeti, kayıt doğrulaması ve tekilleştirme.                          |
| `app/film/[id]/page.tsx`            | URL'deki ID'yi okur; tek istekte alınan detayları, oyuncuları ve benzer filmleri gösterir.                    |
| `app/film/[id]/loading.tsx`         | Film detayı beklenirken gösterilen iskelet tasarımı.                                                          |
| `app/film/[id]/not-found.tsx`       | Geçersiz veya bulunamayan film için açıklayıcı ekran.                                                         |
| `app/film/[id]/error.tsx`           | API/bağlantı hatası mesajı ve tekrar deneme düğmesi.                                                          |
| `app/layout.tsx`                    | Türkçe sayfa iskeleti, keşif/arama/Listem menüsü, ortak liste sağlayıcısı ve alt alan.                        |
| `app/globals.css`                   | Responsive koyu tema; film, detay, arama ve Listem görünümleri ile erişilebilir odak stilleri.                |
| `app/loading.tsx`                   | Film kartları yüklenirken gösterilen iskelet görünüm.                                                         |
| `app/error.tsx`                     | Beklenmeyen hatalarda tekrar deneme arayüzü.                                                                  |
| `app/icon.svg`                      | Tarayıcı sekmesindeki uygulama simgesi.                                                                       |
| `components/movie-filters.tsx`      | Tür ve sıralama seçimleri, URL güncelleme ve bekleme durumu.                                                  |
| `components/movie-card.tsx`         | Ortak film kartı; afiş, isim, puan, detay bağlantısı ve listeye ekle/çıkar düğmesi.                           |
| `components/pagination.tsx`         | Filtreleri koruyan önceki, sonraki ve numaralı sayfa bağlantıları.                                            |
| `components/icons.tsx`              | Harici ikon kütüphanesi gerektirmeyen küçük SVG simgeleri.                                                    |
| `lib/tmdb.ts`                       | Sunucuya özel Bearer yetkilendirmesi; listeleme, arama ve tek istekli detay; 404 ayrımı ve önbellek süreleri. |
| `lib/search-params.ts`              | Parametre ve ortak sayfa numarası doğrulaması, sıralama seçenekleri, listeleme/arama URL'leri.                |
| `lib/types.ts`                      | Film, tür, oyuncu, çeviri ve detay dahil API yanıtlarının TypeScript tipleri.                                 |
| `.env.local`                        | Yerel ve gizli TMDB token'ı; Git'e eklenmez.                                                                  |
| `.env.example`                      | Token içermeyen ortam değişkeni örneği.                                                                       |
| `.gitignore`                        | Gizli değişkenleri, bağımlılıkları ve üretilen dosyaları Git dışında tutar.                                   |
| `next.config.ts`                    | `next/image` için TMDB görsel sunucusuna izin verir.                                                          |
| `tsconfig.json`                     | TypeScript denetimi ve `@/` dosya yolu kısaltması.                                                            |
| `eslint.config.mjs`                 | Next.js ve TypeScript lint kuralları.                                                                         |
| `package.json`                      | Gerekli paketler ile geliştirme, derleme ve kontrol komutları.                                                |
| `package-lock.json`                 | Kurulan bağımlılık sürümlerini sabitler.                                                                      |
| `next-env.d.ts`                     | Next.js tarafından yönetilen tip bildirimleri.                                                                |
| `README.md`                         | Kurulum, uygulama akışı, dosya görevleri ve önbellek tercihleri.                                              |

Tasarım düz CSS ile hazırlanmıştır. Ek UI, ikon, veri çekme veya state yönetimi kütüphanesi kullanılmaz. `server-only`, token kullanan modülün sunucu sınırını korur.

## Playwright end-to-end testleri

`tests/` klasöründe film araması → doğru detay sayfası, Listem'in yenileme sonrası localStorage'dan yüklenmesi ve URL'den tür/sıralama/sayfa seçimi için üç test bulunur.

Projeyi yeni bir bilgisayarda kurduktan sonra test tarayıcılarını bir kez indirin:

```bash
npx playwright install
```

```bash
npm run test:e2e
npm run test:e2e:report
```

Mevcut üç tarayıcı projesi korunmuştur: Chromium, Firefox ve WebKit. Her test ayrı tarayıcı ortamında çalışır. Playwright, yerelde çalışan `http://127.0.0.1:3000` sunucusunu kullanır; sunucu yoksa geliştirme sunucusunu otomatik başlatır. Testler gerçek TMDB verilerini kullanır. Son çalıştırmada **9/9 koşum başarılı** tamamlandı; uygulama işlevleri değiştirilmedi.

Her testin işlemleri, başarısızlık koşulları ve rapor kullanımı: [tests/README.md](tests/README.md).

## Kontroller ve üretim çalıştırma

```bash
npm run lint
npm run typecheck
npm run build
npm start
```

Listem geliştirmesinde gerçekleştirilen kontroller:

- `npm run lint`, `npm run typecheck` ve `npm run build` başarılı tamamlandı.
- Birim kontrolleriyle aynı ID'nin tekrar eklenmemesi, mevcut izlenme durumunun korunması, hızlı işlemlerde son kaydın okunması ve ilk açılışta boş veri yazılmaması doğrulandı.
- Otomatik Chromium testlerinde ana sayfa, arama ve detay sayfasından ekleme/çıkarma; Listem'de iki izlenme durumu ve sekmeler arası güncelleme kontrol edildi. Düğmelerin detay bağlantısını tetiklemediği doğrulandı.
- Sayfa yenilendi; ardından tarayıcı gerçekten kapatılıp aynı geçici test profiliyle yeniden açıldı. Film listesi ve izlenme durumları korundu. Kişisel tarayıcı profili kullanılmadı.
- Depolama erişim engeli, bozuk JSON ve kota/yazma hataları tarayıcıda denendi; hata mesajları gösterildi, eski kayıtlar değiştirilmedi ve başarısız ekleme başarılı gibi gösterilmedi.
- SSR/hydration veya istemci çalışma hatası görülmedi. Masaüstü ekran görüntüsü ile mobil görünüm incelendi; 390 ve 320 piksel genişliklerde yatay taşma olmadığı doğrulandı.
- Üretim istemci dosyalarında TMDB token'ı bulunmadığı ve yeni API endpoint'i oluşturulmadığı kontrol edildi. Uygulamaya yeni bağımlılık eklenmedi; tarayıcı test aracı geçici dizinde kullanıldı.

Film detay geliştirmesinde gerçekleştirilen kontroller:

- `npm run lint`, `npm run typecheck` ve `npm run build` başarılı tamamlandı.
- Kontrollü API yanıtlarıyla tek HTTP isteği, Türkçe özete öncelik, İngilizce özete geçiş, iki dilde boş özet, ilk 5 oyuncu ve eksik alanlar doğrulandı.
- Geçersiz ID'lerde API çağrılmadığı; 404'ün bulunamadı ekranına, yetkilendirme/429/5xx, bozuk yanıt, bağlantı ve zaman aşımı hatalarının hata sınırına iletildiği kontrol edildi.
- Yavaş HTTP yanıtında detay skeleton'ının geldiği, başarısız isteğin ardından yeni isteğin başarıyla tamamlanabildiği doğrulandı. Tekrar deneme düğmesinin `refresh`/`reset` çağrıları ve beklerken devre dışı kalması bileşen düzeyinde test edildi.
- Gerçek TMDB verileriyle `/film/278`, geçersiz ve bulunmayan ID'ler, ana sayfa filtreleri, arama sayfalaması ve tüm film kartlarının detay bağlantıları HTTP üzerinden kontrol edildi.
- Üretim HTML'i ve istemci dosyalarında token bulunmadığı; detayın tek önbellek kaydında 3600 saniye saklandığı doğrulandı. Test için kullanılan yapay API önbellekleri temizlendi.

Önbellek davranışını `npm run build` ve `npm start` ile üretim modunda gözlemleyin. Geliştirme modundaki HMR önbelleği ve tarayıcının sert yenileme isteği farklı davranabilir. API için resmi kaynaklar: [Discover Movie](https://developer.themoviedb.org/reference/discover-movie), [Movie Genres](https://developer.themoviedb.org/reference/genre-movie-list), [Bearer yetkilendirmesi](https://developer.themoviedb.org/docs/authentication-application).
