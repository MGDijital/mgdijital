# MG Dijital — SEO güncelleme notları

Bu paket, mevcut statik HTML sitenin görünümünü koruyarak temel teknik SEO ve içerik iyileştirmeleri içerir.

## Yapılan değişiklikler

- Ana sayfanın `title`, `meta description`, H1 ve canonical adresi arama niyetine göre düzenlendi.
- Ana sayfa, iletişim ve demo sayfalarına canonical, Open Graph ve Twitter paylaşım metaverileri eklendi.
- Ana sayfaya `Organization` ve `WebSite`; iletişim sayfasına `ContactPage`; demo sayfasına `WebPage` yapılandırılmış verisi eklendi.
- `dijital-servis-formu.html` adlı özgün içerikli bir SEO sayfası eklendi. Sayfada form alanları, faydalar, kullanım alanları ve sık sorulan sorular bulunur.
- Ana sayfadan yeni SEO sayfasına bağlamsal iç bağlantı eklendi.
- Sosyal paylaşımlarda kullanılmak üzere 1200×630 boyutlarında `img/og-cover.png` üretildi.
- Site içi sayfa bağlantıları doğrudan tercih edilen adreslere gider. HTML dosyası diskten açıldığında tarayıcı bu bağlantıları yerel dosyalara uyarlar.
- Sitemap, ana sayfa, servis formu örneği, iletişim, demo, KVKK, MG Analytics Center gizlilik politikası ve kullanım koşullarının canonical adreslerini listeler.
- Servis formu sayfasının başlığı ve arama açıklaması, indirilebilir periyodik bakım formu örneğini öne çıkarır.
- Gerçek LinkedIn adresi verilmediği için `[LINKEDIN]` yer tutucusu kaldırıldı.
- İletişim kartlarının ilk HTML içeriğine gerçek e-posta, telefon ve WhatsApp bağlantıları eklendi; formun e-posta taslağı açtığına dair mevcut açıklama korundu.
- Logo görsellerine açıklayıcı alt metin ve boyut nitelikleri eklendi.
- Tarayıcı sekmesi ve Google arama sonuçları için logonun simge bölümünden `favicon.ico` ve `favicon.png` hazırlandı.

## Yayına alma kontrol listesi

1. Mevcut yayınlama yönteminizle HTML dosyalarını, `robots.txt`, `sitemap.xml`, `favicon.ico`, `favicon.png` dosyalarını ve `css/`, `js/`, `img/`, `demo/`, `ornekler/` klasörlerini birlikte dağıtın.
2. Aşağıdaki sayfaların yayında açıldığını test edin:
   - `https://www.mgdijitalcozumler.com/`
   - `https://www.mgdijitalcozumler.com/dijital-servis-formu`
   - `https://www.mgdijitalcozumler.com/iletisim`
   - `https://www.mgdijitalcozumler.com/demo/`
   - `https://www.mgdijitalcozumler.com/kvkk-aydinlatma-metni`
   - `https://www.mgdijitalcozumler.com/analytics-privacy`
   - `https://www.mgdijitalcozumler.com/analytics-terms`
   - `https://www.mgdijitalcozumler.com/ornekler/periyodik-bakim-servis-formu.pdf`
3. `https://www.mgdijitalcozumler.com/robots.txt` dosyasının sitemap'i gösterdiğini, `https://www.mgdijitalcozumler.com/sitemap.xml` dosyasının ve içindeki adreslerin yönlendirme olmadan HTTP 200 döndüğünü kontrol edin. `lastmod` tarihini yalnızca ilgili sayfada önemli bir değişiklik yayımlandığında güncelleyin.
4. Google Search Console'da `https://www.mgdijitalcozumler.com/` URL ön eki mülkünü veya `mgdijitalcozumler.com` alan adı mülkünü seçin. Site Haritaları raporuna `https://www.mgdijitalcozumler.com/sitemap.xml` adresini gönderin. URL Denetleme aracında ana sayfa ve servis formu örneğinin `www` adreslerini denetleyin. [Search Console Site Haritaları yardımı](https://support.google.com/webmasters/answer/7451001?hl=tr)
5. Google'ın sayfaları dizine eklemesi ve aramalardaki performansı göstermesi zaman alabilir. Bu dosyalar sıralama garantisi vermez.

## Dikkat edilmesi gerekenler

- Aramaya açık site `https://www.mgdijitalcozumler.com/` adresinde yayınlanır. `https://mgdijitalcozumler.com/` ayrı bir “Yakında” sayfasına gider ve taramayı engeller.
- Mevcut form demosu tarayıcının yazdırma penceresi üzerinden PDF kaydını gösterir. Bu paket, arka uçta e-posta gönderimi, form veritabanı kaydı veya hukuken geçerli elektronik imza altyapısı eklemez.
- Yeni sayfadaki sektör ve mevzuat açıklamaları genel bilgilendirme amaçlıdır; sektör bazındaki zorunlu kayıt/imza koşulları ayrıca doğrulanmalıdır.

## 3 Aralık 2026 güncellemesi

- Ana sayfa başlığı ve açıklaması "dijital servis formu programı" aramasına göre güncellendi; `max-image-preview:large` eklendi.
- Ana sayfaya görünür bir SSS bölümü (`#sss`) ve aynı içerikle `FAQPage` yapısal verisi eklendi. `Organization` (logo, iletişim noktası, kurucu), `WebPage` ve `SoftwareApplication` düğümleri eklendi.
- Servis formu sayfasına `FAQPage` ve PDF örneği için `associatedMedia`; iletişim ve demo sayfalarına `BreadcrumbList`; KVKK sayfasına `WebPage` yapısal verisi eklendi. Eksik Open Graph/Twitter etiketleri tamamlandı.
- Altbilgilere servis formu örneği, canlı demo, iletişim ve KVKK iç bağlantıları eklendi.
- Başlıktaki logo yalnızca simgeye kırpıldı (`img/logo-mark.webp`, 5 KB); yapısal veri için kenarları kırpılmış tam logo `img/logo-full.png` eklendi. `apple-touch-icon.png` eklendi.
- Analitik izin listesine eksik etiketler eklendi; servis formu sayfasındaki tıklamalar ve PDF indirmeleri artık ölçülüyor. Demo eylemleri çift sayılmıyor. Onay geri alınınca `_ga` çerezleri siliniyor.
- Satır içi scriptler `js/contact.js` ve `js/demo.js` dosyalarına taşındı; `_headers` ile güvenlik başlıkları (CSP, HSTS vb.) tanımlandı.
- KVKK metnine web sitesi analitiği ve çerezler bölümü eklendi, taslak cümleler kaldırıldı. Yayından önce bir hukukçuya kontrol ettirilmesi önerilir.
- `img/logo1.jpg` hiçbir sayfada kullanılmıyor; silinebilir.
- `https://mgdijitalcozumler.com/` adresi Cloudflare'de Redirect Rule ile `https://www.mgdijitalcozumler.com/` adresine 301 yönlendirilmeli.
- CSS ve JS bağlantılarına `?v=20261203` sürüm eki eklendi. Bu dosyalardan birini değiştirdiğinizde HTML'deki `?v=` değerini de yeni tarihle güncelleyin; aksi hâlde tarayıcılar ve Cloudflare eski dosyayı önbellekten gösterebilir.

## 3 Aralık 2026 — Çözümler yapısı

- Yeni sayfa: `/servis-cagri-yonetimi` (servis çağrısı açma, teknisyen atama, durum takibi, bildirim). Sayfada temsili çağrı paneli, `Service`, `BreadcrumbList` ve `FAQPage` yapısal verisi bulunur; site haritasına eklendi.
- Ana sayfaya iki kartlı "Çözümler" bölümü (`#cozumler`) eklendi; başlık "Dijital Servis Formu ve Servis Çağrı Yönetimi" oldu. Organizasyon verisine iki çözümü listeleyen `hasOfferCatalog` eklendi.
- İletişim, servis formu ve KVKK sayfalarından yeni sayfaya iç bağlantı verildi; yeni etiketler analitik izin listesine eklendi.
- CSS/JS sürüm eki `?v=20261203b` olarak güncellendi.
