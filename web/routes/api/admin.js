const express = require('express');
const router = express.Router();

const SUPABASE_URL = process.env.INTERNAL_SUPABASE_URL || process.env.SUPABASE_URL || 'http://vibe-supabase-kong:8000';
// Yetkilendirme tamamen veritabanındaki kullanıcı rolü (auth.users raw_app_meta_data->role) ile yapılır

// Katalog metin sanitizasyonu (sunucu tarafı savunma — Stored XSS / payload enjeksiyonu)
function sanitizeCatalogText(value, maxLen = 500) {
  if (value === undefined || value === null) return undefined;
  let s = String(value)
    .replace(/<[^>]*>/g, '')                                   // HTML etiketleri tamamen kaldır
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '');       // kontrol karakterleri
  s = s.trim();
  if (maxLen && s.length > maxLen) s = s.slice(0, maxLen);
  return s;
}

// PostgREST Client Helper (Service Role Yetkisiyle)
async function supabaseRequest(path, options = {}) {
  const url = SUPABASE_URL.replace(/\/app$/, '') + '/rest/v1' + path;
  const serviceKey = process.env.SERVICE_ROLE_KEY;
  const headers = {
    'Content-Type': 'application/json',
    'apikey': serviceKey,
    'Authorization': 'Bearer ' + serviceKey,
    'Prefer': 'return=representation',
    ...options.headers
  };
  const res = await fetch(url, { ...options, headers });
  if (!res.ok) {
    const err = await res.text().catch(() => '');
    throw new Error(`Supabase error: ${res.status} ${err}`);
  }
  const text = await res.text().catch(() => '');
  if (!text || !text.trim()) return null;
  try {
    return JSON.parse(text);
  } catch (e) {
    return text;
  }
}

// Admin Yetki Doğrulama Middleware (Saf Veritabanı Rolü / RBAC)
async function adminGuard(req, res, next) {
  const bearer = req.headers.authorization?.match(/^Bearer (\S+)$/i);
  const cookie = req.headers.cookie?.match(/(?:^|;\s*)vibe_token=([^;]+)/);
  let token;
  try {
    token = bearer?.[1] || (cookie && decodeURIComponent(cookie[1]));
  } catch {}
  if (!token) return res.status(401).json({ success: false, error: 'Oturum açmanız gerekiyor' });
  try {
    const response = await fetch('http://vibe-supabase-auth:9999/user', {
      headers: { Authorization: 'Bearer ' + token },
      signal: AbortSignal.timeout(5000)
    });
    if (!response.ok) {
      const status = [400,401,403,404,422].includes(response.status) ? 401 : 503;
      return res.status(status).json({ success: false, error: 'Oturum doğrulanamadı' });
    }
    const user = await response.json();
    // GoTrue has authenticated this exact token. Bind its session to the live database row.
    const claims = JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString());
    if (!user.id || !claims.session_id || claims.sub !== user.id) {
      return res.status(401).json({ success: false, error: 'Yeniden giriş yapmanız gerekiyor' });
    }
    const role = await supabaseRequest('/rpc/active_admin_role', {
      method: 'POST',
      body: JSON.stringify({ user_id_arg: user.id, session_id_arg: claims.session_id })
    });
    if (!['admin', 'super_admin'].includes(role)) {
      return res.status(403).json({ success: false, error: 'Yönetici yetkisi gerekiyor' });
    }
    req.adminUser = { id: user.id, role };
  } catch {
    return res.status(503).json({ success: false, error: 'Kimlik servisine erişilemiyor' });
  }
  return next();
}

router.use(adminGuard);

// 0. Hafif Yetki Doğrulama Endpointi (Sıfır e-posta sızıntısı)
router.get('/check', (req, res) => {
  res.json({ success: true, isAdmin: true });
});



// -------------------------------------------------------------
// 1. Özet İstatistikler
// -------------------------------------------------------------
router.get('/stats', async (req, res) => {
  try {
    const [categories, apps, favorites, users] = await Promise.all([
      supabaseRequest('/categories?select=id'),
      supabaseRequest('/apps?select=id,status'),
      supabaseRequest('/user_favorites?select=id'),
      supabaseRequest('/rpc/get_admin_users', { method: 'GET' })
    ]);

    res.json({
      success: true,
      stats: {
        totalCategories: Array.isArray(categories) ? categories.length : 0,
        totalApps: Array.isArray(apps) ? apps.length : 0,
        activeApps: Array.isArray(apps) ? apps.filter(a => a.status === 'active').length : 0,
        totalFavorites: Array.isArray(favorites) ? favorites.length : 0,
        totalUsers: Array.isArray(users) ? users.length : 0
      }
    });
  } catch (err) {
    console.error('[AdminAPI] Stats error:', err.message);
    res.status(500).json({ success: false, error: 'İstatistikler alınamadı: ' + err.message });
  }
});

// -------------------------------------------------------------
// 2. Kullanıcılar Listesi
// -------------------------------------------------------------
router.get('/users', async (req, res) => {
  try {
    const users = await supabaseRequest('/rpc/get_admin_users', { method: 'GET' });
    res.json({ success: true, users: Array.isArray(users) ? users : [] });
  } catch (err) {
    console.error('[AdminAPI] Users error:', err.message);
    res.status(500).json({ success: false, error: 'Kullanıcılar alınamadı' });
  }
});

// -------------------------------------------------------------
// 2b. Kullanici Rol Yonetimi ve Askiya Alma
// -------------------------------------------------------------
router.post('/users/:id/role', async (req, res) => {
  const targetUserId = req.params.id;
  const { role } = req.body;
  const callerId = req.adminUser && req.adminUser.id;

  if (!callerId) {
    return res.status(401).json({ success: false, error: 'Oturum bilgisi eksik' });
  }
  if (!role || !['admin', 'authenticated'].includes(role)) {
    return res.status(400).json({ success: false, error: 'Rol yalnızca admin veya authenticated olabilir' });
  }

  try {
    const result = await supabaseRequest('/rpc/admin_set_user_role', {
      method: 'POST',
      body: JSON.stringify({ target_uid: targetUserId, new_role: role, caller_uid: callerId })
    });
    res.json({ success: true, message: result.role === 'admin' ? 'Kullanıcı yönetici yapıldı' : 'Yönetici yetkisi kaldırıldı', role: result.role });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message.includes('Kendi rolunuzu') ? 'Kendi rolünüzü değiştiremezsiniz' : (err.message.includes('Son yoneticinin') ? 'Son yöneticinin yetkisi kaldırılamaz' : 'Rol güncellenemedi: ' + err.message) });
  }
});

router.post('/users/:id/ban', async (req, res) => {
  const targetUserId = req.params.id;
  const { banned } = req.body;
  const callerId = req.adminUser && req.adminUser.id;

  if (!callerId) {
    return res.status(401).json({ success: false, error: 'Oturum bilgisi eksik' });
  }
  if (typeof banned !== 'boolean') {
    return res.status(400).json({ success: false, error: 'banned boolean olmalıdır' });
  }

  try {
    const result = await supabaseRequest('/rpc/admin_set_user_ban', {
      method: 'POST',
      body: JSON.stringify({ target_uid: targetUserId, banned: banned, caller_uid: callerId })
    });
    res.json({ success: true, message: banned ? 'Kullanıcı askıya alındı' : 'Askı kaldırıldı', banned: result.banned });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message.includes('Kendi hesabinizi') ? 'Kendi hesabınızı askıya alamazsınız' : (err.message.includes('Son yonetici') ? 'Son yönetici askıya alınamaz' : 'İşlem başarısız: ' + err.message) });
  }
});

// 2c. Kullanıcı Kalıcı Silme (tüm verileriyle: favoriler, uygulama verileri, oturumlar)
router.delete('/users/:id', async (req, res) => {
  const targetUserId = req.params.id;
  const callerId = req.adminUser && req.adminUser.id;

  if (!callerId) {
    return res.status(401).json({ success: false, error: 'Oturum bilgisi eksik' });
  }

  try {
    const result = await supabaseRequest('/rpc/admin_delete_user', {
      method: 'POST',
      body: JSON.stringify({ target_uid: targetUserId, caller_uid: callerId })
    });
    const summary = result && (result.deleted_favorites || result.deleted_app_data || result.deleted_audio_progress)
      ? ` (${result.deleted_favorites} favori, ${result.deleted_app_data} uygulama verisi, ${result.deleted_audio_progress} ses kaydı silindi)` : '';
    res.json({ success: true, message: 'Kullanıcı ve tüm verileri kalıcı olarak silindi' + summary });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message.includes('Kendi hesabinizi') ? 'Kendi hesabınızı silemezsiniz' : (err.message.includes('Son yonetici') ? 'Son yönetici silinemez' : 'Kullanıcı silinemedi: ' + err.message) });
  }
});

// -------------------------------------------------------------
// 3. Kategoriler CRUD
// -------------------------------------------------------------
router.get('/categories', async (req, res) => {
  try {
    const categories = await supabaseRequest('/categories?select=*&order=sort_order.asc,created_at.asc');
    res.json({ success: true, categories });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/categories', async (req, res) => {
  const { id, title, icon, color, sort_order } = req.body;
  if (!id || !title) {
    return res.status(400).json({ success: false, error: 'Kategori ID ve Başlık zorunludur' });
  }

  try {
    const created = await supabaseRequest('/categories', {
      method: 'POST',
      body: JSON.stringify({
        id: String(id).trim().toLowerCase(),
        title: sanitizeCatalogText(title, 80) || '',
        icon: sanitizeCatalogText(icon, 40) || '',
        color: color || 'emerald',
        sort_order: Number(sort_order) || 0
      })
    });
    res.json({ success: true, category: created[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Kategori eklenemedi: ' + err.message });
  }
});

router.put('/categories/:id', async (req, res) => {
  const catId = req.params.id;
  const { title, icon, color, sort_order } = req.body;

  try {
    const updated = await supabaseRequest(`/categories?id=eq.${encodeURIComponent(catId)}`, {
      method: 'PATCH',
      body: JSON.stringify({
        title: title !== undefined ? sanitizeCatalogText(title, 80) : undefined,
        icon: icon !== undefined ? sanitizeCatalogText(icon, 40) : undefined,
        color: color !== undefined ? String(color).trim() : undefined,
        sort_order: sort_order !== undefined ? Number(sort_order) : undefined
      })
    });
    res.json({ success: true, category: updated[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Kategori güncellenemedi: ' + err.message });
  }
});

router.delete('/categories/:id', async (req, res) => {
  const catId = req.params.id;
  try {
    await supabaseRequest(`/categories?id=eq.${encodeURIComponent(catId)}`, {
      method: 'DELETE'
    });
    res.json({ success: true, message: 'Kategori silindi' });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Kategori silinemedi: ' + err.message });
  }
});


// -------------------------------------------------------------
// 3b. Kategori Sıralaması (Sürükle/Bırak)
// -------------------------------------------------------------
router.post('/categories/reorder', async (req, res) => {
  const { order } = req.body;
  if (!Array.isArray(order) || order.length === 0) {
    return res.status(400).json({ success: false, error: 'Geçersiz sıralama listesi' });
  }
  try {
    await Promise.all(order.map((catId, idx) =>
      supabaseRequest('/categories?id=eq.' + encodeURIComponent(String(catId)), {
        method: 'PATCH',
        body: JSON.stringify({ sort_order: idx })
      })
    ));
    res.json({ success: true, message: 'Kategori sıralaması güncellendi' });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Sıralama kaydedilemedi: ' + err.message });
  }
});

// -------------------------------------------------------------
// 4. Uygulamalar CRUD
// -------------------------------------------------------------
router.get('/apps', async (req, res) => {
  try {
    const apps = await supabaseRequest('/apps?select=*&order=sort_order.asc,created_at.asc');
    res.json({ success: true, apps });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});


// Geliştirici Önerileri - developer_recommended=true olan uygulamalar
router.get('/apps/developer-recommendations', async (req, res) => {
  try {
    const apps = await supabaseRequest('/apps?select=id&developer_recommended=eq.true&order=sort_order.asc,created_at.asc');
    res.json({ success: true, apps: apps.map(a => a.id) });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/apps', async (req, res) => {
  const { id, category_id, name, desc, icon, url, action, status, sort_order } = req.body;
  if (!id || !name || !url) {
    return res.status(400).json({ success: false, error: 'Uygulama ID, İsim ve URL zorunludur' });
  }

  try {
    const created = await supabaseRequest('/apps', {
      method: 'POST',
      body: JSON.stringify({
        id: String(id).trim().toLowerCase(),
        category_id: category_id || null,
        name: String(name).trim(),
        desc: sanitizeCatalogText(desc, 500) || '',
        icon: sanitizeCatalogText(icon, 40) || '',
        url: String(url).trim(),
        action: action || 'Uygulamayı Aç',
        status: status || 'active',
        sort_order: Number(sort_order) || 0,
        updated_at: new Date().toISOString()
      })
    });
    res.json({ success: true, app: created[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Uygulama eklenemedi: ' + err.message });
  }
});

// Uygulama Siralamasi (surukle/birak; kategori degisimi dahil)
router.post('/apps/reorder', async (req, res) => {
  const { updates } = req.body;
  if (!Array.isArray(updates) || updates.length === 0) {
    return res.status(400).json({ success: false, error: 'Gecersiz guncelleme listesi' });
  }
  try {
    await Promise.all(updates.map(u =>
      supabaseRequest('/apps?id=eq.' + encodeURIComponent(String(u.id)), {
        method: 'PATCH',
        body: JSON.stringify({
          category_id: u.category_id !== undefined ? (u.category_id || null) : undefined,
          sort_order: Number(u.sort_order) || 0,
          updated_at: new Date().toISOString()
        })
      })
    ));
    res.json({ success: true, message: 'Uygulama sıralaması güncellendi' });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Sıralama kaydedilemedi: ' + err.message });
  }
});

router.put('/apps/:id', async (req, res) => {
  const appId = req.params.id;
  const { category_id, name, desc, icon, url, action, status, sort_order } = req.body;

  try {
    const updated = await supabaseRequest(`/apps?id=eq.${encodeURIComponent(appId)}`, {
      method: 'PATCH',
      body: JSON.stringify({
        category_id: category_id !== undefined ? (category_id || null) : undefined,
        name: name !== undefined ? sanitizeCatalogText(name, 120) : undefined,
        desc: desc !== undefined ? sanitizeCatalogText(desc, 500) : undefined,
        icon: icon !== undefined ? sanitizeCatalogText(icon, 40) : undefined,
        url: url !== undefined ? String(url).trim() : undefined,
        action: action !== undefined ? String(action).trim() : undefined,
        status: status !== undefined ? String(status).trim() : undefined,
        sort_order: sort_order !== undefined ? Number(sort_order) : undefined,
        updated_at: new Date().toISOString()
      })
    });
    res.json({ success: true, app: updated[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Uygulama güncellenemedi: ' + err.message });
  }
});

router.delete('/apps/:id', async (req, res) => {
  const appId = req.params.id;
  try {
    await supabaseRequest(`/apps?id=eq.${encodeURIComponent(appId)}`, {
      method: 'DELETE'
    });
    res.json({ success: true, message: 'Uygulama silindi' });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Uygulama silinemedi: ' + err.message });
  }
});

// Geliştirici Önerisi Toggle - developer_recommended alanını güncelle
router.patch('/apps/:id/developer-recommended', async (req, res) => {
  const { developer_recommended } = req.body;
  const appId = req.params.id;
  if (typeof developer_recommended !== 'boolean') {
    return res.status(400).json({ success: false, error: 'developer_recommended boolean olmalıdır' });
  }
  try {
    const updated = await supabaseRequest('/apps?id=eq.' + encodeURIComponent(appId), {
      method: 'PATCH',
      body: JSON.stringify({ developer_recommended, updated_at: new Date().toISOString() })
    });
    res.json({ success: true, app: updated[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Geliştirici önerisi güncellenemedi: ' + err.message });
  }
});

module.exports = router;
