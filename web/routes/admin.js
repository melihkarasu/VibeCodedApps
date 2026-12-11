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
      <div id="admin-main-section" hidden class="space-y-8">
        
        <!-- Sekme Butonları -->
        <div class="flex flex-wrap items-center gap-2 p-1.5 bg-mistral-cream rounded-xl border border-mistral-beige-deep max-w-fit">
          <button type="button" data-admin-action="switchTab" data-tab="overview" id="tab-btn-overview" class="admin-tab-btn active px-4 py-2 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center gap-1.5">
            <span><svg class="w-4 h-4 inline-block shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg></span> <span>Genel Bakış</span>
          </button>
          <button type="button" data-admin-action="switchTab" data-tab="users" id="tab-btn-users" class="admin-tab-btn px-4 py-2 rounded-lg text-xs font-semibold text-mistral-ink hover:text-mistral-orange transition cursor-pointer flex items-center gap-1.5">
            <span><svg class="w-4 h-4 inline-block shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></span> <span>Kullanıcılar</span>
          </button>
          <button type="button" data-admin-action="switchTab" data-tab="categories" id="tab-btn-categories" class="admin-tab-btn px-4 py-2 rounded-lg text-xs font-semibold text-mistral-ink hover:text-mistral-orange transition cursor-pointer flex items-center gap-1.5">
            <span><svg class="w-4 h-4 inline-block shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg></span> <span>Kategoriler</span>
          </button>
          <button type="button" data-admin-action="switchTab" data-tab="apps" id="tab-btn-apps" class="admin-tab-btn px-4 py-2 rounded-lg text-xs font-semibold text-mistral-ink hover:text-mistral-orange transition cursor-pointer flex items-center gap-1.5">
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
              <button type="button" data-admin-action="openNewAppModal" class="px-4 py-2.5 rounded-xl bg-mistral-orange hover:bg-mistral-orange-deep text-white text-xs font-semibold transition flex items-center gap-2 cursor-pointer shadow-xs">
                <span><svg class="w-4 h-4 inline-block shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg></span> <span>Yeni Uygulama Ekle</span>
              </button>
              <button type="button" data-admin-action="openNewCategoryModal" class="px-4 py-2.5 rounded-xl bg-white hover:bg-mistral-cream text-mistral-ink border border-mistral-hairline text-xs font-semibold transition flex items-center gap-2 cursor-pointer shadow-2xs">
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
              <button data-admin-action="loadAdminUsers" class="text-xs text-mistral-orange hover:underline font-semibold flex items-center gap-1 cursor-pointer">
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
            <button data-admin-action="openNewCategoryModal" class="px-3.5 py-2 rounded-xl bg-mistral-orange hover:bg-mistral-orange-deep text-white text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer shadow-xs">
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
              <select id="admin-app-filter-category" class="px-3 py-2 rounded-xl bg-white border border-mistral-hairline text-xs font-medium text-mistral-ink focus:outline-none focus:border-mistral-orange">
                <option value="">Tüm Kategoriler</option>
              </select>
              <button data-admin-action="openNewAppModal" class="px-3.5 py-2 rounded-xl bg-mistral-orange hover:bg-mistral-orange-deep text-white text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer shadow-xs shrink-0">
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
          <form id="category-form" class="space-y-4">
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
              <button type="button" data-admin-action="closeCategoryModal" class="px-4 py-2 rounded-xl bg-mistral-cream hover:bg-mistral-cream-deeper text-mistral-ink text-xs font-semibold transition border border-mistral-beige-deep cursor-pointer">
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
          <form id="app-form" class="space-y-3.5">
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
              <button type="button" data-admin-action="closeAppModal" class="px-4 py-2 rounded-xl bg-mistral-cream hover:bg-mistral-cream-deeper text-mistral-ink text-xs font-semibold transition border border-mistral-beige-deep cursor-pointer">
                Vazgeç
              </button>
              <button type="submit" class="px-5 py-2 rounded-xl bg-mistral-orange hover:bg-mistral-orange-deep text-white text-xs font-semibold transition cursor-pointer shadow-xs">
                Kaydet
              </button>
            </div>
          </form>
        </div>
      </div>

      <script data-cfasync="false" src="/static/js/admin-panel.js?v=20261211a"></script>
    `;

    res.send(pageTemplate('Sistem Yönetim Paneli', content, extraHead));
  };
};
