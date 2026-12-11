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
        adminAlert('Sıralama kaydedilemedi: ' + (data.error || 'Bilinmeyen hata'));
        loadAdminCategories();
      }
    } catch (e) {
      adminAlert('Ağ hatası: ' + e.message);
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

          const deleteBtn = document.createElement('button');
          deleteBtn.type = 'button';
          deleteBtn.className = 'ml-1 px-2.5 py-1 rounded-lg text-[10px] font-semibold transition cursor-pointer border bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-200';
          deleteBtn.dataset.userId = u.id;
          deleteBtn.dataset.userAction = 'delete';
          deleteBtn.dataset.userLabel = (u.email || u.id || 'Kullanıcı');
          deleteBtn.title = 'Kullanıcıyı ve tüm verilerini kalıcı olarak sil';
          deleteBtn.textContent = 'Sil';
          deleteBtn.onclick = () => adminUserAction(deleteBtn);
          td8.appendChild(deleteBtn);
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


  // ===== Vitrin SVG İkon Kütüphanesi (admin panel görsel paritesi) =====
  // DB icon alanı artık serbest metin değil; ikonlar uygulama/kategori kimliğinden çözülür.
  const ADMIN_APP_SVGS = {
    'nobetci-eczane': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20"/><path d="M2 12h20"/><rect x="3" y="3" width="18" height="18" rx="4"/></svg>',
    'ilac-rehberi': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/></svg>',
    'kas-anatomisi': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6.5 6.5 11 11"/><path d="m21 21-1-1"/><path d="m3 3 1 1"/><path d="m18 22 4-4"/><path d="m2 6 4-4"/><path d="m3 10 7-7"/><path d="m14 21 7-7"/></svg>',
    'klinik-arastirma': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2v7.31"/><path d="M14 9.3V1.99"/><path d="M8.5 2h7"/><path d="M14 9.3a6.5 6.5 0 1 1-4 0"/><path d="M5.52 16h12.96"/></svg>',
    'dso-saglik': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>',
    'tarim-hava': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v8"/><path d="m4.93 10.93 1.41 1.41"/><path d="M2 18h2"/><path d="M20 18h2"/><path d="m19.07 10.93-1.41 1.41"/><path d="M22 22H2"/><path d="m8 6 4-4 4 4"/><path d="M16 18a4 4 0 0 0-8 0"/></svg>',
    'karbon-metre': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>',
    'doga-sesleri': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>',
    'cografya-atlasi': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
    'hava-kalitesi': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8h13a3 3 0 1 0-3-3"/><path d="M3 12h13a3 3 0 1 1-3 3"/><path d="M3 16h9"/></svg>',
    'sehir-bisiklet': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="17" r="3"/><circle cx="18" cy="17" r="3"/><path d="M6 17h6l4-8"/><path d="m9 9 3 0 2 4"/></svg>',
    'deniz-dalga': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 1.3 0 1.9-.5 2.5-1"/><path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 1.3 0 1.9-.5 2.5-1"/><path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 1.3 0 1.9-.5 2.5-1"/></svg>',
    'deprem-radari': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12h4l3-9 4 18 3-9h6"/></svg>',
    'molekul-studyosu': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><circle cx="5" cy="5" r="2"/><circle cx="19" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><path d="M6.5 6.5 10 10"/><path d="m14 10 3.5-3.5"/><path d="M6.5 17.5 10 14"/><path d="m14 14 3.5 3.5"/></svg>',
    'iss-takip': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/><path d="M2 12h20"/></svg>',
    'sayilar-atlasi': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="10" x2="16" y2="10"/><line x1="8" y1="14" x2="12" y2="14"/></svg>',
    'nobel-arsivi': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>',
    'sanat-galerisi': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>',
    'klasik-kutuphane': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>',
    'unesco-miras': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 22h18"/><path d="M6 18v-7"/><path d="M10 18v-7"/><path d="M14 18v-7"/><path d="M18 18v-7"/><polygon points="12 2 20 7 4 7"/></svg>',
    'sesli-kitap': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>',
    'siir-antolojisi': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"/><line x1="16" y1="8" x2="2" y2="22"/><line x1="17.5" y1="15" x2="9" y2="15"/></svg>',
    'kultur-arena': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>',
    'sudoku-arena': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M3 15h18"/><path d="M9 3v18"/><path d="M15 3v18"/></svg>',
    'oyun-radar': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>',
    'oyun-arsivi': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"/><line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/><line x1="15" y1="13" x2="15.01" y2="13"/><line x1="18" y1="11" x2="18.01" y2="11"/></svg>',
    'oyun-rekorlari': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
    'dizi-rehberi': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="15" rx="2" ry="2"/><polyline points="17 2 12 7 7 2"/></svg>',
    'sozden-sarkiya': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
    'lezzet-atolyesi': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 22h8"/><path d="M12 15v7"/><path d="M12 15a5 5 0 0 0 5-5c0-2-.5-4-2-8H9c-1.5 4-2 6-2 8a5 5 0 0 0 5 5Z"/></svg>',
    'gida-alerji': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="7" y1="8" x2="7" y2="16"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="17" y1="8" x2="17" y2="16"/><path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/></svg>',
    'dunya-radyo': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"/><path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"/><circle cx="12" cy="12" r="2"/><path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"/><path d="M19.1 4.9C23 8.8 23 15.1 19.1 19"/></svg>',
    'evcil-rehber': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="4" r="2"/><circle cx="18" cy="8" r="2"/><circle cx="20" cy="16" r="2"/><path d="M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10Z"/></svg>',
    'gitar-akor': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
    'doviz-cevirici': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>',
    'kuresel-gostergeler': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>',
    'kripto-trend': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="6"/><path d="M18.09 10.37A6 6 0 1 1 10.34 18"/><path d="M7 6h1v4"/><path d="m16.71 13.88.7.71-2.82 2.82"/></svg>',
    'github-analitik': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>',
    'dns-kontrol': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="8" rx="2" ry="2"/><rect x="2" y="14" width="20" height="8" rx="2" ry="2"/><line x1="6" y1="6" x2="6.01" y2="6"/><line x1="6" y1="18" x2="6.01" y2="18"/></svg>',
    'sizinti-kontrol': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
    'web-security-scanner': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>',
    'vibecoding-security-rules': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>',
    'vibecoding-kvkk-gdpr': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/></svg>',
    'kvkk-gdpr-scanner': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m16 16 2-5 2 5"/><path d="m4 16 2-5 2 5"/><path d="M12 7v9"/></svg>',
    'ip-konum': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>',
    'renk-studyosu': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m19 11-8-8-8.6 8.6a2 2 0 0 0 0 2.8l5.2 5.2c.8.8 2 .8 2.8 0L19 11Z"/><path d="m5 2 5 5"/><path d="M2 13h15"/><path d="M22 20a2 2 0 1 1-4 0c0-1.6 1.7-2.4 2-4 .3 1.6 2 2.4 2 4Z"/></svg>',
    'http-status': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>',
    'qr-studio': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>',
    'gorsel-boyutlandirici': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2v14a2 2 0 0 0 2 2h14"/><path d="M18 22V8a2 2 0 0 0-2-2H2"/></svg>',
    'dosya-donusturucu': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="m9 15 2 2 4-4"/></svg>',
    'barkod-studyosu': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 5v14"/><path d="M8 5v14"/><path d="M12 5v14"/><path d="M17 5v14"/><path d="M21 5v14"/></svg>',
    'tatil-takvimi': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
    'akademik-radar': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>',
    'yazar-atif': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>'
  };
  const ADMIN_CAT_SVGS = {
    'saglik': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>',
    'cografya-doga': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>',
    'uzay-bilim': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/><path d="M2 12h20"/></svg>',
    'sanat-tarih-edebiyat': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>',
    'oyun': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"/><line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/><line x1="15" y1="13" x2="15.01" y2="13"/><line x1="18" y1="11" x2="18.01" y2="11"/></svg>',
    'populer-kultur': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18"/><line x1="7" y1="2" x2="7" y2="22"/><line x1="17" y1="2" x2="17" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/></svg>',
    'finans-piyasa': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="20" x2="12" y2="10"/><line x1="18" y1="20" x2="18" y2="4"/><line x1="6" y1="20" x2="6" y2="16"/></svg>',
    'gelistirici-araclari': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
    'web-araclari': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>',
    'akademik': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>'
  };
  const ADMIN_DEFAULT_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>';
  function resolveAdminAppIcon(appId, catId) {
    return ADMIN_APP_SVGS[appId] || ADMIN_CAT_SVGS[catId] || ADMIN_DEFAULT_SVG;
  }
  function resolveAdminCatIcon(catId) {
    return ADMIN_CAT_SVGS[catId] || ADMIN_DEFAULT_SVG;
  }

  // ===== Native <dialog> tabanlı onay/uyarı pencereleri (CSP uyumlu, emoji yok) =====
  function ensureAdminDialog() {
    let dlg = document.getElementById('vibe-admin-dialog');
    if (dlg) return dlg;
    dlg = document.createElement('dialog');
    dlg.id = 'vibe-admin-dialog';
    dlg.className = 'vibe-dialog';
    dlg.setAttribute('aria-labelledby', 'vibe-admin-dialog-title');
    dlg.innerHTML = '<div class="bg-white max-w-md w-full rounded-2xl border border-mistral-hairline p-6 shadow-2xl">'
      + '<h3 id="vibe-admin-dialog-title" class="text-xl font-bold font-editorial text-mistral-ink mb-2">Onay</h3>'
      + '<p id="vibe-admin-dialog-msg" class="text-mistral-slate text-sm leading-relaxed mb-6"></p>'
      + '<div class="flex justify-end gap-2">'
      + '<button type="button" id="vibe-admin-dialog-cancel" class="px-4 py-2 rounded-xl bg-mistral-cream hover:bg-mistral-cream-deeper text-mistral-ink text-xs font-semibold transition border border-mistral-beige-deep cursor-pointer" autofocus>Vazgeç</button>'
      + '<button type="button" id="vibe-admin-dialog-ok" class="px-5 py-2 rounded-xl bg-mistral-orange hover:bg-mistral-orange-deep text-white text-xs font-semibold transition cursor-pointer shadow-xs">Onayla</button>'
      + '</div></div>';
    document.body.appendChild(dlg);
    return dlg;
  }

  function adminConfirm(message) {
    return new Promise(resolve => {
      const dlg = ensureAdminDialog();
      document.getElementById('vibe-admin-dialog-title').textContent = 'Onay Gerekli';
      document.getElementById('vibe-admin-dialog-msg').textContent = message;
      const okBtn = document.getElementById('vibe-admin-dialog-ok');
      const cancelBtn = document.getElementById('vibe-admin-dialog-cancel');
      okBtn.textContent = 'Onayla';
      const done = val => { dlg.close(); resolve(val); };
      okBtn.onclick = () => done(true);
      cancelBtn.onclick = () => done(false);
      dlg.onclose = () => resolve(false);
      if (typeof dlg.showModal === 'function') dlg.showModal(); else resolve(window.confirm(message));
    });
  }

  function adminAlert(message) {
    const dlg = ensureAdminDialog();
    document.getElementById('vibe-admin-dialog-title').textContent = 'Bilgi';
    document.getElementById('vibe-admin-dialog-msg').textContent = message;
    const okBtn = document.getElementById('vibe-admin-dialog-ok');
    const cancelBtn = document.getElementById('vibe-admin-dialog-cancel');
    okBtn.textContent = 'Tamam';
    cancelBtn.style.display = 'none';
    okBtn.onclick = () => { cancelBtn.style.display = ''; dlg.close(); };
    if (typeof dlg.showModal === 'function') dlg.showModal(); else window.alert(message);
  }

  // Kullanıcı Rol/Askı İşlemleri (tek nokta yönlendirici)
  async function adminUserAction(btn) {
    const userId = btn.getAttribute('data-user-id');
    const action = btn.getAttribute('data-user-action');
    if (!userId || !action) return;
    if (action === 'promote') setUserRole(userId, 'admin');
    else if (action === 'demote') setUserRole(userId, 'authenticated');
    else if (action === 'ban') setUserBan(userId, true);
    else if (action === 'unban') setUserBan(userId, false);
    else if (action === 'delete') deleteUser(userId, btn.getAttribute('data-user-label') || '');
  }

  async function setUserRole(userId, newRole) {
    const label = newRole === 'admin' ? 'yönetici yapmak' : 'yönetici yetkisini kaldırmak';
    if (!(await adminConfirm('Bu kullanıcıyı ' + label + ' istediğinize emin misiniz?'))) return;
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
        adminAlert(data.error || 'İşlem başarısız');
      }
    } catch (e) {
      adminAlert('Ağ hatası: ' + e.message);
    }
  }

  async function setUserBan(userId, banned) {
    const label = banned ? 'askıya almak (girişi engellenir)' : 'askıdan çıkarmak';
    if (!(await adminConfirm('Bu kullanıcıyı ' + label + ' istediğinize emin misiniz?'))) return;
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
        adminAlert(data.error || 'İşlem başarısız');
      }
    } catch (e) {
      adminAlert('Ağ hatası: ' + e.message);
    }
  }

  // Kullanıcı Kalıcı Silme (tüm verileriyle)
  async function deleteUser(userId, label) {
    if (!(await adminConfirm('"' + label + '" kullanıcısı ve TÜM verileri (favoriler, kaydedilen uygulama verileri, ses ilerlemesi, oturumlar) kalıcı olarak silinecek. Bu işlem geri alınamaz. Devam edilsin mi?'))) return;
    try {
      const res = await fetch('/api/admin/users/' + encodeURIComponent(userId), {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      const data = await res.json();
      if (res.ok && data.success) {
        if (window.showToast) window.showToast('' + data.message);
        loadAdminUsers();
        loadAdminStats();
      } else {
        adminAlert(data.error || 'Silme başarısız');
      }
    } catch (e) {
      adminAlert('Ağ hatası: ' + e.message);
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
            allAdminCategories.map(c => '<option value="' + escapePanelHtml(c.id) + '">' + escapePanelHtml(c.title) + '</option>').join('');
        }
        if (modalSelect) {
          modalSelect.innerHTML = allAdminCategories.map(c => '<option value="' + escapePanelHtml(c.id) + '">' + escapePanelHtml(c.title) + '</option>').join('');
        }

        // Kategori Kartlarını Çiz
        grid.innerHTML = allAdminCategories.map(c => {
          const count = allAdminApps.filter(a => a.category_id === c.id).length;
          return '<div draggable="true" data-cat-id="' + escapePanelHtml(c.id) + '" class="admin-cat-card p-5 rounded-2xl bg-white border border-mistral-hairline shadow-xs flex items-center justify-between gap-4 group hover:border-mistral-orange transition">' +
            '<div class="flex items-center gap-3">' +
              '<span class="text-mistral-stone/50 hover:text-mistral-orange transition select-none text-sm shrink-0" title="Sürükleyerek sırala">⠿</span>' +
              '<span class="w-10 h-10 rounded-xl bg-mistral-cream border border-mistral-beige-deep text-mistral-ink flex items-center justify-center shrink-0 [&_svg]:w-5 [&_svg]:h-5">' + resolveAdminCatIcon(c.id) + '</span>' +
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
          '<span class="w-9 h-9 rounded-xl bg-mistral-cream border border-mistral-beige-deep text-mistral-ink flex items-center justify-center shrink-0 [&_svg]:w-5 [&_svg]:h-5">' + resolveAdminCatIcon(c.id) + '</span>' +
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
        '<span class="w-8 h-8 rounded-lg bg-white border border-mistral-beige-deep text-mistral-ink flex items-center justify-center shrink-0 [&_svg]:w-4 [&_svg]:h-4">' + resolveAdminAppIcon(app.id, app.category_id) + '</span>' +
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
        adminAlert('Güncelleme başarısız: ' + (data.error || 'Bilinmeyen hata'));
      }
    } catch (e) {
      adminAlert('Ağ hatası: ' + e.message);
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
        adminAlert('Sıralama kaydedilemedi: ' + (data.error || 'Bilinmeyen hata'));
        loadAdminApps();
      }
    } catch (e) {
      adminAlert('Ağ hatası: ' + e.message);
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
        adminAlert('Hata: ' + (err.error || 'Kaydedilemedi'));
      }
    } catch(err) {
      adminAlert('Ağ hatası: ' + err.message);
    }
  }

  async function deleteCategory(catId) {
    if (!(await adminConfirm('Bu kategoriyi silmek istediğinize emin misiniz?'))) return;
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
      adminAlert('Silinemedi: ' + e.message);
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
        adminAlert('Hata: ' + (err.error || 'Kaydedilemedi'));
      }
    } catch(err) {
      adminAlert('Ağ hatası: ' + err.message);
    }
  }

  async function deleteApp(appId) {
    if (!(await adminConfirm('Bu uygulamayı silmek istediğinize emin misiniz?'))) return;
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
      adminAlert('Silinemedi: ' + e.message);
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
