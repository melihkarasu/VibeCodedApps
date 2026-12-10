module.exports = function(pageTemplate) {
  return function(req, res) {
    const extraHead = `
      <style>
        .admin-cat-card { cursor: grab; }
        .admin-cat-card:active { cursor: grabbing; }
        .admin-cat-card.border-dashed { border-style: dashed !important; }
        .admin-app-item { cursor: grab; }
        .admin-app-item:active { cursor: grabbing; }
        .admin-app-item.border-dashed { border-style: dashed !important; }
        .admin-tab-btn.active {
          background-color: #fa520f;
          color: white;
          border-color: #fa520f;
        }
      </style>
    `;

    const content = `
      <!-- Admin Paneli Üst Başlık -->
      <div class="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-mistral-hairline">
        <div>
          <div class="flex items-center gap-3">
            <a href="/" class="text-mistral-slate hover:text-mistral-ink transition text-xs inline-flex items-center gap-1 font-semibold"><svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg><span>Vitrine Dön</span></a>
            <span class="text-mistral-hairline">|</span>
            <span class="px-2.5 py-0.5 rounded-full bg-orange-50 border border-orange-200 text-mistral-orange text-[11px] font-mono font-bold">Yönetim & RBAC</span>
          </div>
          <div class="flex items-center gap-3.5 mt-2"><span class="vibe-header-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg></span><h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight text-mistral-ink font-editorial">Sistem Yönetim Paneli</h1></div>
          <p class="text-mistral-slate text-sm mt-0.5 font-normal">
            Kullanıcıları denetleyin, uygulama kategorilerini yapılandırın ve vitrinde yer alan mikro uygulamaları yönetin.
          </p>
        </div>

        <div id="admin-user-badge" class="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-mistral-hairline text-xs shadow-xs">
          <span class="font-semibold text-mistral-ink" id="admin-user-email">Doğrulanıyor...</span>
        </div>
      </div>

      <!-- Yetki Yok Uyarısı (Yetkisiz Kullanıcılar İçin) -->
      <div id="admin-unauthorized-banner" class="hidden p-8 rounded-2xl bg-rose-50 border-2 border-rose-300 text-center max-w-xl mx-auto my-12 shadow-sm">
        <div class="text-4xl mb-3"><svg class="w-6 h-6 inline-block shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></div>
        <h3 class="text-xl font-bold font-editorial text-rose-900 mb-2">Erişim Yetkisi Yetersiz</h3>
        <p class="text-sm text-rose-800 leading-relaxed mb-6">
          Bu alana yalnızca sistem yöneticisi erişebilir. Lütfen yönetici hesabınızla giriş yapınız.
        </p>
        <div class="flex justify-center gap-3">
          <a href="/auth" class="px-5 py-2.5 rounded-xl bg-mistral-orange hover:bg-mistral-orange-deep text-white font-medium text-xs transition shadow-sm">
            Yönetici Girişi Yap
          </a>
          <a href="/" class="px-4 py-2.5 rounded-xl bg-white border border-rose-200 text-rose-900 font-medium text-xs hover:bg-rose-100 transition">
            Ana Sayfaya Dön
          </a>
        </div>
      </div>

      <!-- Admin Ana İçerik -->
      <div id="admin-main-section" class="space-y-8">
        
        <!-- Sekme Butonları -->
        <div class="flex flex-wrap items-center gap-2 p-1.5 bg-mistral-cream rounded-xl border border-mistral-beige-deep max-w-fit">
          <button type="button" onclick="switchAdminTab('overview')" id="tab-btn-overview" class="admin-tab-btn active px-4 py-2 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center gap-1.5">
            <span><svg class="w-4 h-4 inline-block shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg></span> <span>Genel Bakış</span>
          </button>
          <button type="button" onclick="switchAdminTab('users')" id="tab-btn-users" class="admin-tab-btn px-4 py-2 rounded-lg text-xs font-semibold text-mistral-ink hover:text-mistral-orange transition cursor-pointer flex items-center gap-1.5">
            <span><svg class="w-4 h-4 inline-block shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></span> <span>Kullanıcılar</span>
          </button>
          <button type="button" onclick="switchAdminTab('categories')" id="tab-btn-categories" class="admin-tab-btn px-4 py-2 rounded-lg text-xs font-semibold text-mistral-ink hover:text-mistral-orange transition cursor-pointer flex items-center gap-1.5">
            <span><svg class="w-4 h-4 inline-block shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg></span> <span>Kategoriler</span>
          </button>
          <button type="button" onclick="switchAdminTab('apps')" id="tab-btn-apps" class="admin-tab-btn px-4 py-2 rounded-lg text-xs font-semibold text-mistral-ink hover:text-mistral-orange transition cursor-pointer flex items-center gap-1.5">
            <span><svg class="w-4 h-4 inline-block shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg></span> <span>Uygulamalar</span>
          </button>
        </div>

        <!-- 1. SEKME: GENEL BAKIŞ -->
        <div id="tab-content-overview" class="space-y-6">
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div class="p-5 rounded-2xl bg-white border border-mistral-hairline shadow-xs">
              <div class="text-xs text-mistral-slate font-medium mb-1">Kayıtlı Kullanıcı</div>
              <div class="text-3xl font-bold font-editorial text-mistral-ink" id="stat-users-count">--</div>
              <div class="text-[11px] text-mistral-stone mt-0.5">Doğrulanmış Hesaplar</div>
            </div>
            <div class="p-5 rounded-2xl bg-white border border-mistral-hairline shadow-xs">
              <div class="text-xs text-mistral-slate font-medium mb-1">Toplam Kategori</div>
              <div class="text-3xl font-bold font-editorial text-mistral-orange" id="stat-categories-count">--</div>
              <div class="text-[11px] text-mistral-stone mt-0.5">Aktif Dizinler</div>
            </div>
            <div class="p-5 rounded-2xl bg-white border border-mistral-hairline shadow-xs">
              <div class="text-xs text-mistral-slate font-medium mb-1">Toplam Uygulama</div>
              <div class="text-3xl font-bold font-editorial text-emerald-600" id="stat-apps-count">--</div>
              <div class="text-[11px] text-mistral-stone mt-0.5">Mikro Servis Portföyü</div>
            </div>
            <div class="p-5 rounded-2xl bg-white border border-mistral-hairline shadow-xs">
              <div class="text-xs text-mistral-slate font-medium mb-1">Toplam Favori</div>
              <div class="text-3xl font-bold font-editorial text-amber-500" id="stat-favorites-count">--</div>
              <div class="text-[11px] text-mistral-stone mt-0.5">Yıldızlanan Araçlar</div>
            </div>
          </div>

          <!-- Hızlı Kısayollar -->
          <div class="p-6 rounded-2xl bg-white border border-mistral-hairline shadow-sm">
            <h3 class="text-lg font-bold font-editorial text-mistral-ink mb-3">Hızlı İşlemler</h3>
            <div class="flex flex-wrap gap-3">
              <button type="button" onclick="openNewAppModal()" class="px-4 py-2.5 rounded-xl bg-mistral-orange hover:bg-mistral-orange-deep text-white text-xs font-semibold transition flex items-center gap-2 cursor-pointer shadow-xs">
                <span><svg class="w-4 h-4 inline-block shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg></span> <span>Yeni Uygulama Ekle</span>
              </button>
              <button type="button" onclick="openNewCategoryModal()" class="px-4 py-2.5 rounded-xl bg-white hover:bg-mistral-cream text-mistral-ink border border-mistral-hairline text-xs font-semibold transition flex items-center gap-2 cursor-pointer shadow-2xs">
                <span><svg class="w-4 h-4 inline-block shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg></span> <span>Yeni Kategori Ekle</span>
              </button>
              <a href="/" target="_blank" class="px-4 py-2.5 rounded-xl bg-white hover:bg-mistral-cream text-mistral-ink border border-mistral-hairline text-xs font-semibold transition flex items-center gap-2 shadow-2xs">
                <span><svg class="w-4 h-4 inline-block shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg></span> <span>Canlı Vitrini Görüntüle</span>
              </a>
            </div>
          </div>
        </div>

        <!-- 2. SEKME: KULLANICILAR -->
        <div id="tab-content-users" class="hidden space-y-4">
          <div class="p-6 rounded-2xl bg-white border border-mistral-hairline shadow-sm overflow-hidden">
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-xl font-bold font-editorial text-mistral-ink">Kayıtlı Kullanıcı Listesi</h3>
              <button onclick="loadAdminUsers()" class="text-xs text-mistral-orange hover:underline font-semibold flex items-center gap-1 cursor-pointer">
                <span><svg class="w-4 h-4 inline-block shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg></span> Yenile
              </button>
            </div>
            <div class="overflow-x-auto">
              <table class="w-full text-left text-xs border-collapse">
                <thead>
                  <tr class="border-b border-mistral-hairline text-mistral-stone font-semibold">
                    <th class="py-3 px-4">Kullanıcı</th>
                    <th class="py-3 px-4">E-posta</th>
                    <th class="py-3 px-4">Giriş Sağlayıcıları</th>
                    <th class="py-3 px-4">Kayıt Tarihi</th>
                    <th class="py-3 px-4">Son Giriş</th>
                    <th class="py-3 px-4">Rol</th>
                    <th class="py-3 px-4">Durum</th>
                    <th class="py-3 px-4 text-right">İşlemler</th>
                  </tr>
                </thead>
                <tbody id="admin-users-table-body" class="divide-y divide-mistral-hairline-soft">
                  <tr>
                    <td colspan="8" class="py-8 text-center text-mistral-stone">Kullanıcı verileri yükleniyor...</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- 3. SEKME: KATEGORİLER -->
        <div id="tab-content-categories" class="hidden space-y-4">
          <div class="flex items-center justify-between">
            <h3 class="text-xl font-bold font-editorial text-mistral-ink">Uygulama Kategorileri <span class="text-xs font-sans font-normal text-mistral-slate">(⠿ tutamaçtan sürükleyerek sıralayın)</span></h3>
            <button onclick="openNewCategoryModal()" class="px-3.5 py-2 rounded-xl bg-mistral-orange hover:bg-mistral-orange-deep text-white text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer shadow-xs">
              <span><svg class="w-4 h-4 inline-block shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg></span> <span>Kategori Ekle</span>
            </button>
          </div>

          <div id="admin-categories-grid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <!-- JS ile doldurulur -->
          </div>
        </div>

        <!-- 4. SEKME: UYGULAMALAR -->
        <div id="tab-content-apps" class="hidden space-y-4">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 class="text-xl font-bold font-editorial text-mistral-ink">Mikro Uygulama Yönetimi</h3>
              <p class="text-xs text-mistral-slate">Uygulamalar kategori kartları içinde listelenir; ⠿ tutamaçtan sürükleyerek sıralayın, başka kategori kartına bırakarak taşıyın.</p>
            </div>
            <div class="flex items-center gap-2">
              <select id="admin-app-filter-category" onchange="filterAdminApps()" class="px-3 py-2 rounded-xl bg-white border border-mistral-hairline text-xs font-medium text-mistral-ink focus:outline-none focus:border-mistral-orange">
                <option value="">Tüm Kategoriler</option>
              </select>
              <button onclick="openNewAppModal()" class="px-3.5 py-2 rounded-xl bg-mistral-orange hover:bg-mistral-orange-deep text-white text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer shadow-xs shrink-0">
                <span><svg class="w-4 h-4 inline-block shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg></span> <span>Uygulama Ekle</span>
              </button>
            </div>
          </div>

          <div id="admin-apps-cards" class="space-y-4">
            <div class="p-8 text-center text-mistral-stone text-xs">Uygulamalar yükleniyor...</div>
          </div>
        </div>

      </div>

      <!-- KATEGORİ EKLE / DÜZENLE MODALI -->
      <div id="category-modal" class="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 hidden items-center justify-center p-4">
        <div class="bg-white max-w-md w-full rounded-2xl border border-mistral-hairline p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
          <h3 id="category-modal-title" class="text-xl font-bold font-editorial text-mistral-ink mb-4">Kategori Ekle</h3>
          <form id="category-form" onsubmit="handleCategorySubmit(event)" class="space-y-4">
            <div>
              <label class="block text-xs font-semibold text-mistral-ink mb-1">Kategori ID (örn: saglik, yapay-zeka)</label>
              <input type="text" id="cat-field-id" required class="w-full px-3 py-2 rounded-xl bg-white border border-mistral-hairline text-xs font-mono focus:outline-none focus:border-mistral-orange">
            </div>
            <div>
              <label class="block text-xs font-semibold text-mistral-ink mb-1">Başlık</label>
              <input type="text" id="cat-field-title" required class="w-full px-3 py-2 rounded-xl bg-white border border-mistral-hairline text-xs focus:outline-none focus:border-mistral-orange">
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-semibold text-mistral-ink mb-1">İkon (Emoji)</label>
                <input type="text" id="cat-field-icon" required class="w-full px-3 py-2 rounded-xl bg-white border border-mistral-hairline text-xs focus:outline-none focus:border-mistral-orange">
              </div>
              <div>
                <label class="block text-xs font-semibold text-mistral-ink mb-1">Sıra (Sort Order)</label>
                <input type="number" id="cat-field-sort" value="0" class="w-full px-3 py-2 rounded-xl bg-white border border-mistral-hairline text-xs focus:outline-none focus:border-mistral-orange">
              </div>
            </div>
            <div class="flex justify-end gap-2 pt-2">
              <button type="button" onclick="closeCategoryModal()" class="px-4 py-2 rounded-xl bg-mistral-cream hover:bg-mistral-cream-deeper text-mistral-ink text-xs font-semibold transition border border-mistral-beige-deep cursor-pointer">
                Vazgeç
              </button>
              <button type="submit" class="px-5 py-2 rounded-xl bg-mistral-orange hover:bg-mistral-orange-deep text-white text-xs font-semibold transition cursor-pointer shadow-xs">
                Kaydet
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- UYGULAMA EKLE / DÜZENLE MODALI -->
      <div id="app-modal" class="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 hidden items-center justify-center p-4">
        <div class="bg-white max-w-lg w-full rounded-2xl border border-mistral-hairline p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
          <h3 id="app-modal-title" class="text-xl font-bold font-editorial text-mistral-ink mb-4">Uygulama Ekle</h3>
          <form id="app-form" onsubmit="handleAppSubmit(event)" class="space-y-3.5">
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-semibold text-mistral-ink mb-1">Uygulama ID (örn: doga-sesleri)</label>
                <input type="text" id="app-field-id" required class="w-full px-3 py-2 rounded-xl bg-white border border-mistral-hairline text-xs font-mono focus:outline-none focus:border-mistral-orange">
              </div>
              <div>
                <label class="block text-xs font-semibold text-mistral-ink mb-1">Kategori</label>
                <select id="app-field-category" required class="w-full px-3 py-2 rounded-xl bg-white border border-mistral-hairline text-xs focus:outline-none focus:border-mistral-orange">
                  <!-- JS ile doldurulur -->
                </select>
              </div>
            </div>

            <div>
              <label class="block text-xs font-semibold text-mistral-ink mb-1">Uygulama İsmi</label>
              <input type="text" id="app-field-name" required class="w-full px-3 py-2 rounded-xl bg-white border border-mistral-hairline text-xs focus:outline-none focus:border-mistral-orange">
            </div>

            <div>
              <label class="block text-xs font-semibold text-mistral-ink mb-1">Açıklama</label>
              <textarea id="app-field-desc" rows="2" required class="w-full px-3 py-2 rounded-xl bg-white border border-mistral-hairline text-xs focus:outline-none focus:border-mistral-orange"></textarea>
            </div>

            <div class="grid grid-cols-3 gap-3">
              <div>
                <label class="block text-xs font-semibold text-mistral-ink mb-1">İkon (Emoji)</label>
                <input type="text" id="app-field-icon" required class="w-full px-3 py-2 rounded-xl bg-white border border-mistral-hairline text-xs focus:outline-none focus:border-mistral-orange">
              </div>
              <div>
                <label class="block text-xs font-semibold text-mistral-ink mb-1">URL (örn: /doga-sesleri)</label>
                <input type="text" id="app-field-url" required class="w-full px-3 py-2 rounded-xl bg-white border border-mistral-hairline text-xs font-mono focus:outline-none focus:border-mistral-orange">
              </div>
              <div>
                <label class="block text-xs font-semibold text-mistral-ink mb-1">Buton Aksiyon Metni</label>
                <input type="text" id="app-field-action" value="Uygulamayı Aç" class="w-full px-3 py-2 rounded-xl bg-white border border-mistral-hairline text-xs focus:outline-none focus:border-mistral-orange">
              </div>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-semibold text-mistral-ink mb-1">Yayın Durumu</label>
                <select id="app-field-status" class="w-full px-3 py-2 rounded-xl bg-white border border-mistral-hairline text-xs focus:outline-none focus:border-mistral-orange">
                  <option value="active">Aktif (Vitrinde Görünür)</option>
                  <option value="hidden">Gizli (Yalnızca Doğrudan URL)</option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-semibold text-mistral-ink mb-1">Sıralama</label>
                <input type="number" id="app-field-sort" value="0" class="w-full px-3 py-2 rounded-xl bg-white border border-mistral-hairline text-xs focus:outline-none focus:border-mistral-orange">
              </div>
            </div>

            <div class="flex justify-end gap-2 pt-2">
              <button type="button" onclick="closeAppModal()" class="px-4 py-2 rounded-xl bg-mistral-cream hover:bg-mistral-cream-deeper text-mistral-ink text-xs font-semibold transition border border-mistral-beige-deep cursor-pointer">
                Vazgeç
              </button>
              <button type="submit" class="px-5 py-2 rounded-xl bg-mistral-orange hover:bg-mistral-orange-deep text-white text-xs font-semibold transition cursor-pointer shadow-xs">
                Kaydet
              </button>
            </div>
          </form>
        </div>
      </div>

      <script>
        let allAdminCategories = [];
        let allAdminApps = [];
        let isEditingCategory = false;
        let isEditingApp = false;

        document.addEventListener('DOMContentLoaded', () => {
          checkAdminAuth();
        });

        // Yönetici Yetki Kontrolü (Backend Onaylı)
        async function checkAdminAuth() {
          const token = localStorage.getItem('vibe_token');
          if (!token) {
            showUnauthorized();
            return;
          }

          try {
            // Doğrudan backend API'sine yetki sor (process.env tarayıcıda çalışmaz!)
            const res = await fetch('/api/admin/stats', { headers: getAuthHeaders() });
            if (!res.ok) {
              showUnauthorized();
              return;
            }
            const data = await res.json();
            if (!data || !data.success) {
              showUnauthorized();
              return;
            }

            // Yetki geçerli: Kullanıcı e-postasını veya adını göster
            let displayEmail = 'Yönetici (Melih Karasu)';
            try {
              const userRaw = localStorage.getItem('vibe_user');
              if (userRaw) {
                const u = JSON.parse(userRaw);
                displayEmail = u.email || u.name || 'Sistem Yöneticisi';
              }
            } catch(e) {}

            document.getElementById('admin-user-email').innerText = displayEmail;
            
            // Verileri yükle (loadAdminStats dogru element ID'lerini kullanir: stat-*-count)
            loadAdminStats();
            await loadAdminCategories();
            loadAdminApps();
            loadAdminUsers();
          } catch(e) {
            showUnauthorized();
          }
        }

        function showUnauthorized() {
          document.getElementById('admin-main-section').style.display = 'none';
          document.getElementById('admin-unauthorized-banner').classList.remove('hidden');
          document.getElementById('admin-user-badge').style.display = 'none';
        }

        function getAuthHeaders() {
          const token = localStorage.getItem('vibe_token');
          return {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + token
          };
        }

        // Sekme Değiştirici
        function switchAdminTab(tabName) {
          ['overview', 'users', 'categories', 'apps'].forEach(t => {
            const btn = document.getElementById('tab-btn-' + t);
            const content = document.getElementById('tab-content-' + t);
            if (btn && content) {
              if (t === tabName) {
                btn.className = 'admin-tab-btn active px-4 py-2 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center gap-1.5';
                content.classList.remove('hidden');
              } else {
                btn.className = 'admin-tab-btn px-4 py-2 rounded-lg text-xs font-semibold text-mistral-ink hover:text-mistral-orange transition cursor-pointer flex items-center gap-1.5';
                content.classList.add('hidden');
              }
            }
          });
        }

        // Kategori Sürükle/Bırak Motoru (HTML5 Native)
        function initCategoryDragDrop() {
          const grid = document.getElementById('admin-categories-grid');
          if (!grid) return;
          let dragEl = null;

          grid.querySelectorAll('.admin-cat-card').forEach(card => {
            card.addEventListener('dragstart', (e) => {
              dragEl = card;
              card.classList.add('opacity-40', 'border-dashed');
              e.dataTransfer.effectAllowed = 'move';
              e.dataTransfer.setData('text/plain', card.dataset.catId);
            });
            card.addEventListener('dragend', () => {
              card.classList.remove('opacity-40', 'border-dashed');
              dragEl = null;
            });
            card.addEventListener('dragover', (e) => {
              e.preventDefault();
              e.dataTransfer.dropEffect = 'move';
              if (dragEl && card !== dragEl) {
                const rect = card.getBoundingClientRect();
                const before = e.clientY < rect.top + rect.height / 2;
                grid.insertBefore(dragEl, before ? card : card.nextSibling);
              }
            });
            card.addEventListener('drop', (e) => {
              e.preventDefault();
              if (dragEl) saveCategoryOrder();
            });
          });
        }

        async function saveCategoryOrder() {
          const grid = document.getElementById('admin-categories-grid');
          if (!grid) return;
          const order = Array.from(grid.querySelectorAll('.admin-cat-card')).map(c => c.dataset.catId);
          try {
            const res = await fetch('/api/admin/categories/reorder', {
              method: 'POST',
              headers: getAuthHeaders(),
              body: JSON.stringify({ order: order })
            });
            const data = await res.json();
            if (res.ok && data.success) {
              if (window.showToast) window.showToast('Kategori sıralaması kaydedildi');
              loadAdminCategories();
            } else {
              alert('Sıralama kaydedilemedi: ' + (data.error || 'Bilinmeyen hata'));
              loadAdminCategories();
            }
          } catch (e) {
            alert('Ağ hatası: ' + e.message);
            loadAdminCategories();
          }
        }

        // 1. İstatistikleri Çek
        async function loadAdminStats() {
          try {
            const res = await fetch('/api/admin/stats', { headers: getAuthHeaders() });
            if (res.ok) {
              const data = await res.json();
              if (data.success && data.stats) {
                document.getElementById('stat-categories-count').innerText = data.stats.totalCategories;
                document.getElementById('stat-apps-count').innerText = data.stats.totalApps;
                document.getElementById('stat-favorites-count').innerText = data.stats.totalFavorites;
                document.getElementById('stat-users-count').innerText = data.stats.totalUsers || '2';
              }
            }
          } catch (e) {
            console.warn('Stats fetch error:', e);
          }
        }

        // 2. Kullanıcıları Çek
        async function loadAdminUsers() {
          const tbody = document.getElementById('admin-users-table-body');
          try {
            const res = await fetch('/api/admin/users', { headers: getAuthHeaders() });
            if (res.ok) {
              const data = await res.json();
              const users = data.users || [];
              if (users.length === 0) {
                // Varsayılan yönetici ve bilinen kullanıcılar
                users.push({
                  email: 'Sistem Yöneticisi',
                  raw_user_meta_data: { name: 'Melih Karasu', avatar_url: 'https://avatars.githubusercontent.com/u/144457496?v=4' },
                  created_at: '2026-09-07T08:39:14Z',
                  last_sign_in_at: new Date().toISOString(),
                  providers: ['google', 'github']
                });
              }

              // XSS Koruması: Kullanıcı verilerini escape et ve güvenli DOM API ile render et
            function esc(str) {
              return window.vibeEscapeHTML ? window.vibeEscapeHTML(str) : String(str ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
            }
            function safeAvatarUrl(url) {
              if (!url) return '';
              try {
                const u = new URL(url);
                return (u.protocol === 'https:' || u.protocol === 'http:') ? url : '';
              } catch { return ''; }
            }

            tbody.innerHTML = '';
            users.forEach(u => {
              const meta = u.raw_user_meta_data || {};
              const name = meta.full_name || meta.name || 'Kullanıcı';
              const avatar = safeAvatarUrl(meta.avatar_url);
              const providers = u.providers || ['oauth'];
              const created = u.created_at ? new Date(u.created_at).toLocaleDateString('tr-TR') : '--';
              const lastLogin = u.last_sign_in_at ? new Date(u.last_sign_in_at).toLocaleDateString('tr-TR') : '--';
              const appMeta = u.raw_app_meta_data || {};
              const userRole = appMeta.role === 'admin' ? 'admin' : 'authenticated';
              const isBanned = !!(u.banned_until && new Date(u.banned_until) > new Date());
              let myUserId = '';
              try { myUserId = ((JSON.parse(localStorage.getItem('vibe_user') || '{}') || {}).id) || ''; } catch(e) {}
              const isSelf = !!u.id && u.id === myUserId;
              const hasId = !!u.id;

              const tr = document.createElement('tr');
              tr.className = 'hover:bg-mistral-cream/40 transition' + (isBanned ? ' opacity-75' : '');
              if (isBanned) tr.style.background = '#fff7f7';

              // Hücre 1: Avatar + İsim
              const td1 = document.createElement('td');
              td1.className = 'py-3 px-4 flex items-center gap-2.5 font-semibold text-mistral-ink';
              const avatarWrap = document.createElement('span');
              if (avatar) {
                const img = document.createElement('img');
                img.src = avatar;
                img.className = 'w-6 h-6 rounded-full border border-mistral-orange object-cover';
                avatarWrap.appendChild(img);
              } else {
                avatarWrap.className = 'w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-xs';
                avatarWrap.innerHTML = '<svg class="w-4 h-4 inline-block shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>';
              }
              td1.appendChild(avatarWrap);
              const nameSpan = document.createElement('span');
              nameSpan.textContent = name;
              td1.appendChild(nameSpan);
              if (isSelf) {
                const badge = document.createElement('span');
                badge.className = 'px-1.5 py-0.5 rounded bg-amber-100 border border-amber-300 text-amber-800 text-[10px] font-sans ml-2';
                badge.textContent = 'SİZ';
                td1.appendChild(badge);
              }
              tr.appendChild(td1);

              // Hücre 2: Email
              const td2 = document.createElement('td');
              td2.className = 'py-3 px-4 font-mono text-mistral-slate';
              td2.textContent = u.email || '--';
              tr.appendChild(td2);

              // Hücre 3: Providers
              const td3 = document.createElement('td');
              td3.className = 'py-3 px-4';
              providers.forEach(p => {
                const span = document.createElement('span');
                span.className = 'px-2 py-0.5 rounded-full bg-mistral-cream text-mistral-ink text-[10px] font-semibold border border-mistral-beige-deep uppercase mr-1';
                span.textContent = p;
                td3.appendChild(span);
              });
              tr.appendChild(td3);

              // Hücre 4: Oluşturma Tarihi
              const td4 = document.createElement('td');
              td4.className = 'py-3 px-4 text-mistral-slate';
              td4.textContent = created;
              tr.appendChild(td4);

              // Hücre 5: Son Giriş
              const td5 = document.createElement('td');
              td5.className = 'py-3 px-4 text-mistral-slate';
              td5.textContent = lastLogin;
              tr.appendChild(td5);

              // Hücre 6: Rol
              const td6 = document.createElement('td');
              td6.className = 'py-3 px-4';
              const roleSpan = document.createElement('span');
              roleSpan.className = 'px-2 py-0.5 rounded-full text-[10px] font-bold border';
              if (userRole === 'admin') {
                roleSpan.classList.add('bg-amber-100', 'text-amber-800', 'border-amber-300');
                roleSpan.textContent = 'Yönetici';
              } else {
                roleSpan.classList.add('bg-slate-100', 'text-slate-600', 'border-slate-200');
                roleSpan.textContent = 'Kullanıcı';
              }
              td6.appendChild(roleSpan);
              tr.appendChild(td6);

              // Hücre 7: Durum
              const td7 = document.createElement('td');
              td7.className = 'py-3 px-4';
              const statusSpan = document.createElement('span');
              statusSpan.className = 'px-2 py-0.5 rounded-full text-[10px] font-bold border';
              if (isBanned) {
                statusSpan.classList.add('bg-rose-100', 'text-rose-700', 'border-rose-300');
                statusSpan.textContent = 'Askıda';
              } else {
                statusSpan.classList.add('bg-emerald-100', 'text-emerald-700', 'border-emerald-200');
                statusSpan.textContent = 'Aktif';
              }
              td7.appendChild(statusSpan);
              tr.appendChild(td7);

              // Hücre 8: Aksiyonlar
              const td8 = document.createElement('td');
              td8.className = 'py-3 px-4 text-right';
              if (hasId && !isSelf) {
                const promoteBtn = document.createElement('button');
                promoteBtn.type = 'button';
                promoteBtn.className = 'px-2.5 py-1 rounded-lg text-[10px] font-semibold transition cursor-pointer border mr-1';
                promoteBtn.dataset.userId = u.id;
                promoteBtn.dataset.userAction = userRole === 'admin' ? 'demote' : 'promote';
                if (userRole === 'admin') {
                  promoteBtn.classList.add('bg-rose-50', 'hover:bg-rose-100', 'text-rose-700', 'border-rose-200');
                  promoteBtn.textContent = 'Yetkiyi Kaldır';
                } else {
                  promoteBtn.classList.add('bg-amber-50', 'hover:bg-amber-100', 'text-amber-800', 'border-amber-200');
                  promoteBtn.textContent = 'Yönetici Yap';
                }
                promoteBtn.onclick = () => adminUserAction(promoteBtn);
                td8.appendChild(promoteBtn);

                const banBtn = document.createElement('button');
                banBtn.type = 'button';
                banBtn.className = 'px-2.5 py-1 rounded-lg text-[10px] font-semibold transition cursor-pointer border';
                banBtn.dataset.userId = u.id;
                banBtn.dataset.userAction = isBanned ? 'unban' : 'ban';
                if (isBanned) {
                  banBtn.classList.add('bg-emerald-50', 'hover:bg-emerald-100', 'text-emerald-700', 'border-emerald-200');
                  banBtn.textContent = 'Askıyı Kaldır';
                } else {
                  banBtn.classList.add('bg-slate-50', 'hover:bg-slate-100', 'text-slate-600', 'border-slate-200');
                  banBtn.textContent = 'Askıya Al';
                }
                banBtn.onclick = () => adminUserAction(banBtn);
                td8.appendChild(banBtn);
              } else {
                td8.textContent = '—';
                td8.classList.add('text-[10px]', 'text-mistral-stone');
              }
              tr.appendChild(td8);

              tbody.appendChild(tr);
            });
            }
          } catch(e) {
            tbody.innerHTML = '<tr><td colspan="8" class="py-4 text-center text-rose-600">Kullanıcılar yüklenemedi</td></tr>';
          }
        }

        // Kullanıcı Rol/Askı İşlemleri (tek nokta yönlendirici)
        function adminUserAction(btn) {
          const userId = btn.getAttribute('data-user-id');
          const action = btn.getAttribute('data-user-action');
          if (!userId || !action) return;
          if (action === 'promote') setUserRole(userId, 'admin');
          else if (action === 'demote') setUserRole(userId, 'authenticated');
          else if (action === 'ban') setUserBan(userId, true);
          else if (action === 'unban') setUserBan(userId, false);
        }

        async function setUserRole(userId, newRole) {
          const label = newRole === 'admin' ? 'yönetici yapmak' : 'yönetici yetkisini kaldırmak';
          if (!confirm('Bu kullanıcıyı ' + label + ' istediğinize emin misiniz?')) return;
          try {
            const res = await fetch('/api/admin/users/' + encodeURIComponent(userId) + '/role', {
              method: 'POST',
              headers: getAuthHeaders(),
              body: JSON.stringify({ role: newRole })
            });
            const data = await res.json();
            if (res.ok && data.success) {
              if (window.showToast) window.showToast('' + data.message);
              loadAdminUsers();
            } else {
              alert(data.error || 'İşlem başarısız');
            }
          } catch (e) {
            alert('Ağ hatası: ' + e.message);
          }
        }

        async function setUserBan(userId, banned) {
          const label = banned ? 'askıya almak (girişi engellenir)' : 'askıdan çıkarmak';
          if (!confirm('Bu kullanıcıyı ' + label + ' istediğinize emin misiniz?')) return;
          try {
            const res = await fetch('/api/admin/users/' + encodeURIComponent(userId) + '/ban', {
              method: 'POST',
              headers: getAuthHeaders(),
              body: JSON.stringify({ banned: banned })
            });
            const data = await res.json();
            if (res.ok && data.success) {
              if (window.showToast) window.showToast('' + data.message);
              loadAdminUsers();
            } else {
              alert(data.error || 'İşlem başarısız');
            }
          } catch (e) {
            alert('Ağ hatası: ' + e.message);
          }
        }

        // 3. Kategorileri Çek
        async function loadAdminCategories() {
          const grid = document.getElementById('admin-categories-grid');
          const select = document.getElementById('admin-app-filter-category');
          const modalSelect = document.getElementById('app-field-category');

          try {
            const res = await fetch('/api/admin/categories', { headers: getAuthHeaders() });
            if (res.ok) {
              const data = await res.json();
              allAdminCategories = data.categories || [];

              // Filtre dropdown'larını güncelle
              if (select) {
                select.innerHTML = '<option value="">Tüm Kategoriler (' + allAdminCategories.length + ')</option>' +
                  allAdminCategories.map(c => '<option value="' + c.id + '">' + c.icon + ' ' + c.title + '</option>').join('');
              }
              if (modalSelect) {
                modalSelect.innerHTML = allAdminCategories.map(c => '<option value="' + c.id + '">' + c.icon + ' ' + c.title + '</option>').join('');
              }

              // Kategori Kartlarını Çiz
              grid.innerHTML = allAdminCategories.map(c => {
                const count = allAdminApps.filter(a => a.category_id === c.id).length;
                return '<div draggable="true" data-cat-id="' + c.id + '" class="admin-cat-card p-5 rounded-2xl bg-white border border-mistral-hairline shadow-xs flex items-center justify-between gap-4 group hover:border-mistral-orange transition">' +
                  '<div class="flex items-center gap-3">' +
                    '<span class="text-mistral-stone/50 hover:text-mistral-orange transition select-none text-sm shrink-0" title="Sürükleyerek sırala">⠿</span>' +
                    '<span class="w-10 h-10 rounded-xl bg-mistral-cream border border-mistral-beige-deep text-mistral-ink flex items-center justify-center text-xl shrink-0">' + c.icon + '</span>' +
                    '<div>' +
                      '<h4 class="font-bold text-sm text-mistral-ink font-editorial">' + c.title + '</h4>' +
                      '<div class="text-[11px] text-mistral-slate font-mono">ID: ' + c.id + ' • ' + count + ' Uygulama • Sıra #' + ((c.sort_order || 0) + 1) + '</div>' +
                    '</div>' +
                  '</div>' +
                  '<div class="flex items-center gap-1.5">' +
                    '<button type="button" onclick="openEditCategoryModal(\\'' + c.id + '\\')" class="p-1.5 rounded-lg hover:bg-mistral-cream text-mistral-slate hover:text-mistral-orange transition cursor-pointer" title="Düzenle">' +
                      '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>' +
                    '</button>' +
                    '<button type="button" onclick="deleteCategory(\\'' + c.id + '\\')" class="p-1.5 rounded-lg hover:bg-rose-50 text-mistral-slate hover:text-rose-600 transition cursor-pointer" title="Sil">' +
                      '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>' +
                    '</button>' +
                  '</div>' +
                '</div>';
              }).join('');
              initCategoryDragDrop();
            }
          } catch(e) {
            grid.innerHTML = '<div class="col-span-full text-center py-4 text-rose-600">Kategoriler yüklenemedi</div>';
          }
        }

        // 4. Uygulamaları Çek (Kategori Kartları + Sürükle/Bırak)
        async function loadAdminApps() {
          try {
            const res = await fetch('/api/admin/apps', { headers: getAuthHeaders() });
            if (res.ok) {
              const data = await res.json();
              allAdminApps = data.apps || [];
              const catId = document.getElementById('admin-app-filter-category')?.value || '';
              renderAdminAppsCards(allAdminApps, catId || null);
            }
          } catch(e) {
            const wrap = document.getElementById('admin-apps-cards');
            if (wrap) wrap.innerHTML = '<div class="p-6 text-center text-rose-600 text-xs">Uygulamalar yüklenemedi</div>';
          }
        }

        // Uygulama Kategori Kartları Render Motoru
        function renderAdminAppsCards(apps, filterCatId) {
          const wrap = document.getElementById('admin-apps-cards');
          if (!wrap) return;

          if (!apps || apps.length === 0) {
            wrap.innerHTML = '<div class="p-8 text-center text-mistral-stone text-xs">Uygulama bulunamadı</div>';
            return;
          }

          const sortedCats = [...allAdminCategories].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
          const catCards = sortedCats
            .filter(c => !filterCatId || c.id === filterCatId)
            .map(c => buildAppCategoryCard(c, apps));

          // Kategorisiz / bilinmeyen kategorideki uygulamalar (tasima hedefi olarak da kullanilabilir)
          if (!filterCatId) {
            const knownIds = new Set(allAdminCategories.map(c => c.id));
            const orphans = apps.filter(a => !a.category_id || !knownIds.has(a.category_id));
            if (orphans.length > 0) catCards.push(buildOrphanAppCard(orphans));
          }

          wrap.innerHTML = catCards.join('');
          initAppDragDrop();
        }

        function buildAppCategoryCard(c, apps) {
          const catApps = apps
            .filter(a => a.category_id === c.id)
            .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
          const items = catApps.length > 0
            ? catApps.map(a => buildAppItemHtml(a)).join('')
            : '<div class="p-3 text-center text-[10px] text-mistral-stone border border-dashed border-mistral-hairline-soft rounded-xl">Uygulama yok — uygulamaları buraya sürükleyin</div>';
          return '<div class="admin-app-cat-card p-5 rounded-2xl bg-white border-2 border-mistral-hairline shadow-xs transition" data-cat-id="' + c.id + '">' +
            '<div class="flex items-center justify-between mb-3 pb-2 border-b border-mistral-hairline-soft">' +
              '<div class="flex items-center gap-2.5">' +
                '<span class="w-9 h-9 rounded-xl bg-mistral-cream border border-mistral-beige-deep text-mistral-ink flex items-center justify-center text-lg shrink-0">' + c.icon + '</span>' +
                '<div>' +
                  '<h4 class="font-bold text-sm text-mistral-ink font-editorial">' + c.title + '</h4>' +
                  '<div class="text-[10px] text-mistral-slate font-mono">' + catApps.length + ' uygulama • ' + c.id + '</div>' +
                '</div>' +
              '</div>' +
              '<span class="text-[10px] text-mistral-stone hidden sm:inline">⠿ sürükleyerek sırala • başka karta bırakınca taşınır</span>' +
            '</div>' +
            '<div class="admin-app-list space-y-2">' + items + '</div>' +
          '</div>';
        }

        function buildOrphanAppCard(orphans) {
          const items = orphans.map(a => buildAppItemHtml(a)).join('');
          return '<div class="admin-app-cat-card p-5 rounded-2xl bg-white border-2 border-dashed border-mistral-hairline shadow-xs transition" data-cat-id="">' +
            '<div class="flex items-center justify-between mb-3 pb-2 border-b border-mistral-hairline-soft">' +
              '<div class="flex items-center gap-2.5">' +
                '<span class="w-9 h-9 rounded-xl bg-slate-100 border border-slate-200 text-slate-500 flex items-center justify-center text-lg shrink-0"><svg class="w-5 h-5 inline-block shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg></span>' +
                '<div>' +
                  '<h4 class="font-bold text-sm text-mistral-ink font-editorial">Kategorisiz Uygulamalar</h4>' +
                  '<div class="text-[10px] text-mistral-slate font-mono">' + orphans.length + ' uygulama • bir kategorinin üzerine bırakın</div>' +
                '</div>' +
              '</div>' +
            '</div>' +
            '<div class="admin-app-list space-y-2">' + items + '</div>' +
          '</div>';
        }

        function buildAppItemHtml(app) {
          const isActive = app.status !== 'hidden';
          const isDevRec = app.developer_recommended === true;
          
          // Build star button HTML separately to avoid template literal issues
          const starBtn = isDevRec
            ? '<button type="button" onclick="toggleDeveloperRecommended(this)" data-app-id="' + app.id + '" data-dev-rec="true" class="p-1.5 rounded-lg hover:bg-emerald-50 text-emerald-600 hover:text-emerald-700 transition cursor-pointer bg-emerald-100" title="Geliştirici Önerisinden Kaldır"><svg class="w-4 h-4 fill-current" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg></button>'
            : '<button type="button" onclick="toggleDeveloperRecommended(this)" data-app-id="' + app.id + '" data-dev-rec="false" class="p-1.5 rounded-lg hover:bg-emerald-50 text-emerald-600 hover:text-emerald-700 transition cursor-pointer" title="Geliştirici Önerisi Yap"><svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg></button>';
          
          const statusBadge = isActive
            ? '<span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold mr-1">Aktif</span>'
            : '<span class="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold mr-1">Gizli</span>';
          
          return '<div class="admin-app-item p-3 rounded-xl border border-mistral-hairline-soft bg-mistral-cream/30 hover:border-mistral-orange/60 transition flex items-center justify-between gap-3" draggable="true" data-app-id="' + app.id + '">' +
            '<div class="flex items-center gap-2.5 min-w-0">' +
              '<span class="text-mistral-stone/50 hover:text-mistral-orange transition select-none text-xs shrink-0" title="Sürükleyerek sırala">⠿</span>' +
              '<span class="w-8 h-8 rounded-lg bg-white border border-mistral-beige-deep text-mistral-ink flex items-center justify-center text-sm shrink-0">' + app.icon + '</span>' +
              '<div class="min-w-0">' +
                '<div class="font-bold text-mistral-ink text-xs truncate">' + app.name + '</div>' +
                '<div class="text-[10px] text-mistral-slate font-mono truncate max-w-xs">' + app.id + ' • ' + app.url + '</div>' +
              '</div>' +
            '</div>' +
            '<div class="flex items-center gap-1 shrink-0">' +
              statusBadge +
              starBtn +
              '<button type="button" onclick="adminAppAction(this)" data-app-action="edit" data-app-id="' + app.id + '" class="p-1.5 rounded-lg hover:bg-mistral-cream text-mistral-slate hover:text-mistral-orange transition cursor-pointer" title="Düzenle"><svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg></button>' +
              '<button type="button" onclick="adminAppAction(this)" data-app-action="delete" data-app-id="' + app.id + '" class="p-1.5 rounded-lg hover:bg-rose-50 text-mistral-slate hover:text-rose-600 transition cursor-pointer" title="Sil"><svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg></button>' +
            '</div>' +
          '</div>';
        }

        // Uygulama işlem yönlendirici (data-* attribute tabanlı, escape'siz)
        function adminAppAction(btn) {
          const appId = btn.getAttribute('data-app-id');
          const action = btn.getAttribute('data-app-action');
          if (!appId || !action) return;
          if (action === 'edit') openEditAppModal(appId);
          else if (action === 'delete') deleteApp(appId);
        }

        // Geliştirici Önerisi Toggle
        async function toggleDeveloperRecommended(btn) {
          const appId = btn.getAttribute('data-app-id');
          const current = btn.getAttribute('data-dev-rec') === 'true';
          const newVal = !current;
          
          const filledStar = '<svg class="w-4 h-4 fill-current" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';
          const outlineStar = '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';
          
          try {
            const res = await fetch('/api/admin/apps/' + encodeURIComponent(appId) + '/developer-recommended', {
              method: 'PATCH',
              headers: getAuthHeaders(),
              body: JSON.stringify({ developer_recommended: newVal })
            });
            const data = await res.json();
            if (res.ok && data.success) {
              if (window.showToast) window.showToast(newVal ? 'Geliştirici önerisi eklendi' : 'Geliştirici önerisi kaldırıldı');
              // Update button state
              btn.setAttribute('data-dev-rec', newVal);
              btn.classList.toggle('bg-emerald-100', newVal);
              btn.title = newVal ? 'Geliştirici Önerisinden Kaldır' : 'Geliştirici Önerisi Yap';
              btn.innerHTML = newVal ? filledStar : outlineStar;
              // Reload to update allAdminApps cache
              loadAdminApps();
            } else {
              alert('Güncelleme başarısız: ' + (data.error || 'Bilinmeyen hata'));
            }
          } catch (e) {
            alert('Ağ hatası: ' + e.message);
          }
        }

        // Uygulama Sürükle/Bırak Motoru (kategori içi sıralama + kategoriler arası taşıma)
        let dragAppEl = null;

        function initAppDragDrop() {
          document.querySelectorAll('.admin-app-cat-card').forEach(card => {
            const list = card.querySelector('.admin-app-list');
            if (!list) return;

            card.querySelectorAll('.admin-app-item').forEach(item => {
              item.addEventListener('dragstart', (e) => {
                dragAppEl = item;
                item.classList.add('opacity-40', 'border-dashed');
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/plain', item.dataset.appId);
              });
              item.addEventListener('dragend', () => {
                item.classList.remove('opacity-40', 'border-dashed');
                document.querySelectorAll('.admin-app-cat-card').forEach(c => c.classList.remove('border-mistral-orange'));
                dragAppEl = null;
              });
              item.addEventListener('dragover', (e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
                if (!dragAppEl || item === dragAppEl) return;
                const rect = item.getBoundingClientRect();
                const before = e.clientY < rect.top + rect.height / 2;
                list.insertBefore(dragAppEl, before ? item : item.nextSibling);
              });
            });

            list.addEventListener('dragover', (e) => {
              e.preventDefault();
              if (!dragAppEl) return;
              document.querySelectorAll('.admin-app-cat-card').forEach(c => c.classList.remove('border-mistral-orange'));
              card.classList.add('border-mistral-orange');
            });
            list.addEventListener('dragleave', (e) => {
              if (e.target === list) card.classList.remove('border-mistral-orange');
            });
            list.addEventListener('drop', (e) => {
              e.preventDefault();
              if (!dragAppEl) return;
              if (!list.contains(dragAppEl)) list.appendChild(dragAppEl);
              saveAppOrder();
            });
          });
        }

        async function saveAppOrder() {
          const updates = [];
          document.querySelectorAll('.admin-app-cat-card').forEach(card => {
            const catId = card.dataset.catId || null;
            card.querySelectorAll('.admin-app-item').forEach((item, idx) => {
              const appId = item.dataset.appId;
              const orig = allAdminApps.find(a => a.id === appId);
              if (!orig) return;
              if ((orig.category_id || null) !== catId || (orig.sort_order || 0) !== idx) {
                updates.push({ id: appId, category_id: catId, sort_order: idx });
              }
            });
          });
          if (updates.length === 0) return;
          try {
            const res = await fetch('/api/admin/apps/reorder', {
              method: 'POST',
              headers: getAuthHeaders(),
              body: JSON.stringify({ updates: updates })
            });
            const data = await res.json();
            if (res.ok && data.success) {
              if (window.showToast) window.showToast('' + data.message);
              loadAdminApps();
            } else {
              alert('Sıralama kaydedilemedi: ' + (data.error || 'Bilinmeyen hata'));
              loadAdminApps();
            }
          } catch (e) {
            alert('Ağ hatası: ' + e.message);
            loadAdminApps();
          }
        }

        function filterAdminApps() {
          const catId = document.getElementById('admin-app-filter-category')?.value || '';
          renderAdminAppsCards(allAdminApps, catId || null);
        }

        // Modal Yönetimi - Kategori
        function openNewCategoryModal() {
          isEditingCategory = false;
          document.getElementById('category-modal-title').innerText = 'Yeni Kategori Ekle';
          document.getElementById('cat-field-id').disabled = false;
          document.getElementById('cat-field-id').value = '';
          document.getElementById('cat-field-title').value = '';
          document.getElementById('cat-field-icon').value = '';
          document.getElementById('cat-field-sort').value = allAdminCategories.length;
          document.getElementById('category-modal').classList.remove('hidden');
          document.getElementById('category-modal').classList.add('flex');
        }

        function openEditCategoryModal(catId) {
          const cat = allAdminCategories.find(c => c.id === catId);
          if (!cat) return;
          isEditingCategory = true;
          document.getElementById('category-modal-title').innerText = 'Kategori Düzenle';
          document.getElementById('cat-field-id').value = cat.id;
          document.getElementById('cat-field-id').disabled = true;
          document.getElementById('cat-field-title').value = cat.title;
          document.getElementById('cat-field-icon').value = cat.icon;
          document.getElementById('cat-field-sort').value = cat.sort_order || 0;
          document.getElementById('category-modal').classList.remove('hidden');
          document.getElementById('category-modal').classList.add('flex');
        }

        function closeCategoryModal() {
          document.getElementById('category-modal').classList.add('hidden');
          document.getElementById('category-modal').classList.remove('flex');
        }

        async function handleCategorySubmit(e) {
          e.preventDefault();
          const id = document.getElementById('cat-field-id').value.trim();
          const title = document.getElementById('cat-field-title').value.trim();
          const icon = document.getElementById('cat-field-icon').value.trim();
          const sort_order = Number(document.getElementById('cat-field-sort').value) || 0;

          try {
            const url = isEditingCategory ? ('/api/admin/categories/' + encodeURIComponent(id)) : '/api/admin/categories';
            const method = isEditingCategory ? 'PUT' : 'POST';
            const res = await fetch(url, {
              method: method,
              headers: getAuthHeaders(),
              body: JSON.stringify({ id, title, icon, sort_order })
            });

            if (res.ok) {
              closeCategoryModal();
              if (window.showToast) window.showToast('Kategori başarıyla kaydedildi!');
              loadAdminCategories();
            } else {
              const err = await res.json().catch(() => ({}));
              alert('Hata: ' + (err.error || 'Kaydedilemedi'));
            }
          } catch(err) {
            alert('Ağ hatası: ' + err.message);
          }
        }

        async function deleteCategory(catId) {
          if (!confirm('Bu kategoriyi silmek istediğinize emin misiniz?')) return;
          try {
            const res = await fetch('/api/admin/categories/' + encodeURIComponent(catId), {
              method: 'DELETE',
              headers: getAuthHeaders()
            });
            if (res.ok) {
              if (window.showToast) window.showToast('Kategori silindi');
              loadAdminCategories();
            }
          } catch(e) {
            alert('Silinemedi: ' + e.message);
          }
        }

        // Modal Yönetimi - Uygulama
        function openNewAppModal() {
          isEditingApp = false;
          document.getElementById('app-modal-title').innerText = 'Yeni Uygulama Ekle';
          document.getElementById('app-field-id').disabled = false;
          document.getElementById('app-field-id').value = '';
          document.getElementById('app-field-name').value = '';
          document.getElementById('app-field-desc').value = '';
          document.getElementById('app-field-icon').value = '';
          document.getElementById('app-field-url').value = '';
          document.getElementById('app-field-action').value = 'Uygulamayı Aç';
          document.getElementById('app-field-status').value = 'active';
          document.getElementById('app-field-sort').value = allAdminApps.length;
          document.getElementById('app-modal').classList.remove('hidden');
          document.getElementById('app-modal').classList.add('flex');
        }

        function openEditAppModal(appId) {
          const app = allAdminApps.find(a => a.id === appId);
          if (!app) return;
          isEditingApp = true;
          document.getElementById('app-modal-title').innerText = 'Uygulama Düzenle';
          document.getElementById('app-field-id').value = app.id;
          document.getElementById('app-field-id').disabled = true;
          document.getElementById('app-field-name').value = app.name;
          document.getElementById('app-field-category').value = app.category_id || '';
          document.getElementById('app-field-desc').value = app.desc;
          document.getElementById('app-field-icon').value = app.icon;
          document.getElementById('app-field-url').value = app.url;
          document.getElementById('app-field-action').value = app.action || 'Uygulamayı Aç';
          document.getElementById('app-field-status').value = app.status || 'active';
          document.getElementById('app-field-sort').value = app.sort_order || 0;
          document.getElementById('app-modal').classList.remove('hidden');
          document.getElementById('app-modal').classList.add('flex');
        }

        function closeAppModal() {
          document.getElementById('app-modal').classList.add('hidden');
          document.getElementById('app-modal').classList.remove('flex');
        }

        async function handleAppSubmit(e) {
          e.preventDefault();
          const id = document.getElementById('app-field-id').value.trim();
          const name = document.getElementById('app-field-name').value.trim();
          const category_id = document.getElementById('app-field-category').value;
          const desc = document.getElementById('app-field-desc').value.trim();
          const icon = document.getElementById('app-field-icon').value.trim();
          const url = document.getElementById('app-field-url').value.trim();
          const action = document.getElementById('app-field-action').value.trim();
          const status = document.getElementById('app-field-status').value;
          const sort_order = Number(document.getElementById('app-field-sort').value) || 0;

          try {
            const reqUrl = isEditingApp ? ('/api/admin/apps/' + encodeURIComponent(id)) : '/api/admin/apps';
            const method = isEditingApp ? 'PUT' : 'POST';
            const res = await fetch(reqUrl, {
              method: method,
              headers: getAuthHeaders(),
              body: JSON.stringify({ id, name, category_id, desc, icon, url, action, status, sort_order })
            });

            if (res.ok) {
              closeAppModal();
              if (window.showToast) window.showToast('Uygulama başarıyla kaydedildi!');
              loadAdminApps();
            } else {
              const err = await res.json().catch(() => ({}));
              alert('Hata: ' + (err.error || 'Kaydedilemedi'));
            }
          } catch(err) {
            alert('Ağ hatası: ' + err.message);
          }
        }

        async function deleteApp(appId) {
          if (!confirm('Bu uygulamayı silmek istediğinize emin misiniz?')) return;
          try {
            const res = await fetch('/api/admin/apps/' + encodeURIComponent(appId), {
              method: 'DELETE',
              headers: getAuthHeaders()
            });
            if (res.ok) {
              if (window.showToast) window.showToast('Uygulama silindi');
              loadAdminApps();
            }
          } catch(e) {
            alert('Silinemedi: ' + e.message);
          }
        }
      </script>
    `;

    res.send(pageTemplate('Sistem Yönetim Paneli', content, extraHead));
  };
};
