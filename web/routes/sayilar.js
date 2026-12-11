module.exports = function(pageTemplate) {
  return function(req, res) {
    const extraHead = `
      <script src="/static/apps/sayilar/app.js?v=20261211a" defer></script>
    `;

    const content = `
      <!-- Üst Başlık & Navigasyon -->
      <div class="vibe-page-header mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div class="flex items-center gap-3">
            <a href="/" class="text-mistral-slate hover:text-mistral-ink transition text-xs inline-flex items-center gap-1 font-semibold"><svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg><span>Vitrine Dön</span></a>
            <span class="text-mistral-hairline">|</span>
            <span class="px-2.5 py-0.5 rounded-full bg-orange-50 border border-orange-200 text-mistral-orange text-[11px] font-mono font-bold">Uzay & Bilim</span>
          </div>
          <div class="flex items-center gap-3.5 mt-2"><span class="vibe-header-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="16" y1="14" x2="16" y2="18"/><path d="M16 10h.01"/><path d="M12 10h.01"/><path d="M8 10h.01"/><path d="M12 14h.01"/><path d="M8 14h.01"/><path d="M12 18h.01"/><path d="M8 18h.01"/></svg></span><h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight text-mistral-ink font-editorial">Sayılar Atlası & Matematiksel Merak</h1></div>
          <p class="text-mistral-slate text-sm mt-0.5 font-normal">
            Numbers & Math motoru ile sayıların asallık, Fibonacci, bölen analizi, ikili kodları ve tarihteki gizemli gerçekleri.
          </p>
        </div>

        <div class="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-mistral-hairline text-xs text-mistral-ink shadow-xs">
          <span class="font-medium" id="num-status">Analiz Motoru Hazır</span>
        </div>
      </div>

      <!-- SORGULAMA & GİRDİ PANELİ -->
      <div class="p-6 rounded-2xl bg-white border border-mistral-hairline shadow-sm mb-8 space-y-4">
        <div class="flex flex-col sm:flex-row gap-3">
          <div class="relative flex-1">
            <input 
              type="number" 
              id="input-number" 
              value="42" 
              min="0" 
              max="10000000"
              placeholder="Pozitif bir tam sayı girin (örn: 7, 42, 73, 1729)..." 
              data-vibe-onkeydown="enter|analyzeNumber"
              class="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white border border-mistral-hairline text-sm font-mono font-bold text-mistral-ink placeholder:text-mistral-stone focus:outline-none focus:border-mistral-orange transition">
            <span class="absolute left-3.5 top-3 text-mistral-stone text-sm"><svg class="w-4 h-4 inline-block shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg></span>
          </div>
          <button 
            type="button" 
            data-vibe-onclick="analyzeNumber" 
            class="px-5 py-2.5 rounded-md bg-mistral-orange hover:bg-mistral-orange-deep text-white text-xs font-medium transition shadow-xs flex items-center justify-center gap-1.5 cursor-pointer">
            <span>Analiz Et</span> &rarr;
          </button>
          <button 
            type="button" 
            data-vibe-onclick="randomFact" 
            class="px-4 py-2.5 rounded-md text-mistral-ink font-boldbg-mistral-cream hover:bg-mistral-cream-deeper text-mistral-ink border border-mistral-beige-deep text-xs font-semibold transition flex items-center justify-center gap-1.5 cursor-pointer">
            <span><svg class="w-4 h-4 inline-block shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/><line x1="15" y1="13" x2="15.01" y2="13"/><line x1="18" y1="11" x2="18.01" y2="11"/><rect x="2" y="6" width="20" height="12" rx="2"/></svg></span> Rastgele Sayı
          </button>
        </div>

        <!-- Hızlı Örnek Sayılar -->
        <div class="flex flex-wrap items-center gap-2 pt-2 border-t border-mistral-hairline text-xs">
          <span class="text-mistral-stone font-medium mr-1">Özel Sayılar:</span>
          <button data-vibe-onclick="setQuickNumber|n:7" class="px-2.5 py-1 rounded-md text-mistral-ink font-boldbg-mistral-cream hover:bg-mistral-cream-deeper text-mistral-ink border border-mistral-beige-deep transition">7 (Mistik Asal)</button>
          <button data-vibe-onclick="setQuickNumber|n:13" class="px-2.5 py-1 rounded-md text-mistral-ink font-boldbg-mistral-cream hover:bg-mistral-cream-deeper text-mistral-ink border border-mistral-beige-deep transition">13 (Fibonacci)</button>
          <button data-vibe-onclick="setQuickNumber|n:42" class="px-2.5 py-1 rounded-md text-mistral-ink font-boldbg-mistral-cream hover:bg-mistral-cream-deeper text-mistral-ink border border-mistral-beige-deep transition">42 (Nihai Cevap)</button>
          <button data-vibe-onclick="setQuickNumber|n:64" class="px-2.5 py-1 rounded-md text-mistral-ink font-boldbg-mistral-cream hover:bg-mistral-cream-deeper text-mistral-ink border border-mistral-beige-deep transition">64 (Satranç / 8² / 4³)</button>
          <button data-vibe-onclick="setQuickNumber|n:73" class="px-2.5 py-1 rounded-md text-mistral-ink font-boldbg-mistral-cream hover:bg-mistral-cream-deeper text-mistral-ink border border-mistral-beige-deep transition">73 (Sheldon Asalı)</button>
          <button data-vibe-onclick="setQuickNumber|n:365" class="px-2.5 py-1 rounded-md text-mistral-ink font-boldbg-mistral-cream hover:bg-mistral-cream-deeper text-mistral-ink border border-mistral-beige-deep transition">365 (Yıl Günleri)</button>
          <button data-vibe-onclick="setQuickNumber|n:1729" class="px-2.5 py-1 rounded-md text-mistral-ink font-boldbg-mistral-cream hover:bg-mistral-cream-deeper text-mistral-ink border border-mistral-beige-deep transition">1729 (Ramanujan Taksi)</button>
        </div>
      </div>

      <!-- ANALİZ SONUÇLARI -->
      <div id="num-results" class="space-y-6 mb-16">
        <!-- Ana İlginç Gerçek Kartı -->
        <div class="p-8 rounded-2xl bg-white border border-mistral-hairline shadow-sm space-y-4">
          <div class="flex items-center justify-between pb-3 border-b border-mistral-hairline">
            <span class="text-xs font-bold text-mistral-orange uppercase tracking-wider">SAYININ HİKAYESİ & MERAK EDİLENLER</span>
            <span class="px-2.5 py-0.5 rounded-full bg-mistral-cream text-mistral-ink border border-mistral-beige-deep text-xs font-semibold" id="res-badge-type">Tam Sayı</span>
          </div>

          <div class="flex items-start gap-4">
            <div class="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-mistral-cream border border-mistral-beige-deep flex items-center justify-center text-2xl sm:text-3xl font-bold font-editorial text-mistral-ink shrink-0 shadow-2xs" id="res-big-number">
              42
            </div>
            <div class="space-y-1">
              <p class="text-base sm:text-lg text-mistral-ink leading-relaxed font-editorial font-normal" id="res-fact-text">
                Kırk iki (42), Douglas Adams'ın 'Otostopçunun Galaksi Rehberi'ne göre 'Hayatın, Evrenin ve Her Şeyin Nihai Cevabı'dır.
              </p>
            </div>
          </div>
        </div>

        <!-- Matematiksel Özellikler Matrisi (Mistral Grid) -->
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div class="p-4 rounded-xl bg-white border border-mistral-hairline shadow-xs text-center">
            <span class="text-[11px] text-mistral-stone block font-medium">Asallık Durumu</span>
            <strong class="text-base font-editorial mt-1 block" id="res-prime">-</strong>
          </div>

          <div class="p-4 rounded-xl bg-white border border-mistral-hairline shadow-xs text-center">
            <span class="text-[11px] text-mistral-stone block font-medium">Parite</span>
            <strong class="text-base font-editorial text-mistral-ink mt-1 block" id="res-parity">-</strong>
          </div>

          <div class="p-4 rounded-xl bg-white border border-mistral-hairline shadow-xs text-center">
            <span class="text-[11px] text-mistral-stone block font-medium">Fibonacci Dizisi</span>
            <strong class="text-base font-editorial mt-1 block" id="res-fib">-</strong>
          </div>

          <div class="p-4 rounded-xl bg-white border border-mistral-hairline shadow-xs text-center">
            <span class="text-[11px] text-mistral-stone block font-medium">Karekökü (√)</span>
            <strong class="text-base font-editorial text-mistral-ink mt-1 block" id="res-sqrt">-</strong>
          </div>
        </div>

        <!-- Bilgisayar & Kod Dönüşümleri -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div class="p-4 rounded-xl bg-mistral-cream border border-mistral-beige-deep">
            <span class="text-[10px] text-mistral-slate uppercase font-bold block mb-1">İkili Kod (Binary)</span>
            <code class="text-xs font-mono font-bold text-mistral-ink block break-all" id="res-bin">-</code>
          </div>

          <div class="p-4 rounded-xl bg-mistral-cream border border-mistral-beige-deep">
            <span class="text-[10px] text-mistral-slate uppercase font-bold block mb-1">Onaltılık Kod (Hex)</span>
            <code class="text-xs font-mono font-bold text-mistral-ink block" id="res-hex">-</code>
          </div>

          <div class="p-4 rounded-xl bg-mistral-cream border border-mistral-beige-deep">
            <span class="text-[10px] text-mistral-slate uppercase font-bold block mb-1">Romen Rakamı</span>
            <strong class="text-base font-editorial text-mistral-ink block" id="res-roman">-</strong>
          </div>
        </div>

        <!-- Asal Çarpanlar -->
        <div class="p-5 rounded-xl bg-white border border-mistral-hairline shadow-xs">
          <span class="text-xs font-bold text-mistral-ink block mb-1">Asal Çarpanlarına Ayrımı:</span>
          <p class="text-xs font-mono text-mistral-slate" id="res-factors">-</p>
        </div>
      </div>
    `;

    res.send(pageTemplate('Sayılar Atlası & Matematiksel Merak', content, extraHead));
  };
};
