import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

app.use(express.json({ limit: '1mb' }));

// Allow Firebase Auth Google sign-in popups to communicate with the opener window
app.use((_req, res, next) => {
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  next();
});

// Persistent JSON store (survives server restarts during container lifetime)
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'orders.json');

const ALLOWED_STATUSES = [
  'جديد في الانتظار',
  'جاري التحميص والطحن',
  'جاري التعبئة والتغليف',
  'جاهز للتسليم',
  'تم التسليم',
];

const EDITABLE_BY_CUSTOMER = new Set(['جديد في الانتظار', 'جاري التحميص والطحن']);

function toAsciiDigits(str) {
  return String(str ?? '')
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}

function normalizePhoneDigits(phone) {
  let digits = toAsciiDigits(phone).replace(/\D/g, '');
  if (digits.startsWith('0020') && digits.length > 10) digits = '0' + digits.slice(4);
  else if (digits.startsWith('20') && digits.length === 12) digits = '0' + digits.slice(2);
  return digits;
}

function phonesMatch(stored, provided) {
  const a = normalizePhoneDigits(stored);
  const b = normalizePhoneDigits(provided);
  if (!a || !b) return false;
  if (a === b) return true;
  if (a.length >= 9 && b.length >= 9 && a.slice(-9) === b.slice(-9)) return true;
  return false;
}

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function loadOrdersFromDisk() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (err) {
    console.warn('Could not read orders file:', err.message);
  }
  return [];
}

let orders = loadOrdersFromDisk();

function persistOrders() {
  try {
    ensureDataDir();
    fs.writeFileSync(DATA_FILE, JSON.stringify(orders, null, 2), 'utf-8');
  } catch (err) {
    console.warn('Could not persist orders file:', err.message);
  }
}

function cleanText(val, maxLen = 300) {
  return String(val ?? '').replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

function sanitizeItems(rawItems) {
  if (!Array.isArray(rawItems) || rawItems.length === 0) return [];
  const allowedWeights = [100, 250, 500, 1000];
  return rawItems.slice(0, 60).map((item) => {
    const pricePerKg = Math.min(5000, Math.max(100, Math.round(Number(item.pricePerKg) || 640)));
    const rawWeight = Number(item.weight) || 250;
    const weight = allowedWeights.includes(rawWeight) ? rawWeight : 250;
    const qty = Math.min(99, Math.max(1, Math.floor(Number(item.qty) || 1)));
    const unitPrice = Math.round((pricePerKg * weight) / 1000);
    const img = String(item.image || '').trim();
    const safeImg = img.startsWith('/src/assets/images/') && !img.includes('..') ? img : '';
    return {
      productId: cleanText(item.productId || 'custom', 40),
      name: cleanText(item.name || 'صنف بن أبو كيان', 120),
      category: cleanText(item.category || 'turkish', 40),
      pricePerKg,
      roast: cleanText(item.roast || 'وسط', 30),
      weight,
      grind: cleanText(item.grind || 'ناعم (تركي)', 60),
      unitPrice,
      qty,
      image: safeImg,
    };
  });
}

function computeTotals(items, giftWrap, purchaseType) {
  const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.qty, 0);
  const isGift = Boolean(giftWrap) || purchaseType === 'طلب هدية وتغليف فاخر';
  const totalGrams = items.reduce((sum, i) => sum + i.weight * i.qty, 0);
  const discount = totalGrams >= 3000 ? Math.round(subtotal * 0.08) : 0;
  const giftFee = isGift && subtotal > 0 && subtotal < 1000 ? 50 : 0;
  const total = Math.max(0, subtotal - discount + giftFee);
  return { subtotal, discount, giftFee, total, giftWrap: isGift, totalGrams };
}

function generateOrderId() {
  let id;
  let attempts = 0;
  do {
    id = 'AK-' + Math.floor(100000 + Math.random() * 900000);
    attempts++;
  } while (orders.some((o) => o.id === id) && attempts < 20);
  return id;
}

// --- API Routes ---

app.get('/api/orders', (_req, res) => {
  res.json({ orders });
});

app.get('/api/orders/lookup', (req, res) => {
  const rawQ = toAsciiDigits(req.query.q || '').trim();
  if (!rawQ) return res.json({ matches: [] });

  const qLower = rawQ.toLowerCase().replace(/^#/, '');
  const qDigits = normalizePhoneDigits(rawQ);

  const matches = orders.filter((o) => {
    if (o.id.toLowerCase() === qLower || o.id.toLowerCase() === 'ak-' + qLower) return true;
    if (qDigits.length >= 8 && phonesMatch(o.customerPhone, rawQ)) return true;
    return false;
  });

  // Sort newest first
  matches.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  res.json({ matches });
});

app.post('/api/orders', (req, res) => {
  const body = req.body || {};
  const customerName = cleanText(body.customerName, 120);
  const customerPhone = cleanText(toAsciiDigits(body.customerPhone), 30);
  const deliveryType = cleanText(body.deliveryType || 'استلام من مطحنة أبو كيان', 80);
  const customerAddress = cleanText(body.customerAddress, 250);
  const purchaseType = cleanText(body.purchaseType || 'شراء', 60);
  const paymentMethod = cleanText(body.paymentMethod || 'الدفع عند الاستلام', 60);
  const notes = cleanText(body.notes, 500);
  const sourcePage = cleanText(body.sourcePage || 'المتجر', 60);
  const items = sanitizeItems(body.items);

  if (customerName.length < 2) {
    return res.status(400).json({ error: 'يرجى إدخال اسم العميل بشكل صحيح.' });
  }
  if (normalizePhoneDigits(customerPhone).length < 8) {
    return res.status(400).json({ error: 'يرجى إدخال رقم هاتف صحيح.' });
  }
  if (items.length === 0) {
    return res.status(400).json({ error: 'يجب أن يحتوي الطلب على صنف بن واحد على الأقل.' });
  }

  const pricing = computeTotals(items, body.giftWrap, purchaseType);
  const now = new Date().toISOString();
  const order = {
    id: generateOrderId(),
    createdAt: now,
    updatedAt: now,
    customerName,
    customerPhone,
    deliveryType,
    customerAddress,
    purchaseType,
    paymentMethod,
    notes,
    millNotes: '',
    sourcePage,
    status: 'جديد في الانتظار',
    items,
    ...pricing,
  };

  orders.unshift(order);
  persistOrders();
  res.status(201).json({ order });
});

app.put('/api/orders/:id/customer-update', (req, res) => {
  const orderId = cleanText(req.params.id, 40).toUpperCase();
  const idx = orders.findIndex((o) => o.id.toUpperCase() === orderId);
  if (idx === -1) {
    return res.status(404).json({ error: 'لم يتم العثور على هذا الطلب.' });
  }

  const existing = orders[idx];
  const body = req.body || {};

  if (!phonesMatch(existing.customerPhone, body.verifyPhone)) {
    return res.status(403).json({ error: 'رقم الهاتف غير مطابق للرقم المسجل في هذا الطلب.' });
  }
  if (!EDITABLE_BY_CUSTOMER.has(existing.status)) {
    return res.status(409).json({
      error: 'دخل الطلب مرحلة التعبئة أو التسليم، لذلك تم إغلاق التعديل الإلكتروني للحفاظ على دقة الشحنة.',
    });
  }

  const items = sanitizeItems(body.items);
  if (items.length === 0) {
    return res.status(400).json({ error: 'يجب أن يحتوي الطلب على صنف بن واحد على الأقل.' });
  }

  const purchaseType = cleanText(body.purchaseType || existing.purchaseType || 'شراء', 60);
  const deliveryType = cleanText(body.deliveryType || existing.deliveryType, 80);
  const customerAddress = cleanText(body.customerAddress, 250) || existing.customerAddress || '';
  const notes = cleanText(body.notes ?? existing.notes, 500);
  const pricing = computeTotals(items, body.giftWrap, purchaseType);

  const updated = {
    ...existing,
    purchaseType,
    deliveryType,
    customerAddress,
    notes,
    items,
    ...pricing,
    updatedAt: new Date().toISOString(),
  };

  orders[idx] = updated;
  persistOrders();
  res.json({ order: updated });
});

app.patch('/api/orders/:id', (req, res) => {
  const orderId = cleanText(req.params.id, 40).toUpperCase();
  const idx = orders.findIndex((o) => o.id.toUpperCase() === orderId);
  if (idx === -1) {
    return res.status(404).json({ error: 'الطلب غير موجود.' });
  }

  const existing = orders[idx];
  const body = req.body || {};
  const next = { ...existing };

  if (body.customerName !== undefined) next.customerName = cleanText(body.customerName, 120) || existing.customerName;
  if (body.customerPhone !== undefined) next.customerPhone = cleanText(toAsciiDigits(body.customerPhone), 30) || existing.customerPhone;
  if (body.deliveryType !== undefined) next.deliveryType = cleanText(body.deliveryType, 80);
  if (body.customerAddress !== undefined) next.customerAddress = cleanText(body.customerAddress, 250);
  if (body.purchaseType !== undefined) next.purchaseType = cleanText(body.purchaseType, 60);
  if (body.paymentMethod !== undefined) next.paymentMethod = cleanText(body.paymentMethod, 60);
  if (body.notes !== undefined) next.notes = cleanText(body.notes, 500);
  if (body.millNotes !== undefined) next.millNotes = cleanText(body.millNotes, 500);
  if (body.giftWrap !== undefined) next.giftWrap = Boolean(body.giftWrap);

  if (body.status !== undefined) {
    if (!ALLOWED_STATUSES.includes(body.status)) {
      return res.status(400).json({ error: 'حالة الطلب غير صالحة.' });
    }
    next.status = body.status;
  }

  if (body.items !== undefined) {
    const items = sanitizeItems(body.items);
    if (items.length === 0) {
      return res.status(400).json({ error: 'يجب أن يحتوي الطلب على صنف بن واحد على الأقل.' });
    }
    next.items = items;
  }

  const pricing = computeTotals(next.items, next.giftWrap, next.purchaseType);
  Object.assign(next, pricing);
  next.updatedAt = new Date().toISOString();

  orders[idx] = next;
  persistOrders();
  res.json({ order: next });
});

app.delete('/api/orders/:id', (req, res) => {
  const orderId = cleanText(req.params.id, 40).toUpperCase();
  const before = orders.length;
  orders = orders.filter((o) => o.id.toUpperCase() !== orderId);
  if (orders.length === before) {
    return res.status(404).json({ error: 'الطلب غير موجود.' });
  }
  persistOrders();
  res.json({ ok: true });
});

app.delete('/api/orders', (_req, res) => {
  orders = [];
  persistOrders();
  res.json({ ok: true });
});

app.post('/api/orders/seed', (_req, res) => {
  const now = Date.now();
  const sample = [
    {
      id: 'AK-202701',
      createdAt: new Date(now).toISOString(),
      updatedAt: new Date(now).toISOString(),
      customerName: 'كريم عبد العزيز',
      customerPhone: '01098765432',
      deliveryType: 'استلام من مطحنة أبو كيان',
      customerAddress: 'فرع المطحنة الرئيسي',
      purchaseType: 'شراء',
      paymentMethod: 'الدفع عند الاستلام',
      notes: 'تغليف محكم لكل ربع كيلو منفصل',
      millNotes: 'بدأ تحميص الخلطة الملكية على درجة وسط، سيتم الطحن الناعم خلال 15 دقيقة.',
      sourcePage: 'الرئيسية',
      status: 'جاري التحميص والطحن',
      items: [
        {
          productId: 'p1',
          name: 'خلطة أبو كيان الملكية (إسبشيال)',
          category: 'turkish',
          pricePerKg: 760,
          roast: 'وسط',
          weight: 500,
          grind: 'ناعم (تركي)',
          unitPrice: 380,
          qty: 1,
          image: '/src/assets/images/coffee_turkish_blend_1797691373560.jpg',
        },
        {
          productId: 'p43',
          name: 'إسبريسو إيطالي كلاسيك',
          category: 'espresso',
          pricePerKg: 700,
          roast: 'غامق',
          weight: 250,
          grind: 'ناعم جداً (إسبريسو)',
          unitPrice: 175,
          qty: 2,
          image: '/src/assets/images/coffee_espresso_crema_1797691376974.jpg',
        },
      ],
      ...computeTotals(
        [
          { unitPrice: 380, weight: 500, qty: 1 },
          { unitPrice: 175, weight: 250, qty: 2 },
        ],
        false,
        'شراء'
      ),
    },
    {
      id: 'AK-202702',
      createdAt: new Date(now - 3600 * 1000).toISOString(),
      updatedAt: new Date(now - 1800 * 1000).toISOString(),
      customerName: 'سارة محمد',
      customerPhone: '01122334455',
      deliveryType: 'توصيل للمنزل (دليفري)',
      customerAddress: 'القاهرة - مدينة نصر - شارع عباس العقاد',
      purchaseType: 'طلب هدية وتغليف فاخر',
      paymentMethod: 'إنستاباي',
      notes: 'تفضل التحميص الفاتح للبن البرازيلي وبطاقة إهداء لطيفة',
      millNotes: 'تم التغليف في علبة هدايا بن أبو كيان وجاهز للتسليم للمندوب.',
      sourcePage: 'قائمة الشراء الموحدة',
      status: 'جاهز للتسليم',
      items: [
        {
          productId: 'p22',
          name: 'بن برازيلي سانتوس أرابيكا',
          category: 'specialty',
          pricePerKg: 680,
          roast: 'فاتح',
          weight: 250,
          grind: 'وسط (فلتر / موكا)',
          unitPrice: 170,
          qty: 1,
          image: '/src/assets/images/coffee_specialty_pourover_1797691376824.jpg',
        },
        {
          productId: 'p64',
          name: 'بن فرنساوي بالبندق المحمص',
          category: 'flavored',
          pricePerKg: 600,
          roast: 'فاتح',
          weight: 250,
          grind: 'ناعم (تركي)',
          unitPrice: 150,
          qty: 1,
          image: '/src/assets/images/coffee_flavored_french_1797691375675.jpg',
        },
      ],
      ...computeTotals(
        [
          { unitPrice: 170, weight: 250, qty: 1 },
          { unitPrice: 150, weight: 250, qty: 1 },
        ],
        true,
        'طلب هدية وتغليف فاخر'
      ),
    },
  ];
  orders = [...sample, ...orders.filter((o) => !sample.some((s) => s.id === o.id))];
  persistOrders();
  res.json({ orders });
});

// --- Safe Static Assets (strict allowlist; never exposes server.js/package.json) ---
app.use('/src/assets/images', express.static(path.join(__dirname, 'src/assets/images')));

const publicScripts = [
  '/catalog-data.js',
  '/orders-api.js',
  '/cart-store.js',
  '/firebase-service.js',
];
for (const scriptPath of publicScripts) {
  app.get(scriptPath, (_req, res) => {
    res.type('application/javascript').sendFile(path.join(__dirname, scriptPath.slice(1)));
  });
}

app.get('/firebase-applet-config.json', (_req, res) => {
  res.type('application/json').sendFile(path.join(__dirname, 'firebase-applet-config.json'));
});

// --- HTML Page Routes ---
const pages = {
  '/': 'index.html',
  '/index.html': 'index.html',
  '/index': 'index.html',
  '/home.html': 'index.html',
  '/shopping.html': 'shopping.html',
  '/shopping': 'shopping.html',
  '/turkish.html': 'turkish.html',
  '/turkish': 'turkish.html',
  '/specialty.html': 'specialty.html',
  '/specialty': 'specialty.html',
  '/espresso.html': 'espresso.html',
  '/espresso': 'espresso.html',
  '/flavored.html': 'flavored.html',
  '/flavored': 'flavored.html',
  '/tracking.html': 'tracking.html',
  '/tracking': 'tracking.html',
  '/track.html': 'tracking.html',
  '/track': 'tracking.html',
  '/mill.html': 'mill.html',
  '/mill': 'mill.html',
};

for (const [route, file] of Object.entries(pages)) {
  app.get(route, (_req, res) => {
    res.sendFile(path.join(__dirname, file));
  });
}

app.use((req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'API endpoint not found' });
  }
  if (req.method === 'GET') {
    return res.sendFile(path.join(__dirname, 'index.html'));
  }
  res.status(404).send('Not found');
});

app.listen(PORT, HOST, () => {
  console.log(`Abu Kayan Coffee Server running at http://${HOST}:${PORT}`);
});
