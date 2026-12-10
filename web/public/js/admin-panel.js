(() => {
  function escapePanelHtml(value) {
    const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    return String(value ?? '').replace(/[&<>"']/g, character => entities[character]);
  }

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
      const res = await fetch('/api/admin/check', { headers: getAuthHeaders() });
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

      document.getElementById('admin-main-section').hidden = false;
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
          document.getElementById('stat-users-count').innerText = data.stats.totalUsers ?? 0;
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
          tbody.replaceChildren();
          const cell = tbody.insertRow().insertCell();
          cell.colSpan = 8;
          cell.textContent = 'Kullanıcı bulunamadı';
          return;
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
            allAdminCategories.map(c => '<option value="' + escapePanelHtml(c.id) + '">' + escapePanelHtml(c.icon) + ' ' + escapePanelHtml(c.title) + '</option>').join('');
        }
        if (modalSelect) {
          modalSelect.innerHTML = allAdminCategories.map(c => '<option value="' + escapePanelHtml(c.id) + '">' + escapePanelHtml(c.icon) + ' ' + escapePanelHtml(c.title) + '</option>').join('');
        }

        // Kategori Kartlarını Çiz
        grid.innerHTML = allAdminCategories.map(c => {
          const count = allAdminApps.filter(a => a.category_id === c.id).length;
          return '<div draggable="true" data-cat-id="' + escapePanelHtml(c.id) + '" class="admin-cat-card p-5 rounded-2xl bg-white border border-mistral-hairline shadow-xs flex items-center justify-between gap-4 group hover:border-mistral-orange transition">' +
            '<div class="flex items-center gap-3">' +
              '<span class="text-mistral-stone/50 hover:text-mistral-orange transition select-none text-sm shrink-0" title="Sürükleyerek sırala">⠿</span>' +
              '<span class="w-10 h-10 rounded-xl bg-mistral-cream border border-mistral-beige-deep text-mistral-ink flex items-center justify-center text-xl shrink-0">' + escapePanelHtml(c.icon) + '</span>' +
              '<div>' +
                '<h4 class="font-bold text-sm text-mistral-ink font-editorial">' + escapePanelHtml(c.title) + '</h4>' +
                '<div class="text-[11px] text-mistral-slate font-mono">ID: ' + escapePanelHtml(c.id) + ' • ' + count + ' Uygulama • Sıra #' + ((Number(c.sort_order) || 0) + 1) + '</div>' +
              '</div>' +
            '</div>' +
            '<div class="flex items-center gap-1.5">' +
              '<button type="button" data-admin-action="openEditCategoryModal" class="p-1.5 rounded-lg hover:bg-mistral-cream text-mistral-slate hover:text-mistral-orange transition cursor-pointer" title="Düzenle">' +
                '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>' +
              '</button>' +
              '<button type="button" data-admin-action="deleteCategory" class="p-1.5 rounded-lg hover:bg-rose-50 text-mistral-slate hover:text-rose-600 transition cursor-pointer" title="Sil">' +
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
    return '<div class="admin-app-cat-card p-5 rounded-2xl bg-white border-2 border-mistral-hairline shadow-xs transition" data-cat-id="' + escapePanelHtml(c.id) + '">' +
      '<div class="flex items-center justify-between mb-3 pb-2 border-b border-mistral-hairline-soft">' +
        '<div class="flex items-center gap-2.5">' +
          '<span class="w-9 h-9 rounded-xl bg-mistral-cream border border-mistral-beige-deep text-mistral-ink flex items-center justify-center text-lg shrink-0">' + escapePanelHtml(c.icon) + '</span>' +
          '<div>' +
            '<h4 class="font-bold text-sm text-mistral-ink font-editorial">' + escapePanelHtml(c.title) + '</h4>' +
            '<div class="text-[10px] text-mistral-slate font-mono">' + catApps.length + ' uygulama • ' + escapePanelHtml(c.id) + '</div>' +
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
      ? '<button type="button" data-admin-action="toggleDeveloperRecommended" data-app-id="' + escapePanelHtml(app.id) + '" data-dev-rec="true" class="p-1.5 rounded-lg hover:bg-emerald-50 text-emerald-600 hover:text-emerald-700 transition cursor-pointer bg-emerald-100" title="Geliştirici Önerisinden Kaldır"><svg class="w-4 h-4 fill-current" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg></button>'
      : '<button type="button" data-admin-action="toggleDeveloperRecommended" data-app-id="' + escapePanelHtml(app.id) + '" data-dev-rec="false" class="p-1.5 rounded-lg hover:bg-emerald-50 text-emerald-600 hover:text-emerald-700 transition cursor-pointer" title="Geliştirici Önerisi Yap"><svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg></button>';

    const statusBadge = isActive
      ? '<span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold mr-1">Aktif</span>'
      : '<span class="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold mr-1">Gizli</span>';

    return '<div class="admin-app-item p-3 rounded-xl border border-mistral-hairline-soft bg-mistral-cream/30 hover:border-mistral-orange/60 transition flex items-center justify-between gap-3" draggable="true" data-app-id="' + escapePanelHtml(app.id) + '">' +
      '<div class="flex items-center gap-2.5 min-w-0">' +
        '<span class="text-mistral-stone/50 hover:text-mistral-orange transition select-none text-xs shrink-0" title="Sürükleyerek sırala">⠿</span>' +
        '<span class="w-8 h-8 rounded-lg bg-white border border-mistral-beige-deep text-mistral-ink flex items-center justify-center text-sm shrink-0">' + escapePanelHtml(app.icon) + '</span>' +
        '<div class="min-w-0">' +
          '<div class="font-bold text-mistral-ink text-xs truncate">' + escapePanelHtml(app.name) + '</div>' +
          '<div class="text-[10px] text-mistral-slate font-mono truncate max-w-xs">' + escapePanelHtml(app.id) + ' • ' + escapePanelHtml(app.url) + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="flex items-center gap-1 shrink-0">' +
        statusBadge +
        starBtn +
        '<button type="button" data-admin-action="adminAppAction" data-app-action="edit" data-app-id="' + escapePanelHtml(app.id) + '" class="p-1.5 rounded-lg hover:bg-mistral-cream text-mistral-slate hover:text-mistral-orange transition cursor-pointer" title="Düzenle"><svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg></button>' +
        '<button type="button" data-admin-action="adminAppAction" data-app-action="delete" data-app-id="' + escapePanelHtml(app.id) + '" class="p-1.5 rounded-lg hover:bg-rose-50 text-mistral-slate hover:text-rose-600 transition cursor-pointer" title="Sil"><svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg></button>' +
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

  document.getElementById('category-form').addEventListener('submit', handleCategorySubmit);
  document.getElementById('app-form').addEventListener('submit', handleAppSubmit);
  document.getElementById('admin-app-filter-category').addEventListener('change', filterAdminApps);
  document.addEventListener('click', event => {
    const button = event.target.closest('button[data-admin-action]');
    if (!button) return;
    switch (button.dataset.adminAction) {
      case 'switchTab': return switchAdminTab(button.dataset.tab);
      case 'openEditCategoryModal': return openEditCategoryModal(button.closest('[data-cat-id]').dataset.catId);
      case 'deleteCategory': return deleteCategory(button.closest('[data-cat-id]').dataset.catId);
      case 'adminAppAction': return adminAppAction(button);
      case 'toggleDeveloperRecommended': return toggleDeveloperRecommended(button);
      case 'openNewAppModal': return openNewAppModal();
      case 'openNewCategoryModal': return openNewCategoryModal();
      case 'loadAdminUsers': return loadAdminUsers();
      case 'closeCategoryModal': return closeCategoryModal();
      case 'closeAppModal': return closeAppModal();
    }
  });
})();
