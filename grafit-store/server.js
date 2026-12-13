/* ГРАФИТ — demo e-commerce platform server.
   Node.js core only: REST API, cookie sessions, role-based admin,
   JSON persistence, SEO endpoints and SPA fallback. */
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');

/* On Vercel the code is bundled into a single file, so __dirname may point
   somewhere unexpected. Resolve the project root from several candidates. */
const IS_VERCEL = !!process.env.VERCEL || !!process.env.NOW_REGION;
function resolveDir(rel, marker) {
  const candidates = [path.join(__dirname, rel), path.join(process.cwd(), rel), path.join(__dirname, '..', rel)];
  const found = candidates.find(p => !marker || fs.existsSync(path.join(p, marker)));
  return found || path.join(__dirname, rel);
}
const ROOT = __dirname;
const PUBLIC = resolveDir('public', 'index.html');
const SEED_DB = path.join(resolveDir('data', 'db.json'), 'db.json');
// Literal requires are picked up by Vercel's Node File Trace, so the seed
// data and the HTML shell end up inside the function bundle regardless of
// where __dirname / process.cwd() point at runtime.
const SEED = require('./data/db.json');
const INDEX_HTML = require('./data/shell.js');
// Serverless filesystems are read-only: keep the mutable copy in /tmp.
const DB_PATH = IS_VERCEL ? path.join(os.tmpdir(), 'grafit-db.json') : SEED_DB;
const UPLOADS = IS_VERCEL ? path.join(os.tmpdir(), 'grafit-uploads') : path.join(ROOT, 'uploads');
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '0.0.0.0';

fs.mkdirSync(UPLOADS, { recursive: true });
let db;
if (IS_VERCEL) {
  // On a warm instance keep whatever was written earlier; otherwise seed /tmp.
  db = fs.existsSync(DB_PATH) ? JSON.parse(fs.readFileSync(DB_PATH, 'utf8')) : JSON.parse(JSON.stringify(SEED));
  if (!fs.existsSync(DB_PATH)) fs.writeFileSync(DB_PATH, JSON.stringify(db));
} else {
  db = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
}

function save() {
  const tmp = DB_PATH + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, DB_PATH);
}
const uid = (prefix = '') => prefix + crypto.randomBytes(6).toString('hex');
const hash = (pw, salt) => crypto.scryptSync(String(pw), salt, 64).toString('hex');
const safeEqual = (a, b) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && crypto.timingSafeEqual(x, y); };

// ---------------------------------------------------------------- utilities
function norm(s) {
  return String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/[^a-z0-9а-я]+/gi, '');
}
function tokens(s) {
  return String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/[^a-z0-9а-я]+/gi, ' ').trim().split(/\s+/).filter(Boolean);
}
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function money(n) { return new Intl.NumberFormat('ru-RU').format(Math.round(n)) + ' ₽'; }
function cleanUser(u) {
  if (!u) return null;
  const { passwordHash, salt, ...rest } = u;
  return rest;
}
function getSessionUser(req) {
  const cookie = (req.headers.cookie || '').split(';').map(s => s.trim()).find(s => s.startsWith('gf_session='));
  let token = cookie ? cookie.slice('gf_session='.length) : '';
  if (!token && req.headers.authorization) token = req.headers.authorization.replace(/^Bearer\s+/i, '');
  if (!token) return null;
  const s = db.sessions.find(x => x.token === token && x.expiresAt > Date.now());
  if (!s) return null;
  return db.users.find(u => u.id === s.userId) || null;
}
function setSession(res, user) {
  const token = uid('s_') + crypto.randomBytes(12).toString('hex');
  db.sessions = db.sessions.filter(s => s.userId !== user.id && s.expiresAt > Date.now());
  db.sessions.push({ token, userId: user.id, expiresAt: Date.now() + 14 * 86400000 });
  save();
  res.setHeader('Set-Cookie', `gf_session=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${14 * 86400}`);
  return token;
}
function send(res, status, body, headers = {}) {
  const payload = typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body);
  res.writeHead(status, Object.assign({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }, headers));
  res.end(payload);
}
const ok = (res, data) => send(res, 200, data);
const fail = (res, status, message) => send(res, status, { error: message });

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', c => { size += c.length; if (size > 8 * 1024 * 1024) { reject(new Error('Слишком большой запрос')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => {
      try { resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {}); }
      catch (e) { reject(new Error('Некорректный JSON')); }
    });
    req.on('error', reject);
  });
}

// primitive rate limiting (per process, per IP)
const hits = new Map();
function rateLimit(req, res, key, limit = 12, windowMs = 60000) {
  const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'local').split(',')[0].trim();
  const k = key + ':' + ip;
  const now = Date.now();
  const arr = (hits.get(k) || []).filter(t => now - t < windowMs);
  if (arr.length >= limit) { fail(res, 429, 'Слишком много запросов. Попробуйте через минуту.'); return false; }
  arr.push(now); hits.set(k, arr); return true;
}
function originOk(req) {
  const origin = req.headers.origin;
  if (!origin) return true;
  let oHost;
  try { oHost = new URL(origin).host; } catch (e) { return false; }
  const reqHost = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();
  const bare = h => String(h).split(':')[0];
  if (oHost === reqHost || bare(oHost) === bare(reqHost)) return true;
  // proxied live preview (e2b) forwards the browser origin under a different Host
  if (/\.e2b\.app$/.test(bare(oHost))) return true;
  return false;
}
function requireRole(req, res, roles) {
  const user = getSessionUser(req);
  if (!user) { fail(res, 401, 'Требуется авторизация'); return null; }
  if (roles && !roles.includes(user.role)) { fail(res, 403, 'Недостаточно прав'); return null; }
  return user;
}

// ---------------------------------------------------------------- catalog
const byId = id => db.products.find(p => p.id === id);
const bySlug = slug => db.products.find(p => p.slug === slug);
const canBuy = p => p.availability.state === 'in_stock' || (p.availability.state === 'order' && p.availability.supplierConfirmed);
const categoryName = id => (db.categories.find(c => c.id === id) || {}).name || id;

function searchScore(p, q) {
  if (!q) return 1;
  const nq = norm(q), tq = tokens(q);
  const hay = [p.name, p.brand, p.sku, categoryName(p.category), p.sub, p.description, p.shortSpecs.join(' '), Object.values(p.attrs).join(' ')].join(' ');
  const nh = norm(hay);
  if (nh.includes(nq)) return 100 - nh.indexOf(nq) * 0.01;
  const th = tokens(hay).join(' ');
  if (tq.every(t => th.includes(t))) return 50;
  // transliteration-ish / compact model variants: rtx4070 <-> rtx 4070
  const compact = nh.replace(/[a-zа-я]/g, '');
  if (nq.length > 4 && compact && norm(q).replace(/[a-zа-я]/g, '') === compact) return 20;
  return 0;
}

function baseItems(params) {
  let items = db.products.slice();
  if (params.category) items = items.filter(p => p.category === params.category);
  else if (params.categories) {
    const set = params.categories.split(',').filter(Boolean);
    items = items.filter(p => set.includes(p.category));
  }
  if (params.sub) {
    const subs = params.sub.split(',').filter(Boolean);
    items = items.filter(p => subs.some(s => p.sub === s || (p.attrs.sub === s)));
  }
  if (params.group) {
    const cats = db.categories.filter(c => c.group === params.group).map(c => c.id);
    items = items.filter(p => cats.includes(p.category));
  }
  if (params.q) items = items.map(p => ({ p, score: searchScore(p, params.q) })).filter(x => x.score > 0).sort((a, b) => b.score - a.score).map(x => x.p);
  if (params.ids) { const set = params.ids.split(','); items = items.filter(p => set.includes(p.id)); }
  return items;
}

function applyFilters(items, params, cat) {
  let out = items;
  const reserved = new Set(['category', 'categories', 'sub', 'group', 'q', 'sort', 'page', 'limit', 'minPrice', 'maxPrice', 'inStock', 'ids', 'landing']);
  const defs = cat ? cat.filters : [];
  for (const [key, raw] of Object.entries(params)) {
    if (reserved.has(key) || !raw) continue;
    const def = defs.find(d => d.key === key);
    const values = String(raw).split(',').filter(Boolean);
    if (def && def.type === 'range') {
      const parts = values[0].split(':').map(Number);
      const min = isNaN(parts[0]) ? -Infinity : parts[0];
      const max = parts.length > 1 && !isNaN(parts[1]) ? parts[1] : Infinity;
      out = out.filter(p => {
        const v = Number(p.attrs[key]);
        return !isNaN(v) && v >= min && v <= max;
      });
    } else {
      out = out.filter(p => {
        let v = p.attrs[key] !== undefined ? p.attrs[key] : (key === 'sub' ? p.sub : undefined);
        if (v === undefined) return false;
        const arr = Array.isArray(v) ? v.map(String) : [String(v)];
        return values.some(x => arr.some(a => a.toLowerCase() === x.toLowerCase()));
      });
    }
  }
  if (params.minPrice) out = out.filter(p => p.price >= Number(params.minPrice));
  if (params.maxPrice) out = out.filter(p => p.price <= Number(params.maxPrice));
  if (params.inStock === '1') out = out.filter(canBuy);
  return out;
}

function sortItems(items, sort) {
  const arr = items.slice();
  switch (sort) {
    case 'price_asc': return arr.sort((a, b) => a.price - b.price);
    case 'price_desc': return arr.sort((a, b) => b.price - a.price);
    case 'new': return arr.sort((a, b) => (b.isNew - a.isNew) || b.createdAt.localeCompare(a.createdAt));
    case 'rating': return arr.sort((a, b) => b.rating - a.rating || b.reviewsCount - a.reviewsCount);
    case 'discount': return arr.sort((a, b) => ((b.oldPrice - b.price) || 0) - ((a.oldPrice - a.price) || 0));
    default: return arr.sort((a, b) => (b.isPopular - a.isPopular) || b.rating - a.rating || b.reviewsCount - a.reviewsCount);
  }
}

function buildFacets(items, cat) {
  const priceRange = {
    min: items.length ? Math.min(...items.map(p => p.price)) : 0,
    max: items.length ? Math.max(...items.map(p => p.price)) : 100000
  };
  const facets = (cat ? cat.filters : []).map(def => {
    if (def.type === 'range') {
      const vals = items.map(p => Number(p.attrs[def.key])).filter(v => !isNaN(v));
      return Object.assign({}, def, { min: vals.length ? Math.min(...vals) : 0, max: vals.length ? Math.max(...vals) : 100 });
    }
    const counts = new Map();
    items.forEach(p => {
      let v = p.attrs[def.key] !== undefined ? p.attrs[def.key] : (def.key === 'sub' ? p.sub : undefined);
      if (v === undefined) return;
      (Array.isArray(v) ? v : [v]).forEach(x => counts.set(String(x), (counts.get(String(x)) || 0) + 1));
    });
    return Object.assign({}, def, { options: [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([value, count]) => ({ value, count })) });
  }).filter(f => f.options === undefined || f.options.length > 1);
  return { priceRange, facets };
}

function publicProduct(p, admin = false) {
  if (admin) return p;
  const { purchasePrice, supplier, ...rest } = p;
  return rest;
}

// ---------------------------------------------------------------- orders
const deliveryPrice = (method) => method === 'Самовывоз из офиса в Москве' || method === 'Самовывоз' ? 0
  : method === 'Транспортная компания в другой регион' ? 990 : db.settings.deliveryMoscow;

function createOrder(body, req) {
  if (!body.customer || !body.items || !Array.isArray(body.items) || !body.items.length) throw new Error('Не заполнены данные заказа');
  const c = body.customer;
  if (!String(c.name || '').trim() || !String(c.phone || '').trim() || !String(c.email || '').trim()) throw new Error('Укажите ФИО, телефон и e-mail');
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c.email)) throw new Error('Некорректный e-mail');
  if (String(c.phone).replace(/\D/g, '').length < 10) throw new Error('Некорректный телефон');
  const items = body.items.map(it => {
    // virtual service line from the configurator (price is always taken from server settings)
    if (it.productId === 'service-assembly') {
      return { productId: 'service-assembly', name: 'Сборка и тестирование ПК', sku: 'GF-ASSEMBLY',
        price: db.settings.assemblyFee, purchasePrice: 0, qty: 1, image: '/img/pc-gaming.webp' };
    }
    const p = byId(it.productId);
    if (!p) throw new Error('Товар не найден: ' + it.productId);
    if (!canBuy(p)) throw new Error('Товар «' + p.name + '» недоступен для заказа');
    const qty = Math.max(1, Math.min(99, parseInt(it.qty, 10) || 1));
    if (p.availability.state === 'in_stock' && qty > p.availability.qty) throw new Error('Недостаточно товара «' + p.name + '» в наличии');
    return { productId: p.id, name: p.name, sku: p.sku, price: p.price, purchasePrice: p.purchasePrice, qty, image: p.image };
  });
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  let discount = 0;
  const promo = db.settings.promos.find(x => x.active && x.code === String(body.promo || '').toUpperCase());
  if (promo) discount = Math.round(subtotal * promo.percent / 100);
  const deliveryCost = deliveryPrice(body.delivery);
  const total = subtotal - discount + deliveryCost;
  const number = 'GF-' + (db.orderCounter++);
  const user = getSessionUser(req);
  const order = {
    id: uid('o'), number, accessToken: uid(), userId: user ? user.id : null,
    customer: { name: String(c.name).slice(0, 120), phone: String(c.phone).slice(0, 40), email: String(c.email).slice(0, 120), city: String(c.city || 'Москва').slice(0, 80), address: String(c.address || '').slice(0, 240) },
    items, subtotal, discount, promo: promo ? promo.code : '', deliveryCost, total,
    delivery: body.delivery || 'Доставка по Москве', payment: body.payment || 'Банковская карта онлайн',
    status: 'Новый заказ', comment: String(body.comment || '').slice(0, 1000),
    source: String(body.source || (req.headers.referer ? 'Сайт / ' + new URL(req.headers.referer).pathname : 'Сайт')).slice(0, 120),
    manager: '', configId: body.configId || null,
    createdAt: new Date().toISOString(),
    history: [{ date: new Date().toISOString(), status: 'Новый заказ' }]
  };
  db.orders.unshift(order);
  items.forEach(i => { const p = byId(i.productId); if (p && p.availability.state === 'in_stock') { p.availability.qty = Math.max(0, p.availability.qty - i.qty); p.stock = p.availability.qty; if (!p.stock) { p.availability.state = 'expected'; p.availability.supplierConfirmed = false; } } });
  save();
  return order;
}

// ---------------------------------------------------------------- analytics
function overview() {
  const active = db.orders.filter(o => o.status !== 'Отменён');
  const revenue = active.reduce((s, o) => s + o.total, 0);
  const cost = active.reduce((s, o) => s + o.items.reduce((a, i) => a + (i.purchasePrice || Math.round(i.price * 0.76)) * i.qty, 0), 0);
  const count = active.length;
  const requests = db.requests.length;
  const byDay = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
    const day = active.filter(o => o.createdAt.slice(0, 10) === d);
    byDay.push({ date: d, revenue: day.reduce((s, o) => s + o.total, 0), orders: day.length });
  }
  const byCat = {};
  active.forEach(o => o.items.forEach(i => {
    const p = byId(i.productId); const cat = p ? p.category : 'other';
    byCat[cat] = (byCat[cat] || 0) + i.price * i.qty;
  }));
  return {
    revenue, cost, grossProfit: revenue - cost, margin: revenue ? Math.round((revenue - cost) / revenue * 100) : 0,
    orders: count, avgCheck: count ? Math.round(revenue / count) : 0,
    requests, conversion: (requests + count) ? Math.round(count / (requests + count) * 100) : 0,
    byDay, byCategory: Object.entries(byCat).map(([id, value]) => ({ id, name: categoryName(id), value })).sort((a, b) => b.value - a.value),
    recentOrders: db.orders.slice(0, 6), recentRequests: db.requests.slice(0, 5),
    statuses: db.statuses
  };
}

// ---------------------------------------------------------------- static files
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml; charset=utf-8', '.csv': 'text/csv; charset=utf-8', '.pdf': 'application/pdf', '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' };
function serveStatic(req, res, pathname) {
  return new Promise(resolve => {
    let rel = decodeURIComponent(pathname);
    const isUpload = rel.startsWith('/uploads/');
    if (!isUpload && rel === '/') rel = '/index.html';
    const base = isUpload ? UPLOADS : PUBLIC;
    const file = isUpload ? path.resolve(UPLOADS, path.basename(rel)) : path.resolve(PUBLIC, '.' + rel);
    if (!file.startsWith(base + path.sep) && file !== path.join(base, 'index.html')) {
      fail(res, 403, 'Доступ запрещён'); return resolve();
    }
    fs.stat(file, (err, stat) => {
      if (err || !stat.isFile()) {
        if (!path.extname(rel)) return serveIndex(res, pathname, req.headers.host).then(resolve);
        fail(res, 404, 'Не найдено'); return resolve();
      }
      const ext = path.extname(file).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Content-Length': stat.size,
        'Cache-Control': rel.startsWith('/img/') || rel.startsWith('/assets/') ? 'public, max-age=604800' : 'no-cache' });
      const stream = fs.createReadStream(file);
      stream.on('end', resolve);
      stream.on('error', () => { if (!res.headersSent) fail(res, 500, 'Ошибка чтения'); resolve(); });
      stream.pipe(res);
    });
  });
}
/* Lightweight server-side metadata injection so crawlers that do not run JS
   still receive unique Title / Description / canonical / Open Graph / JSON-LD. */
const STATIC_SEO = {
  '/': ['ГРАФИТ — компьютерная техника, комплектующие и собственные сборки в Москве', 'ГРАФИТ — интернет-магазин компьютерной техники: готовые ПК, комплектующие, ноутбуки, мониторы. Индивидуальная сборка, конфигуратор, апгрейд и корпоративные поставки.'],
  '/catalog': ['Каталог компьютерной техники — купить в Москве | ГРАФИТ', 'Полный каталог компьютерной техники, комплектующих и готовых систем с фильтрами по характеристикам.'],
  '/gaming': ['Игровые компьютеры — купить игровой ПК в Москве | ГРАФИТ', 'Готовые игровые системы ГРАФИТ: подобранные связки процессора и видеокарты, стресс-тест и гарантия.'],
  '/workstations': ['Рабочие станции для графики, 3D и монтажа | ГРАФИТ', 'Рабочие станции для работы с графикой, монтажа видео, 3D-моделирования и инженерных расчётов.'],
  '/custom-build': ['Индивидуальная сборка компьютера под задачи и бюджет | ГРАФИТ', 'Закажите индивидуальную сборку ПК: подготовим 2–3 варианта конфигурации с проверкой совместимости.'],
  '/configurator': ['Конфигуратор ПК — собрать компьютер по компонентам | ГРАФИТ', 'Интерактивный конфигуратор с проверкой совместимости комплектующих и расчётом мощности.'],
  '/upgrade': ['Апгрейд компьютера — подбор и замена комплектующих | ГРАФИТ', 'Заявка на модернизацию ПК: три варианта апгрейда в рамках бюджета.'],
  '/business': ['Компьютерная техника для бизнеса — корпоративные поставки | ГРАФИТ', 'Комплексные поставки техники организациям: оснащение офисов, партии ПК, договор и закрывающие документы.'],
  '/about': ['О компании ГРАФИТ — магазин и собственная сборка компьютеров', 'Продажа компьютерной техники, комплектующих и готовых ПК собственной сборки, поставки для организаций.'],
  '/delivery': ['Доставка и оплата — Москва и регионы | ГРАФИТ', 'Самовывоз в Москве, доставка по городу и транспортными компаниями. Оплата картой, СБП и по счёту.'],
  '/warranty': ['Гарантия на компьютеры и комплектующие — ГРАФИТ', 'Гарантийные условия, порядок обращения и взаимодействие с сервисными центрами.'],
  '/contacts': ['Контакты интернет-магазина ГРАФИТ — Москва', 'Телефон, адрес самовывоза, e-mail и форма обращения.'],
  '/blog': ['Блог ГРАФИТ — обзоры комплектующих и рекомендации по сборке ПК', 'Статьи о выборе процессоров и видеокарт, сравнения и подборки сборок под разные бюджеты.'],
  '/cart': ['Корзина — ГРАФИТ', 'Корзина заказа в интернет-магазине ГРАФИТ.'],
  '/account': ['Личный кабинет — ГРАФИТ', 'История заказов, сохранённые конфигурации и избранное.']
};
function seoForPath(pathname) {
  let title, description, image, jsonld;
  if (pathname.startsWith('/product/')) {
    const p = bySlug(decodeURIComponent(pathname.slice(9)));
    if (p) {
      title = p.name + ' — купить в Москве, цена | ГРАФИТ';
      description = `${p.name}. ${p.shortSpecs.join(', ')}. Цена ${money(p.price)}, гарантия ${p.warrantyMonths} мес.`;
      image = p.image;
      jsonld = { '@context': 'https://schema.org', '@type': 'Product', name: p.name, sku: p.sku, image: p.image,
        brand: { '@type': 'Brand', name: p.brand }, description: p.description,
        offers: { '@type': 'Offer', price: p.price, priceCurrency: 'RUB', availability: canBuy(p) ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock' } };
    }
  } else if (pathname.startsWith('/blog/')) {
    const a = db.articles.find(x => x.slug === decodeURIComponent(pathname.slice(6)));
    if (a) { title = a.title + ' — блог ГРАФИТ'; description = a.excerpt; image = a.image;
      jsonld = { '@context': 'https://schema.org', '@type': 'Article', headline: a.title, datePublished: a.date, image: a.image }; }
  } else {
    const cat = db.categories.find(c => c.path === pathname);
    if (cat) { title = cat.seoTitle; description = cat.seoDescription; image = cat.image; }
    else if (STATIC_SEO[pathname]) { [title, description] = STATIC_SEO[pathname]; image = '/img/hero-pc.webp'; }
  }
  return title ? { title, description, image, jsonld } : null;
}
function serveIndex(res, pathname = '/', host = 'localhost') {
  return new Promise(resolve => {
    const finish = html => {
      const seo = seoForPath(pathname);
      if (seo) {
        html = html.replace(/<title>[\s\S]*?<\/title>/, '<title>' + esc(seo.title) + '</title>')
          .replace(/<meta name="description" content="[^"]*">/, '<meta name="description" content="' + esc(seo.description) + '">')
          .replace(/<link rel="canonical" href="[^"]*">/, '<link rel="canonical" href="' + esc('https://' + (host || 'localhost') + pathname) + '">')
          .replace(/<meta property="og:title" content="[^"]*">/, '<meta property="og:title" content="' + esc(seo.title) + '">')
          .replace(/<meta property="og:description" content="[^"]*">/, '<meta property="og:description" content="' + esc(seo.description) + '">')
          .replace(/<meta property="og:image" content="[^"]*">/, '<meta property="og:image" content="' + esc(seo.image || '/img/hero-pc.webp') + '">');
        if (seo.jsonld) html = html.replace('</head>', '<script type="application/ld+json">' + JSON.stringify(seo.jsonld).replace(/</g, '\\u003c') + '</script>\n</head>');
      }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
      res.end(html);
      resolve();
    };
    // In serverless use the inlined shell: no filesystem dependency at all.
    if (IS_VERCEL) return finish(INDEX_HTML);
    fs.readFile(path.join(PUBLIC, 'index.html'), (err, buf) => {
      if (err && !INDEX_HTML) {
        send(res, 500, 'index.html не найден', { 'Content-Type': 'text/plain; charset=utf-8' });
        return resolve();
      }
      finish(buf ? buf.toString('utf8') : INDEX_HTML);
    });
  });
}

// ---------------------------------------------------------------- router
function route(pattern) {
  const keys = [];
  const rx = new RegExp('^' + pattern.replace(/:([a-zA-Z]+)/g, (_, k) => { keys.push(k); return '([^/]+)'; }) + '$');
  return pathname => {
    const m = rx.exec(pathname);
    if (!m) return null;
    const out = {}; keys.forEach((k, i) => out[k] = decodeURIComponent(m[i + 1]));
    return out;
  };
}

const API_ROUTES = [];
const on = (method, pattern, handler) => API_ROUTES.push({ method, match: route(pattern), handler });
const paramsOf = url => Object.fromEntries(url.searchParams.entries());

// --- public catalog ---
on('GET', '/api/categories', (req, res) => ok(res, { categories: db.categories, settings: db.settings }));
on('GET', '/api/bootstrap', (req, res) => {
  const user = cleanUser(getSessionUser(req));
  ok(res, { categories: db.categories, settings: db.settings, statuses: db.statuses, user,
    featured: { popular: db.products.filter(p => p.isPopular).slice(0, 8).map(p => publicProduct(p)),
      new: db.products.filter(p => p.isNew).slice(0, 8).map(p => publicProduct(p)),
      sale: db.products.filter(p => p.oldPrice).slice(0, 8).map(p => publicProduct(p)) },
    articles: db.articles.map(({ body, ...a }) => a) });
});
on('GET', '/api/catalog', (req, res, p, q) => {
  const cat = db.categories.find(c => c.id === q.category) || null;
  let items = baseItems(q);
  const { priceRange, facets } = buildFacets(items, cat);
  items = applyFilters(items, q, cat);
  items = sortItems(items, q.sort);
  const total = items.length;
  const limit = Math.min(48, Math.max(1, parseInt(q.limit, 10) || 12));
  const pages = Math.max(1, Math.ceil(total / limit));
  const page = Math.min(pages, Math.max(1, parseInt(q.page, 10) || 1));
  ok(res, { items: items.slice((page - 1) * limit, page * limit).map(x => publicProduct(x)), total, page, pages, limit, priceRange, facets, category: cat });
});
on('GET', '/api/product/:slug', (req, res, p) => {
  const prod = bySlug(p.slug);
  if (!prod) return fail(res, 404, 'Товар не найден');
  const similar = db.products.filter(x => x.category === prod.category && x.id !== prod.id).sort((a, b) => b.rating - a.rating).slice(0, 4).map(x => publicProduct(x));
  const complements = { cpu: ['motherboard', 'cooling', 'ram'], gpu: ['psu', 'monitor', 'case'], motherboard: ['cpu', 'ram', 'storage'], ram: ['motherboard', 'cpu'], storage: ['motherboard'], case: ['cooling', 'psu'], cooling: ['cpu', 'case'], psu: ['gpu', 'case'] };
  const related = (complements[prod.category] || ['peripherals', 'monitor']).flatMap(c => db.products.filter(x => x.category === c).slice(0, 1)).slice(0, 4).map(x => publicProduct(x));
  ok(res, { product: publicProduct(prod), similar, related, category: db.categories.find(c => c.id === prod.category) });
});
on('GET', '/api/search', (req, res, p, q) => {
  const qv = String(q.q || '').trim();
  if (!qv) return ok(res, { items: [] });
  const items = baseItems({ q: qv }).slice(0, 8).map(x => publicProduct(x));
  ok(res, { items });
});
on('GET', '/api/articles', (req, res) => ok(res, { articles: db.articles.map(({ body, ...a }) => a) }));
on('GET', '/api/articles/:slug', (req, res, p) => {
  const a = db.articles.find(x => x.slug === p.slug);
  if (!a) return fail(res, 404, 'Статья не найдена');
  ok(res, { article: a, related: db.articles.filter(x => x.slug !== p.slug).slice(0, 3).map(({ body, ...b }) => b) });
});
on('GET', '/api/products-by-ids', (req, res, p, q) => ok(res, { items: (String(q.ids || '').split(',')).map(byId).filter(Boolean).map(x => publicProduct(x)) }));

// --- orders ---
on('POST', '/api/orders', async (req, res, p, q, body) => {
  if (!rateLimit(req, res, 'order', 8)) return;
  try { const order = createOrder(body, req); ok(res, { order: Object.assign({}, order, { accessToken: order.accessToken }) }); }
  catch (e) { fail(res, 400, e.message); }
});
on('GET', '/api/orders/:number', (req, res, p, q) => {
  const o = db.orders.find(x => x.number === p.number);
  if (!o) return fail(res, 404, 'Заказ не найден');
  const user = getSessionUser(req);
  if (q.token !== o.accessToken && (!user || (user.role !== 'admin' && user.role !== 'manager' && user.id !== o.userId))) return fail(res, 403, 'Нет доступа к заказу');
  ok(res, { order: o });
});
on('POST', '/api/validate-promo', (req, res, p, q, body) => {
  const promo = db.settings.promos.find(x => x.active && x.code === String(body.code || '').toUpperCase());
  ok(res, promo ? { valid: true, percent: promo.percent, code: promo.code } : { valid: false });
});

// --- requests / configurations ---
on('POST', '/api/requests', async (req, res, p, q, body) => {
  if (!rateLimit(req, res, 'request', 8)) return;
  const allowed = ['build', 'upgrade', 'business', 'contact', 'config'];
  if (!allowed.includes(body.type)) return fail(res, 400, 'Неизвестный тип заявки');
  const pl = body.payload || {};
  if (!String(pl.name || pl.contact || '').trim() || !String(pl.phone || '').trim()) return fail(res, 400, 'Укажите имя и телефон');
  const rec = { id: uid('r'), type: body.type, status: 'Новая', createdAt: new Date().toISOString(),
    payload: pl, files: Array.isArray(body.files) ? body.files.slice(0, 5) : [],
    source: String(body.source || 'Сайт').slice(0, 120), manager: '', comments: '' };
  db.requests.unshift(rec); save();
  ok(res, { request: { id: rec.id, createdAt: rec.createdAt } });
});
on('POST', '/api/configurations', (req, res, p, q, body) => {
  if (!body.items || typeof body.items !== 'object') return fail(res, 400, 'Пустая конфигурация');
  const user = getSessionUser(req);
  const rec = { id: uid('cfg-'), name: String(body.name || 'Моя конфигурация').slice(0, 120), userId: user ? user.id : null,
    createdAt: new Date().toISOString(), items: body.items, assembly: !!body.assembly,
    contact: body.contact ? { name: String(body.contact.name || '').slice(0, 100), phone: String(body.contact.phone || '').slice(0, 40) } : null };
  db.configurations.unshift(rec); save();
  ok(res, { configuration: rec, url: '/configurator/c/' + rec.id });
});
on('GET', '/api/configurations/:id', (req, res, p) => {
  const c = db.configurations.find(x => x.id === p.id);
  if (!c) return fail(res, 404, 'Конфигурация не найдена');
  const items = Object.fromEntries(Object.entries(c.items).map(([k, v]) => [k, v ? publicProduct(byId(v)) : null]));
  ok(res, { configuration: Object.assign({}, c, { resolved: items }) });
});

// --- auth / account ---
on('POST', '/api/auth/register', async (req, res, p, q, body) => {
  if (!rateLimit(req, res, 'auth', 10)) return;
  const email = String(body.email || '').trim().toLowerCase();
  const pw = String(body.password || '');
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return fail(res, 400, 'Некорректный e-mail');
  if (pw.length < 8) return fail(res, 400, 'Пароль не короче 8 символов');
  if (db.users.some(u => u.email === email)) return fail(res, 400, 'Такой e-mail уже зарегистрирован');
  const user = { id: uid('u'), email, name: String(body.name || 'Клиент').slice(0, 60), surname: '', phone: String(body.phone || '').slice(0, 40), role: 'customer', addresses: [], createdAt: new Date().toISOString().slice(0, 10) };
  user.salt = crypto.randomBytes(16).toString('hex'); user.passwordHash = hash(pw, user.salt);
  db.users.push(user); setSession(res, user);
  ok(res, { user: cleanUser(user) });
});
on('POST', '/api/auth/login', async (req, res, p, q, body) => {
  if (!rateLimit(req, res, 'auth', 10)) return;
  const email = String(body.email || '').trim().toLowerCase();
  const user = db.users.find(u => u.email === email);
  if (!user || !safeEqual(hash(String(body.password || ''), user.salt), user.passwordHash)) return fail(res, 401, 'Неверный e-mail или пароль');
  setSession(res, user);
  ok(res, { user: cleanUser(user) });
});
on('POST', '/api/auth/logout', (req, res) => {
  const cookie = (req.headers.cookie || '').split(';').map(s => s.trim()).find(s => s.startsWith('gf_session='));
  if (cookie) { const token = cookie.slice('gf_session='.length); db.sessions = db.sessions.filter(s => s.token !== token); save(); }
  res.setHeader('Set-Cookie', 'gf_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0');
  ok(res, { ok: true });
});
on('GET', '/api/auth/me', (req, res) => ok(res, { user: cleanUser(getSessionUser(req)) }));
on('GET', '/api/account', (req, res) => {
  const user = getSessionUser(req);
  if (!user) return fail(res, 401, 'Требуется авторизация');
  ok(res, { user: cleanUser(user),
    orders: db.orders.filter(o => o.userId === user.id),
    configurations: db.configurations.filter(c => c.userId === user.id),
    favorites: [], addresses: user.addresses || [] });
});
on('PUT', '/api/account', async (req, res, p, q, body) => {
  const user = getSessionUser(req);
  if (!user) return fail(res, 401, 'Требуется авторизация');
  if (body.name) user.name = String(body.name).slice(0, 60);
  if (body.phone) user.phone = String(body.phone).slice(0, 40);
  if (body.addresses) user.addresses = body.addresses.slice(0, 10);
  save(); ok(res, { user: cleanUser(user) });
});
on('POST', '/api/upload', async (req, res, p, q, body) => {
  const allowed = ['pdf', 'xlsx', 'xls', 'csv', 'doc', 'docx', 'png', 'jpg', 'jpeg', 'webp'];
  const filename = String(body.filename || '');
  const ext = filename.split('.').pop().toLowerCase();
  if (!allowed.includes(ext)) return fail(res, 400, 'Недопустимый тип файла');
  const data = String(body.data || '');
  const m = data.match(/^data:[^;]+;base64,(.+)$/);
  if (!m) return fail(res, 400, 'Некорректные данные файла');
  const buf = Buffer.from(m[1], 'base64');
  if (buf.length > 5 * 1024 * 1024) return fail(res, 400, 'Файл больше 5 МБ');
  const name = uid('f_') + '.' + ext;
  fs.writeFileSync(path.join(UPLOADS, name), buf);
  ok(res, { url: '/uploads/' + name, name: filename, size: buf.length });
});

// --- admin ---
on('GET', '/api/admin/overview', (req, res) => {
  if (!requireRole(req, res, ['admin', 'manager'])) return;
  ok(res, overview());
});
on('GET', '/api/admin/orders', (req, res, p, q) => {
  if (!requireRole(req, res, ['admin', 'manager'])) return;
  let items = db.orders.slice();
  if (q.status) items = items.filter(o => o.status === q.status);
  if (q.q) { const t = norm(q.q); items = items.filter(o => norm(o.number + o.customer.name + o.customer.phone + o.customer.email).includes(t)); }
  ok(res, { orders: items, statuses: db.statuses });
});
on('PUT', '/api/admin/orders/:id', async (req, res, p, q, body) => {
  if (!requireRole(req, res, ['admin', 'manager'])) return;
  const o = db.orders.find(x => x.id === p.id);
  if (!o) return fail(res, 404, 'Заказ не найден');
  if (body.status && db.statuses.includes(body.status) && body.status !== o.status) {
    o.status = body.status; o.history.push({ date: new Date().toISOString(), status: body.status });
  }
  if (body.manager !== undefined) o.manager = String(body.manager).slice(0, 80);
  if (body.comment !== undefined) o.comment = String(body.comment).slice(0, 1000);
  save(); ok(res, { order: o });
});
on('GET', '/api/admin/requests', (req, res, p, q) => {
  if (!requireRole(req, res, ['admin', 'manager'])) return;
  ok(res, { requests: q.type ? db.requests.filter(r => r.type === q.type) : db.requests, statuses: ['Новая', 'В работе', 'Ожидает ответа', 'Закрыта', 'Отклонена'] });
});
on('PUT', '/api/admin/requests/:id', async (req, res, p, q, body) => {
  if (!requireRole(req, res, ['admin', 'manager'])) return;
  const r = db.requests.find(x => x.id === p.id);
  if (!r) return fail(res, 404, 'Заявка не найдена');
  if (body.status) r.status = String(body.status).slice(0, 60);
  if (body.manager !== undefined) r.manager = String(body.manager).slice(0, 80);
  if (body.comments !== undefined) r.comments = String(body.comments).slice(0, 2000);
  save(); ok(res, { request: r });
});
on('GET', '/api/admin/products', (req, res) => {
  if (!requireRole(req, res, ['admin', 'manager'])) return;
  ok(res, { products: db.products, categories: db.categories });
});
on('POST', '/api/admin/products', async (req, res, p, q, body) => {
  if (!requireRole(req, res, ['admin', 'manager'])) return;
  if (!body.name || !body.category || !body.price) return fail(res, 400, 'Укажите название, категорию и цену');
  const cat = db.categories.find(c => c.id === body.category);
  if (!cat) return fail(res, 400, 'Категория не найдена');
  const stock = Math.max(0, parseInt(body.stock, 10) || 0);
  const state = stock > 0 ? 'in_stock' : (body.supplierConfirmed ? 'order' : 'out');
  const prod = {
    id: uid('p'), slug: (body.slug || slugForAdmin(body.name)) + '-' + Date.now().toString(36),
    sku: body.sku || 'GF-' + Date.now().toString(36).toUpperCase(), name: String(body.name).slice(0, 160),
    brand: body.brand || 'ГРАФИТ', category: body.category, sub: body.sub || '',
    price: Math.round(Number(body.price)), oldPrice: body.oldPrice ? Math.round(Number(body.oldPrice)) : null,
    purchasePrice: Math.round(Number(body.purchasePrice) || Number(body.price) * 0.76),
    image: body.image || cat.image, gallery: null, stock,
    availability: { state, qty: stock, supplierConfirmed: !!body.supplierConfirmed, leadDays: Number(body.leadDays) || 0 },
    rating: 4.7, reviewsCount: 0, isNew: !!body.isNew, isPopular: !!body.isPopular, isSale: !!body.oldPrice,
    warrantyMonths: Number(body.warrantyMonths) || 12,
    shortSpecs: Array.isArray(body.shortSpecs) ? body.shortSpecs : String(body.shortSpecs || '').split('\n').filter(Boolean),
    attrs: body.attrs || {}, compat: {}, description: String(body.description || ''),
    createdAt: new Date().toISOString().slice(0, 10), supplier: body.supplier || 'ООО «ТехноПоставка»'
  };
  db.products.unshift(prod); save(); ok(res, { product: prod });
});
on('PUT', '/api/admin/products/:id', async (req, res, p, q, body) => {
  if (!requireRole(req, res, ['admin', 'manager'])) return;
  const prod = byId(p.id);
  if (!prod) return fail(res, 404, 'Товар не найден');
  ['name', 'brand', 'category', 'sub', 'image', 'description', 'supplier', 'sku'].forEach(k => { if (body[k] !== undefined) prod[k] = String(body[k]).slice(0, 300); });
  ['price', 'oldPrice', 'purchasePrice', 'warrantyMonths', 'leadDays', 'rating'].forEach(k => { if (body[k] !== undefined && body[k] !== '') prod[k] = Number(body[k]); });
  if (body.stock !== undefined) { prod.stock = Math.max(0, Number(body.stock)); prod.availability.qty = prod.stock; prod.availability.state = prod.stock > 0 ? 'in_stock' : (body.supplierConfirmed ? 'order' : 'out'); }
  if (body.supplierConfirmed !== undefined) prod.availability.supplierConfirmed = !!body.supplierConfirmed;
  ['isNew', 'isPopular'].forEach(k => { if (body[k] !== undefined) prod[k] = !!body[k]; });
  prod.isSale = !!prod.oldPrice;
  if (body.attrs) prod.attrs = body.attrs;
  if (body.shortSpecs) prod.shortSpecs = Array.isArray(body.shortSpecs) ? body.shortSpecs : String(body.shortSpecs).split('\n').filter(Boolean);
  save(); ok(res, { product: prod });
});
on('DELETE', '/api/admin/products/:id', (req, res, p) => {
  if (!requireRole(req, res, ['admin'])) return;
  const idx = db.products.findIndex(x => x.id === p.id);
  if (idx < 0) return fail(res, 404, 'Товар не найден');
  db.products.splice(idx, 1); save(); ok(res, { ok: true });
});
on('GET', '/api/admin/categories', (req, res) => { if (!requireRole(req, res, ['admin', 'manager'])) return; ok(res, { categories: db.categories }); });
on('PUT', '/api/admin/categories/:id', async (req, res, p, q, body) => {
  if (!requireRole(req, res, ['admin'])) return;
  const c = db.categories.find(x => x.id === p.id);
  if (!c) return fail(res, 404, 'Категория не найдена');
  ['name', 'short', 'description', 'seoTitle', 'seoDescription', 'h1', 'image', 'path'].forEach(k => { if (body[k] !== undefined) c[k] = String(body[k]); });
  if (Array.isArray(body.filters)) c.filters = body.filters;
  if (body.order !== undefined) c.order = Number(body.order);
  save(); ok(res, { category: c });
});
on('GET', '/api/admin/suppliers', (req, res) => { if (!requireRole(req, res, ['admin', 'manager'])) return; ok(res, { suppliers: db.suppliers }); });
on('POST', '/api/admin/suppliers', async (req, res, p, q, body) => {
  if (!requireRole(req, res, ['admin'])) return;
  if (!body.name) return fail(res, 400, 'Укажите название');
  const s = Object.assign({ id: uid('s'), priceUpdated: new Date().toISOString().slice(0, 10), skus: 0 }, body);
  db.suppliers.push(s); save(); ok(res, { supplier: s });
});
on('GET', '/api/admin/articles', (req, res) => { if (!requireRole(req, res, ['admin', 'manager'])) return; ok(res, { articles: db.articles }); });
on('POST', '/api/admin/articles', async (req, res, p, q, body) => {
  if (!requireRole(req, res, ['admin', 'manager'])) return;
  if (!body.title) return fail(res, 400, 'Укажите заголовок');
  const a = { id: uid('art'), slug: slugForAdmin(body.title) + '-' + Date.now().toString(36), title: body.title,
    category: body.category || 'Новости', date: new Date().toISOString().slice(0, 10), readTime: 5,
    image: body.image || '/img/cpu.webp', excerpt: body.excerpt || '', body: body.body || '' };
  db.articles.unshift(a); save(); ok(res, { article: a });
});
on('PUT', '/api/admin/settings', async (req, res, p, q, body) => {
  if (!requireRole(req, res, ['admin'])) return;
  Object.assign(db.settings, body); save(); ok(res, { settings: db.settings });
});
on('GET', '/api/admin/finance', (req, res) => {
  if (!requireRole(req, res, ['admin'])) return;
  const o = overview();
  ok(res, { revenue: o.revenue, cost: o.cost, grossProfit: o.grossProfit, margin: o.margin, avgCheck: o.avgCheck,
    orders: o.orders, byCategory: o.byCategory, byDay: o.byDay,
    topProducts: Object.values(db.orders.filter(x => x.status !== 'Отменён').flatMap(x => x.items).reduce((acc, i) => {
      const k = i.name; acc[k] = acc[k] || { name: k, qty: 0, revenue: 0 }; acc[k].qty += i.qty; acc[k].revenue += i.price * i.qty; return acc;
    }, {})).sort((a, b) => b.revenue - a.revenue).slice(0, 8) });
});
on('GET', '/api/admin/export', (req, res, p, q) => {
  if (!requireRole(req, res, ['admin', 'manager'])) return;
  const type = q.type || 'orders';
  let rows = [];
  if (type === 'orders') rows = [['Номер', 'Дата', 'Клиент', 'Телефон', 'E-mail', 'Статус', 'Сумма', 'Источник'], ...db.orders.map(o => [o.number, o.createdAt.slice(0, 10), o.customer.name, o.customer.phone, o.customer.email, o.status, o.total, o.source])];
  else if (type === 'products') rows = [['Артикул', 'Название', 'Категория', 'Цена', 'Закупочная', 'Остаток', 'Статус'], ...db.products.map(x => [x.sku, x.name, categoryName(x.category), x.price, x.purchasePrice, x.stock, x.availability.state])];
  else rows = [['ID', 'Тип', 'Дата', 'Статус', 'Клиент', 'Телефон'], ...db.requests.map(r => [r.id, r.type, r.createdAt.slice(0, 10), r.status, r.payload.name || r.payload.contact || r.payload.company || '', r.payload.phone || ''])];
  const csv = '\uFEFF' + rows.map(r => r.map(v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"').join(';')).join('\r\n');
  send(res, 200, csv, { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="${type}.csv"` });
});

function slugForAdmin(s) {
  const map = { а:'a', б:'b', в:'v', г:'g', д:'d', е:'e', ё:'e', ж:'zh', з:'z', и:'i', й:'y', к:'k', л:'l', м:'m', н:'n', о:'o', п:'p', р:'r', с:'s', т:'t', у:'u', ф:'f', х:'h', ц:'ts', ч:'ch', ш:'sh', щ:'sch', ъ:'', ы:'y', ь:'', э:'e', ю:'yu', я:'ya' };
  return String(s).toLowerCase().split('').map(c => map[c] !== undefined ? map[c] : c).join('').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

// ---------------------------------------------------------------- SEO endpoints
const STATIC_PAGES = ['/', '/catalog', '/gaming', '/workstations', '/components', '/custom-build', '/configurator', '/upgrade', '/business', '/about', '/delivery', '/warranty', '/contacts', '/blog', '/cart', '/account', '/favorites', '/compare'];
function sitemapXml(host) {
  const base = 'https://' + host;
  const urls = [
    ...STATIC_PAGES.map(p => [p, 'weekly', '0.7']),
    ...db.categories.map(c => [c.path, 'weekly', '0.8']),
    ...db.products.map(p => ['/product/' + p.slug, 'weekly', '0.6']),
    ...db.articles.map(a => ['/blog/' + a.slug, 'monthly', '0.5'])
  ];
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map(([loc, freq, pr]) => `  <url><loc>${esc(base + loc)}</loc><changefreq>${freq}</changefreq><priority>${pr}</priority></url>`).join('\n') + '\n</urlset>';
}

// ---------------------------------------------------------------- server
/* Newer Vercel builds hand the function the rewrite *destination* path in
   req.url instead of the path the browser requested. Our rewrite carries the
   original path in ?__path=..., so restore it before routing. Older builds
   deliver the original URL and simply have no __param — that case is a no-op. */
function restoreVercelPath(req) {
  const host = req.headers.host || 'localhost';
  let url = new URL(req.url, 'http://' + host);
  const original = url.searchParams.get('__path');
  if (original && original.startsWith('/') && !original.includes('..') && original.length < 2048) {
    url.searchParams.delete('__path');
    const rest = url.searchParams.toString();
    url = new URL(original + (rest ? '?' + rest : ''), 'http://' + host);
  }
  return url;
}
const handler = async (req, res) => {
  const url = IS_VERCEL ? restoreVercelPath(req) : new URL(req.url, 'http://' + (req.headers.host || 'localhost'));
  const pathname = url.pathname;
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-XSS-Protection', '0');

  if (pathname === '/robots.txt') {
    return send(res, 200, 'User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /account\nDisallow: /cart\nDisallow: /api/\nDisallow: /uploads/\nDisallow: /*?*\nSitemap: https://' + req.headers.host + '/sitemap.xml\n', { 'Content-Type': 'text/plain; charset=utf-8' });
  }
  if (pathname === '/sitemap.xml') return send(res, 200, sitemapXml(req.headers.host), { 'Content-Type': 'application/xml; charset=utf-8' });
  if (pathname === '/api/health') {
    return send(res, 200, JSON.stringify({ ok: true, mode: IS_VERCEL ? 'vercel-serverless' : 'node-server',
      node: process.version, cwd: process.cwd(), dirname: __dirname, public: PUBLIC,
      publicFound: fs.existsSync(path.join(PUBLIC, 'index.html')), shell: INDEX_HTML.length,
      db: db.products.length + ' products', writable: DB_PATH, env: IS_VERCEL ? 'VERCEL' : 'local' }),
      { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  }

  // Home page: always render through the function so crawler metadata is present.
  if (pathname === '/' && req.method === 'GET') return serveIndex(res, '/', req.headers.host);

  if (pathname.startsWith('/api/')) {
    if (req.method !== 'GET' && !originOk(req)) return fail(res, 403, 'Запрос с другого источника запрещён');
    for (const r of API_ROUTES) {
      if (r.method !== req.method) continue;
      const params = r.match(pathname);
      if (!params) continue;
      try {
        const body = req.method === 'GET' ? {} : await readBody(req);
        return await r.handler(req, res, params, paramsOf(url), body);
      } catch (e) {
        console.error('API error', req.method, pathname, e);
        return fail(res, 500, 'Внутренняя ошибка сервера');
      }
    }
    return fail(res, 404, 'Метод не найден');
  }
  await serveStatic(req, res, pathname);
};

/* One entry point for every platform.
   - Locally / VPS / Render / Railway: a normal long-running HTTP server.
   - Vercel (CLI 47+): zero-config Node server detection looks for a root
     server.js and CAPTURES the http.Server created by a listen() call made
     during module startup. That is why listen() must be unconditional here:
     guarding it with `require.main === module` leaves Vercel with no server
     to route requests to and produces FUNCTION_INVOCATION_FAILED.
   The port passed to listen() is ignored by Vercel; it is used only locally. */
const server = http.createServer((req, res) => {
  handler(req, res).catch(e => { console.error(e); if (!res.headersSent) fail(res, 500, 'Внутренняя ошибка сервера'); });
});
server.listen(PORT, HOST, () => console.log(`ГРАФИТ store running on http://${HOST}:${PORT}`));

module.exports = handler;
module.exports.default = handler;
module.exports.server = server;
