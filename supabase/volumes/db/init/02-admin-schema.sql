CREATE TABLE IF NOT EXISTS public.categories (
    id text PRIMARY KEY,
    title text NOT NULL,
    icon text NOT NULL,
    color text NOT NULL DEFAULT 'emerald',
    sort_order int NOT NULL DEFAULT 0,
    created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.apps (
    id text PRIMARY KEY,
    category_id text REFERENCES public.categories(id) ON DELETE SET NULL,
    name text NOT NULL,
    "desc" text NOT NULL,
    icon text NOT NULL,
    url text NOT NULL,
    action text NOT NULL DEFAULT 'Uygulamayı Aç',
    status text NOT NULL DEFAULT 'active',
    sort_order int NOT NULL DEFAULT 0,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.apps ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'categories_select_all') THEN
        CREATE POLICY categories_select_all ON public.categories FOR SELECT USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'apps_select_all') THEN
        CREATE POLICY apps_select_all ON public.apps FOR SELECT USING (true);
    END IF;
END
$$;

INSERT INTO public.categories (id, title, icon, color, sort_order) VALUES ('saglik', 'Sağlık', '🏥', 'undefined', 0) ON CONFLICT (id) DO UPDATE SET title=EXCLUDED.title, icon=EXCLUDED.icon, color=EXCLUDED.color, sort_order=EXCLUDED.sort_order;
INSERT INTO public.apps (id, category_id, name, "desc", icon, url, action, sort_order) VALUES ('nobetci-eczane', 'saglik', 'İzmir Nöbetçi Eczane Radarı', 'İzmir BB Açık Veri API''si ve OpenStreetMap ile canlı konum, en yakın 5 nöbetçi eczane, mesafe ve tek tıkla arama/yol tarifi.', '💊', '/nobetci-eczane', 'Eczaneleri Bul', 0) ON CONFLICT (id) DO UPDATE SET category_id=EXCLUDED.category_id, name=EXCLUDED.name, "desc"=EXCLUDED."desc", icon=EXCLUDED.icon, url=EXCLUDED.url, action=EXCLUDED.action, sort_order=EXCLUDED.sort_order;
INSERT INTO public.apps (id, category_id, name, "desc", icon, url, action, sort_order) VALUES ('ilac-rehberi', 'saglik', 'İlaç & Prospektüs Rehberi', 'U.S. FDA ve resmi farmakope veri tabanı ile etken maddeler, prospektüs özeti, kullanım uyarıları ve açık bildirilmiş yan etki analitiği.', '💊', '/ilac-rehberi', 'İlacı İncele', 1) ON CONFLICT (id) DO UPDATE SET category_id=EXCLUDED.category_id, name=EXCLUDED.name, "desc"=EXCLUDED."desc", icon=EXCLUDED.icon, url=EXCLUDED.url, action=EXCLUDED.action, sort_order=EXCLUDED.sort_order;
INSERT INTO public.apps (id, category_id, name, "desc", icon, url, action, sort_order) VALUES ('kas-anatomisi', 'saglik', 'İnteraktif Kas Anatomisi & Egzersiz', 'workout-cool ve Wger verileriyle interaktif vücut kas haritası, hedeflenen egzersizler, doğru form rehberi ve duruş terapisi.', '🏋️', '/kas-anatomisi', 'Anatomiyi Keşfet', 2) ON CONFLICT (id) DO UPDATE SET category_id=EXCLUDED.category_id, name=EXCLUDED.name, "desc"=EXCLUDED."desc", icon=EXCLUDED.icon, url=EXCLUDED.url, action=EXCLUDED.action, sort_order=EXCLUDED.sort_order;
INSERT INTO public.apps (id, category_id, name, "desc", icon, url, action, sort_order) VALUES ('klinik-arastirma', 'saglik', 'Klinik Araştırmalar Radarı', 'NIH ClinicalTrials.gov v2 API ile kanser, diyabet ve nörolojideki aktif klinik deneyler, faz aşamaları ve deneysel tedaviler.', '🔬', '/klinik-arastirma', 'Çalışmaları İncele', 3) ON CONFLICT (id) DO UPDATE SET category_id=EXCLUDED.category_id, name=EXCLUDED.name, "desc"=EXCLUDED."desc", icon=EXCLUDED.icon, url=EXCLUDED.url, action=EXCLUDED.action, sort_order=EXCLUDED.sort_order;
INSERT INTO public.apps (id, category_id, name, "desc", icon, url, action, sort_order) VALUES ('dso-saglik', 'saglik', 'Küresel Sağlık Atlası (DSÖ)', 'Dünya Sağlık Örgütü resmi verileriyle Türkiye ve 190+ ülkenin beklenen yaşam süresi, aşılanma ve mortalite göstergeleri.', '🌐', '/dso-saglik', 'Göstergeleri İncele', 4) ON CONFLICT (id) DO UPDATE SET category_id=EXCLUDED.category_id, name=EXCLUDED.name, "desc"=EXCLUDED."desc", icon=EXCLUDED.icon, url=EXCLUDED.url, action=EXCLUDED.action, sort_order=EXCLUDED.sort_order;
INSERT INTO public.categories (id, title, icon, color, sort_order) VALUES ('cografya-doga', 'Coğrafya, Doğa & Çevre', '🌱', 'undefined', 1) ON CONFLICT (id) DO UPDATE SET title=EXCLUDED.title, icon=EXCLUDED.icon, color=EXCLUDED.color, sort_order=EXCLUDED.sort_order;
INSERT INTO public.apps (id, category_id, name, "desc", icon, url, action, sort_order) VALUES ('tarim-hava', 'cografya-doga', 'Akıllı Tarım & Zirai Hava', 'Open-Meteo ile toprak nemi/sıcaklığı derinlikleri, don riski erken uyarı sistemi, evapotranspirasyon ve sulama tavsiyeleri.', '🌾', '/tarim-hava', 'Paneli Başlat', 0) ON CONFLICT (id) DO UPDATE SET category_id=EXCLUDED.category_id, name=EXCLUDED.name, "desc"=EXCLUDED."desc", icon=EXCLUDED.icon, url=EXCLUDED.url, action=EXCLUDED.action, sort_order=EXCLUDED.sort_order;
INSERT INTO public.apps (id, category_id, name, "desc", icon, url, action, sort_order) VALUES ('karbon-metre', 'cografya-doga', 'Web Karbon Ayak İzi', 'Web sitelerinin sayfa yükleme başına CO2 salımı, yeşil hosting doğrulaması ve gömülebilir dinamik eko-rozet.', '🌱', '/karbon-metre', 'Ölçümü Başlat', 1) ON CONFLICT (id) DO UPDATE SET category_id=EXCLUDED.category_id, name=EXCLUDED.name, "desc"=EXCLUDED."desc", icon=EXCLUDED.icon, url=EXCLUDED.url, action=EXCLUDED.action, sort_order=EXCLUDED.sort_order;
INSERT INTO public.apps (id, category_id, name, "desc", icon, url, action, sort_order) VALUES ('doga-sesleri', 'cografya-doga', 'Kuş Sesi Dedektifi', 'iNaturalist biyoakustik arşivi ile 500.000+ yabani kuş sesi, canlı spektrum ses dalgası ve mini tahmin testi.', '🐦', '/doga-sesleri', 'Sesleri Dinle', 2) ON CONFLICT (id) DO UPDATE SET category_id=EXCLUDED.category_id, name=EXCLUDED.name, "desc"=EXCLUDED."desc", icon=EXCLUDED.icon, url=EXCLUDED.url, action=EXCLUDED.action, sort_order=EXCLUDED.sort_order;
INSERT INTO public.apps (id, category_id, name, "desc", icon, url, action, sort_order) VALUES ('cografya-atlasi', 'cografya-doga', 'Küresel Coğrafya Atlası', 'REST Countries API ile 250 dünya ülkesinin bayrakları, başkentleri, nüfusu, dilleri ve sınır komşuları.', '🌍', '/cografya-atlasi', 'Atlası İncele', 3) ON CONFLICT (id) DO UPDATE SET category_id=EXCLUDED.category_id, name=EXCLUDED.name, "desc"=EXCLUDED."desc", icon=EXCLUDED.icon, url=EXCLUDED.url, action=EXCLUDED.action, sort_order=EXCLUDED.sort_order;
INSERT INTO public.apps (id, category_id, name, "desc", icon, url, action, sort_order) VALUES ('hava-kalitesi', 'cografya-doga', 'Canlı Hava Kalitesi Radarı', 'Dünya şehirlerinin canlı PM2.5, PM10, NO2 kirlilik seviyeleri, Avrupa AQI endeksi ve sağlık tavsiyeleri.', '💨', '/hava-kalitesi', 'Havayı Ölç', 4) ON CONFLICT (id) DO UPDATE SET category_id=EXCLUDED.category_id, name=EXCLUDED.name, "desc"=EXCLUDED."desc", icon=EXCLUDED.icon, url=EXCLUDED.url, action=EXCLUDED.action, sort_order=EXCLUDED.sort_order;
INSERT INTO public.apps (id, category_id, name, "desc", icon, url, action, sort_order) VALUES ('sehir-bisiklet', 'cografya-doga', 'Şehir Bisiklet Rehberi', 'CityBikes API ile 400+ dünya metropolünde canlı bisiklet durakları, boş bisiklet ve park yuvası haritası.', '🚲', '/sehir-bisiklet', 'Durakları Gör', 5) ON CONFLICT (id) DO UPDATE SET category_id=EXCLUDED.category_id, name=EXCLUDED.name, "desc"=EXCLUDED."desc", icon=EXCLUDED.icon, url=EXCLUDED.url, action=EXCLUDED.action, sort_order=EXCLUDED.sort_order;
INSERT INTO public.apps (id, category_id, name, "desc", icon, url, action, sort_order) VALUES ('deniz-dalga', 'cografya-doga', 'Mavi Rota: Dalga & Sörf Radarı', 'Open-Meteo Marine API ile Ege, Akdeniz ve Karadeniz kıyılarında canlı dalga boyu, periyot ve sörf uygunluğu.', '🌊', '/deniz-dalga', 'Denizi İncele', 6) ON CONFLICT (id) DO UPDATE SET category_id=EXCLUDED.category_id, name=EXCLUDED.name, "desc"=EXCLUDED."desc", icon=EXCLUDED.icon, url=EXCLUDED.url, action=EXCLUDED.action, sort_order=EXCLUDED.sort_order;
INSERT INTO public.categories (id, title, icon, color, sort_order) VALUES ('uzay-bilim', 'Uzay & Bilim', '🧬', 'undefined', 2) ON CONFLICT (id) DO UPDATE SET title=EXCLUDED.title, icon=EXCLUDED.icon, color=EXCLUDED.color, sort_order=EXCLUDED.sort_order;
INSERT INTO public.apps (id, category_id, name, "desc", icon, url, action, sort_order) VALUES ('molekul-studyosu', 'uzay-bilim', '3D Molekül Stüdyosu', 'PubChem 3D Conformer ve 3Dmol.js WebGL motoruyla kimyasalların ve ilaçların 3D atomik modellemesi.', '🧬', '/molekul-studyosu', 'Stüdyoyu Başlat', 0) ON CONFLICT (id) DO UPDATE SET category_id=EXCLUDED.category_id, name=EXCLUDED.name, "desc"=EXCLUDED."desc", icon=EXCLUDED.icon, url=EXCLUDED.url, action=EXCLUDED.action, sort_order=EXCLUDED.sort_order;
INSERT INTO public.apps (id, category_id, name, "desc", icon, url, action, sort_order) VALUES ('iss-takip', 'uzay-bilim', 'Where is ISS? Uzay Radarı', 'Uluslararası Uzay İstasyonu''nun (ISS) anlık enlem, boylam, 27.600 km/s yörünge hızı ve canlı haritası.', '🛰️', '/iss-takip', 'İstasyonu Takip Et', 1) ON CONFLICT (id) DO UPDATE SET category_id=EXCLUDED.category_id, name=EXCLUDED.name, "desc"=EXCLUDED."desc", icon=EXCLUDED.icon, url=EXCLUDED.url, action=EXCLUDED.action, sort_order=EXCLUDED.sort_order;
INSERT INTO public.apps (id, category_id, name, "desc", icon, url, action, sort_order) VALUES ('sayilar-atlasi', 'uzay-bilim', 'Sayılar Atlası & Matematik', 'Numbers motoru ile sayıların asallık, Fibonacci, bölen analizi, ikili kodları ve tarihteki gizemli gerçekleri.', '🧮', '/sayilar-atlasi', 'Sayıyı Keşfet', 2) ON CONFLICT (id) DO UPDATE SET category_id=EXCLUDED.category_id, name=EXCLUDED.name, "desc"=EXCLUDED."desc", icon=EXCLUDED.icon, url=EXCLUDED.url, action=EXCLUDED.action, sort_order=EXCLUDED.sort_order;
INSERT INTO public.apps (id, category_id, name, "desc", icon, url, action, sort_order) VALUES ('nobel-arsivi', 'uzay-bilim', 'Nobel Ödülleri Arşivi', 'Nobel Vakfı resmi API''si ile 1901''den günümüze bilim insanları, çığır açan keşifler ve edebiyat ödülleri.', '🎖️', '/nobel-arsivi', 'Arşivi İncele', 3) ON CONFLICT (id) DO UPDATE SET category_id=EXCLUDED.category_id, name=EXCLUDED.name, "desc"=EXCLUDED."desc", icon=EXCLUDED.icon, url=EXCLUDED.url, action=EXCLUDED.action, sort_order=EXCLUDED.sort_order;
INSERT INTO public.categories (id, title, icon, color, sort_order) VALUES ('sanat-tarih-edebiyat', 'Sanat, Tarih & Edebiyat', '🎨', 'undefined', 3) ON CONFLICT (id) DO UPDATE SET title=EXCLUDED.title, icon=EXCLUDED.icon, color=EXCLUDED.color, sort_order=EXCLUDED.sort_order;
INSERT INTO public.apps (id, category_id, name, "desc", icon, url, action, sort_order) VALUES ('sanat-galerisi', 'sanat-tarih-edebiyat', 'Global Sanat Galerisi', 'The Met Museum dijital arşivi ile usta ressamlar, derin yakınlaştırma (deep zoom) ve kişisel sanat sergisi.', '🎨', '/sanat-galerisi', 'Galeriyi Gez', 0) ON CONFLICT (id) DO UPDATE SET category_id=EXCLUDED.category_id, name=EXCLUDED.name, "desc"=EXCLUDED."desc", icon=EXCLUDED.icon, url=EXCLUDED.url, action=EXCLUDED.action, sort_order=EXCLUDED.sort_order;
INSERT INTO public.apps (id, category_id, name, "desc", icon, url, action, sort_order) VALUES ('klasik-kutuphane', 'sanat-tarih-edebiyat', 'Dijital Kütüphane', 'Project Gutenberg ile 70.000+ dünya klasiği, tarayıcı içi e-kitap okuyucu, yer imleri ve kişisel kitaplık.', '📖', '/klasik-kutuphane', 'Okumaya Başla', 1) ON CONFLICT (id) DO UPDATE SET category_id=EXCLUDED.category_id, name=EXCLUDED.name, "desc"=EXCLUDED."desc", icon=EXCLUDED.icon, url=EXCLUDED.url, action=EXCLUDED.action, sort_order=EXCLUDED.sort_order;
INSERT INTO public.apps (id, category_id, name, "desc", icon, url, action, sort_order) VALUES ('tatil-takvimi', 'sanat-tarih-edebiyat', 'Küresel Tatil Takvimi', '100+ ülkenin resmi tatilleri, eşzamanlı çoklu ülke karşılaştırması, akıllı köprü izin fırsatları ve iCal desteği.', '📅', '/tatil-takvimi', 'Takvimi Aç', 2) ON CONFLICT (id) DO UPDATE SET category_id=EXCLUDED.category_id, name=EXCLUDED.name, "desc"=EXCLUDED."desc", icon=EXCLUDED.icon, url=EXCLUDED.url, action=EXCLUDED.action, sort_order=EXCLUDED.sort_order;
INSERT INTO public.apps (id, category_id, name, "desc", icon, url, action, sort_order) VALUES ('unesco-miras', 'sanat-tarih-edebiyat', 'UNESCO Dünya Mirası Atlası', 'Göbeklitepe''den Machu Picchu''ya dünya mirası alanları, fotoğrafları, kabul yılları ve harita konumları.', '🏛️', '/unesco-miras', 'Mirasları Keşfet', 3) ON CONFLICT (id) DO UPDATE SET category_id=EXCLUDED.category_id, name=EXCLUDED.name, "desc"=EXCLUDED."desc", icon=EXCLUDED.icon, url=EXCLUDED.url, action=EXCLUDED.action, sort_order=EXCLUDED.sort_order;
INSERT INTO public.apps (id, category_id, name, "desc", icon, url, action, sort_order) VALUES ('sesli-kitap', 'sanat-tarih-edebiyat', 'Sesli Kütüphane (LibriVox)', 'LibriVox açık kamu malı arşivi ile dünya edebiyatı klasiklerinin seslendirilmiş kayıtları ve ses çaları.', '🎧', '/sesli-kitap', 'Kitap Dinle', 4) ON CONFLICT (id) DO UPDATE SET category_id=EXCLUDED.category_id, name=EXCLUDED.name, "desc"=EXCLUDED."desc", icon=EXCLUDED.icon, url=EXCLUDED.url, action=EXCLUDED.action, sort_order=EXCLUDED.sort_order;
INSERT INTO public.apps (id, category_id, name, "desc", icon, url, action, sort_order) VALUES ('siir-antolojisi', 'sanat-tarih-edebiyat', 'Şiir Vahası: Şiir Antolojisi', 'PoetryDB açık arşivi ile Shakespeare, Poe, Dickinson ve usta şairlerin 3.000+ eseri ve tipografik okuyucu.', '📜', '/siir-antolojisi', 'Şiirleri Oku', 5) ON CONFLICT (id) DO UPDATE SET category_id=EXCLUDED.category_id, name=EXCLUDED.name, "desc"=EXCLUDED."desc", icon=EXCLUDED.icon, url=EXCLUDED.url, action=EXCLUDED.action, sort_order=EXCLUDED.sort_order;
INSERT INTO public.categories (id, title, icon, color, sort_order) VALUES ('oyun', 'Oyun', '🎮', 'undefined', 4) ON CONFLICT (id) DO UPDATE SET title=EXCLUDED.title, icon=EXCLUDED.icon, color=EXCLUDED.color, sort_order=EXCLUDED.sort_order;
INSERT INTO public.apps (id, category_id, name, "desc", icon, url, action, sort_order) VALUES ('kultur-arena', 'oyun', 'Kültür Arenası & Trivia', 'Solo yarışma, 1v1 canlı düello odaları, başarımlar, XP seviyeleri ve detaylı karşılaşma geçmişi.', '🌍', '/kultur-arena', 'Arenaya Gir', 0) ON CONFLICT (id) DO UPDATE SET category_id=EXCLUDED.category_id, name=EXCLUDED.name, "desc"=EXCLUDED."desc", icon=EXCLUDED.icon, url=EXCLUDED.url, action=EXCLUDED.action, sort_order=EXCLUDED.sort_order;
INSERT INTO public.apps (id, category_id, name, "desc", icon, url, action, sort_order) VALUES ('oyun-radar', 'oyun', 'Steam & Epic Fırsat Avcısı', 'CheapShark & GamerPower ile anlık büyük indirimler, %100 ücretsiz kalıcı hediyeler ve istek listesi.', '🏷️', '/oyun-radar', 'Fırsatları Yakala', 1) ON CONFLICT (id) DO UPDATE SET category_id=EXCLUDED.category_id, name=EXCLUDED.name, "desc"=EXCLUDED."desc", icon=EXCLUDED.icon, url=EXCLUDED.url, action=EXCLUDED.action, sort_order=EXCLUDED.sort_order;
INSERT INTO public.apps (id, category_id, name, "desc", icon, url, action, sort_order) VALUES ('oyun-arsivi', 'oyun', 'Oyun Keşif Kütüphanesi', 'FreeToGame ve açık oyun veritabanı ile PC ve tarayıcı tabanlı yüzlerce oyun, tür filtreleri ve detaylar.', '🕹️', '/oyun-arsivi', 'Oyunları Keşfet', 2) ON CONFLICT (id) DO UPDATE SET category_id=EXCLUDED.category_id, name=EXCLUDED.name, "desc"=EXCLUDED."desc", icon=EXCLUDED.icon, url=EXCLUDED.url, action=EXCLUDED.action, sort_order=EXCLUDED.sort_order;
INSERT INTO public.apps (id, category_id, name, "desc", icon, url, action, sort_order) VALUES ('oyun-rekorlari', 'oyun', 'Speedrun Oyun Rekorları', 'Speedrun.com açık veritabanı ile popüler video oyunlarının dünya rekoru bitirme süreleri ve liderleri.', '⚡', '/oyun-rekorlari', 'Rekorları Gör', 3) ON CONFLICT (id) DO UPDATE SET category_id=EXCLUDED.category_id, name=EXCLUDED.name, "desc"=EXCLUDED."desc", icon=EXCLUDED.icon, url=EXCLUDED.url, action=EXCLUDED.action, sort_order=EXCLUDED.sort_order;
INSERT INTO public.categories (id, title, icon, color, sort_order) VALUES ('populer-kultur', 'Popüler Kültür & Eğlence', '🍿', 'undefined', 5) ON CONFLICT (id) DO UPDATE SET title=EXCLUDED.title, icon=EXCLUDED.icon, color=EXCLUDED.color, sort_order=EXCLUDED.sort_order;
INSERT INTO public.apps (id, category_id, name, "desc", icon, url, action, sort_order) VALUES ('dizi-rehberi', 'populer-kultur', 'Dizi & Sezon Takipçisi', 'IMDb & TVmaze ile bölüm bazlı sezon takibi, izleme ajandası ve IMDb linkiyle özel yapım ekleme.', '🎬', '/dizi-rehberi', 'Rehberi Başlat', 0) ON CONFLICT (id) DO UPDATE SET category_id=EXCLUDED.category_id, name=EXCLUDED.name, "desc"=EXCLUDED."desc", icon=EXCLUDED.icon, url=EXCLUDED.url, action=EXCLUDED.action, sort_order=EXCLUDED.sort_order;
INSERT INTO public.apps (id, category_id, name, "desc", icon, url, action, sort_order) VALUES ('sozden-sarkiya', 'populer-kultur', 'Sözden Şarkıya', 'LRCLIB & iTunes ile aklınızda kalan sözlerden şarkı tespiti, tam şarkı sözleri ve 30 saniyelik ses önizlemesi.', '🎵', '/sozden-sarkiya', 'Dedektifi Başlat', 1) ON CONFLICT (id) DO UPDATE SET category_id=EXCLUDED.category_id, name=EXCLUDED.name, "desc"=EXCLUDED."desc", icon=EXCLUDED.icon, url=EXCLUDED.url, action=EXCLUDED.action, sort_order=EXCLUDED.sort_order;
INSERT INTO public.apps (id, category_id, name, "desc", icon, url, action, sort_order) VALUES ('lezzet-atolyesi', 'populer-kultur', 'Lezzet Atölyesi', 'TheMealDB, Forkify ve TheCocktailDB ile mutfak & miksoloji barı, malzeme arama ve tarif defteri.', '🍹', '/lezzet-atolyesi', 'Atölyeyi Başlat', 2) ON CONFLICT (id) DO UPDATE SET category_id=EXCLUDED.category_id, name=EXCLUDED.name, "desc"=EXCLUDED."desc", icon=EXCLUDED.icon, url=EXCLUDED.url, action=EXCLUDED.action, sort_order=EXCLUDED.sort_order;
INSERT INTO public.apps (id, category_id, name, "desc", icon, url, action, sort_order) VALUES ('gida-alerji', 'populer-kultur', 'Gıda Dedektifi & Alerjen Kalkanı', 'Open Food Facts ile barkod tarama, Nutri-Score, besin değerleri ve kişisel alerji uyarısı.', '🏷️', '/gida-alerji', 'Ürünü İncele', 3) ON CONFLICT (id) DO UPDATE SET category_id=EXCLUDED.category_id, name=EXCLUDED.name, "desc"=EXCLUDED."desc", icon=EXCLUDED.icon, url=EXCLUDED.url, action=EXCLUDED.action, sort_order=EXCLUDED.sort_order;
INSERT INTO public.apps (id, category_id, name, "desc", icon, url, action, sort_order) VALUES ('dunya-radyo', 'populer-kultur', 'Dünya Radyo Kulesi', 'Radio Browser API ile 30.000+ küresel canlı radyo yayını, ülke ve müzik türü filtreleri ve Web Audio çaları.', '📻', '/dunya-radyo', 'Radyoyu Dinle', 4) ON CONFLICT (id) DO UPDATE SET category_id=EXCLUDED.category_id, name=EXCLUDED.name, "desc"=EXCLUDED."desc", icon=EXCLUDED.icon, url=EXCLUDED.url, action=EXCLUDED.action, sort_order=EXCLUDED.sort_order;
INSERT INTO public.apps (id, category_id, name, "desc", icon, url, action, sort_order) VALUES ('evcil-rehber', 'populer-kultur', 'Evcil Dostlar Ansiklopedisi', 'TheCatAPI & Dog CEO ile 150+ kedi ve köpek ırkı, mizaç analizi, yaşam süresi ve çocuk dostluğu rehberi.', '🐾', '/evcil-rehber', 'Irkları Keşfet', 5) ON CONFLICT (id) DO UPDATE SET category_id=EXCLUDED.category_id, name=EXCLUDED.name, "desc"=EXCLUDED."desc", icon=EXCLUDED.icon, url=EXCLUDED.url, action=EXCLUDED.action, sort_order=EXCLUDED.sort_order;
INSERT INTO public.apps (id, category_id, name, "desc", icon, url, action, sort_order) VALUES ('gitar-akor', 'populer-kultur', 'Akustik: Gitar Akor & Tab', 'Gitar akor şemaları, parmak basış rehberi, canlı transpoze (ton değiştirici) ve otomatik sayfa kaydırma.', '🎸', '/gitar-akor', 'Stüdyoyu Başlat', 6) ON CONFLICT (id) DO UPDATE SET category_id=EXCLUDED.category_id, name=EXCLUDED.name, "desc"=EXCLUDED."desc", icon=EXCLUDED.icon, url=EXCLUDED.url, action=EXCLUDED.action, sort_order=EXCLUDED.sort_order;
INSERT INTO public.categories (id, title, icon, color, sort_order) VALUES ('finans-piyasa', 'Finans & Piyasa', '📊', 'undefined', 6) ON CONFLICT (id) DO UPDATE SET title=EXCLUDED.title, icon=EXCLUDED.icon, color=EXCLUDED.color, sort_order=EXCLUDED.sort_order;
INSERT INTO public.apps (id, category_id, name, "desc", icon, url, action, sort_order) VALUES ('doviz-cevirici', 'finans-piyasa', 'Anlık Döviz Çevirici', 'Frankfurter & ECB resmi kurları ile 30+ para birimi, anlık çapraz kur çevirisi, Chart.js trend grafikleri ve getiri analizi.', '💱', '/doviz-cevirici', 'Çeviriciyi Başlat', 0) ON CONFLICT (id) DO UPDATE SET category_id=EXCLUDED.category_id, name=EXCLUDED.name, "desc"=EXCLUDED."desc", icon=EXCLUDED.icon, url=EXCLUDED.url, action=EXCLUDED.action, sort_order=EXCLUDED.sort_order;
INSERT INTO public.apps (id, category_id, name, "desc", icon, url, action, sort_order) VALUES ('kuresel-gostergeler', 'finans-piyasa', 'Küresel Refah Göstergesi', 'World Bank resmi verileriyle son 30 yıllık GSYİH, ömür, enflasyon, enerji ve refah endeksi analizi.', '📊', '/kuresel-gostergeler', 'Göstergeleri İncele', 1) ON CONFLICT (id) DO UPDATE SET category_id=EXCLUDED.category_id, name=EXCLUDED.name, "desc"=EXCLUDED."desc", icon=EXCLUDED.icon, url=EXCLUDED.url, action=EXCLUDED.action, sort_order=EXCLUDED.sort_order;
INSERT INTO public.apps (id, category_id, name, "desc", icon, url, action, sort_order) VALUES ('kripto-trend', 'finans-piyasa', 'Kripto Trend & Piyasa Radarı', 'CoinGecko API ile anlık kripto para fiyatları, 24 saatlik değişimler, trend tokenlar ve dönüştürücü.', '🪙', '/kripto-trend', 'Piyasayı İzle', 2) ON CONFLICT (id) DO UPDATE SET category_id=EXCLUDED.category_id, name=EXCLUDED.name, "desc"=EXCLUDED."desc", icon=EXCLUDED.icon, url=EXCLUDED.url, action=EXCLUDED.action, sort_order=EXCLUDED.sort_order;
INSERT INTO public.categories (id, title, icon, color, sort_order) VALUES ('gelistirici-araclari', 'Geliştirici Araçları', '💻', 'undefined', 7) ON CONFLICT (id) DO UPDATE SET title=EXCLUDED.title, icon=EXCLUDED.icon, color=EXCLUDED.color, sort_order=EXCLUDED.sort_order;
INSERT INTO public.apps (id, category_id, name, "desc", icon, url, action, sort_order) VALUES ('github-analitik', 'gelistirici-araclari', 'GitHub Profil Analitiği', 'Repo yıldızları, dil dağılımı, geliştirici kıdemi ve profillere gömülebilir dinamik SVG kartı üretimi.', '<i class="fa-brands fa-github" style="color: rgb(0, 0, 0);"></i>', '/github-analitik', 'Profili İncele', 0) ON CONFLICT (id) DO UPDATE SET category_id=EXCLUDED.category_id, name=EXCLUDED.name, "desc"=EXCLUDED."desc", icon=EXCLUDED.icon, url=EXCLUDED.url, action=EXCLUDED.action, sort_order=EXCLUDED.sort_order;
INSERT INTO public.apps (id, category_id, name, "desc", icon, url, action, sort_order) VALUES ('dns-kontrol', 'gelistirici-araclari', 'DNS Kontrol & Ağ Teşhisi', 'Cloudflare & Google DoH ile anlık A, MX, TXT, NS kayıtları, küresel yayılım, SPF/DMARC ve gecikme testi.', '🌐', '/dns-kontrol', 'Kayıtları Çözümle', 1) ON CONFLICT (id) DO UPDATE SET category_id=EXCLUDED.category_id, name=EXCLUDED.name, "desc"=EXCLUDED."desc", icon=EXCLUDED.icon, url=EXCLUDED.url, action=EXCLUDED.action, sort_order=EXCLUDED.sort_order;
INSERT INTO public.apps (id, category_id, name, "desc", icon, url, action, sort_order) VALUES ('sizinti-kontrol', 'gelistirici-araclari', 'Sızıntı Kontrolü & Güvenlik', 'HaveIBeenPwned k-Anonymity (SHA-1) protokolü ile sıfır bilgi garantili şifre sızıntı denetimi ve entropi analizi.', '🛡️', '/sizinti-kontrol', 'Güvenliği Test Et', 2) ON CONFLICT (id) DO UPDATE SET category_id=EXCLUDED.category_id, name=EXCLUDED.name, "desc"=EXCLUDED."desc", icon=EXCLUDED.icon, url=EXCLUDED.url, action=EXCLUDED.action, sort_order=EXCLUDED.sort_order;
INSERT INTO public.apps (id, category_id, name, "desc", icon, url, action, sort_order) VALUES ('ip-konum', 'gelistirici-araclari', 'IP Coğrafi Konum & İstihbarat', 'ip-api ve SSRF korumalı altyapıyla IP lokasyonu, İnternet Servis Sağlayıcı (ISP), ASN ve harita koordinatları.', '📍', '/ip-konum', 'Konumu Bul', 3) ON CONFLICT (id) DO UPDATE SET category_id=EXCLUDED.category_id, name=EXCLUDED.name, "desc"=EXCLUDED."desc", icon=EXCLUDED.icon, url=EXCLUDED.url, action=EXCLUDED.action, sort_order=EXCLUDED.sort_order;
INSERT INTO public.apps (id, category_id, name, "desc", icon, url, action, sort_order) VALUES ('renk-studyosu', 'gelistirici-araclari', 'Harmoni: Renk & Kontrast Stüdyosu', 'The Color API ile analog, komplementer renk şemaları, WCAG erişilebilirlik kontrast analizi ve CSS dışa aktarımı.', '🎨', '/renk-studyosu', 'Palet Üret', 4) ON CONFLICT (id) DO UPDATE SET category_id=EXCLUDED.category_id, name=EXCLUDED.name, "desc"=EXCLUDED."desc", icon=EXCLUDED.icon, url=EXCLUDED.url, action=EXCLUDED.action, sort_order=EXCLUDED.sort_order;
INSERT INTO public.apps (id, category_id, name, "desc", icon, url, action, sort_order) VALUES ('http-status', 'gelistirici-araclari', 'HTTP Sözlüğü & Cihaz Röntgeni', '1xx-5xx HTTP durum kodları referansı, çözüm rehberi, cURL örnekleri ve canlı donanım/GPU parmak izi analizi.', '💻', '/http-status', 'Teşhisi Aç', 5) ON CONFLICT (id) DO UPDATE SET category_id=EXCLUDED.category_id, name=EXCLUDED.name, "desc"=EXCLUDED."desc", icon=EXCLUDED.icon, url=EXCLUDED.url, action=EXCLUDED.action, sort_order=EXCLUDED.sort_order;
INSERT INTO public.categories (id, title, icon, color, sort_order) VALUES ('web-araclari', 'Web Araçları', '🛠️', 'undefined', 8) ON CONFLICT (id) DO UPDATE SET title=EXCLUDED.title, icon=EXCLUDED.icon, color=EXCLUDED.color, sort_order=EXCLUDED.sort_order;
INSERT INTO public.apps (id, category_id, name, "desc", icon, url, action, sort_order) VALUES ('qr-studio', 'web-araclari', 'QR Studio', 'Vektörel, logolu, gradyan renkli ve çok formatlı (URL, Wi-Fi, vCard) profesyonel QR üretici.', '📱', '/qr-studio', 'Stüdyoyu Başlat', 0) ON CONFLICT (id) DO UPDATE SET category_id=EXCLUDED.category_id, name=EXCLUDED.name, "desc"=EXCLUDED."desc", icon=EXCLUDED.icon, url=EXCLUDED.url, action=EXCLUDED.action, sort_order=EXCLUDED.sort_order;
-- Akademik kategori ve uygulamaları (admin panel DB sayacı ile vitrin fallback paritesi)
INSERT INTO public.categories (id, title, icon, color, sort_order) VALUES ('akademik', 'Akademik', '', 'emerald', 9) ON CONFLICT (id) DO UPDATE SET title=EXCLUDED.title, icon=EXCLUDED.icon, sort_order=EXCLUDED.sort_order;
INSERT INTO public.apps (id, category_id, name, "desc", icon, url, action, sort_order) VALUES ('akademik-radar', 'akademik', 'Akademik Makale & Atıf Ağı Kaşifi', 'OpenAlex ve Crossref üzerinden 250M+ bilimsel yayını konu, yazar, kurum veya DOI ile tarayın; açık erişim PDF, yıllara göre atıf grafiği ve tek tıkla kaynakça üretimi.', '', '/akademik-radar', 'Makale Ara', 0) ON CONFLICT (id) DO UPDATE SET category_id=EXCLUDED.category_id, name=EXCLUDED.name, "desc"=EXCLUDED."desc", icon=EXCLUDED.icon, url=EXCLUDED.url, action=EXCLUDED.action, sort_order=EXCLUDED.sort_order;
INSERT INTO public.apps (id, category_id, name, "desc", icon, url, action, sort_order) VALUES ('yazar-atif', 'akademik', 'Akademik Yazar & Tüm Yayın Atıf Röntgeni', 'Bir akademisyenin tüm yayınlarını, H-indeksi/i10-indeksi metriklerini, yıllara göre atıf dağılımını ve atıf listelerini tablo halinde inceleyin.', '', '/yazar-atif', 'Yazar Sorgula', 1) ON CONFLICT (id) DO UPDATE SET category_id=EXCLUDED.category_id, name=EXCLUDED.name, "desc"=EXCLUDED."desc", icon=EXCLUDED.icon, url=EXCLUDED.url, action=EXCLUDED.action, sort_order=EXCLUDED.sort_order;

-- =============================================================
-- RBAC, Developer Recommendations & Admin RPC Functions
-- =============================================================
ALTER TABLE public.apps ADD COLUMN IF NOT EXISTS developer_recommended boolean DEFAULT false;

ALTER ROLE service_role BYPASSRLS;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'categories' AND policyname = 'categories_service_role') THEN
        CREATE POLICY categories_service_role ON public.categories FOR ALL TO service_role USING (true) WITH CHECK (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'apps' AND policyname = 'apps_service_role') THEN
        CREATE POLICY apps_service_role ON public.apps FOR ALL TO service_role USING (true) WITH CHECK (true);
    END IF;
END
$$;

CREATE OR REPLACE FUNCTION public.get_user_role(uid uuid)
RETURNS text LANGUAGE sql SECURITY DEFINER SET search_path = pg_catalog
AS $$
  SELECT COALESCE(NULLIF(raw_app_meta_data->>'role', ''), 'authenticated')
  FROM auth.users WHERE id = uid;
$$;

CREATE OR REPLACE FUNCTION public.active_admin_role(user_id_arg uuid, session_id_arg uuid)
RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path = pg_catalog
AS $$
  SELECT u.raw_app_meta_data->>'role'
  FROM auth.users u JOIN auth.sessions s ON s.user_id = u.id
  WHERE u.id = user_id_arg AND s.id = session_id_arg
    AND (u.banned_until IS NULL OR u.banned_until <= now())
    AND (s.not_after IS NULL OR s.not_after > now());
$$;
REVOKE ALL ON FUNCTION public.active_admin_role(uuid,uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.active_admin_role(uuid,uuid) TO service_role;

-- 2) get_admin_users()
DROP FUNCTION IF EXISTS public.get_admin_users();
CREATE OR REPLACE FUNCTION public.get_admin_users()
RETURNS TABLE (
  id uuid,
  email varchar,
  raw_user_meta_data jsonb,
  raw_app_meta_data jsonb,
  providers jsonb,
  created_at timestamptz,
  last_sign_in_at timestamptz,
  banned_until timestamptz
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public, auth
AS $$
  SELECT
    u.id,
    u.email::varchar,
    COALESCE(u.raw_user_meta_data, '{}'::jsonb) AS raw_user_meta_data,
    COALESCE(u.raw_app_meta_data, '{}'::jsonb) AS raw_app_meta_data,
    COALESCE(
      u.raw_app_meta_data->'providers',
      CASE
        WHEN u.raw_app_meta_data ? 'provider' THEN jsonb_build_array(u.raw_app_meta_data->>'provider')
        ELSE '["github"]'::jsonb
      END
    ) AS providers,
    u.created_at,
    u.last_sign_in_at,
    u.banned_until
  FROM auth.users u
  ORDER BY u.created_at ASC;
$$;

-- 3) admin_set_user_role(target_uid uuid, new_role text, caller_uid uuid)
DROP FUNCTION IF EXISTS public.admin_set_user_role(uuid, text, uuid);
CREATE OR REPLACE FUNCTION public.admin_set_user_role(target_uid uuid, new_role text, caller_uid uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  caller_role text;
  admin_count int;
BEGIN
  SELECT public.get_user_role(caller_uid) INTO caller_role;
  IF caller_role IS DISTINCT FROM 'admin' AND caller_role IS DISTINCT FROM 'super_admin' THEN
    RAISE EXCEPTION 'Yetkisiz islem';
  END IF;

  IF target_uid = caller_uid THEN
    RAISE EXCEPTION 'Kendi rolunuzu degistiremezsiniz';
  END IF;

  IF new_role NOT IN ('admin', 'authenticated') THEN
    RAISE EXCEPTION 'Gecersiz rol';
  END IF;

  IF new_role <> 'admin' THEN
    SELECT count(*) INTO admin_count
    FROM auth.users
    WHERE (raw_app_meta_data->>'role') = 'admin' AND id <> target_uid;
    IF admin_count < 1 THEN
      RAISE EXCEPTION 'Son yoneticinin yetkisi kaldirilamaz';
    END IF;
  END IF;

  UPDATE auth.users
  SET raw_app_meta_data = COALESCE(raw_app_meta_data, '{}'::jsonb) || jsonb_build_object('role', new_role),
      updated_at = now()
  WHERE id = target_uid;

  RETURN jsonb_build_object('id', target_uid, 'role', new_role);
END;
$$;

-- 4) admin_set_user_ban(target_uid uuid, banned boolean, caller_uid uuid)
DROP FUNCTION IF EXISTS public.admin_set_user_ban(uuid, boolean, uuid);
CREATE OR REPLACE FUNCTION public.admin_set_user_ban(target_uid uuid, banned boolean, caller_uid uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  caller_role text;
  target_role text;
  admin_count int;
BEGIN
  SELECT public.get_user_role(caller_uid) INTO caller_role;
  IF caller_role IS DISTINCT FROM 'admin' AND caller_role IS DISTINCT FROM 'super_admin' THEN
    RAISE EXCEPTION 'Yetkisiz islem';
  END IF;

  IF target_uid = caller_uid THEN
    RAISE EXCEPTION 'Kendi hesabinizi askiya alamazsiniz';
  END IF;

  IF banned THEN
    SELECT public.get_user_role(target_uid) INTO target_role;
    IF target_role = 'admin' THEN
      SELECT count(*) INTO admin_count
      FROM auth.users
      WHERE (raw_app_meta_data->>'role') = 'admin'
        AND id <> target_uid
        AND (banned_until IS NULL OR banned_until <= now());
      IF admin_count < 1 THEN
        RAISE EXCEPTION 'Son yonetici askiya alinamaz';
      END IF;
    END IF;
  END IF;

  UPDATE auth.users
  SET banned_until = CASE WHEN banned THEN now() + interval '100 years' ELSE NULL END,
      updated_at = now()
  WHERE id = target_uid;

  RETURN jsonb_build_object('id', target_uid, 'banned', banned);
END;
$$;

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.get_user_role(uuid) TO anon, authenticated, service_role;
REVOKE EXECUTE ON FUNCTION public.get_admin_users(), public.admin_set_user_role(uuid,text,uuid), public.admin_set_user_ban(uuid,boolean,uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_admin_users(), public.admin_set_user_role(uuid,text,uuid), public.admin_set_user_ban(uuid,boolean,uuid) TO service_role;

-- 5) admin_delete_user(target_uid uuid, caller_uid uuid)
-- Kullanıcıyı TÜM verileriyle (favoriler, uygulama verileri, ses ilerlemesi, oturumlar,
-- token'lar, kimlikler) kalıcı ve atomik olarak siler. Son yönetici silinemez.
DROP FUNCTION IF EXISTS public.admin_delete_user(uuid, uuid);
CREATE OR REPLACE FUNCTION public.admin_delete_user(target_uid uuid, caller_uid uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  caller_role text;
  target_role text;
  admin_count int;
  deleted_favs int;
  deleted_data int;
  deleted_audio int;
BEGIN
  SELECT public.get_user_role(caller_uid) INTO caller_role;
  IF caller_role IS DISTINCT FROM 'admin' AND caller_role IS DISTINCT FROM 'super_admin' THEN
    RAISE EXCEPTION 'Yetkisiz islem';
  END IF;

  IF target_uid = caller_uid THEN
    RAISE EXCEPTION 'Kendi hesabinizi silemezsiniz';
  END IF;

  SELECT public.get_user_role(target_uid) INTO target_role;
  IF target_role = 'admin' OR target_role = 'super_admin' THEN
    SELECT count(*) INTO admin_count
    FROM auth.users
    WHERE (raw_app_meta_data->>'role') IN ('admin', 'super_admin')
      AND id <> target_uid
      AND (banned_until IS NULL OR banned_until <= now());
    IF admin_count < 1 THEN
      RAISE EXCEPTION 'Son yonetici silinemez';
    END IF;
  END IF;

  -- Kullanıcı verileri (FK CASCADE de korur; açık silme denetlenebilirlik için)
  DELETE FROM public.user_favorites WHERE user_id = target_uid;
  GET DIAGNOSTICS deleted_favs = ROW_COUNT;
  DELETE FROM public.user_app_data WHERE user_id = target_uid;
  GET DIAGNOSTICS deleted_data = ROW_COUNT;
  DELETE FROM public.user_audio_progress WHERE user_id = target_uid;
  GET DIAGNOSTICS deleted_audio = ROW_COUNT;

  -- Oturumlar, token'lar, kimlikler ve kullanıcı kaydı
  DELETE FROM auth.sessions WHERE user_id = target_uid;
  DELETE FROM auth.refresh_tokens WHERE user_id = target_uid;
  DELETE FROM auth.identities WHERE user_id = target_uid;
  DELETE FROM auth.users WHERE id = target_uid;

  RETURN jsonb_build_object(
    'id', target_uid,
    'deleted_favorites', deleted_favs,
    'deleted_app_data', deleted_data,
    'deleted_audio_progress', deleted_audio
  );
END;
$$;
REVOKE EXECUTE ON FUNCTION public.admin_delete_user(uuid,uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_delete_user(uuid,uuid) TO service_role;

-- =============================================================
-- XSS Prevention: Sanitize user metadata on insert/update
-- =============================================================
CREATE OR REPLACE FUNCTION public.sanitize_user_metadata()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  meta jsonb;
  app_meta jsonb;
  clean_text text;
  clean_url text;
BEGIN
  -- Sanitize raw_user_meta_data
  meta := COALESCE(NEW.raw_user_meta_data, '{}'::jsonb);
  
  -- Sanitize full_name (max 100 chars, strip HTML/JS)
  IF meta ? 'full_name' THEN
    clean_text := regexp_replace(meta->>'full_name', '<[^>]*>', '', 'g');
    clean_text := regexp_replace(clean_text, '["''<>]', '', 'g');
    clean_text := regexp_replace(clean_text, '(?i)(javascript:|on\w+\s*=|data:text/html)', '', 'g');
    clean_text := substring(clean_text from 1 for 100);
    meta := jsonb_set(meta, '{full_name}', to_jsonb(clean_text));
  END IF;
  
  -- Sanitize name
  IF meta ? 'name' THEN
    clean_text := regexp_replace(meta->>'name', '<[^>]*>', '', 'g');
    clean_text := regexp_replace(clean_text, '["''<>]', '', 'g');
    clean_text := regexp_replace(clean_text, '(?i)(javascript:|on\w+\s*=|data:text/html)', '', 'g');
    clean_text := substring(clean_text from 1 for 100);
    meta := jsonb_set(meta, '{name}', to_jsonb(clean_text));
  END IF;
  
  -- Sanitize user_name
  IF meta ? 'user_name' THEN
    clean_text := regexp_replace(meta->>'user_name', '<[^>]*>', '', 'g');
    clean_text := regexp_replace(clean_text, '["''<>]', '', 'g');
    clean_text := substring(clean_text from 1 for 50);
    meta := jsonb_set(meta, '{user_name}', to_jsonb(clean_text));
  END IF;
  
  -- Validate and sanitize avatar_url (must be valid HTTP/HTTPS URL)
  IF meta ? 'avatar_url' THEN
    clean_url := meta->>'avatar_url';
    IF clean_url !~ '^https?://' OR clean_url ~ '(?i)(javascript:|data:|vbscript:)' THEN
      clean_url := '';
    ELSE
      -- Limit length
      clean_url := substring(clean_url from 1 for 500);
    END IF;
    meta := jsonb_set(meta, '{avatar_url}', to_jsonb(clean_url));
  END IF;
  
  NEW.raw_user_meta_data := meta;
  
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_sanitize_user_metadata ON auth.users;
CREATE TRIGGER trg_sanitize_user_metadata
BEFORE INSERT OR UPDATE ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.sanitize_user_metadata();

NOTIFY pgrst, 'reload schema';
