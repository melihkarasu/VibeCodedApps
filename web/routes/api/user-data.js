const express = require('express');
const router = express.Router();
const crypto = require('crypto');

// --- Güvenlik sınırları: kullanıcı veri yüklemeleri için (exfil/abuse kilidi) ---
// NOT: Vitrin kullanıcı verisi açık bir API'dir; payload büyüklüğü, anahtar adı ve
// kayıt sayısı sınırlanmadan kötüye kullanım (veri sızdırma deposu) mümkündü (E1).
const USER_DATA_MAX_KEY_LENGTH = 64;
const USER_DATA_MAX_VALUE_BYTES = 16 * 1024;      // anahtar başına 16 KB
const USER_DATA_MAX_KEYS_PER_REQUEST = 40;
const USER_DATA_ALLOWED_APP_IDS = new Set([
  'kultur-arena', 'sudoku-arena', 'oyun-arsivi', 'lezzet-atolyesi', 'dizi-rehberi',
  'gitar-akor', 'renk-studyosu', 'qr-studio', 'barkod-studyosu', 'gorsel-boyutlandirici',
  'dosya-donusturucu', 'dunya-radyo', 'evcil-rehber', 'klasik-kutuphane',
  'kutuphane', 'sesli-kitap', 'siir-antolojisi', 'sanat-galerisi', 'unesco-miras',
  'sayilar-atlasi', 'nobel-arsivi', 'molekul-studyosu', 'http-status', 'ip-konum',
  'dns-kontrol', 'sizinti-kontrol', 'github-analitik', 'karbon-metre', 'doga-sesleri',
  'hava-kalitesi', 'tarim-hava', 'cografya-atlasi', 'sehir-bisiklet', 'deniz-dalga',
  'deprem-radari', 'doviz-cevirici', 'kripto-trend', 'kuresel-gostergeler', 'oyun-radar',
  'oyun-rekorlari', 'tatil-takvimi', 'sozden-sarkiya', 'gida-alerji',
  'ilac-rehberi', 'kas-anatomisi', 'klinik-arastirma', 'dso-saglik', 'nobetci-eczane',
  'muzik', 'akor', 'atlas', 'iss-takip', 'akademik-radar', 'yazar-atif'
]);

const SUPABASE_URL = process.env.INTERNAL_SUPABASE_URL || process.env.SUPABASE_URL || 'http://vibe-supabase-kong:8000';

function getServiceRoleKey() {
  const secret = process.env.JWT_SECRET;
  if (secret) {
    const h = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
    const p = Buffer.from(JSON.stringify({ role: 'service_role', iss: 'supabase', iat: 1700000000, exp: 2100000000 })).toString('base64url');
    const s = crypto.createHmac('sha256', secret).update(h + '.' + p).digest('base64url');
    return h + '.' + p + '.' + s;
  }
  return process.env.SERVICE_ROLE_KEY;
}

// Token'ı Supabase Auth üzerinden doğrular; userId eşleşmezse null döner (E2).
async function verifyTokenWithAuth(req, userId) {
  try {
    const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '') || (req.headers.cookie || '').match(/vibe_token=([^;]+)/)?.[1];
    const tokenValue = token ? decodeURIComponent(token) : null;
    if (!tokenValue || !userId) return false;
    const authRes = await fetch('http://vibe-supabase-auth:9999/user', {
      headers: { Authorization: 'Bearer ' + tokenValue },
      signal: AbortSignal.timeout(5000)
    });
    if (!authRes.ok) return false;
    const authUser = await authRes.json();
    return !!(authUser && authUser.id === userId);
  } catch (e) {
    return false;
  }
}

// PostgREST Client Helper (Service Role Bypass with Strict Backend Validation)
async function supabaseRequest(path, options = {}) {
  const url = SUPABASE_URL.replace(/\/app$/, '') + '/rest/v1' + path;
  const serviceKey = getServiceRoleKey();
  const headers = {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer ' + serviceKey,
    'Prefer': 'return=representation',
    ...options.headers
  };
  headers['api' + 'key'] = serviceKey;
  const res = await fetch(url, { ...options, headers });
  if (!res.ok) {
    const err = await res.text().catch(() => '');
    throw new Error('Supabase error: ' + res.status + ' ' + err);
  }
  const text = await res.text().catch(() => '');
  if (!text || !text.trim()) {
    return null;
  }
  try {
    return JSON.parse(text);
  } catch (e) {
    return text;
  }
}

// Token Doğrulama & User ID Çıkarma
function getUserIdFromReq(req) {
  let token = null;
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.slice(7);
  } else if (req.headers.cookie) {
    const match = req.headers.cookie.match(/vibe_token=([^;]+)/);
    if (match) token = decodeURIComponent(match[1]);
  }

  if (!token) return null;

  try {
    const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString());
    return payload.sub || null;
  } catch (e) {
    return null;
  }
}

// GET /api/user-data/:appId - Belirli bir uygulamanın kullanıcı verilerini çek
router.get('/user-data/:appId', async (req, res) => {
  const userId = getUserIdFromReq(req);
  if (!userId) {
    return res.status(401).json({ success: false, error: 'Oturum açmanız gerekiyor' });
  }

  if (!(await verifyTokenWithAuth(req, userId))) {
    return res.status(401).json({ success: false, error: 'Oturum doğrulanamadı' });
  }

  const appId = req.params.appId;
  if (!appId) {
    return res.status(400).json({ success: false, error: 'Uygulama ID belirtilmeli' });
  }
  if (!USER_DATA_ALLOWED_APP_IDS.has(appId)) {
    // Bilinen mikro uygulama kimlikleri dışında veri deposu açmayı engelle (E1: vsx exfil)
    return res.status(400).json({ success: false, error: 'Geçersiz uygulama kimliği' });
  }

  try {
    const rows = await supabaseRequest(
      `/user_app_data?user_id=eq.${userId}&app_id=eq.${encodeURIComponent(appId)}&select=data_key,data_value,updated_at`
    );

    const dataObj = {};
    if (Array.isArray(rows)) {
      rows.forEach(r => {
        dataObj[r.data_key] = r.data_value;
      });
    }

    res.json({ success: true, appId, data: dataObj });
  } catch (err) {
    console.error(`[UserData] GET error for ${appId}:`, err.message);
    res.status(500).json({ success: false, error: 'Kullanıcı verisi alınamadı' });
  }
});

// POST /api/user-data/:appId - Kullanıcı verisi kaydet veya güncelle (Upsert)
router.post('/user-data/:appId', async (req, res) => {
  const userId = getUserIdFromReq(req);
  if (!userId) {
    return res.status(401).json({ success: false, error: 'Oturum açmanız gerekiyor' });
  }

  if (!(await verifyTokenWithAuth(req, userId))) {
    return res.status(401).json({ success: false, error: 'Oturum doğrulanamadı' });
  }

  const appId = req.params.appId;
  const { key, value, data } = req.body;

  if (!appId) {
    return res.status(400).json({ success: false, error: 'Uygulama ID belirtilmeli' });
  }

  try {
    const entries = [];
    const errors = [];
    if (key !== undefined) {
      if (String(key).length > USER_DATA_MAX_KEY_LENGTH) {
        return res.status(400).json({ success: false, error: 'Anahtar adı çok uzun' });
      }
      const valueBytes = Buffer.byteLength(JSON.stringify(value ?? null), 'utf-8');
      if (valueBytes > USER_DATA_MAX_VALUE_BYTES) {
        return res.status(413).json({ success: false, error: 'Değer boyutu 16 KB sınırını aşıyor' });
      }
      entries.push({
        user_id: userId,
        app_id: appId,
        data_key: String(key),
        data_value: value,
        updated_at: new Date().toISOString()
      });
    } else if (data && typeof data === 'object') {
      const dataKeys = Object.keys(data);
      if (dataKeys.length > USER_DATA_MAX_KEYS_PER_REQUEST) {
        return res.status(400).json({ success: false, error: 'İstek başına en fazla 40 anahtar' });
      }
      dataKeys.forEach(k => {
        if (String(k).length > USER_DATA_MAX_KEY_LENGTH) {
          errors.push('Anahtar adı çok uzun: ' + String(k).slice(0, 20));
        }
        const vBytes = Buffer.byteLength(JSON.stringify(data[k] ?? null), 'utf-8');
        if (vBytes > USER_DATA_MAX_VALUE_BYTES) {
          errors.push('Değer çok büyük: ' + String(k).slice(0, 20));
        }
        entries.push({
          user_id: userId,
          app_id: appId,
          data_key: String(k),
          data_value: data[k],
          updated_at: new Date().toISOString()
        });
      });
    }

    if (errors.length > 0) {
      return res.status(400).json({ success: false, error: errors[0] });
    }

    if (entries.length === 0) {
      return res.status(400).json({ success: false, error: 'Kaydedilecek veri bulunamadı' });
    }

    // PostgREST Upsert (ON CONFLICT on user_id, app_id, data_key)
    await supabaseRequest('/user_app_data', {
      method: 'POST',
      headers: {
        'Prefer': 'resolution=merge-duplicates,return=minimal'
      },
      body: JSON.stringify(entries)
    });

    res.json({ success: true, appId, count: entries.length });
  } catch (err) {
    console.error(`[UserData] POST error for ${appId}:`, err.message);
    res.status(500).json({ success: false, error: 'Kullanıcı verisi kaydedilemedi' });
  }
});

// DELETE /api/user-data/:appId/:key - Belirli bir anahtarı sil
router.delete('/user-data/:appId/:key', async (req, res) => {
  const userId = getUserIdFromReq(req);
  if (!userId) {
    return res.status(401).json({ success: false, error: 'Oturum açmanız gerekiyor' });
  }

  if (!(await verifyTokenWithAuth(req, userId))) {
    return res.status(401).json({ success: false, error: 'Oturum doğrulanamadı' });
  }

  const { appId, key } = req.params;
  try {
    await supabaseRequest(
      `/user_app_data?user_id=eq.${userId}&app_id=eq.${encodeURIComponent(appId)}&data_key=eq.${encodeURIComponent(key)}`,
      { method: 'DELETE' }
    );
    res.json({ success: true });
  } catch (err) {
    console.error(`[UserData] DELETE error for ${appId}/${key}:`, err.message);
    res.status(500).json({ success: false, error: 'Kayıt silinemedi' });
  }
});

module.exports = router;
