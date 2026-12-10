const express = require('express');
const path = require('path');
const crypto = require('crypto');
const app = express();
app.disable('x-powered-by');
const port = process.env.PORT || 3000;

app.use(express.json());

// CSP Nonce Generator - generates a unique nonce per request
app.use((req, res, next) => {
  res.locals.cspNonce = crypto.randomBytes(16).toString('base64');
  // Set CSP header with nonce
  const nonce = res.locals.cspNonce;
  res.setHeader('Content-Security-Policy', 
    `default-src 'self' https: data: blob:; ` +
    `script-src 'self' 'nonce-${nonce}' https:; ` +
    `style-src 'self' 'unsafe-inline' https:; ` +
    `img-src 'self' data: blob: https:; ` +
    `font-src 'self' data: https:; ` +
    `connect-src 'self' https: wss:; ` +
    `worker-src 'self' blob:; ` +
    `frame-src 'self' https:; ` +
    `object-src 'none'; ` +
    `base-uri 'self'; ` +
    `frame-ancestors 'self';`
  );
  next();
});

// Statik Dosyalar (CSS, JS, Uygulama Varlıkları - Cache Destekli)
app.use('/static', express.static(path.join(__dirname, 'public'), { maxAge: '1d' }));

// Ortak Sayfa Şablonu (Tailwind, Header, Zero-Flicker SSO Auth & Token Refresh)
const pageTemplate = require('./template');

// Middleware to attach pageTemplate with nonce to res.locals
app.use((req, res, next) => {
  res.locals.pageTemplate = (title, content, extraHead = '') => pageTemplate(title, content, extraHead, res.locals.cspNonce);
  next();
});

// Health Check Endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'vibe-web',
    timestamp: new Date().toISOString()
  });
});

// -------------------------------------------------------------
// 1. Dahili Backend API Router (/api/*)
// -------------------------------------------------------------
app.use('/api', require('./routes/api'));

// -------------------------------------------------------------
// 2. Vitrin & SSO Auth Sayfaları (Ana Sayfa Doğrudan /)
// -------------------------------------------------------------
app.get('/', (req, res) => require('./routes/vitrin')(res.locals.pageTemplate)(req, res));
require('./routes/legal')(app, (req, res) => require('./routes/legal')(res.locals.pageTemplate)(req, res));
app.get('/app', (req, res) => res.redirect(301, '/'));

app.get(['/auth', '/app/auth'], (req, res) => require('./routes/auth')(res.locals.pageTemplate)(req, res));
app.get(['/admin', '/app/admin'], (req, res) => require('./routes/admin')(res.locals.pageTemplate)(req, res));

// -------------------------------------------------------------
// 3. Mikro Uygulama Modülleri (Hem /:name hem /app/:name destekli)
// -------------------------------------------------------------
const routeMap = [
  { paths: ['/sudoku', '/app/sudoku'], route: './routes/sudoku' },
  { paths: ['/qr-studio', '/app/qr-studio'], route: './routes/qr' },
  { paths: ['/doviz-cevirici', '/app/doviz-cevirici'], route: './routes/doviz' },
  { paths: ['/lezzet-atolyesi', '/app/lezzet-atolyesi'], route: './routes/lezzet' },
  { paths: ['/sozden-sarkiya', '/app/sozden-sarkiya'], route: './routes/muzik' },
  { paths: ['/kultur-arena', '/app/kultur-arena'], route: './routes/kultur' },
  { paths: ['/dizi-rehberi', '/app/dizi-rehberi'], route: './routes/dizi' },
  { paths: ['/sanat-galerisi', '/app/sanat-galerisi'], route: './routes/sanat' },
  { paths: ['/tatil-takvimi', '/app/tatil-takvimi'], route: './routes/tatil' },
  { paths: ['/karbon-metre', '/app/karbon-metre'], route: './routes/karbon' },
  { paths: ['/tarim-hava', '/app/tarim-hava'], route: './routes/tarim' },
  { paths: ['/klasik-kutuphane', '/app/klasik-kutuphane'], route: './routes/kutuphane' },
  { paths: ['/kuresel-gostergeler', '/app/kuresel-gostergeler'], route: './routes/refah' },
  { paths: ['/oyun-radar', '/app/oyun-radar'], route: './routes/oyun' },
  { paths: ['/sizinti-kontrol', '/app/sizinti-kontrol'], route: './routes/sizinti' },
  { paths: ['/web-security-scanner', '/app/web-security-scanner'], route: './routes/web-security-scanner' },
  { paths: ['/kvkk-gdpr-scanner', '/app/kvkk-gdpr-scanner'], route: './routes/kvkk-gdpr-scanner' },
  { paths: ['/dns-kontrol', '/app/dns-kontrol'], route: './routes/dns' },
  { paths: ['/github-analitik', '/app/github-analitik'], route: './routes/github' },
  { paths: ['/doga-sesleri', '/app/doga-sesleri'], route: './routes/doga' },
  { paths: ['/molekul-studyosu', '/app/molekul-studyosu'], route: './routes/molekul' },
  { paths: ['/iss-takip', '/app/iss-takip'], route: './routes/iss' },
  { paths: ['/cografya-atlasi', '/app/cografya-atlasi'], route: './routes/atlas' },
  { paths: ['/hava-kalitesi', '/app/hava-kalitesi'], route: './routes/havakalite' },
  { paths: ['/oyun-arsivi', '/app/oyun-arsivi'], route: './routes/oyunlib' },
  { paths: ['/kripto-trend', '/app/kripto-trend'], route: './routes/kripto' },
  { paths: ['/ip-konum', '/app/ip-konum'], route: './routes/ipgeo' },
  { paths: ['/gida-alerji', '/app/gida-alerji'], route: './routes/gida' },
  { paths: ['/dunya-radyo', '/app/dunya-radyo'], route: './routes/radyo' },
  { paths: ['/sehir-bisiklet', '/app/sehir-bisiklet'], route: './routes/bisiklet' },
  { paths: ['/renk-studyosu', '/app/renk-studyosu'], route: './routes/renk' },
  { paths: ['/sayilar-atlasi', '/app/sayilar-atlasi'], route: './routes/sayilar' },
  { paths: ['/evcil-rehber', '/app/evcil-rehber'], route: './routes/evcil' },
  { paths: ['/deniz-dalga', '/app/deniz-dalga'], route: './routes/deniz' },
  { paths: ['/deprem-radari', '/app/deprem-radari'], route: './routes/deprem' },
  { paths: ['/unesco-miras', '/app/unesco-miras'], route: './routes/unesco' },
  { paths: ['/sesli-kitap', '/app/sesli-kitap'], route: './routes/seslikitap' },
  { paths: ['/nobel-arsivi', '/app/nobel-arsivi'], route: './routes/nobel' },
  { paths: ['/oyun-rekorlari', '/app/oyun-rekorlari'], route: './routes/speedrun' },
  { paths: ['/gitar-akor', '/app/gitar-akor'], route: './routes/akor' },
  { paths: ['/siir-antolojisi', '/app/siir-antolojisi'], route: './routes/siir' },
  { paths: ['/http-status', '/app/http-status'], route: './routes/httpstatus' },
  { paths: ['/nobetci-eczane', '/app/nobetci-eczane'], route: './routes/eczane' },
  { paths: ['/ilac-rehberi', '/app/ilac-rehberi'], route: './routes/ilac' },
  { paths: ['/kas-anatomisi', '/app/kas-anatomisi'], route: './routes/egzersiz' },
  { paths: ['/klinik-arastirma', '/app/klinik-arastirma'], route: './routes/klinik' },
  { paths: ['/dso-saglik', '/app/dso-saglik'], route: './routes/dso' },
  { paths: ['/lezzet-atolyesi', '/app/lezzet-atolyesi'], route: './routes/lezzet' },
  { paths: ['/gorsel-boyutlandirici', '/app/gorsel-boyutlandirici'], route: './routes/gorsel' },
  { paths: ['/dosya-donusturucu', '/app/dosya-donusturucu'], route: './routes/donusturucu' },
  { paths: ['/barkod-studyosu', '/app/barkod-studyosu'], route: './routes/barkod' },
  { paths: ['/akademik-radar', '/app/akademik-radar'], route: './routes/akademik' },
  { paths: ['/yazar-atif', '/app/yazar-atif'], route: './routes/yazar' }
];

// scripts/apps-manifest.json içindeki yeni uygulamaları otomatik olarak routeMap'e dahil et
try {
  const fs = require('fs');
  const manifestPath = fs.existsSync(path.join(__dirname, 'apps-manifest.json')) ? path.join(__dirname, 'apps-manifest.json') : path.join(__dirname, '..', 'scripts', 'apps-manifest.json');
  if (fs.existsSync(manifestPath)) {
    const registeredRoutes = new Set(routeMap.map(r => r.route));
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    manifest.forEach(m => {
      if (!m.routeFile) return;
      const relRoute = './' + m.routeFile.replace(/^web\//, '').replace(/\.js$/, '');
      if (!registeredRoutes.has(relRoute)) {
        const cleanUrl = (m.url && m.url.startsWith('/')) ? m.url : ('/' + m.id);
        routeMap.push({
          paths: [cleanUrl, '/app' + cleanUrl],
          route: relRoute
        });
        registeredRoutes.add(relRoute);
      }
    });
  }
} catch (err) {
  console.warn('[Server] Manifest otomatik rota yükleme uyarısı:', err.message);
}

routeMap.forEach(item => {
  const handlerFactory = require(item.route);
  if (typeof handlerFactory === 'function') {
    // Create middleware that gets template at request time
    const middleware = (req, res, next) => {
      const template = res.locals.pageTemplate;
      const handlerFactory = require(item.route);
      if (typeof handlerFactory === 'function') {
        const h = handlerFactory(res.locals.pageTemplate);
        if (h && Array.isArray(h.stack)) {
          return h(req, res, next);
        } else {
          return h(req, res);
        }
      } else {
        // Fallback for non-function exports
        const handler = require(item.route);
        if (handler && Array.isArray(handler.stack)) {
          return handler(req, res, next);
        } else {
          return handler(req, res);
        }
      }
    };
    if (Array.isArray(middleware.stack)) {
      app.use(item.paths, middleware);
    } else {
      app.get(item.paths, middleware);
    }
  } else {
    // Fallback for non-function exports
    const middleware = (req, res, next) => {
      const handler = require(item.route);
      if (handler && Array.isArray(handler.stack)) {
        return handler(req, res, next);
      } else {
        return handler(req, res);
      }
    };
    if (Array.isArray(middleware.stack)) {
      app.use(item.paths, middleware);
    } else {
      app.get(item.paths, middleware);
    }
  }
});

// Sunucuyu Başlat
app.listen(port, () => {
  console.log(`VibeCodedApps web service running on port ${port}`);
});
