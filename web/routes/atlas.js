module.exports = function(pageTemplate) {
  return function(req, res) {
    const extraHead = `
      <script src="/static/apps/atlas/app.js?v=20261211a" defer></script>
    `;

    const content = `
      <!-- Üst Başlık & Navigasyon -->
      <div class="vibe-page-header mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div class="flex items-center gap-3">
            <a href="/" class="text-mistral-slate hover:text-mistral-ink transition text-xs inline-flex items-center gap-1 font-semibold"><svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg><span>Vitrine Dön</span></a>
            <span class="text-mistral-hairline">|</span>
            <span class="px-2.5 py-0.5 rounded-full bg-orange-50 border border-orange-200 text-mistral-orange text-[11px] font-mono font-bold">Coğrafya & Çevre</span>
          </div>
          <div class="flex items-center gap-3.5 mt-2"><span class="vibe-header-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg></span><h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight text-mistral-ink font-editorial">Küresel Coğrafya Atlası</h1></div>
          <p class="text-mistral-slate text-sm mt-0.5 font-normal">
            REST Countries API ile dünyanın 250 bağımsız ülkesi, bayrakları, demografisi, sınır komşuları ve para birimleri.
          </p>
        </div>

        <div class="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-mistral-hairline text-xs text-mistral-ink shadow-xs">
          <span class="text-mistral-orange font-bold text-sm" id="atlas-total-count">250</span>
          <span class="text-mistral-slate font-medium">Ülke Listeleniyor</span>
        </div>
      </div>

      <!-- FİLTRE VE ARAMA KONTROLLERİ -->
      <div class="p-6 rounded-2xl bg-white border border-mistral-hairline shadow-sm mb-8 space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
          <!-- Arama Kutusu -->
          <div class="sm:col-span-6 relative">
            <input 
              type="text" 
              id="atlas-search" 
              data-vibe-oninput="filterCountries"
              placeholder="Ülke adı veya başkent ara (örn: Türkiye, Japan, Berlin)..." 
              class="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white border border-mistral-hairline text-sm text-mistral-ink placeholder:text-mistral-stone focus:outline-none focus:border-mistral-orange transition">
            <span class="absolute left-3.5 top-3 text-mistral-stone text-sm"><svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></span>
          </div>

          <!-- Kıta Filtresi -->
          <div class="sm:col-span-3">
            <select id="atlas-region" data-vibe-onchange="filterCountries" class="w-full px-3 py-2.5 rounded-lg bg-white border border-mistral-hairline text-sm text-mistral-ink focus:outline-none focus:border-mistral-orange transition">
              <option value="all">Tüm Kıtalar (Global)</option>
              <option value="Europe">Avrupa (Europe)</option>
              <option value="Asia">Asya (Asia)</option>
              <option value="Africa">Afrika (Africa)</option>
              <option value="Americas">Amerika (Americas)</option>
              <option value="Oceania">Okyanusya (Oceania)</option>
            </select>
          </div>

          <!-- Sıralama -->
          <div class="sm:col-span-3">
            <select id="atlas-sort" data-vibe-onchange="filterCountries" class="w-full px-3 py-2.5 rounded-lg bg-white border border-mistral-hairline text-sm text-mistral-ink focus:outline-none focus:border-mistral-orange transition">
              <option value="name">İsme Göre (A-Z)</option>
              <option value="pop-desc">Nüfus (En Yüksek)</option>
              <option value="pop-asc">Nüfus (En Düşük)</option>
              <option value="area-desc">Yüzölçümü (En Büyük)</option>
            </select>
          </div>
        </div>
      </div>

      <!-- ÜLKE KARTLARI IZGARASI -->
      <div id="countries-loading" class="py-16 text-center">
        <div class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-mistral-cream text-mistral-ink border border-mistral-beige-deep text-xs font-semibold">
          <span>Dünya veritabanı yükleniyor...</span>
        </div>
      </div>

      <div id="countries-grid" class="hidden grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-16">
        <!-- JS ile doldurulur -->
      </div>

      <!-- ÜLKE DETAY MODALI -->
      <div id="country-modal" class="hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
        <div class="relative w-full max-w-xl bg-white border border-mistral-hairline rounded-2xl shadow-xl overflow-hidden p-6 space-y-5 animate-in fade-in duration-200">
          <button data-vibe-onclick="closeModal" class="absolute top-4 right-4 w-8 h-8 rounded-md text-mistral-ink font-bold bg-mistral-cream hover:bg-mistral-cream-deeper text-mistral-slate hover:text-mistral-ink flex items-center justify-center text-sm font-bold transition"><svg class="w-4 h-4 inline-block shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>
          
          <div class="flex items-center gap-4">
            <img id="m-flag" src="" alt="Bayrak" class="w-16 h-11 object-cover rounded-md border border-mistral-hairline shadow-2xs shrink-0">
            <div>
              <h3 class="text-2xl font-bold font-editorial text-mistral-ink" id="m-name">Ülke Adı</h3>
              <p class="text-xs text-mistral-slate font-medium" id="m-official">Resmi Adı</p>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3 text-xs">
            <div class="p-3 rounded-xl bg-mistral-cream border border-mistral-beige-deep">
              <span class="text-mistral-slate block mb-0.5">Başkent</span>
              <strong class="text-mistral-ink text-sm font-editorial" id="m-capital">-</strong>
            </div>
            <div class="p-3 rounded-xl bg-mistral-cream border border-mistral-beige-deep">
              <span class="text-mistral-slate block mb-0.5">Nüfus</span>
              <strong class="text-mistral-ink text-sm font-editorial" id="m-population">-</strong>
            </div>
            <div class="p-3 rounded-xl bg-mistral-cream border border-mistral-beige-deep">
              <span class="text-mistral-slate block mb-0.5">Bölge & Kıta</span>
              <strong class="text-mistral-ink text-sm font-editorial" id="m-region">-</strong>
            </div>
            <div class="p-3 rounded-xl bg-mistral-cream border border-mistral-beige-deep">
              <span class="text-mistral-slate block mb-0.5">Yüzölçümü</span>
              <strong class="text-mistral-ink text-sm font-editorial" id="m-area">-</strong>
            </div>
          </div>

          <div class="space-y-2 text-xs border-t border-mistral-hairline pt-4">
            <div>
              <span class="text-mistral-slate">Para Birimi:</span>
              <strong class="text-mistral-ink ml-1" id="m-currency">-</strong>
            </div>
            <div>
              <span class="text-mistral-slate">Resmi Diller:</span>
              <strong class="text-mistral-ink ml-1" id="m-languages">-</strong>
            </div>
            <div>
              <span class="text-mistral-slate">Sınır Komşuları:</span>
              <span class="ml-1" id="m-borders">-</span>
            </div>
          </div>

          <div class="pt-2 flex justify-end">
            <a id="m-maps" href="#" target="_blank" rel="noopener" class="px-4 py-2 rounded-md bg-mistral-orange hover:bg-mistral-orange-deep text-white font-medium text-xs transition shadow-xs flex items-center gap-1.5">
              <span><svg class="w-4 h-4 inline-block shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg></span> Google Haritalarda Gör &rarr;
            </a>
          </div>
        </div>
      </div>
    `;

    res.send(pageTemplate('Küresel Coğrafya Atlası', content, extraHead));
  };
};
