module.exports = function(pageTemplate) {
  return function(req, res) {
    // Dijital Kütüphane Özel Varlıkları (Cache Destekli Modüler CSS & JS)
    const extraHead = `
      <link rel="stylesheet" href="/static/apps/kutuphane/app.css?v=20261202a">
      <script src="/static/apps/kutuphane/app.js?v=20261211a" defer></script>
    `;

    const content = `
      <div class="vibe-page-header mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div class="flex items-center gap-3">
            <a href="/" class="text-mistral-slate hover:text-mistral-ink transition text-xs inline-flex items-center gap-1 font-semibold"><svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg><span>Vitrine Dön</span></a>
            <span class="text-mistral-stone">|</span>
            <span class="px-2.5 py-0.5 rounded-full bg-orange-50 border border-orange-200 text-mistral-orange text-[11px] font-mono font-bold">Sanat & Edebiyat</span>
          </div>
          <div class="flex items-center gap-3.5 mt-2"><span class="vibe-header-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg></span><h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight text-mistral-ink font-editorial">Dijital Kütüphane & Klasik E-Kitap Okuyucu</h1></div>
          <p class="text-mistral-slate text-sm mt-0.5">
            Project Gutenberg arşivindeki 70.000+ dünya klasiğini tarayıcıda doğrudan okuyun, özelleştirin ve kaldığınız yeri saklayın.
          </p>
        </div>

        <div class="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-mistral-hairline text-xs text-mistral-slate">
          <span>Project Gutenberg Açık Arşivi</span>
        </div>
      </div>

      <!-- 0. İSİMLE / YAZARLA KİTAP ARAMA ÇUBUĞU -->
      <div class="p-6 rounded-3xl bg-white border border-mistral-hairline shadow-md mb-8 space-y-4">
        <div class="flex items-center justify-between">
          <h2 class="text-sm font-bold text-mistral-ink uppercase tracking-wider flex items-center gap-2">
            <span><svg class="w-4 h-4 inline-block shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></span> İsimle veya Yazarla Kitap Ara
          </h2>
          <span class="text-xs text-mistral-stone font-mono">Project Gutenberg & Açık Arşiv</span>
        </div>

        <div class="flex flex-col sm:flex-row gap-2.5">
          <div class="relative flex-1">
            <input 
              type="text" 
              id="input-book-search" 
              placeholder="Örn: Suç ve Ceza, Dostoyevski, Frankenstein, Kafka, Gurur ve Önyargı, Sherlock Holmes..." 
              data-vibe-onkeydown="enter|searchBooks"
              class="w-full pl-10 pr-20 py-3 rounded-xl bg-white border border-mistral-hairline text-sm text-mistral-ink placeholder-slate-400 focus:border-emerald-500 focus:outline-none font-medium">
            <span class="absolute left-3.5 top-3.5 text-mistral-stone text-sm"><svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></span>
            <button data-vibe-onclick="clearSearchInput" id="btn-clear-search" class="hidden absolute right-3 top-3 text-xs text-mistral-stone hover:text-mistral-ink px-2 py-1 rounded bg-mistral-cream-light border border-mistral-hairline transition cursor-pointer">
              Temizle
            </button>
          </div>
          <button 
            type="button" 
            data-vibe-onclick="searchBooks" 
            id="btn-search-book" 
            class="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm transition shadow-lg shadow-emerald-600/20 shrink-0 flex items-center justify-center gap-2 cursor-pointer">
            <span id="search-spinner" class="hidden animate-spin"></span>
            <span>Kitap Ara</span>
          </button>
        </div>

        <!-- Hızlı Arama Önerileri -->
        <div class="flex flex-wrap items-center gap-1.5 pt-1 text-xs">
          <span class="text-mistral-stone text-[11px] mr-1">Popüler Aramalar:</span>
          <button data-vibe-onclick="searchBooks|s:RG9zdG95ZXZza2k=" class="px-2.5 py-1 rounded-lg bg-mistral-cream-light hover:bg-mistral-cream text-mistral-ink font-semibold text-[11px] border border-mistral-beige-deep transition cursor-pointer">Dostoyevski</button>
          <button data-vibe-onclick="searchBooks|s:VG9sc3RveQ==" class="px-2.5 py-1 rounded-lg bg-mistral-cream-light hover:bg-mistral-cream text-mistral-ink font-semibold text-[11px] border border-mistral-beige-deep transition cursor-pointer">Tolstoy</button>
          <button data-vibe-onclick="searchBooks|s:S2Fma2E=" class="px-2.5 py-1 rounded-lg bg-mistral-cream-light hover:bg-mistral-cream text-mistral-ink font-semibold text-[11px] border border-mistral-beige-deep transition cursor-pointer">Kafka</button>
          <button data-vibe-onclick="searchBooks|s:SmFuZSBBdXN0ZW4=" class="px-2.5 py-1 rounded-lg bg-mistral-cream-light hover:bg-mistral-cream text-mistral-ink font-semibold text-[11px] border border-mistral-beige-deep transition cursor-pointer">Jane Austen</button>
          <button data-vibe-onclick="searchBooks|s:RnJhbmtlbnN0ZWlu" class="px-2.5 py-1 rounded-lg bg-mistral-cream-light hover:bg-mistral-cream text-mistral-ink font-semibold text-[11px] border border-mistral-beige-deep transition cursor-pointer">Frankenstein</button>
          <button data-vibe-onclick="searchBooks|s:U2hlcmxvY2sgSG9sbWVz" class="px-2.5 py-1 rounded-lg bg-mistral-cream-light hover:bg-mistral-cream text-mistral-ink font-semibold text-[11px] border border-mistral-beige-deep transition cursor-pointer">Sherlock Holmes</button>
          <button data-vibe-onclick="searchBooks|s:RHJhY3VsYQ==" class="px-2.5 py-1 rounded-lg bg-mistral-cream-light hover:bg-mistral-cream text-mistral-ink font-semibold text-[11px] border border-mistral-beige-deep transition cursor-pointer">Dracula</button>
          <button data-vibe-onclick="searchBooks|s:U2F2YcWfIFNhbmF0xLE=" class="px-2.5 py-1 rounded-lg bg-mistral-cream-light hover:bg-mistral-cream text-mistral-ink font-semibold text-[11px] border border-mistral-beige-deep transition cursor-pointer">Savaş Sanatı</button>
        </div>

        <!-- Arama Sonuçları Paneli -->
        <div id="search-results-section" class="hidden pt-4 border-t border-mistral-hairline space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-xs font-bold text-mistral-ink uppercase tracking-wider flex items-center gap-1.5" id="search-results-header">
              <span><svg class="w-4 h-4 inline-block shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg></span> Arama Sonuçları
            </h3>
            <button data-vibe-onclick="closeSearchResults" class="text-xs text-mistral-slate hover:text-mistral-ink cursor-pointer">Sonuçları Kapat <svg class="w-3.5 h-3.5 inline-block shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4" id="search-results-grid">
            <!-- app.js ile doldurulur -->
          </div>
        </div>
      </div>

      <!-- 1. HIZLI ERİŞİM VE ÖNE ÇIKAN DÜNYA KLASİKLERİ -->
      <div class="p-6 rounded-3xl bg-white border border-mistral-hairline shadow-xl mb-8 space-y-5">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 class="text-sm font-bold text-mistral-ink uppercase tracking-wider flex items-center gap-2">
              <span><svg class="w-4 h-4 inline-block shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="22" x2="21" y2="22"/><line x1="6" y1="18" x2="6" y2="11"/><line x1="10" y1="18" x2="10" y2="11"/><line x1="14" y1="18" x2="14" y2="11"/><line x1="18" y1="18" x2="18" y2="11"/><polygon points="12 2 20 7 4 7"/></svg></span> Seçkin Dünya Edebiyatı Klasikleri
            </h2>
            <p class="text-mistral-slate text-xs mt-0.5">
              Aşağıdaki başyapıtlardan birine tıklayarak anında tam metin e-kitap okuyucuyu başlatın:
            </p>
          </div>

          <!-- Özel Gutenberg Kitap ID ile Açma -->
          <div class="flex items-center gap-2 shrink-0">
            <input type="number" id="input-gutenberg-id" placeholder="Gutenberg ID (Örn: 84)" class="w-44 px-3 py-2 rounded-xl bg-white border border-mistral-hairline text-xs font-mono text-mistral-ink focus:border-emerald-400 focus:outline-none">
            <button data-vibe-onclick="loadCustomGutenbergBook" class="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition shadow cursor-pointer">
              Kitabı Aç
            </button>
          </div>
        </div>

        <!-- Hızlı Kategori Filtre Butonları -->
        <div class="flex flex-wrap gap-2 pt-1 text-xs">
          <button data-vibe-onclick="filterBooks|s:YWxs" id="f-all" class="filter-tag-btn px-3 py-1.5 rounded-xl bg-emerald-500 text-slate-950 font-bold transition shadow cursor-pointer">Tüm Klasikler</button>
          <button data-vibe-onclick="filterBooks|s:cm9tYW4=" id="f-roman" class="filter-tag-btn px-3 py-1.5 rounded-xl bg-white hover:bg-mistral-cream border border-mistral-hairline text-mistral-slate transition cursor-pointer">Roman & Kurgu</button>
          <button data-vibe-onclick="filterBooks|s:ZmVsc2VmZQ==" id="f-felsefe" class="filter-tag-btn px-3 py-1.5 rounded-xl bg-white hover:bg-mistral-cream border border-mistral-hairline text-mistral-slate transition cursor-pointer">Felsefe & Strateji</button>
          <button data-vibe-onclick="filterBooks|s:bWFjZXJh" id="f-macera" class="filter-tag-btn px-3 py-1.5 rounded-xl bg-white hover:bg-mistral-cream border border-mistral-hairline text-mistral-slate transition cursor-pointer">Macera & Gotik</button>
          <button data-vibe-onclick="filterBooks|s:YmlsaW0=" id="f-bilim" class="filter-tag-btn px-3 py-1.5 rounded-xl bg-white hover:bg-mistral-cream border border-mistral-hairline text-mistral-slate transition cursor-pointer">Bilimkurgu & Distopya</button>
        </div>

        <!-- Kitap Kartları Izgarası -->
        <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 pt-2" id="books-grid">
          <!-- app.js ile doldurulur -->
        </div>
      </div>

      <!-- 2. KİŞİSEL KİTAPLIĞIM & OKUMA TAKİP LİSTEM -->
      <div class="p-6 rounded-3xl bg-white border border-mistral-hairline shadow-xl mb-8 space-y-4">
        <div class="flex items-center justify-between">
          <h3 class="text-sm font-bold text-mistral-ink flex items-center gap-2">
            <span><svg class="w-4 h-4 inline-block shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg></span> Kişisel Kitaplığım & Kaldığım Yerler
          </h3>
          <button data-vibe-onclick="clearShelf" class="text-xs text-rose-400 hover:underline cursor-pointer">Kitaplığı Temizle</button>
        </div>

        <div id="shelf-grid" class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          <!-- app.js ile doldurulur -->
        </div>
        <div id="shelf-empty" class="p-8 text-center rounded-2xl bg-white border border-mistral-hairline text-mistral-stone text-xs">
          Henüz kitaplığınıza bir eser eklemediniz. Yukarıdaki kitaplardan birini okumaya başladığınızda ilerlemeniz buraya otomatik kaydedilir.
        </div>
      </div>

      <!-- 3. TAM EKRAN E-KİTAP OKUYUCU MODALI (IN-BROWSER E-READER) -->
      <div id="reader-modal" class="hidden fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col justify-between overflow-hidden">
        
        <!-- Okuyucu Üst Araç Çubuğu (Controls Bar) -->
        <header class="p-3 sm:p-4 bg-white border-b border-mistral-hairline flex flex-wrap items-center justify-between gap-3 shrink-0 z-20">
          <div class="flex items-center gap-3 min-w-0">
            <button data-vibe-onclick="closeReader" class="px-3 py-1.5 rounded-xl bg-white hover:bg-mistral-cream-light text-mistral-slate hover:text-mistral-ink font-bold text-xs transition flex items-center gap-1.5 border border-mistral-hairline cursor-pointer">
              &larr; Çıkış
            </button>
            <div class="min-w-0">
              <h3 id="reader-book-title" class="font-bold text-sm text-mistral-ink truncate max-w-xs sm:max-w-md">Kitap Adı</h3>
              <p id="reader-book-author" class="text-xs text-emerald-700 truncate">Yazar</p>
            </div>
          </div>

          <!-- Okuma Ayarları (Font, Boyut, Tema) -->
          <div class="flex items-center gap-2 sm:gap-3">
            
            <!-- Tema Seçici (Koyu / Sepya / Açık) -->
            <div class="flex p-0.5 rounded-xl bg-white border border-mistral-hairline text-xs">
              <button data-vibe-onclick="setReaderTheme|s:ZGFyaw==" id="theme-btn-dark" class="px-2.5 py-1 rounded-lg text-mistral-slate font-bold transition cursor-pointer" title="Koyu Mod"><svg class="w-4 h-4 inline-block shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg></button>
              <button data-vibe-onclick="setReaderTheme|s:c2VweWE=" id="theme-btn-sepya" class="px-2.5 py-1 rounded-lg text-mistral-slate font-bold transition cursor-pointer" title="Sepya Kitap Kağıdı"><svg class="w-4 h-4 inline-block shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg></button>
              <button data-vibe-onclick="setReaderTheme|s:bGlnaHQ=" id="theme-btn-light" class="px-2.5 py-1 rounded-lg text-mistral-slate font-bold transition cursor-pointer" title="Açık Mod"><svg class="w-4 h-4 inline-block shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg></button>
            </div>

            <!-- Font Ailesi (Serif / Sans) -->
            <button data-vibe-onclick="toggleFontFamily" id="btn-font-family" class="px-3 py-1.5 rounded-xl bg-white hover:bg-mistral-cream border border-mistral-hairline text-xs font-bold text-mistral-slate transition cursor-pointer" title="Yazı Tipini Değiştir">
              Serif
            </button>

            <!-- Font Büyüklüğü (A- / A+) -->
            <div class="flex items-center bg-white rounded-xl border border-mistral-hairline text-xs font-mono">
              <button data-vibe-onclick="changeFontSize|n:-2" class="w-8 h-8 rounded-l-xl hover:bg-mistral-cream text-mistral-slate flex items-center justify-center font-bold cursor-pointer" title="Küçült">A-</button>
              <span id="label-font-size" class="px-2 text-mistral-slate">18px</span>
              <button data-vibe-onclick="changeFontSize|n:2" class="w-8 h-8 rounded-r-xl hover:bg-mistral-cream text-mistral-slate flex items-center justify-center font-bold cursor-pointer" title="Büyüt">A+</button>
            </div>

            <!-- Sesli Dinle Butonu (TTS Özelliği) -->
            <button data-vibe-onclick="toggleTtsBar" id="btn-toggle-tts" class="px-3 py-1.5 rounded-xl bg-mistral-cream hover:bg-mistral-cream-deeper text-mistral-ink font-bold text-xs transition shadow flex items-center gap-1.5 border border-mistral-beige-deep cursor-pointer">
              <span><svg class="w-4 h-4 inline-block shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg></span> <span>Sesli Dinle</span>
            </button>

            <!-- Yer İmi Kaydet -->
            <button data-vibe-onclick="saveBookmark" class="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition shadow flex items-center gap-1 cursor-pointer">
              <span><svg class="w-4 h-4 inline-block shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg></span> <span class="hidden sm:inline">Kaldığım Yeri Kaydet</span>
            </button>
          </div>
        </header>

        <!-- TTS Sesli Kitap Oynatıcı Çubuğu -->
        <div id="tts-player-bar" class="hidden px-4 py-2.5 bg-mistral-cream border-b border-mistral-beige-deep flex flex-wrap items-center justify-between gap-3 text-xs text-mistral-ink shrink-0 z-20 shadow-inner">
          <div class="flex items-center gap-2">
            <button data-vibe-onclick="togglePlayPauseSpeech" id="btn-tts-play" class="w-8 h-8 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center justify-center shadow cursor-pointer">
              ▶
            </button>
            <button data-vibe-onclick="stopSpeech" class="w-8 h-8 rounded-lg bg-white hover:bg-rose-50 text-rose-600 border border-mistral-hairline font-bold flex items-center justify-center shadow-sm cursor-pointer" title="Durdur"><svg class="w-3.5 h-3.5 inline-block shrink-0 fill-current" viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="1"/></svg></button>
            <span id="tts-status-text" class="text-xs font-semibold ml-1.5">Sesli okuma hazır</span>
          </div>

          <div class="flex items-center gap-3">
            <div class="flex items-center gap-1.5 mr-1">
              <span class="text-mistral-slate text-[11px]">Dil:</span>
              <select id="select-tts-lang" data-vibe-onchange="changeSpeechLanguage|$el.value" class="px-2 py-0.5 rounded-lg bg-white border border-mistral-hairline text-mistral-ink text-xs font-semibold focus:outline-none">
                <option value="en-US">🇺🇸 İngilizce (US)</option>
                <option value="tr-TR">🇹🇷 Türkçe (TR)</option>
                <option value="en-GB">🇬🇧 İngilizce (UK)</option>
                <option value="de-DE">🇩🇪 Almanca</option>
                <option value="fr-FR">🇫🇷 Fransızca</option>
              </select>
            </div>
            <span class="text-mistral-slate text-[11px]">Hız:</span>
            <div class="flex rounded-lg bg-white border border-mistral-hairline p-0.5 text-[11px] font-mono">
              <button data-vibe-onclick="setSpeechRate|n:0.8" id="rate-btn-08" class="px-2 py-0.5 rounded text-mistral-slate hover:text-mistral-ink cursor-pointer">0.8x</button>
              <button data-vibe-onclick="setSpeechRate|n:1.0" id="rate-btn-10" class="px-2 py-0.5 rounded bg-emerald-500 text-slate-950 font-bold cursor-pointer">1.0x</button>
              <button data-vibe-onclick="setSpeechRate|n:1.25" id="rate-btn-125" class="px-2 py-0.5 rounded text-mistral-slate hover:text-mistral-ink cursor-pointer">1.25x</button>
              <button data-vibe-onclick="setSpeechRate|n:1.5" id="rate-btn-15" class="px-2 py-0.5 rounded text-mistral-slate hover:text-mistral-ink cursor-pointer">1.5x</button>
            </div>
            <span class="text-mistral-stone text-[11px] hidden md:inline ml-2">(İstediğiniz paragrafa tıklayarak oradan dinleyebilirsiniz)</span>
          </div>
        </div>

        <!-- Okuma Metni Alanı (Reading Viewport) -->
        <div id="reader-viewport" class="flex-1 overflow-y-auto p-6 sm:p-12 book-theme-dark font-serif-reader transition-colors duration-300" onscroll="handleScroll()">
          <div class="max-w-3xl mx-auto space-y-6 text-justify leading-relaxed" id="reader-text-content">
            <!-- app.js ile kitap metni buraya yüklenecek -->
          </div>
        </div>

        <!-- Okuyucu Alt İlerleme Çubuğu -->
        <footer class="p-3 bg-white border-t border-mistral-hairline flex items-center justify-between text-xs text-mistral-slate shrink-0 z-20">
          <span id="reader-stats-wordcount">0 Kelime</span>
          <div class="flex items-center gap-3">
            <span id="reader-progress-pct" class="font-mono font-bold text-emerald-700">%0 Okundu</span>
            <div class="w-32 h-1.5 rounded-full bg-white overflow-hidden">
              <div id="reader-progress-bar" class="h-full bg-emerald-500 rounded-full" style="width: 0%;"></div>
            </div>
          </div>
        </footer>

      </div>
    `;

    res.send(pageTemplate('Dijital Kütüphane & Klasik Okuyucu', content, extraHead));
  };
};
