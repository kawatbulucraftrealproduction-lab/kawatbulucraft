require('dotenv').config();
const express = require('express');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT || 3000);
const SERVER_KEY = process.env.MIDTRANS_SERVER_KEY || '';
const PRODUCTION = process.env.MIDTRANS_IS_PRODUCTION === 'true';
const API_BASE = PRODUCTION ? 'https://api.midtrans.com' : 'https://api.sandbox.midtrans.com';
const DATA_DIR = path.join(__dirname, 'data');
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');
fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(ORDERS_FILE)) fs.writeFileSync(ORDERS_FILE, '{}');

app.use(express.json({ limit: '100kb' }));
app.use(express.static(path.join(__dirname, '..')));
app.get('/checkout', (_req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

const PRODUCTS = {
  'Cermin bunga kawat bulu': 35000,
  'Pot bunga warna-warni': 55000,
  'Vas bunga pink': 45000,
  'Cermin mini hias bunga': 30000,
  'Gantungan kunci cherry couple': 25000,
  'Gantungan kunci cherry': 15000,
  'Gantungan kunci ice cream': 15000,
  'Gantungan kunci donut': 15000,
  'Scrunchie kawat bulu': 20000,
  'Gantungan mini pink cup': 15000,
  'Gantungan kunci cherry bulat': 15000,
  'Gantungan kunci pita couple': 15000,
  'Gantungan kunci pita pink blue': 15000,
  'Gantungan kunci awan biru': 15000,
  'Pot bunga pink putih': 60000
};
function readOrders() { return JSON.parse(fs.readFileSync(ORDERS_FILE, 'utf8')); }
function writeOrders(data) { fs.writeFileSync(ORDERS_FILE, JSON.stringify(data, null, 2)); }
function authHeader() { return 'Basic ' + Buffer.from(SERVER_KEY + ':').toString('base64'); }
function safeText(s, max = 100) { return String(s || '').trim().replace(/[<>]/g, '').slice(0, max); }

app.get('/api/health', (_req, res) => res.json({ ok: true, mode: PRODUCTION ? 'production' : 'sandbox', configured: Boolean(SERVER_KEY) }));

app.post('/api/create-qris', async (req, res) => {
  try {
    if (!SERVER_KEY || SERVER_KEY.includes('PASTE_YOUR')) return res.status(503).json({ error: 'Backend belum dikonfigurasi. Isi MIDTRANS_SERVER_KEY di file .env.' });
    const product = safeText(req.body.product, 100);
    const qty = Math.max(1, Math.min(20, Number.parseInt(req.body.quantity, 10) || 1));
    const name = safeText(req.body.name, 60);
    const phone = safeText(req.body.phone, 20).replace(/[^0-9+]/g, '');
    if (!PRODUCTS[product]) return res.status(400).json({ error: 'Produk tidak dikenal. Silakan pilih produk dari katalog.' });
    if (name.length < 2 || phone.replace(/\D/g, '').length < 9) return res.status(400).json({ error: 'Nama dan nomor WhatsApp yang valid wajib diisi.' });
    const amount = PRODUCTS[product] * qty;
    const orderId = 'FC-' + Date.now() + '-' + crypto.randomBytes(3).toString('hex').toUpperCase();
    const payload = {
      payment_type: 'qris',
      transaction_details: { order_id: orderId, gross_amount: amount },
      qris: { acquirer: 'gopay' },
      item_details: [{ id: product.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 50), price: PRODUCTS[product], quantity: qty, name: product.slice(0, 50) }],
      customer_details: { first_name: name, phone },
      custom_expiry: { order_time: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' +0700', expiry_duration: 15, unit: 'minute' }
    };
    const response = await fetch(API_BASE + '/v2/charge', {
      method: 'POST', headers: { 'Accept': 'application/json', 'Content-Type': 'application/json', 'Authorization': authHeader() }, body: JSON.stringify(payload)
    });
    const result = await response.json();
    if (!response.ok) return res.status(502).json({ error: result.status_message || 'Penyedia pembayaran menolak transaksi. Periksa aktivasi QRIS GoPay pada akun Midtrans.' });
    const qrAction = (result.actions || []).find(a => /generate-qr-code|qr-code/.test(a.name || ''));
    const orders = readOrders();
    orders[orderId] = { orderId, product, quantity: qty, amount, customer: name, phone, status: 'PENDING', createdAt: new Date().toISOString(), transactionId: result.transaction_id || null };
    writeOrders(orders);
    res.json({ orderId, amount, status: result.transaction_status || 'pending', qrUrl: qrAction?.url || null, qrString: result.qr_string || null, expiry: '15 menit' });
  } catch (err) {
    console.error(err); res.status(500).json({ error: 'Terjadi kendala saat membuat QRIS. Coba lagi atau hubungi admin.' });
  }
});

async function notifyWhatsApp(order) {
  const token = process.env.WHATSAPP_TOKEN, phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID, to = process.env.WHATSAPP_ADMIN_TO;
  if (!token || !phoneId || !to) return;
  const body = { messaging_product: 'whatsapp', to, type: 'text', text: { body: `🌷 FLORACRAFT — PEMBAYARAN LUNAS\nPesanan: ${order.orderId}\nProduk: ${order.product}\nJumlah: ${order.quantity}\nTotal: Rp${order.amount.toLocaleString('id-ID')}\nPelanggan: ${order.customer}\nWhatsApp: ${order.phone}\nStatus: PAID — siap dikonfirmasi untuk produksi.` } };
  const r = await fetch(`https://graph.facebook.com/v21.0/${phoneId}/messages`, { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (!r.ok) console.error('WhatsApp Cloud API notification failed:', await r.text());
}

app.post('/api/midtrans-notification', async (req, res) => {
  try {
    const n = req.body;
    if (!SERVER_KEY) return res.status(503).send('Not configured');
    const expected = crypto.createHash('sha512').update(String(n.order_id) + String(n.status_code) + String(n.gross_amount) + SERVER_KEY).digest('hex');
    const a = Buffer.from(expected), b = Buffer.from(String(n.signature_key || ''));
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return res.status(401).send('Invalid signature');
    const orders = readOrders(); const order = orders[n.order_id];
    if (!order) return res.status(200).send('Unknown order acknowledged');
    // Only a verified settlement/accepted capture can mark an order paid.
    if (n.transaction_status === 'settlement' || (n.transaction_status === 'capture' && n.fraud_status === 'accept')) {
      const firstPaid = order.status !== 'PAID'; order.status = 'PAID'; order.paidAt = new Date().toISOString(); order.transactionId = n.transaction_id || order.transactionId; writeOrders(orders);
      if (firstPaid) await notifyWhatsApp(order);
    } else if (['expire', 'cancel', 'deny'].includes(n.transaction_status) && order.status !== 'PAID') {
      order.status = n.transaction_status.toUpperCase(); writeOrders(orders);
    }
    res.status(200).send('OK');
  } catch (err) { console.error(err); res.status(500).send('Notification processing error'); }
});

app.get('/api/order/:id', (req, res) => {
  const order = readOrders()[safeText(req.params.id, 80)];
  if (!order) return res.status(404).json({ error: 'Pesanan tidak ditemukan.' });
  // Do not expose customer phone/name to public status checks.
  res.json({ orderId: order.orderId, product: order.product, quantity: order.quantity, amount: order.amount, status: order.status, createdAt: order.createdAt, paidAt: order.paidAt || null });
});

app.listen(PORT, () => console.log(`FloraCraft payment backend listening on :${PORT} (${PRODUCTION ? 'PRODUCTION' : 'SANDBOX'})`));
