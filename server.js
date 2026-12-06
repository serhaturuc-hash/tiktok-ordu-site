const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = +process.env.PORT || 8787;
const PUBLIC = path.join(__dirname, 'public');
const DATA = path.join(__dirname, 'data');
const ORDERS = path.join(DATA, 'orders.json');
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || 'degistir-bunu';

const PRODUCT = {
  id: 'tiktok-ordu',
  name: 'TikTok Osmanlı Ordu',
  price: 50,
  currency: 'TRY',
  description: 'TikTok canlı yayınlarınız için Osmanlı/ordu temalı interaktif ekran. Yorum ve hediyelerle ordu büyür.',
  includes: [
    'TikTokOrdu uygulama dosyaları',
    'Mac ve Windows çalıştırma rehberi',
    'Test modu ve canlı yayın modu',
    'Temel kurulum desteği'
  ]
};

fs.mkdirSync(DATA, { recursive: true });
if (!fs.existsSync(ORDERS)) fs.writeFileSync(ORDERS, '[]');

const mime = { '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.json':'application/json; charset=utf-8', '.png':'image/png', '.jpg':'image/jpeg', '.svg':'image/svg+xml' };

function readOrders() { try { return JSON.parse(fs.readFileSync(ORDERS, 'utf8')); } catch { return []; } }
function writeOrders(list) { fs.writeFileSync(ORDERS, JSON.stringify(list, null, 2)); }
function json(res, code, body) { const b = JSON.stringify(body); res.writeHead(code, {'Content-Type':'application/json; charset=utf-8','Content-Length':Buffer.byteLength(b)}); res.end(b); }
function bodyOf(req) { return new Promise((resolve, reject) => { let d=''; req.on('data', c => { d += c; if (d.length > 1e6) reject(new Error('too large')); }); req.on('end', () => resolve(d)); req.on('error', reject); }); }
function esc(s='') { return String(s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])); }

const server = http.createServer(async (req, res) => {
  const u = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const p = decodeURIComponent(u.pathname);

  if (req.method === 'GET' && p === '/api/product') return json(res, 200, PRODUCT);

  if (req.method === 'POST' && p === '/api/orders') {
    try {
      const b = JSON.parse(await bodyOf(req) || '{}');
      const name = String(b.name || '').trim().slice(0, 80);
      const email = String(b.email || '').trim().slice(0, 120);
      const note = String(b.note || '').trim().slice(0, 500);
      if (name.length < 2) return json(res, 400, { error: 'İsim gerekli.' });
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json(res, 400, { error: 'Geçerli e-posta gerekli.' });
      const order = {
        id: 'ORD-' + Date.now().toString(36).toUpperCase() + '-' + crypto.randomBytes(2).toString('hex').toUpperCase(),
        productId: PRODUCT.id,
        productName: PRODUCT.name,
        amount: PRODUCT.price,
        currency: PRODUCT.currency,
        name, email, note,
        status: 'pending_payment',
        paymentProvider: null,
        createdAt: new Date().toISOString()
      };
      const orders = readOrders(); orders.unshift(order); writeOrders(orders);
      return json(res, 201, { ok: true, order, message: 'Sipariş alındı. Ödeme bağlantısı için sizinle iletişime geçilecek.' });
    } catch (e) { return json(res, 400, { error: 'Geçersiz istek.' }); }
  }

  if (req.method === 'GET' && p === '/api/orders') {
    const token = req.headers['x-admin-token'] || u.searchParams.get('token') || '';
    if (token !== ADMIN_TOKEN) return json(res, 401, { error: 'Yetkisiz.' });
    return json(res, 200, { orders: readOrders() });
  }

  if (req.method === 'POST' && p === '/api/payment/webhook') {
    // Ödeme sağlayıcısı bağlandığında buraya imza doğrulama + sipariş güncelleme eklenecek.
    const raw = await bodyOf(req);
    fs.appendFileSync(path.join(DATA, 'webhook.log'), `[${new Date().toISOString()}] ${raw}\n`);
    return json(res, 200, { received: true });
  }

  // static
  let filePath = path.join(PUBLIC, p === '/' ? 'index.html' : p);
  if (!filePath.startsWith(PUBLIC)) { res.writeHead(403); return res.end('Forbidden'); }
  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) filePath = path.join(filePath, 'index.html');
  if (!fs.existsSync(filePath)) { res.writeHead(404, {'Content-Type':'text/plain; charset=utf-8'}); return res.end('Bulunamadı'); }
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, {'Content-Type': mime[ext] || 'application/octet-stream'});
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, () => {
  console.log(`Site: http://localhost:${PORT}`);
  console.log(`Admin siparişleri: http://localhost:${PORT}/api/orders?token=${ADMIN_TOKEN}`);
});
