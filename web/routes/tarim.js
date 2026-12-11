module.exports = function(pageTemplate) {
  return function(req, res) {
        const extraHead = `
      <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
      <link rel="stylesheet" href="/static/apps/tarim/app.css?v=20261202a">
      <script src="/static/apps/tarim/app.js?v=20261211a" defer></script>
    `;

    const content = `
      <div class="vibe-page-header mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div class="flex items-center gap-3">
            <a href="/" class="text-mistral-slate hover:text-mistral-ink transition text-xs inline-flex items-center gap-1 font-semibold"><svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg><span>Vitrine Dön</span></a>
            <span class="text-mistral-stone">|</span>
            <span class="px-2.5 py-0.5 rounded-full bg-orange-50 border border-orange-200 text-mistral-orange text-[11px] font-mono font-bold">Coğrafya & Çevre</span>
          </div>
          <div class="flex items-center gap-3.5 mt-2"><span class="vibe-header-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v8"/><path d="m4.93 10.93 1.41 1.41"/><path d="M2 18h2"/><path d="M20 18h2"/><path d="m19.07 10.93-1.41 1.41"/><path d="M22 22H2"/><path d="m8 6 4-4 4 4"/><path d="M16 18a4 4 0 0 0-8 0"/></svg></span><h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight text-mistral-ink font-editorial">Akıllı Tarım & Zirai Hava Paneli</h1></div>
          <p class="text-mistral-slate text-sm mt-0.5">
            Türkiye genelinde 100+ tarım havzası ve il/ilçe arama motoru ile toprak nemi, don uyarısı ve sulama tavsiyeleri.
          </p>
        </div>

        <div class="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-mistral-hairline text-xs text-mistral-slate">
          <span>Open-Meteo Zirai Model (FAO-56)</span>
        </div>
      </div>

      <!-- 1. DİNAMİK HAVZA / İL / İLÇE ARAMA VE SEÇİM PANELİ -->
      <div class="p-6 rounded-3xl bg-white border border-mistral-hairline shadow-xl mb-8 space-y-5">
        
        <!-- Arama Çubuğu ve Ekin Seçimi -->
        <div class="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
          
          <!-- Canlı Arama Çubuğu (Autocomplete Search Input) -->
          <div class="sm:col-span-6 relative">
            <label class="block text-xs font-semibold uppercase tracking-wider text-mistral-slate mb-1.5 flex items-center justify-between">
              <span>Tarım Havzası, İl veya İlçe Ara</span>
              <span class="text-[10px] text-teal-400 lowercase font-normal">tüm türkiye & serbest arama</span>
            </label>
            <div class="relative">
              <input type="text" id="input-region-search" placeholder="Örn: Polatlı, Söke, Ceyhan, Kumluca, Bafra, Akhisar, İpsala..." data-vibe-oninput="handleSearchInput|$event" data-vibe-onfocus="handleSearchFocus" data-vibe-onkeydown="handleSearchKeydown|$event" autocomplete="off" class="w-full pl-10 pr-8 py-3 rounded-xl bg-white border border-mistral-hairline text-sm font-semibold text-mistral-ink placeholder-slate-500 focus:border-teal-400 focus:outline-none">
              <span class="absolute left-3.5 top-3.5 text-mistral-stone text-base"><svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></span>
              <button data-vibe-onclick="clearSearchInput" id="btn-clear-search" class="hidden absolute right-3 top-3 text-mistral-stone hover:text-mistral-slate text-sm"><svg class="w-3.5 h-3.5 inline-block shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>
            </div>

            <!-- Otomatik Tamamlama Açılır Kutusu (Autocomplete Dropdown) -->
            <div id="search-dropdown" class="hidden absolute left-0 right-0 top-full mt-2 z-50 bg-white border border-mistral-hairline rounded-2xl shadow-2xl search-results-dropdown p-2 space-y-1">
              <!-- JS ile doldurulur -->
            </div>
          </div>

          <!-- Ekin / Ürün Türü Seçici -->
          <div class="sm:col-span-3">
            <label class="block text-xs font-semibold uppercase tracking-wider text-mistral-slate mb-1.5">Ekin / Ürün Türü</label>
            <select id="select-crop" data-vibe-onchange="updateCropRecommendations" class="w-full px-3 py-3 rounded-xl bg-white border border-mistral-hairline text-sm font-semibold text-mistral-ink focus:border-teal-400 focus:outline-none">
              <option value="wheat">Buğday / Arpa (Tahıllar)</option>
              <option value="corn">Mısır</option>
              <option value="cotton">Pamuk</option>
              <option value="tomato">Domates / Biber (Sebze)</option>
              <option value="sunflower">Ayçiçeği</option>
              <option value="olive">Zeytin</option>
              <option value="citrus">Narenciye</option>
            </select>
          </div>

          <!-- Konumumu Al Butonu -->
          <div class="sm:col-span-3">
            <button data-vibe-onclick="getGPSLocation" id="btn-gps" class="w-full py-3 rounded-xl text-mistral-ink font-boldbg-mistral-cream-light hover:bg-mistral-cream-deeper text-mistral-ink font-bold font-bold text-xs transition flex items-center justify-center gap-1.5 shadow">
              <span><svg class="w-4 h-4 inline-block shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg></span> Tarlamın Konumunu Al
            </button>
          </div>
        </div>

        <!-- Hızlı Tarım Havzası Filtreleri (Kategoriler) -->
        <div class="space-y-2 pt-1">
          <div class="flex items-center justify-between text-xs text-mistral-slate">
            <span class="font-semibold text-mistral-slate">Öne Çıkan Başlıca Tarım Havzaları:</span>
            <span class="text-[11px] text-mistral-stone">tıklayarak doğrudan seçin</span>
          </div>
          <div class="flex flex-wrap gap-1.5 text-xs">
            <button data-vibe-onclick="selectQuickRegion|n:37.87|n:32.49|s:S29ueWEgT3Zhc8Sx|s:VGFoxLFsICYgQmFrbGl5YXQgSGF2emFzxLE=" class="px-2.5 py-1.5 rounded-lg bg-white hover:bg-mistral-cream border border-mistral-hairline text-mistral-ink hover:border-teal-400 transition flex items-center gap-1">
              Konya Ovası
            </button>
            <button data-vibe-onclick="selectQuickRegion|n:39.58|n:32.14|s:UG9sYXRsxLEgKEFua2FyYSk=|s:VGFoxLFsIEFtYmFyxLE=" class="px-2.5 py-1.5 rounded-lg bg-white hover:bg-mistral-cream border border-mistral-hairline text-mistral-ink hover:border-teal-400 transition flex items-center gap-1">
              Polatlı
            </button>
            <button data-vibe-onclick="selectQuickRegion|n:36.99|n:35.32|s:QWRhbmEgLyDDh3VrdXJvdmE=|s:TmFyZW5jaXllLCBQYW11ayAmIE3EsXPEsXI=" class="px-2.5 py-1.5 rounded-lg bg-white hover:bg-mistral-cream border border-mistral-hairline text-mistral-ink hover:border-teal-400 transition flex items-center gap-1">
              Çukurova
            </button>
            <button data-vibe-onclick="selectQuickRegion|n:36.88|n:30.70|s:QW50YWx5YSAoS3VtbHVjYSAmIFNlcmlrKQ==|s:w5ZydMO8YWx0xLEgU2VyYWPEsWzEsWs=" class="px-2.5 py-1.5 rounded-lg bg-white hover:bg-mistral-cream border border-mistral-hairline text-mistral-ink hover:border-teal-400 transition flex items-center gap-1">
              Antalya Seracılık
            </button>
            <button data-vibe-onclick="selectQuickRegion|n:37.75|n:27.40|s:U8O2a2UgT3Zhc8SxIChBeWTEsW4p|s:UGFtdWsgJiBaZXl0aW4gSGF2emFzxLE=" class="px-2.5 py-1.5 rounded-lg bg-white hover:bg-mistral-cream border border-mistral-hairline text-mistral-ink hover:border-teal-400 transition flex items-center gap-1">
              Söke Ovası
            </button>
            <button data-vibe-onclick="selectQuickRegion|n:38.61|n:27.42|s:TWFuaXNhIChHZWRpeiBIYXZ6YXPEsSk=|s:QmHEn2PEsWzEsWsgJiDDh2VraXJkZWtzaXogw5x6w7xt" class="px-2.5 py-1.5 rounded-lg bg-white hover:bg-mistral-cream border border-mistral-hairline text-mistral-ink hover:border-teal-400 transition flex items-center gap-1">
              Gediz Havzası
            </button>
            <button data-vibe-onclick="selectQuickRegion|n:37.16|n:38.79|s:SGFycmFuIE92YXPEsSAoxZ5hbmzEsXVyZmEp|s:R0FQIFBhbXVrICYgSHVidWJhdA==" class="px-2.5 py-1.5 rounded-lg bg-white hover:bg-mistral-cream border border-mistral-hairline text-mistral-ink hover:border-teal-400 transition flex items-center gap-1">
              Harran Ovası
            </button>
            <button data-vibe-onclick="selectQuickRegion|n:41.28|n:36.33|s:w4dhcsWfYW1iYSAmIEJhZnJhIE92YWxhcsSxIChTYW1zdW4p|s:U2ViemUgJiDDh2VsdGlr" class="px-2.5 py-1.5 rounded-lg bg-white hover:bg-mistral-cream border border-mistral-hairline text-mistral-ink hover:border-teal-400 transition flex items-center gap-1">
              Çarşamba / Bafra
            </button>
            <button data-vibe-onclick="selectQuickRegion|n:40.97|n:27.51|s:VHJha3lhIChUZWtpcmRhxJ8gJiBFZGlybmUp|s:QXnDp2nDp2XEn2kgJiBCdcSfZGF5" class="px-2.5 py-1.5 rounded-lg bg-white hover:bg-mistral-cream border border-mistral-hairline text-mistral-ink hover:border-teal-400 transition flex items-center gap-1">
              Trakya Havzası
            </button>
            <button data-vibe-onclick="selectQuickRegion|n:38.35|n:38.31|s:TWFsYXR5YSBPdmFzxLE=|s:RMO8bnlhIEthecSxc8SxIEJhxZ9rZW50aQ==" class="px-2.5 py-1.5 rounded-lg bg-white hover:bg-mistral-cream border border-mistral-hairline text-mistral-ink hover:border-teal-400 transition flex items-center gap-1">
              Malatya Ovası
            </button>
          </div>
        </div>

        <!-- Aktif Bölge Bilgi Rozeti -->
        <div class="pt-3 border-t border-mistral-hairline flex flex-wrap items-center justify-between gap-3 text-xs">
          <div class="flex items-center gap-2">
            <span class="text-mistral-slate">Aktif Seçili Bölge:</span>
            <span id="label-active-region-name" class="font-bold text-mistral-ink bg-white px-3 py-1 rounded-lg border border-mistral-hairline">Konya Ovası</span>
            <span id="label-active-coords" class="font-mono text-teal-400 font-bold">37.87° N, 32.49° E</span>
          </div>
          <button data-vibe-onclick="saveCurrentField" class="text-xs px-3.5 py-1.5 rounded-lg bg-teal-500/20 text-teal-300 hover:bg-teal-500/30 font-medium transition flex items-center gap-1 border border-teal-500/40">
            <span><svg class="w-4 h-4 inline-block shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg></span> Bu Parseli Kaydet
          </button>
        </div>
      </div>

      <!-- 2. ANLIK ZİRAİ UYARI VE TAVSİYE KARTLARI (ACTIONABLE ALERTS) -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        
        <!-- 1. Don Riski -->
        <div id="card-frost" class="p-5 rounded-2xl bg-white border border-mistral-hairline shadow flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between mb-2">
              <span class="text-xs uppercase font-bold text-mistral-slate">Don Riski Durumu</span>
              <span id="badge-frost" class="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300">Güvenli</span>
            </div>
            <div class="text-2xl font-black text-mistral-ink mt-1" id="val-surface-temp">14°C</div>
            <p class="text-[11px] text-mistral-slate mt-1" id="desc-frost">Önümüzdeki 48 saat içinde zirai don tehlikesi beklenmiyor.</p>
          </div>
        </div>

        <!-- 2. Sulama Tavsiyesi (ET0) -->
        <div id="card-irrigation" class="p-5 rounded-2xl bg-white border border-mistral-hairline shadow flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between mb-2">
              <span class="text-xs uppercase font-bold text-mistral-slate">Sulama İhtiyacı</span>
              <span id="badge-irrigation" class="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-500/20 text-blue-300">Orta İhtiyaç</span>
            </div>
            <div class="text-2xl font-black text-blue-400 mt-1" id="val-et0">4.2 mm/gün</div>
            <p class="text-[11px] text-mistral-slate mt-1" id="desc-irrigation">Günlük buharlaşma orta düzeyde. Akşam serinliğinde sulama önerilir.</p>
          </div>
        </div>

        <!-- 3. İlaçlama Uygunluk Penceresi (Spray Window) -->
        <div id="card-spray" class="p-5 rounded-2xl bg-white border border-mistral-hairline shadow flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between mb-2">
              <span class="text-xs uppercase font-bold text-mistral-slate">İlaçlama Uygunluğu</span>
              <span id="badge-spray" class="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300">Uygun</span>
            </div>
            <div class="text-2xl font-black text-emerald-700 mt-1" id="val-wind">8 km/h</div>
            <p class="text-[11px] text-mistral-slate mt-1" id="desc-spray">Rüzgar ve nem koşulları zirai ilaçlama (pülverizatör) için ideal.</p>
          </div>
        </div>

        <!-- 4. Ekim & Çimlenme Uygunluğu -->
        <div id="card-planting" class="p-5 rounded-2xl bg-white border border-mistral-hairline shadow flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between mb-2">
              <span class="text-xs uppercase font-bold text-mistral-slate">Ekim / Çimlenme</span>
              <span id="badge-planting" class="px-2 py-0.5 rounded text-[10px] font-bold bg-yellow-500/20 text-yellow-300">İdeal Sıcaklık</span>
            </div>
            <div class="text-2xl font-black text-amber-700 mt-1" id="val-seedbed-temp">18°C</div>
            <p class="text-[11px] text-mistral-slate mt-1" id="desc-planting">Tohum yatağı sıcaklığı seçilen ürünün çimlenme eşiğinin üzerinde.</p>
          </div>
        </div>

      </div>

      <!-- 3. TOPRAK DERİNLİK VE NEM PROFİLİ (SOIL DEPTH MATRIX) -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-8">
        
        <!-- Sol: Toprak Katmanları Kartı (7 Kolon) -->
        <div class="lg:col-span-7 p-6 rounded-3xl bg-white border border-mistral-hairline shadow-xl space-y-4">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-mistral-ink flex items-center gap-2">
              <span><svg class="w-4 h-4 inline-block shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg></span> Toprak Sıcaklığı & Nem Katman Profili
            </h3>
            <span class="text-xs text-mistral-slate font-mono">Derinlik Seviyeleri</span>
          </div>
          <p class="text-mistral-slate text-xs">
            Farklı kök derinliklerindeki anlık sensör/model verileri (0 cm yüzey, 6 cm tohum yatağı, 18 cm ana kök bölgesi):
          </p>

          <div class="space-y-3 pt-2">
            <!-- 0 cm Yüzey -->
            <div class="p-4 rounded-2xl bg-white border border-mistral-hairline flex items-center justify-between">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center font-bold text-xs">
                  0cm
                </div>
                <div>
                  <h4 class="font-bold text-xs text-mistral-ink">Yüzey Katmanı</h4>
                  <span class="text-[10px] text-mistral-slate">Güneş ışınımı ve hava etkileşim alanı</span>
                </div>
              </div>
              <div class="flex items-center gap-6 font-mono text-xs">
                <div>
                  <span class="text-[10px] text-mistral-stone block uppercase">Sıcaklık</span>
                  <span id="soil-temp-0" class="font-bold text-mistral-ink text-sm">--°C</span>
                </div>
                <div>
                  <span class="text-[10px] text-mistral-stone block uppercase">Nem (0-1cm)</span>
                  <span id="soil-moist-0" class="font-bold text-teal-400 text-sm">-- %</span>
                </div>
              </div>
            </div>

            <!-- 6 cm Tohum Yatağı -->
            <div class="p-4 rounded-2xl bg-white border border-mistral-hairline flex items-center justify-between">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl bg-teal-500/20 text-teal-300 flex items-center justify-center font-bold text-xs">
                  6cm
                </div>
                <div>
                  <h4 class="font-bold text-xs text-mistral-ink">Tohum Yatağı Derinliği</h4>
                  <span class="text-[10px] text-mistral-slate">Tohum ekimi ve ilk filizlenme derinliği</span>
                </div>
              </div>
              <div class="flex items-center gap-6 font-mono text-xs">
                <div>
                  <span class="text-[10px] text-mistral-stone block uppercase">Sıcaklık</span>
                  <span id="soil-temp-6" class="font-bold text-mistral-ink text-sm">--°C</span>
                </div>
                <div>
                  <span class="text-[10px] text-mistral-stone block uppercase">Nem (1-3cm)</span>
                  <span id="soil-moist-6" class="font-bold text-teal-400 text-sm">-- %</span>
                </div>
              </div>
            </div>

            <!-- 18 cm Kök Bölgesi -->
            <div class="p-4 rounded-2xl bg-white border border-mistral-hairline flex items-center justify-between">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-300 flex items-center justify-center font-bold text-xs">
                  18cm
                </div>
                <div>
                  <h4 class="font-bold text-xs text-mistral-ink">Ana Kök Bölgesi</h4>
                  <span class="text-[10px] text-mistral-slate">Kılcal köklerin ana su çekim derinliği</span>
                </div>
              </div>
              <div class="flex items-center gap-6 font-mono text-xs">
                <div>
                  <span class="text-[10px] text-mistral-stone block uppercase">Sıcaklık</span>
                  <span id="soil-temp-18" class="font-bold text-mistral-ink text-sm">--°C</span>
                </div>
                <div>
                  <span class="text-[10px] text-mistral-stone block uppercase">Nem (3-9cm)</span>
                  <span id="soil-moist-18" class="font-bold text-teal-400 text-sm">-- %</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Sağ: Günlük Zirai Özet Tablosu (5 Kolon) -->
        <div class="lg:col-span-5 p-6 rounded-3xl bg-white border border-mistral-hairline shadow-xl space-y-4">
          <h3 class="text-sm font-bold text-mistral-ink flex items-center gap-2">
            <span><svg class="w-4 h-4 inline-block shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg></span> 7 Günlük Zirai Tahmin Özeti
          </h3>
          <p class="text-mistral-slate text-xs">
            Günlük maksimum/minimum sıcaklık, buharlaşma (ET0) ve beklenen yağış miktarları:
          </p>

          <div class="overflow-x-auto max-h-[290px] overflow-y-auto pr-1">
            <table class="w-full text-left text-xs vibe-responsive-table">
              <thead>
                <tr class="border-b border-mistral-hairline text-mistral-slate">
                  <th scope="col" class="pb-2">Tarih</th>
                  <th scope="col" class="pb-2 text-center">Gündüz/Gece</th>
                  <th scope="col" class="pb-2 text-right">Buharlaşma</th>
                  <th scope="col" class="pb-2 text-right">Yağış</th>
                </tr>
              </thead>
              <tbody id="daily-agro-tbody" class="divide-y divide-mistral-hairline font-mono">
                <!-- JS ile -->
              </tbody>
            </table>
          </div>
        </div>

      </div>

      <!-- 4. İNTERAKTİF ZİRAİ GRAFİKLER (Chart.js) -->
      <div class="p-6 sm:p-8 rounded-3xl bg-white border border-mistral-hairline shadow-xl mb-8 space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 class="text-base font-bold text-mistral-ink flex items-center gap-2">
              <span><svg class="w-4 h-4 inline-block shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg></span> Toprak Sıcaklığı ve Buharlaşma Trendi (7 Günlük)
            </h3>
            <p class="text-mistral-slate text-xs mt-0.5">Tohum yatağı sıcaklığı ve FAO-56 referans evapotranspirasyon eğrisi</p>
          </div>
          <div class="flex items-center gap-4 text-xs font-semibold">
            <span class="flex items-center gap-1.5 text-teal-400">
              Toprak Sıcaklığı (6cm)
            </span>
            <span class="flex items-center gap-1.5 text-blue-400">
              Buharlaşma (ET0)
            </span>
          </div>
        </div>

        <div class="relative w-full h-64 sm:h-72 mt-2">
          <canvas id="agro-chart"></canvas>
        </div>
      </div>

      <!-- 5. KAYITLI TARLALARIM / PARSELLERİM (MY FARM FIELDS) -->
      <div class="mt-14 pt-8 border-t border-mistral-hairline space-y-4">
        <div class="flex items-center justify-between">
          <div>
            <h3 class="text-base font-bold text-mistral-ink flex items-center gap-2">
              <span><svg class="w-4 h-4 inline-block shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg></span> Kayıtlı Tarlalarım & Parsellerim
            </h3>
            <p class="text-mistral-slate text-xs">Sık takip ettiğiniz tarla koordinatlarını ve ekin türlerini kaydedin.</p>
          </div>
          <button data-vibe-onclick="clearSavedFields" class="text-xs text-rose-400 hover:underline">Tümünü Sil</button>
        </div>

        <div id="saved-fields-grid" class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <!-- JS ile doldurulur -->
        </div>
        <div id="saved-fields-empty" class="p-8 text-center rounded-2xl bg-white border border-mistral-hairline text-mistral-stone text-xs">
          Henüz kayıtlı bir tarlanız bulunmuyor. Yukarıdaki "Bu Parseli Kaydet" butonuna tıklayarak ilk parselinizi ekleyebilirsiniz.
        </div>
      </div>

      <!-- Toast Bildirimi -->
      <div id="tarim-toast" class="hidden fixed bottom-6 right-6 py-2.5 px-4 rounded-xl bg-teal-500 text-slate-950 font-black text-xs shadow-2xl transition z-50"></div>

      <!-- İstemci Mantığı & Genişletilmiş Türkiye Tarım Havzaları Veritabanı -->
    `;

    res.send(pageTemplate('Akıllı Tarım & Zirai Hava', content, extraHead));
  };
};
