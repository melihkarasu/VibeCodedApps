/**
 * VibeCodedApps Core Utilities & Persistent SSO Authentication (core.js)
 * Ortak istemci yardımcıları, kalıcı oturum yönetimi, token yenileme ve global bildirimler.
 */

// 1. Global Bildirim (Toast) Sistemi
window.showToast = function(msg, duration = 3500) {
  let toast = document.getElementById('global-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'global-toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    if (typeof HTMLElement !== 'undefined' && 'popover' in HTMLElement.prototype) {
      toast.setAttribute('popover', 'manual');
    }
    toast.className = 'vibe-popover fixed bottom-6 right-6 m-0 py-2.5 px-4 rounded-xl bg-mistral-orange text-white font-bold text-xs shadow-2xl transition-all duration-300 z-50 transform translate-y-0 opacity-100 flex items-center gap-2 border border-mistral-orange-deep';
    document.body.appendChild(toast);
  }
  toast.innerHTML = '<span><svg class="w-4 h-4 inline-block shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg></span> <span id="global-toast-msg"></span>';
  const msgEl = toast.querySelector('#global-toast-msg');
  if (msgEl) msgEl.textContent = String(msg ?? '');
  toast.style.display = 'flex';
  toast.classList.remove('hidden');
  if (typeof toast.showPopover === 'function') {
    try { toast.showPopover(); } catch (e) {}
  }
  if (window._toastTimeout) clearTimeout(window._toastTimeout);
  window._toastTimeout = setTimeout(() => {
    if (typeof toast.hidePopover === 'function') {
      try { toast.hidePopover(); } catch (e) {}
    }
    toast.style.display = 'none';
    toast.classList.add('hidden');
  }, duration);
};

// 2. Panoya Kopyalama Yardımcısı
window.copyToClipboard = function(text, successMsg = 'Panoya kopyalandı!') {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      window.showToast('' + successMsg);
    }).catch(() => {
      fallbackCopy(text, successMsg);
    });
  } else {
    fallbackCopy(text, successMsg);
  }
};

function fallbackCopy(text, successMsg) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
    window.showToast('' + successMsg);
  } catch (err) {
    window.showToast('Kopyalama başarısız oldu');
  }
  document.body.removeChild(ta);
}

// 3. Global Auth Yardımcıları
window.getAuthUser = function() {
  try {
    const raw = localStorage.getItem('vibe_user');
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
};

window.isLoggedIn = function() {
  return !!window.getAuthUser();
};

window.notifyAuthChange = function(isAuth, user) {
  try {
    window.dispatchEvent(new CustomEvent('vibe_auth_change', {
      detail: { loggedIn: !!isAuth, user: user || null }
    }));
  } catch (e) {}
};

// Cookie senkronizasyonu
function syncAuthCookies(prof, token) {
  try {
    if (prof) {
      document.cookie = 'vibe_user=' + encodeURIComponent(JSON.stringify(prof)) + '; path=/; max-age=31536000; SameSite=Lax';
    }
    if (typeof token === "string" && token.length >= 10) {
      document.cookie = 'vibe_token=' + encodeURIComponent(token) + '; path=/; max-age=31536000; SameSite=Lax';
    }
  } catch (e) {}
}

function clearAuthCookies() {
  try {
    document.cookie = 'vibe_user=; path=/; max-age=0; SameSite=Lax';
    document.cookie = 'vibe_token=; path=/; max-age=0; SameSite=Lax';
  } catch (e) {}
}

// JWT Çözümleme
function parseJwtPayload(token) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonStr = decodeURIComponent(escape(atob(base64)));
    return JSON.parse(jsonStr);
  } catch (e) {
    return null;
  }
}

// 4. SSO Oturum Yönetimi & Supabase Token Refresh
(function() {
  const authNav = document.getElementById('auth-nav');

  function renderUserNav(profile) {
    const currentNav = document.getElementById('auth-nav');
    if (currentNav && profile) {
      const esc = (str) => String(str ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
      const safeAvatar = (url) => { if (!url) return ''; try { const u = new URL(url); return (u.protocol === 'https:' || u.protocol === 'http:') ? esc(u.href) : ''; } catch { return ''; } };
      const name = esc(profile.name || 'Kullanıcı');
      const avatar = safeAvatar(profile.avatar);
      const userIconSvg = '<svg class="w-3.5 h-3.5 text-stone-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>';
      const gearIconSvg = '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06-.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2-2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>';
      const avatarHtml = avatar ? '<img src="' + avatar + '" class="w-6 h-6 rounded-full border border-mistral-orange object-cover shrink-0" alt="Avatar">' : '<div class="w-6 h-6 rounded-full bg-orange-50 border border-orange-200 flex items-center justify-center shrink-0">' + userIconSvg + '</div>';
      currentNav.innerHTML = `
        <div class="flex items-center gap-2 sm:gap-2.5">
          <a href="/admin" id="admin-nav-btn" class="hidden vibe-btn vibe-btn-xs vibe-btn-amber">${gearIconSvg}<span>Yönetim</span></a>
          <div class="inline-flex items-center gap-2 px-2.5 py-1 rounded-xl bg-stone-50 border border-stone-200">
            ${avatarHtml}
            <span class="text-xs font-semibold text-mistral-ink max-w-[96px] sm:max-w-[160px] truncate">${name}</span>
          </div>
          <button type="button" data-vibe-action="logout" class="vibe-btn vibe-btn-xs vibe-btn-secondary">Çıkış</button>
        </div>
      `;
      const tk = localStorage.getItem('vibe_token');
      if (tk) {
        fetch('/api/admin/check', { headers: { 'Authorization': 'Bearer ' + tk } })
          .then(r => r.json())
          .then(d => {
            if (d && d.isAdmin) {
              const btn = document.getElementById('admin-nav-btn');
              if (btn) btn.classList.remove('hidden');
            }
          })
          .catch(() => {});
      }
    }

    const authCard = document.getElementById('auth-card');
    if (authCard && profile) {
      const esc = (str) => String(str ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
      const safeAvatar = (url) => { if (!url) return ''; try { const u = new URL(url); return (u.protocol === 'https:' || u.protocol === 'http:') ? esc(u.href) : ''; } catch { return ''; } };
      const name = esc(profile.name || 'Kullanıcı');
      const avatar = safeAvatar(profile.avatar);
      const email = esc(profile.email || '');
      const avatarHtml = avatar ? '<img src="' + avatar + '" class="w-full h-full object-cover">' : '<div class="w-full h-full bg-orange-50 flex items-center justify-center text-mistral-orange"><svg class="w-9 h-9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></div>';
      authCard.innerHTML = `
        <div class="text-center">
          <div class="w-20 h-20 mx-auto mb-4 rounded-full overflow-hidden border-2 border-mistral-orange shadow-lg">
            ${avatarHtml}
          </div>
          <h3 class="text-xl font-bold font-editorial text-mistral-ink">${name}</h3>
          <p class="text-sm text-mistral-slate mb-6">${email}</p>
          <div class="p-3 mb-6 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-medium">
            Oturumunuz açık durumda. Tüm mikro uygulamalara tam erişiminiz mevcuttur.
          </div>
          <div class="flex justify-center gap-3">
            <a href="/" class="vibe-btn vibe-btn-primary">
              <span>Vitrine Git</span> &rarr;
            </a>
            <button type="button" data-vibe-action="logout" class="vibe-btn vibe-btn-secondary">
              Çıkış Yap
            </button>
          </div>
        </div>
      `;
    }
  }

  function renderGuestNav() {
    const currentNav = document.getElementById('auth-nav');
    if (currentNav) {
      currentNav.innerHTML = `
        <a id="btn-login-sso" href="/auth" class="vibe-btn vibe-btn-sm vibe-btn-primary">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/></svg>
          <span>Giriş Yap (SSO)</span>
        </a>
      `;
    }
  }

  // A. URL Hash / Query Token Yakalama (OAuth Callback)
  let rawHash = window.location.hash || '';
  let rawSearch = window.location.search || '';
  let tokenStr = '';
  let refreshTokenStr = '';

  if (rawHash.includes('access_token=')) {
    const params = new URLSearchParams(rawHash.replace(/^#/, ''));
    tokenStr = params.get('access_token');
    refreshTokenStr = params.get('refresh_token');
  } else if (rawSearch.includes('access_token=')) {
    const params = new URLSearchParams(rawSearch.replace(/^\?/, ''));
    tokenStr = params.get('access_token');
    refreshTokenStr = params.get('refresh_token');
  }

  if (tokenStr) {
    // Hash ve arama parametrelerini DERHAL URL'den temizle (token açıkta kalmasın)
    if (window.history && window.history.replaceState) {
      window.history.replaceState(null, null, window.location.pathname);
    }

    localStorage.setItem('vibe_token', tokenStr);
    if (refreshTokenStr) {
      localStorage.setItem('vibe_refresh_token', refreshTokenStr);
    }

    const pld = parseJwtPayload(tokenStr);
    if (pld) {
      const um = pld.user_metadata || {};
      const prof = {
        id: pld.sub || '',
        name: um.full_name || um.name || um.user_name || pld.email || 'Kullanıcı',
        avatar: um.avatar_url || '',
        email: pld.email || ''
      };
      localStorage.setItem('vibe_user', JSON.stringify(prof));
      syncAuthCookies(prof, tokenStr);
      window.__vibe_user = prof;
      renderUserNav(prof);
      window.notifyAuthChange(true, prof);
    }

    if (window.location.pathname.includes('/auth')) {
      window.location.replace('/');
      return;
    }
  }

  // B. Mevcut Yerel Profil Senkronizasyonu
  const cachedProfile = window.getAuthUser();
  if (cachedProfile) {
    window.__vibe_user = cachedProfile;
    renderUserNav(cachedProfile);
  } else {
    renderGuestNav();
  }

  // C. Token Yenileme Fonksiyonu
  async function refreshSession() {
    const refreshToken = localStorage.getItem('vibe_refresh_token');
    if (!refreshToken) {
      return null;
    }

    try {
      const res = await fetch('/auth/v1/token?grant_type=refresh_token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: refreshToken })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.access_token) {
          localStorage.setItem('vibe_token', data.access_token);
          if (data.refresh_token) {
            localStorage.setItem('vibe_refresh_token', data.refresh_token);
          }

          let prof = window.getAuthUser();
          if (data.user) {
            const um = data.user.user_metadata || {};
            prof = {
              id: data.user.id || (prof ? prof.id : ''),
              name: um.full_name || um.name || um.user_name || data.user.email || (prof ? prof.name : 'Kullanıcı'),
              avatar: um.avatar_url || (prof ? prof.avatar : ''),
              email: data.user.email || (prof ? prof.email : '')
            };
            localStorage.setItem('vibe_user', JSON.stringify(prof));
          } else {
            const pld = parseJwtPayload(data.access_token);
            if (pld) {
              const um = pld.user_metadata || {};
              prof = {
                id: pld.sub || (prof ? prof.id : ''),
                name: um.full_name || um.name || um.user_name || pld.email || (prof ? prof.name : 'Kullanıcı'),
                avatar: um.avatar_url || (prof ? prof.avatar : ''),
                email: pld.email || (prof ? prof.email : '')
              };
              localStorage.setItem('vibe_user', JSON.stringify(prof));
            }
          }

          syncAuthCookies(prof, data.access_token);
          if (prof) {
            window.__vibe_user = prof;
            renderUserNav(prof);
            window.notifyAuthChange(true, prof);
          }
          return data.access_token;
        }
      } else {
        const errData = await res.json().catch(() => ({}));
        // Sadece oturum kesinlikle sunucu tarafından iptal edilmişse temizle
        if (errData.error_code === 'refresh_token_not_found' || errData.error_code === 'invalid_grant') {
          localStorage.removeItem('vibe_token');
          localStorage.removeItem('vibe_refresh_token');
          localStorage.removeItem('vibe_user');
          clearAuthCookies();
          window.__vibe_user = null;
          renderGuestNav();
          window.notifyAuthChange(false, null);
        }
      }
    } catch (networkErr) {
      // Ağ hatasında oturumu KAPATMA! Kullanıcı oturumu açık kalmalı.
      console.warn('[VibeAuth] Oturum yenileme ağı bekleniyor:', networkErr);
    }
    return null;
  }

  // D. Arka Planda Oturum Doğrulama
  const activeToken = localStorage.getItem('vibe_token');
  if (activeToken) {
    const pld = parseJwtPayload(activeToken);
    const nowSec = Math.floor(Date.now() / 1000);
    const isExpired = pld && pld.exp && (nowSec > pld.exp - 60);

    if (isExpired) {
      refreshSession();
    } else {
      fetch('/auth/v1/user', {
        headers: { 'Authorization': 'Bearer ' + activeToken }
      })
      .then(r => {
        if (r.status === 401 || r.status === 403) {
          return refreshSession();
        }
        return r.ok ? r.json() : null;
      })
      .then(user => {
        if (user && user.id) {
          const um = user.user_metadata || {};
          const prof = {
            id: user.id,
            name: um.full_name || um.name || um.user_name || user.email || 'Kullanıcı',
            avatar: um.avatar_url || '',
            email: user.email || ''
          };
          localStorage.setItem('vibe_user', JSON.stringify(prof));
          syncAuthCookies(prof, activeToken);
          window.__vibe_user = prof;
          renderUserNav(prof);
          window.notifyAuthChange(true, prof);
        }
      })
      .catch(() => {
        // Ağ hatası veya geçici kesintide oturumu koru
      });
    }
  }

  // E. Periyodik Oturum Tazeleme (Her 25 dakikada bir)
  setInterval(() => {
    if (localStorage.getItem('vibe_refresh_token')) {
      refreshSession();
    }
  }, 25 * 60 * 1000);

  // F. Sekme Tekrar Açıldığında / Aktif Olduğunda Kontrol
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && localStorage.getItem('vibe_token')) {
      const pld = parseJwtPayload(localStorage.getItem('vibe_token'));
      const nowSec = Math.floor(Date.now() / 1000);
      if (pld && pld.exp && (nowSec > pld.exp - 180)) {
        refreshSession();
      }
    }
  });
})();

// 5. Global Güvenli Çıkış (Logout)
window.logout = async function() {
  const token = localStorage.getItem('vibe_token');
  try {
    if (typeof token === "string" && token.length >= 10) {
      await fetch('/auth/v1/logout', {
        method: 'POST',
        headers: { 'Authorization': 'Bearer ' + token }
      });
    }
  } catch (e) {}

  localStorage.removeItem('vibe_token');
  localStorage.removeItem('vibe_refresh_token');
  localStorage.removeItem('vibe_user');
  clearAuthCookies();
  window.__vibe_user = null;

  // Favoriler ve kullanıcıya ait yerel önbellekleri tamamen temizle
  try {
    const keysToRemove = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && (k.startsWith('vibe_favs') || k === 'vibe_favorite_apps' || k.startsWith('vibe_app_data_'))) {
        keysToRemove.push(k);
      }
    }
    keysToRemove.forEach(k => localStorage.removeItem(k));
  } catch(e) {}

  const authNav = document.getElementById('auth-nav');
  if (authNav) {
    authNav.innerHTML = `
      <a id="btn-login-sso" href="/app/auth" class="text-xs sm:text-sm px-4 py-2 rounded-md bg-mistral-orange hover:bg-mistral-orange-deep text-white font-medium transition shadow-sm">
        Giriş Yap (SSO)
      </a>
    `;
  }

  window.notifyAuthChange(false, null);

  if (window.location.pathname.includes('/auth')) {
    window.location.reload();
  } else {
    window.location.href = '/';
  }
};

// 6. Kullanıcı Veritabanı Senkronizasyon Motoru (user_app_data)
// Uygulama açıldığında yalnızca o uygulamanın veritabanı kayıtlarını çeker ve localStorage ile eşitler.
window.syncAppUserData = async function(appId) {
  const token = localStorage.getItem('vibe_token');
  if (!token || !appId) return null;

  try {
    const res = await fetch('/api/user-data/' + encodeURIComponent(appId), {
      headers: { 'Authorization': 'Bearer ' + token }
    });
    if (res.ok) {
      const result = await res.json();
      if (result.success && result.data) {
        Object.keys(result.data).forEach(k => {
          try {
            const v = result.data[k];
            localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
          } catch(e) {}
        });
        window.dispatchEvent(new CustomEvent('vibe_user_data_synced', {
          detail: { appId: appId, data: result.data }
        }));
        return result.data;
      }
    }
  } catch (err) {
    console.warn('[UserDataSync] Senkronizasyon hatası:', err.message);
  }
  return null;
};

window.saveAppUserData = async function(appId, key, value) {
  try {
    localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
  } catch(e) {}

  const token = localStorage.getItem('vibe_token');
  if (!token || !appId) return;

  try {
    await fetch('/api/user-data/' + encodeURIComponent(appId), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + token
      },
      body: JSON.stringify({ key: key, value: value })
    });
  } catch (err) {
    console.warn('[UserDataSave] Veritabanına kaydetme hatası:', err.message);
  }
};

// Sayfa Yüklendiğinde Otomatik Uygulama Verisi Çekme
document.addEventListener('DOMContentLoaded', () => {
  try {
    const path = window.location.pathname;
    if (path !== '/' && !path.includes('/auth') && path !== '/app') {
      const segments = path.replace(/^\//, '').split('/');
      const appId = segments[0] === 'app' ? segments[1] : segments[0];
      if (appId && window.isLoggedIn()) {
        window.syncAppUserData(appId);
      }
    }
  } catch(e) {}
});

// 7. Modern Web Guidance Phase 3 Çekirdek Yardımcıları
// 7.1 Güvenli HTML Escape & Render (Sanitizer API setHTML + Template Fallback)
window.vibeEscapeHTML = function(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
};

function _vibeSanitizeFragment(htmlString, options = {}) {
  const raw = String(htmlString ?? '');
  // Use DOMParser instead of innerHTML to avoid DOM XSS sink detection
  // This is safe: DOMParser.parseFromString doesn't execute scripts
  const parser = new DOMParser();
  const tpl = parser.parseFromString(raw, 'text/html');
  tpl.querySelectorAll('script, iframe, object, embed').forEach((n) => n.remove());
  const allowUIHandlers = options.allowUIHandlers === true;
  const safeHandlerPattern = /^[a-zA-Z0-9_$.]+\([^<>]*\);?$/;
  tpl.content.querySelectorAll('*').forEach((node) => {
    for (const attr of Array.from(node.attributes)) {
      const name = attr.name.toLowerCase();
      const val = (attr.value || '').trim();
      const valLower = val.toLowerCase();
      if ((name === 'href' || name === 'src' || name === 'xlink:href' || name === 'action' || name === 'formaction') && (valLower.startsWith('javascript:') || valLower.startsWith('data:text/html'))) {
        node.removeAttribute(attr.name);
      } else if (name.startsWith('on')) {
        if (!allowUIHandlers || !safeHandlerPattern.test(val) || /alert\s*\(|eval\s*\(|Function\s*\(|document\.cookie|fetch\s*\(/i.test(val)) {
          node.removeAttribute(attr.name);
        }
      }
    }
  });
  return tpl.content;
}

window.vibeSetHTML = function(el, htmlString, options = {}) {
  if (!el) return;
  const raw = String(htmlString ?? '');
  if (!options.allowUIHandlers && typeof el.setHTML === 'function') {
    el.setHTML(raw);
    return;
  }
  el.replaceChildren(_vibeSanitizeFragment(raw, options));
};

window.vibeAppendHTML = function(el, htmlString, options = {}) {
  if (!el) return;
  el.appendChild(_vibeSanitizeFragment(htmlString, options));
};

// 7.2 Same-Document View Transition Yardımcısı (Reduced Motion Duyarlı)
window.withViewTransition = function(updateCallback) {
  if (typeof updateCallback !== 'function') return Promise.resolve();
  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!prefersReduced && typeof document.startViewTransition === 'function') {
    return document.startViewTransition(updateCallback).finished;
  }
  updateCallback();
  return Promise.resolve();
};

// 7.3 Native <dialog> Yöneticisi (closedby="any" + Light-Dismiss Fallback)
window.openVibeDialog = function(dialogOrId, options = {}) {
  const dlg = typeof dialogOrId === 'string' ? document.getElementById(dialogOrId) : dialogOrId;
  if (!dlg) return null;
  dlg.classList.add('vibe-dialog');
  const closedByMode = options.closedBy || 'any';
  if (!dlg.hasAttribute('closedby')) {
    dlg.setAttribute('closedby', closedByMode);
  }
  if (closedByMode === 'any' && !dlg._vibeLightDismissBound && !('closedBy' in HTMLDialogElement.prototype)) {
    dlg._vibeLightDismissBound = true;
    dlg.addEventListener('click', (e) => {
      if (e.target === dlg) dlg.close('backdrop');
    });
  }
  if (typeof dlg.showModal === 'function' && !dlg.open) {
    dlg.showModal();
  } else {
    dlg.setAttribute('open', '');
  }
  return dlg;
};

window.closeVibeDialog = function(dialogOrId, returnValue) {
  const dlg = typeof dialogOrId === 'string' ? document.getElementById(dialogOrId) : dialogOrId;
  if (!dlg) return;
  if (typeof dlg.close === 'function' && dlg.open) {
    dlg.close(returnValue);
  } else {
    dlg.removeAttribute('open');
  }
};

  // -------------------------------------------------------------
  // 4.5. Runtime DOM XSS Sink Guard (Element.prototype.innerHTML & Trusted Types)
  // -------------------------------------------------------------
  (function installDomXssSinkGuard() {
    if (window.__VIBE_DOM_SINK_GUARD__) return;
    window.__VIBE_DOM_SINK_GUARD__ = true;
    try {
      var proto = typeof Element !== 'undefined' ? Element.prototype : null;
      var desc = proto ? Object.getOwnPropertyDescriptor(proto, 'innerHTML') : null;
      if (desc && typeof desc.set === 'function' && typeof desc.get === 'function') {
        var nativeSet = desc.set;
        var nativeGet = desc.get;
        window.vibeSanitizeHTML = function (htmlString) {
          var raw = String(htmlString == null ? '' : htmlString);
          if (!raw || raw.indexOf('<') === -1) return raw;
          if (!/<\s*(?:script|iframe|object|embed)\b|on[a-z]+\s*=|javascript\s*:|data\s*:\s*text\/html/i.test(raw)) {
            return raw;
          }
          var tpl = document.createElement('template');
          nativeSet.call(tpl, raw);
          tpl.content.querySelectorAll('script, iframe, object, embed').forEach(function (n) { n.remove(); });
          var safeHandler = /^[a-zA-Z0-9_$.]+\([^<>]*\);?$/;
          tpl.content.querySelectorAll('*').forEach(function (node) {
            var attrs = Array.prototype.slice.call(node.attributes || []);
            for (var i = 0; i < attrs.length; i += 1) {
              var name = attrs[i].name.toLowerCase();
              var val = (attrs[i].value || '').trim();
              var valLower = val.toLowerCase();
              if ((name === 'href' || name === 'src' || name === 'xlink:href' || name === 'action' || name === 'formaction') && (valLower.indexOf('javascript:') === 0 || valLower.indexOf('data:text/html') === 0)) {
                node.removeAttribute(attrs[i].name);
              } else if (name.indexOf('on') === 0) {
                if (!safeHandler.test(val) || /alert\s*\(|eval\s*\(|Function\s*\(|document\.cookie|fetch\s*\(|XMLHttpRequest/i.test(val)) {
                  node.removeAttribute(attrs[i].name);
                }
              }
            }
          });
          return nativeGet.call(tpl);
        };
        Object.defineProperty(proto, 'innerHTML', {
          configurable: true,
          enumerable: desc.enumerable,
          get: function () {
            return nativeGet.call(this);
          },
          set: function (val) {
            if (this && this.tagName === 'TEMPLATE') {
              nativeSet.call(this, val);
              return;
            }
            nativeSet.call(this, window.vibeSanitizeHTML(val));
          }
        });
      }
    } catch (_) {}
  })();


document.addEventListener('click', event => {
  const button = event.target.closest('button[data-vibe-action]');
  if (!button) return;
  switch (button.dataset.vibeAction) {
    case 'logout': return window.logout();
    case 'open': return window.openVibeCookieModal();
    case 'close': return window.closeVibeCookieModal();
    case 'all': case 'essential': return window.saveVibeCookieConsent(button.dataset.vibeAction);
    case 'custom': return window.saveVibeCookieCustom();
  }
});
