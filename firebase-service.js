import { initializeApp, getApps, getApp } from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-app.js';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  setPersistence,
  browserLocalPersistence,
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-auth.js';
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  onSnapshot,
  query,
  where,
  orderBy,
  limit,
  setDoc,
  deleteDoc,
  writeBatch,
  deleteField,
  serverTimestamp,
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-firestore.js';

export const OWNER_EMAIL = 'ahmed.adelgin@gmail.com';

export const OperationType = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write',
};

const ALLOWED_STATUSES = [
  'جديد في الانتظار',
  'جاري التحميص والطحن',
  'جاري التعبئة والتغليف',
  'جاهز للتسليم',
  'تم التسليم',
];

let initPromise = null;
let appRef = null;
let authRef = null;
let dbRef = null;
let configRef = null;

function buildProvider() {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  return provider;
}

export async function ensureFirebase() {
  if (initPromise) return initPromise;
  initPromise = (async () => {
    const res = await fetch('/firebase-applet-config.json', { cache: 'no-store' });
    if (!res.ok) throw new Error('تعذر تحميل إعدادات Firebase.');
    const cfg = await res.json();
    configRef = cfg;
    appRef = getApps().length ? getApp() : initializeApp(cfg);
    authRef = getAuth(appRef);
    authRef.languageCode = 'ar';
    try {
      await setPersistence(authRef, browserLocalPersistence);
    } catch (persistErr) {
      console.warn('Auth persistence fallback:', persistErr);
    }
    // CRITICAL: Explicitly pass firestoreDatabaseId from firebase-applet-config.json
    dbRef = getFirestore(appRef, cfg.firestoreDatabaseId);
    // Startup connection check (non-blocking)
    testConnection(dbRef);
    return { app: appRef, auth: authRef, db: dbRef, config: cfg };
  })();
  return initPromise;
}

async function testConnection(db) {
  try {
    await getDocFromServer(doc(db, 'order_status', 'AK-000000'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export function handleFirestoreError(error, operationType, path) {
  const currentUser = authRef?.currentUser;
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: currentUser?.uid ?? null,
      email: currentUser?.email ?? null,
      emailVerified: currentUser?.emailVerified ?? null,
      isAnonymous: currentUser?.isAnonymous ?? null,
      tenantId: currentUser?.tenantId ?? null,
      providerInfo: (currentUser?.providerData || []).map((p) => ({
        providerId: p.providerId,
        email: p.email,
      })),
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function isOwnerUser(user) {
  if (!user) return false;
  return Boolean(
    user.emailVerified === true &&
      typeof user.email === 'string' &&
      user.email.toLowerCase() === OWNER_EMAIL
  );
}

function cleanStr(val, maxLen) {
  return String(val ?? '').replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

function firstNameOf(fullName) {
  const cleaned = cleanStr(fullName, 120);
  if (!cleaned) return '';
  return cleaned.split(' ')[0].slice(0, 60);
}

function toAscii(str) {
  return String(str ?? '')
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}

export function normalizePhoneDigits(phone) {
  let digits = toAscii(phone).replace(/\D/g, '');
  if (digits.startsWith('0020') && digits.length > 10) digits = '0' + digits.slice(4);
  else if (digits.startsWith('20') && digits.length === 12) digits = '0' + digits.slice(2);
  return digits;
}

export function phonesMatch(stored, provided) {
  const a = normalizePhoneDigits(stored);
  const b = normalizePhoneDigits(provided);
  if (!a || !b) return false;
  if (a === b) return true;
  if (a.length >= 9 && b.length >= 9 && a.slice(-9) === b.slice(-9)) return true;
  return false;
}

function serializeTimestamp(ts) {
  if (!ts) return new Date().toISOString();
  if (typeof ts.toDate === 'function') return ts.toDate().toISOString();
  if (ts instanceof Date) return ts.toISOString();
  return String(ts);
}

function normalizeOrderDoc(docId, data) {
  return {
    id: data.orderId || docId,
    orderId: data.orderId || docId,
    customerName: data.customerName || '',
    customerPhone: data.customerPhone || '',
    deliveryType: data.deliveryType || '',
    customerAddress: data.customerAddress || '',
    addressDetails: data.addressDetails || null,
    purchaseType: data.purchaseType || 'شراء شخصي / منزلي',
    paymentMethod: data.paymentMethod || 'الدفع عند الاستلام',
    packagingPreference: data.packagingPreference || '',
    notes: data.notes || '',
    millNotes: data.millNotes || '',
    sourcePage: data.sourcePage || 'المتجر',
    status: data.status || 'جديد في الانتظار',
    giftWrap: Boolean(data.giftWrap),
    items: Array.isArray(data.items) ? data.items : [],
    itemCount: Number(data.itemCount) || 0,
    totalGrams: Number(data.totalGrams) || 0,
    subtotal: Number(data.subtotal) || 0,
    discount: Number(data.discount) || 0,
    giftFee: Number(data.giftFee) || 0,
    total: Number(data.total) || 0,
    createdAt: serializeTimestamp(data.createdAt),
    updatedAt: serializeTimestamp(data.updatedAt),
  };
}

function sanitizeItemsForFirestore(rawItems) {
  const allowedWeights = [100, 250, 500, 1000];
  return (Array.isArray(rawItems) ? rawItems : []).slice(0, 40).map((item) => {
    const pricePerKg = Math.min(10000, Math.max(50, Math.round(Number(item.pricePerKg) || 640)));
    const wNum = Number(item.weight) || 250;
    const weight = allowedWeights.includes(wNum) ? wNum : 250;
    const qty = Math.min(99, Math.max(1, Math.floor(Number(item.qty) || 1)));
    const unitPrice = Math.max(1, Math.round((pricePerKg * weight) / 1000));
    const obj = {
      productId: cleanStr(item.productId || 'custom', 40) || 'custom',
      name: cleanStr(item.name || 'صنف بن أبو كيان', 120) || 'صنف بن أبو كيان',
      category: cleanStr(item.category || 'turkish', 40) || 'turkish',
      pricePerKg,
      roast: cleanStr(item.roast || 'وسط', 40) || 'وسط',
      weight,
      grind: cleanStr(item.grind || 'ناعم (تركي)', 80) || 'ناعم (تركي)',
      unitPrice,
      qty,
    };
    const safeImg = cleanStr(item.image || '', 240);
    if (safeImg && safeImg.startsWith('/src/assets/images/') && !safeImg.includes('..')) {
      obj.image = safeImg;
    }
    return obj;
  });
}

function sanitizeAddressDetails(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const out = {};
  const fields = {
    country: 60,
    countryCode: 10,
    governorate: 80,
    city: 80,
    center: 80,
    street: 160,
    street2: 160,
    landmark: 160,
  };
  for (const [k, maxLen] of Object.entries(fields)) {
    const v = cleanStr(raw[k] || '', maxLen);
    if (v) out[k] = v;
  }
  return Object.keys(out).length ? out : null;
}

function generateOrderId() {
  return 'AK-' + Math.floor(100000 + Math.random() * 900000);
}

export async function createOrderInFirestore(payload) {
  const { db } = await ensureFirebase();
  const orderId = /^AK-[0-9]{6}$/.test(String(payload.orderId || ''))
    ? String(payload.orderId)
    : generateOrderId();

  const items = sanitizeItemsForFirestore(payload.items);
  if (items.length === 0) {
    throw new Error('يجب أن يحتوي الطلب على صنف بن واحد على الأقل.');
  }

  const customerName = cleanStr(payload.customerName, 120);
  const customerPhone = cleanStr(toAscii(payload.customerPhone), 30);
  const deliveryType = cleanStr(payload.deliveryType || 'استلام من مطحنة أبو كيان', 80);
  const purchaseType = cleanStr(payload.purchaseType || 'شراء شخصي / منزلي', 80);
  const paymentMethod = cleanStr(payload.paymentMethod || 'الدفع عند الاستلام', 80);
  const customerAddress = cleanStr(payload.customerAddress || '', 400);
  const addressDetails = sanitizeAddressDetails(payload.addressDetails);
  const packagingPreference = cleanStr(payload.packagingPreference || '', 120);
  const notes = cleanStr(payload.notes || '', 500);
  const sourcePage = cleanStr(payload.sourcePage || 'المتجر', 80);

  const subtotal = items.reduce((s, i) => s + i.unitPrice * i.qty, 0);
  const itemCount = items.reduce((s, i) => s + i.qty, 0);
  const totalGrams = items.reduce((s, i) => s + i.weight * i.qty, 0);
  const isGift = Boolean(payload.giftWrap) || purchaseType.includes('هدية');
  const discount = totalGrams >= 3000 ? Math.round(subtotal * 0.08) : 0;
  const giftFee = isGift && subtotal > 0 && subtotal < 1000 ? 50 : 0;
  const total = Math.max(0, subtotal - discount + giftFee);

  const orderData = {
    orderId,
    customerName,
    customerPhone,
    deliveryType,
    customerAddress,
    purchaseType,
    paymentMethod,
    packagingPreference,
    notes,
    millNotes: '',
    sourcePage,
    status: 'جديد في الانتظار',
    giftWrap: isGift,
    items,
    itemCount,
    totalGrams,
    subtotal,
    discount,
    giftFee,
    total,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (addressDetails) {
    orderData.addressDetails = addressDetails;
  }

  const statusData = {
    orderId,
    status: 'جديد في الانتظار',
    millNotes: '',
    deliveryType,
    purchaseType,
    customerFirstName: firstNameOf(customerName),
    paymentMethod,
    packagingPreference,
    sourcePage,
    giftWrap: isGift,
    items,
    itemCount,
    totalGrams,
    subtotal,
    discount,
    giftFee,
    total,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'orders', orderId), orderData);
    batch.set(doc(db, 'order_status', orderId), statusData);
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `orders/${orderId}`);
  }

  const nowIso = new Date().toISOString();
  return normalizeOrderDoc(orderId, {
    ...orderData,
    createdAt: nowIso,
    updatedAt: nowIso,
  });
}

function normalizeOrderStatusDoc(fullId, d) {
  return {
    orderId: d.orderId || fullId,
    status: d.status || 'جديد في الانتظار',
    millNotes: d.millNotes || '',
    deliveryType: d.deliveryType || '',
    purchaseType: d.purchaseType || '',
    customerFirstName: d.customerFirstName || '',
    paymentMethod: d.paymentMethod || '',
    packagingPreference: d.packagingPreference || '',
    sourcePage: d.sourcePage || '',
    giftWrap: Boolean(d.giftWrap),
    items: Array.isArray(d.items) ? d.items : [],
    itemCount: Number(d.itemCount) || 0,
    totalGrams: Number(d.totalGrams) || 0,
    subtotal: d.subtotal !== undefined ? Number(d.subtotal) || 0 : (Number(d.total) || 0),
    discount: Number(d.discount) || 0,
    giftFee: Number(d.giftFee) || 0,
    total: Number(d.total) || 0,
    createdAt: serializeTimestamp(d.createdAt),
    updatedAt: serializeTimestamp(d.updatedAt),
  };
}

export async function getOrderStatusFromFirestore(orderId) {
  const normalized = toAscii(orderId).trim().toUpperCase().replace(/^#/, '');
  const fullId = normalized.startsWith('AK-') ? normalized : 'AK-' + normalized;
  if (!/^AK-[0-9]{6}$/.test(fullId)) return null;
  const { db } = await ensureFirebase();
  const path = `order_status/${fullId}`;
  try {
    const snap = await getDoc(doc(db, 'order_status', fullId));
    if (!snap.exists()) return null;
    return normalizeOrderStatusDoc(fullId, snap.data());
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function subscribeOrderStatus(orderId, onData, onError) {
  const normalized = toAscii(orderId).trim().toUpperCase().replace(/^#/, '');
  const fullId = normalized.startsWith('AK-') ? normalized : 'AK-' + normalized;
  if (!/^AK-[0-9]{6}$/.test(fullId)) return () => {};
  const { db } = await ensureFirebase();
  const path = `order_status/${fullId}`;
  return onSnapshot(
    doc(db, 'order_status', fullId),
    (snap) => {
      if (!snap.exists()) return;
      onData(normalizeOrderStatusDoc(fullId, snap.data()));
    },
    (err) => {
      if (onError) onError(err);
      else console.warn('Live order_status listener warning:', path, err?.message || err);
    }
  );
}

export async function submitCustomerEditRequest(orderId, payload = {}) {
  const normalized = toAscii(orderId).trim().toUpperCase().replace(/^#/, '');
  const fullId = normalized.startsWith('AK-') ? normalized : 'AK-' + normalized;
  if (!/^AK-[0-9]{6}$/.test(fullId)) {
    throw new Error('رقم طلب غير صالح.');
  }
  const verifyPhone = cleanStr(toAscii(payload.verifyPhone), 30);
  if (normalizePhoneDigits(verifyPhone).length < 8) {
    throw new Error('يرجى إدخال رقم هاتف صحيح لتأكيد التعديل.');
  }

  const items = sanitizeItemsForFirestore(payload.items);
  if (items.length === 0) {
    throw new Error('يجب أن يحتوي الطلب على صنف بن واحد على الأقل.');
  }

  const purchaseType = cleanStr(payload.purchaseType || 'شراء شخصي / منزلي', 80);
  const isGift = Boolean(payload.giftWrap) || purchaseType.includes('هدية');
  const subtotal = items.reduce((s, i) => s + i.unitPrice * i.qty, 0);
  const itemCount = items.reduce((s, i) => s + i.qty, 0);
  const totalGrams = items.reduce((s, i) => s + i.weight * i.qty, 0);
  const discount = totalGrams >= 3000 ? Math.round(subtotal * 0.08) : 0;
  const giftFee = isGift && subtotal > 0 && subtotal < 1000 ? 50 : 0;
  const total = Math.max(0, subtotal - discount + giftFee);

  const { auth, db } = await ensureFirebase();

  // If the signed-in user happens to be the verified owner, apply directly in one step!
  if (isOwnerUser(auth.currentUser)) {
    const directPatch = {
      items,
      purchaseType,
      giftWrap: isGift,
      deliveryType: payload.deliveryType,
      paymentMethod: payload.paymentMethod,
      packagingPreference: payload.packagingPreference,
      customerAddress: payload.customerAddress,
      addressDetails: payload.addressDetails,
      notes: payload.notes,
      customerName: payload.customerName,
      customerPhone: payload.customerPhone,
    };
    Object.keys(directPatch).forEach((k) => {
      if (directPatch[k] === undefined || directPatch[k] === '') delete directPatch[k];
    });
    await updateOwnerOrder(fullId, directPatch);
    return { mode: 'direct', orderId: fullId, subtotal, discount, giftFee, total, itemCount, totalGrams, items, giftWrap: isGift };
  }

  const requestId = `REQ-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const reqDoc = {
    orderId: fullId,
    verifyPhone,
    items,
    itemCount,
    totalGrams,
    subtotal,
    discount,
    giftFee,
    total,
    giftWrap: isGift,
    status: 'pending',
    createdAt: serverTimestamp(),
  };

  if (payload.customerName && cleanStr(payload.customerName, 120).length >= 2) {
    reqDoc.customerName = cleanStr(payload.customerName, 120);
  }
  if (payload.customerPhone && cleanStr(toAscii(payload.customerPhone), 30).length >= 8) {
    reqDoc.customerPhone = cleanStr(toAscii(payload.customerPhone), 30);
  }
  if (payload.deliveryType) reqDoc.deliveryType = cleanStr(payload.deliveryType, 80);
  if (payload.customerAddress !== undefined) reqDoc.customerAddress = cleanStr(payload.customerAddress, 400);
  const addr = sanitizeAddressDetails(payload.addressDetails);
  if (addr) reqDoc.addressDetails = addr;
  if (purchaseType) reqDoc.purchaseType = purchaseType;
  if (payload.paymentMethod) reqDoc.paymentMethod = cleanStr(payload.paymentMethod, 80);
  if (payload.packagingPreference !== undefined) reqDoc.packagingPreference = cleanStr(payload.packagingPreference, 120);
  if (payload.notes !== undefined) reqDoc.notes = cleanStr(payload.notes, 500);

  try {
    await setDoc(doc(db, 'order_edit_requests', requestId), reqDoc);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `order_edit_requests/${requestId}`);
  }
  return { mode: 'queued', requestId, orderId: fullId, subtotal, discount, giftFee, total, itemCount, totalGrams, items, giftWrap: isGift };
}

export async function subscribePendingEditRequests(onData, onError) {
  const { auth, db } = await ensureFirebase();
  if (!isOwnerUser(auth.currentUser)) {
    throw new Error('غير مصرّح لك بعرض طلبات التعديل.');
  }
  const q = query(
    collection(db, 'order_edit_requests'),
    where('status', '==', 'pending'),
    limit(50)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => ({ requestId: d.id, ...d.data() }));
      onData(list);
    },
    (err) => {
      if (onError) onError(err);
      else console.warn('Edit requests listener error:', err);
    }
  );
}

export async function deleteEditRequest(requestId) {
  const { auth, db } = await ensureFirebase();
  if (!isOwnerUser(auth.currentUser)) return;
  try {
    await deleteDoc(doc(db, 'order_edit_requests', requestId));
  } catch (err) {
    console.warn('Could not remove edit request:', err);
  }
}

export function signInOwnerWithGoogle() {
  // CRITICAL: Call signInWithPopup synchronously if authRef is already ready
  // so browsers do not lose the user-gesture token and block the Google popup.
  if (authRef) {
    return signInWithPopup(authRef, buildProvider());
  }
  return ensureFirebase().then(({ auth }) => signInWithPopup(auth, buildProvider()));
}

export async function signOutOwner() {
  const { auth } = await ensureFirebase();
  return signOut(auth);
}

export async function subscribeAuth(callback) {
  const { auth } = await ensureFirebase();
  return onAuthStateChanged(auth, callback);
}

export async function subscribeOwnerOrders(onData, onError) {
  const { auth, db } = await ensureFirebase();
  if (!isOwnerUser(auth.currentUser)) {
    throw new Error('غير مصرّح لك بعرض الطلبات.');
  }
  const q = query(
    collection(db, 'orders'),
    orderBy('createdAt', 'desc'),
    limit(100)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const orders = snapshot.docs.map((d) => normalizeOrderDoc(d.id, d.data()));
      onData(orders);
    },
    (err) => {
      if (onError) onError(err);
      handleFirestoreError(err, OperationType.LIST, 'orders');
    }
  );
}

export async function fetchOwnerOrdersOnce() {
  const { auth, db } = await ensureFirebase();
  if (!isOwnerUser(auth.currentUser)) {
    throw new Error('غير مصرّح لك بعرض الطلبات.');
  }
  const q = query(
    collection(db, 'orders'),
    orderBy('createdAt', 'desc'),
    limit(100)
  );
  try {
    const snap = await getDocs(q);
    return snap.docs.map((d) => normalizeOrderDoc(d.id, d.data()));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'orders');
  }
}

export async function updateOwnerOrder(orderId, changes = {}) {
  const { auth, db } = await ensureFirebase();
  if (!isOwnerUser(auth.currentUser)) {
    throw new Error('غير مصرّح لك بتعديل الطلبات.');
  }
  const id = String(orderId || '').toUpperCase();
  if (!/^AK-[0-9]{6}$/.test(id)) throw new Error('رقم طلب غير صالح.');

  const orderPatch = { updatedAt: serverTimestamp() };
  const statusPatch = { updatedAt: serverTimestamp() };

  if (changes.customerName !== undefined) {
    const name = cleanStr(changes.customerName, 120);
    if (name.length < 2) throw new Error('يرجى إدخال اسم العميل بشكل صحيح (حرفان على الأقل).');
    orderPatch.customerName = name;
    statusPatch.customerFirstName = firstNameOf(name);
  }
  if (changes.customerPhone !== undefined) {
    const phone = cleanStr(toAscii(changes.customerPhone), 30);
    if (phone.length < 8) throw new Error('يرجى إدخال رقم هاتف صحيح (8 أرقام على الأقل).');
    orderPatch.customerPhone = phone;
  }
  if (changes.deliveryType !== undefined) {
    const dt = cleanStr(changes.deliveryType, 80);
    if (dt.length < 2) throw new Error('يرجى اختيار طريقة الاستلام.');
    orderPatch.deliveryType = dt;
    statusPatch.deliveryType = dt;
  }
  if (changes.customerAddress !== undefined) {
    orderPatch.customerAddress = cleanStr(changes.customerAddress, 400);
  }
  if (changes.addressDetails !== undefined) {
    const details = sanitizeAddressDetails(changes.addressDetails);
    orderPatch.addressDetails = details ? details : deleteField();
  }
  if (changes.purchaseType !== undefined) {
    const pt = cleanStr(changes.purchaseType, 80);
    if (pt.length < 2) throw new Error('يرجى اختيار نوع عملية الشراء.');
    orderPatch.purchaseType = pt;
    statusPatch.purchaseType = pt;
  }
  if (changes.paymentMethod !== undefined) {
    const pm = cleanStr(changes.paymentMethod, 80);
    if (pm.length < 2) throw new Error('يرجى اختيار طريقة الدفع.');
    orderPatch.paymentMethod = pm;
    statusPatch.paymentMethod = pm;
  }
  if (changes.packagingPreference !== undefined) {
    const pk = cleanStr(changes.packagingPreference, 120);
    orderPatch.packagingPreference = pk;
    statusPatch.packagingPreference = pk;
  }
  if (changes.notes !== undefined) {
    orderPatch.notes = cleanStr(changes.notes, 500);
  }
  if (changes.status !== undefined) {
    if (!ALLOWED_STATUSES.includes(changes.status)) {
      throw new Error('حالة الطلب غير صالحة.');
    }
    orderPatch.status = changes.status;
    statusPatch.status = changes.status;
  }
  if (changes.millNotes !== undefined) {
    const note = cleanStr(changes.millNotes, 500);
    orderPatch.millNotes = note;
    statusPatch.millNotes = note;
  }

  const needsTotalsRecompute =
    changes.items !== undefined ||
    changes.giftWrap !== undefined ||
    changes.purchaseType !== undefined;

  if (needsTotalsRecompute) {
    let itemsToUse;
    let baseOrder = changes._existing || null;
    if (changes.items !== undefined) {
      itemsToUse = sanitizeItemsForFirestore(changes.items);
      if (itemsToUse.length === 0) {
        throw new Error('يجب أن يحتوي الطلب على صنف بن واحد على الأقل.');
      }
      orderPatch.items = itemsToUse;
    } else if (baseOrder && Array.isArray(baseOrder.items)) {
      itemsToUse = sanitizeItemsForFirestore(baseOrder.items);
    } else {
      const snap = await getDoc(doc(db, 'orders', id));
      if (!snap.exists()) throw new Error('لم يتم العثور على الطلب.');
      baseOrder = snap.data();
      itemsToUse = sanitizeItemsForFirestore(baseOrder.items);
    }

    const ptVal =
      orderPatch.purchaseType !== undefined
        ? orderPatch.purchaseType
        : cleanStr(baseOrder?.purchaseType || 'شراء شخصي / منزلي', 80);
    const giftFlag =
      changes.giftWrap !== undefined
        ? Boolean(changes.giftWrap)
        : Boolean(baseOrder?.giftWrap);
    const isGift = giftFlag || ptVal.includes('هدية');
    const subtotal = itemsToUse.reduce((s, i) => s + i.unitPrice * i.qty, 0);
    const itemCount = itemsToUse.reduce((s, i) => s + i.qty, 0);
    const totalGrams = itemsToUse.reduce((s, i) => s + i.weight * i.qty, 0);
    const discount = totalGrams >= 3000 ? Math.round(subtotal * 0.08) : 0;
    const giftFee = isGift && subtotal > 0 && subtotal < 1000 ? 50 : 0;
    const total = Math.max(0, subtotal - discount + giftFee);

    orderPatch.giftWrap = isGift;
    orderPatch.itemCount = itemCount;
    orderPatch.totalGrams = totalGrams;
    orderPatch.subtotal = subtotal;
    orderPatch.discount = discount;
    orderPatch.giftFee = giftFee;
    orderPatch.total = total;

    statusPatch.giftWrap = isGift;
    statusPatch.items = itemsToUse;
    statusPatch.itemCount = itemCount;
    statusPatch.totalGrams = totalGrams;
    statusPatch.subtotal = subtotal;
    statusPatch.discount = discount;
    statusPatch.giftFee = giftFee;
    statusPatch.total = total;
  }

  const orderRef = doc(db, 'orders', id);
  const statusRef = doc(db, 'order_status', id);

  try {
    const batch = writeBatch(db);
    batch.update(orderRef, orderPatch);
    batch.update(statusRef, statusPatch);
    await batch.commit();
  } catch (err) {
    // Recover gracefully if an older order is missing its order_status mirror doc
    if (err && err.code === 'not-found') {
      try {
        const orderSnap = await getDoc(orderRef);
        if (!orderSnap.exists()) {
          throw new Error('لم يتم العثور على الطلب في قاعدة البيانات.');
        }
        const cur = orderSnap.data();
        const mergedItems = Array.isArray(orderPatch.items)
          ? orderPatch.items
          : sanitizeItemsForFirestore(cur.items);
        const fullStatusData = {
          orderId: id,
          status: statusPatch.status || cur.status || 'جديد في الانتظار',
          millNotes: statusPatch.millNotes !== undefined ? statusPatch.millNotes : cleanStr(cur.millNotes || '', 500),
          deliveryType: statusPatch.deliveryType || cleanStr(cur.deliveryType || 'استلام من مطحنة أبو كيان', 80),
          purchaseType: statusPatch.purchaseType || cleanStr(cur.purchaseType || 'شراء شخصي / منزلي', 80),
          customerFirstName: statusPatch.customerFirstName || firstNameOf(cur.customerName),
          paymentMethod: statusPatch.paymentMethod || cleanStr(cur.paymentMethod || 'الدفع عند الاستلام', 80),
          packagingPreference: statusPatch.packagingPreference !== undefined ? statusPatch.packagingPreference : cleanStr(cur.packagingPreference || '', 120),
          sourcePage: cleanStr(cur.sourcePage || 'المتجر', 80),
          giftWrap: statusPatch.giftWrap !== undefined ? Boolean(statusPatch.giftWrap) : Boolean(cur.giftWrap),
          items: mergedItems,
          itemCount: statusPatch.itemCount !== undefined ? statusPatch.itemCount : (Number(cur.itemCount) || mergedItems.reduce((s, i) => s + i.qty, 0)),
          totalGrams: statusPatch.totalGrams !== undefined ? statusPatch.totalGrams : (Number(cur.totalGrams) || mergedItems.reduce((s, i) => s + i.weight * i.qty, 0)),
          subtotal: statusPatch.subtotal !== undefined ? statusPatch.subtotal : (Number(cur.subtotal) || Number(cur.total) || 0),
          discount: statusPatch.discount !== undefined ? statusPatch.discount : (Number(cur.discount) || 0),
          giftFee: statusPatch.giftFee !== undefined ? statusPatch.giftFee : (Number(cur.giftFee) || 0),
          total: statusPatch.total !== undefined ? statusPatch.total : (Number(cur.total) || 0),
          createdAt: cur.createdAt || serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        const recoveryBatch = writeBatch(db);
        recoveryBatch.update(orderRef, orderPatch);
        recoveryBatch.set(statusRef, fullStatusData);
        await recoveryBatch.commit();
        return;
      } catch (recoveryErr) {
        handleFirestoreError(recoveryErr, OperationType.UPDATE, `order_status/${id}`);
      }
    }
    handleFirestoreError(err, OperationType.UPDATE, `orders/${id}`);
  }
}

export async function deleteOwnerOrder(orderId) {
  const { auth, db } = await ensureFirebase();
  if (!isOwnerUser(auth.currentUser)) {
    throw new Error('غير مصرّح لك بحذف الطلبات.');
  }
  const id = String(orderId || '').toUpperCase();
  if (!/^AK-[0-9]{6}$/.test(id)) throw new Error('رقم طلب غير صالح.');
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'orders', id));
    batch.delete(doc(db, 'order_status', id));
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `orders/${id}`);
  }
}

export async function clearAllOwnerOrders(orderIds) {
  const { auth, db } = await ensureFirebase();
  if (!isOwnerUser(auth.currentUser)) {
    throw new Error('غير مصرّح لك بحذف الطلبات.');
  }
  const ids = (Array.isArray(orderIds) ? orderIds : []).filter((id) =>
    /^AK-[0-9]{6}$/.test(String(id || ''))
  );
  if (!ids.length) return;
  try {
    const chunkSize = 150;
    for (let i = 0; i < ids.length; i += chunkSize) {
      const batch = writeBatch(db);
      ids.slice(i, i + chunkSize).forEach((id) => {
        batch.delete(doc(db, 'orders', id));
        batch.delete(doc(db, 'order_status', id));
      });
      await batch.commit();
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, 'orders');
  }
}

export async function seedSampleOrdersToFirestore() {
  const { auth } = await ensureFirebase();
  if (!isOwnerUser(auth.currentUser)) {
    throw new Error('غير مصرّح لك.');
  }
  const samples = [
    {
      orderId: 'AK-202701',
      customerName: 'كريم عبد العزيز',
      customerPhone: '01098765432',
      deliveryType: 'استلام من مطحنة أبو كيان',
      customerAddress: 'مصر — القاهرة — مدينة نصر — فرع المطحنة الرئيسي',
      addressDetails: {
        country: 'مصر',
        countryCode: 'EG',
        governorate: 'القاهرة',
        city: 'مدينة نصر',
        street: 'فرع المطحنة الرئيسي',
      },
      purchaseType: 'شراء شخصي / منزلي',
      paymentMethod: 'الدفع عند الاستلام',
      packagingPreference: 'تقسيم حسب اختيار كل صنف',
      notes: 'تغليف محكم لكل ربع كيلو منفصل مع زيادة الحبهان قليلاً',
      sourcePage: 'الرئيسية',
      giftWrap: false,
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
    },
    {
      orderId: 'AK-202702',
      customerName: 'سارة محمد',
      customerPhone: '01122334455',
      deliveryType: 'توصيل للمنزل (دليفري)',
      customerAddress: 'مصر — الجيزة — الشيخ زايد — الحي الثامن — شارع البستان — بجوار مسجد الشرطة',
      addressDetails: {
        country: 'مصر',
        countryCode: 'EG',
        governorate: 'الجيزة',
        city: 'الشيخ زايد',
        center: 'الحي الثامن',
        street: 'شارع البستان',
        street2: 'عمارة 14 - الدور الثالث - شقة 6',
        landmark: 'بجوار مسجد الشرطة',
      },
      purchaseType: 'طلب هدية وتغليف فاخر',
      paymentMethod: 'إنستاباي',
      packagingPreference: 'أكياس ربع كيلو (250 جم)',
      notes: 'تفضل التحميص الفاتح للبن البرازيلي وبطاقة إهداء لطيفة',
      sourcePage: 'قائمة الشراء الموحدة',
      giftWrap: true,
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
    },
  ];
  const created = [];
  for (const s of samples) {
    created.push(await createOrderInFirestore(s));
  }
  return created;
}

export async function backfillOrderStatusMirrors(ordersList) {
  const { auth, db } = await ensureFirebase();
  if (!isOwnerUser(auth.currentUser)) return 0;
  const list = (Array.isArray(ordersList) ? ordersList : []).filter((o) => /^AK-[0-9]{6}$/.test(String(o?.id || '')));
  if (!list.length) return 0;
  let synced = 0;
  for (const o of list) {
    try {
      const ref = doc(db, 'order_status', o.id);
      const snap = await getDoc(ref);
      if (!snap.exists()) continue;
      const cur = snap.data();
      const needsSync =
        !Array.isArray(cur.items) ||
        cur.items.length === 0 ||
        cur.subtotal === undefined ||
        !cur.customerFirstName ||
        !cur.paymentMethod;
      if (!needsSync) continue;
      const cleanItems = sanitizeItemsForFirestore(o.items);
      const patch = {
        customerFirstName: firstNameOf(o.customerName),
        paymentMethod: cleanStr(o.paymentMethod || 'الدفع عند الاستلام', 80),
        packagingPreference: cleanStr(o.packagingPreference || '', 120),
        sourcePage: cleanStr(o.sourcePage || 'المتجر', 80),
        giftWrap: Boolean(o.giftWrap),
        items: cleanItems,
        subtotal: Number(o.subtotal) || Number(o.total) || 0,
        discount: Number(o.discount) || 0,
        giftFee: Number(o.giftFee) || 0,
        itemCount: Number(o.itemCount) || cleanItems.reduce((s, i) => s + i.qty, 0),
        totalGrams: Number(o.totalGrams) || cleanItems.reduce((s, i) => s + i.weight * i.qty, 0),
        total: Number(o.total) || 0,
        updatedAt: serverTimestamp(),
      };
      const batch = writeBatch(db);
      batch.update(ref, patch);
      await batch.commit();
      synced++;
    } catch (err) {
      console.warn('Order status mirror backfill skipped for', o.id, err?.message || err);
    }
  }
  return synced;
}

export const AbuKayanFirebase = {
  OWNER_EMAIL,
  ensureFirebase,
  isOwnerUser,
  signInOwnerWithGoogle,
  signOutOwner,
  subscribeAuth,
  createOrderInFirestore,
  getOrderStatusFromFirestore,
  subscribeOrderStatus,
  submitCustomerEditRequest,
  subscribePendingEditRequests,
  deleteEditRequest,
  phonesMatch,
  normalizePhoneDigits,
  subscribeOwnerOrders,
  fetchOwnerOrdersOnce,
  updateOwnerOrder,
  deleteOwnerOrder,
  clearAllOwnerOrders,
  seedSampleOrdersToFirestore,
  backfillOrderStatusMirrors,
  getConfig: () => configRef,
};

if (typeof window !== 'undefined') {
  window.AbuKayanFirebase = AbuKayanFirebase;
  window.dispatchEvent(new CustomEvent('abukayan-firebase-ready', { detail: AbuKayanFirebase }));
}
