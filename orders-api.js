(function () {
  const API_BASE = '/api/orders';
  const RECEIPTS_KEY = 'abukayan_customer_receipts_v1';

  async function requestJson(url, options) {
    const res = await fetch(url, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
    let data = {};
    try {
      data = await res.json();
    } catch {
      data = {};
    }
    if (!res.ok) {
      throw new Error(data.error || 'حدث خطأ أثناء الاتصال بالخادم.');
    }
    return data;
  }

  function readLocalReceipts() {
    try {
      const parsed = JSON.parse(localStorage.getItem(RECEIPTS_KEY) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function toAscii(s) {
    return String(s ?? '')
      .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
      .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
  }

  async function ensureFirebaseClient() {
    if (window.AbuKayanFirebase) return window.AbuKayanFirebase;
    try {
      const mod = await import('/firebase-service.js');
      return mod.AbuKayanFirebase || window.AbuKayanFirebase;
    } catch {
      return null;
    }
  }

  window.AbuKayanOrdersAPI = {
    STATUSES: [
      'جديد في الانتظار',
      'جاري التحميص والطحن',
      'جاري التعبئة والتغليف',
      'جاهز للتسليم',
      'تم التسليم',
    ],
    STAGES: [
      { key: 'جديد في الانتظار', title: 'استلام الطلب', desc: 'وصل الطلب إلى مطحنة أبو كيان' },
      { key: 'جاري التحميص والطحن', title: 'التحميص والطحن', desc: 'تحميص وطحن البن طازجاً حسب اختيارك' },
      { key: 'جاري التعبئة والتغليف', title: 'التعبئة والتغليف', desc: 'تعبئة العبوات وحفظ الرائحة العطرية' },
      { key: 'جاهز للتسليم', title: 'جاهز للتسليم', desc: 'جاهز للاستلام من المطحنة أو مع المندوب' },
      { key: 'تم التسليم', title: 'تم التسليم', desc: 'وصل الطلب إلى العميل بنجاح' },
    ],

    isCustomerEditable(status) {
      return status === 'جديد في الانتظار' || status === 'جاري التحميص والطحن';
    },

    async lookupOrders(query) {
      const rawQ = toAscii(query).trim();
      if (!rawQ) return [];

      const qNorm = rawQ.toUpperCase().replace(/^#/, '');
      const fullId = /^AK-[0-9]{6}$/.test(qNorm)
        ? qNorm
        : /^[0-9]{6}$/.test(qNorm)
        ? 'AK-' + qNorm
        : null;

      // 1) Check customer's local receipts on this device
      const receipts = readLocalReceipts();
      const qDigits = rawQ.replace(/\D/g, '');
      const localMatch = receipts.find((r) => {
        if (fullId && String(r.id || '').toUpperCase() === fullId) return true;
        if (qDigits.length >= 8 && String(r.customerPhone || '').replace(/\D/g, '').endsWith(qDigits.slice(-9))) {
          return true;
        }
        return false;
      });

      // 2) Pull live PII-free status & millNotes from Firestore if we have an exact order ID
      const targetId = fullId || (localMatch ? String(localMatch.id).toUpperCase() : null);
      let cloudStatus = null;
      if (targetId && /^AK-[0-9]{6}$/.test(targetId)) {
        try {
          const fb = await ensureFirebaseClient();
          if (fb && typeof fb.getOrderStatusFromFirestore === 'function') {
            cloudStatus = await fb.getOrderStatusFromFirestore(targetId);
          }
        } catch (err) {
          console.warn('Could not fetch live Firestore order status:', err);
        }
      }

      function buildOrderFromCloudStatus(cs) {
        return {
          id: cs.orderId,
          orderId: cs.orderId,
          customerName: cs.customerFirstName || 'عميل بن أبو كيان',
          customerPhone: 'محمي للخصوصية',
          deliveryType: cs.deliveryType || '—',
          customerAddress: 'محفوظ لدى المطحنة',
          purchaseType: cs.purchaseType || 'شراء',
          paymentMethod: cs.paymentMethod || 'مسجل بالطلب',
          packagingPreference: cs.packagingPreference || '',
          sourcePage: cs.sourcePage || 'متجر بن أبو كيان',
          status: cs.status,
          millNotes: cs.millNotes || '',
          notes: '',
          giftWrap: Boolean(cs.giftWrap),
          items: Array.isArray(cs.items) ? cs.items : [],
          itemCount: cs.itemCount || 0,
          totalGrams: cs.totalGrams || 0,
          subtotal: cs.subtotal !== undefined ? cs.subtotal : (cs.total || 0),
          discount: cs.discount || 0,
          giftFee: cs.giftFee || 0,
          total: cs.total || 0,
          createdAt: cs.createdAt,
          updatedAt: cs.updatedAt,
          liveCloudSynced: true,
          statusOnly: true,
        };
      }

      if (localMatch && cloudStatus) {
        const hasCloudItems = Array.isArray(cloudStatus.items) && cloudStatus.items.length > 0;
        return [
          {
            ...localMatch,
            status: cloudStatus.status || localMatch.status,
            millNotes: cloudStatus.millNotes ?? localMatch.millNotes ?? '',
            deliveryType: cloudStatus.deliveryType || localMatch.deliveryType,
            purchaseType: cloudStatus.purchaseType || localMatch.purchaseType,
            paymentMethod: cloudStatus.paymentMethod || localMatch.paymentMethod,
            packagingPreference: cloudStatus.packagingPreference ?? localMatch.packagingPreference ?? '',
            giftWrap: cloudStatus.giftWrap !== undefined ? Boolean(cloudStatus.giftWrap) : Boolean(localMatch.giftWrap),
            items: hasCloudItems ? cloudStatus.items : (localMatch.items || []),
            itemCount: cloudStatus.itemCount || localMatch.itemCount,
            totalGrams: cloudStatus.totalGrams || localMatch.totalGrams,
            subtotal: cloudStatus.subtotal !== undefined ? cloudStatus.subtotal : localMatch.subtotal,
            discount: cloudStatus.discount !== undefined ? cloudStatus.discount : localMatch.discount,
            giftFee: cloudStatus.giftFee !== undefined ? cloudStatus.giftFee : localMatch.giftFee,
            total: cloudStatus.total || localMatch.total,
            updatedAt: cloudStatus.updatedAt || localMatch.updatedAt,
            liveCloudSynced: true,
          },
        ];
      }

      if (localMatch) {
        return [localMatch];
      }

      if (cloudStatus) {
        return [buildOrderFromCloudStatus(cloudStatus)];
      }

      // 3) Legacy fallback to Express API if present
      try {
        const data = await requestJson(`${API_BASE}/lookup?q=${encodeURIComponent(rawQ)}`);
        return Array.isArray(data.matches) ? data.matches : [];
      } catch {
        return [];
      }
    },

    async createOrder(payload) {
      const fb = await ensureFirebaseClient();
      if (fb && typeof fb.createOrderInFirestore === 'function') {
        return fb.createOrderInFirestore(payload);
      }
      const data = await requestJson(API_BASE, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      return data.order;
    },

    async customerUpdateOrder(orderId, payload) {
      const normalizedId = toAscii(orderId).trim().toUpperCase().replace(/^#/, '');
      const fullId = normalizedId.startsWith('AK-') ? normalizedId : 'AK-' + normalizedId;
      const receipts = readLocalReceipts();
      const existingLocal = receipts.find((r) => String(r.id || '').toUpperCase() === fullId) || null;

      // Validate phone locally if we have the local receipt
      const verifyPhone = toAscii(payload.verifyPhone || '').trim();
      const vDigits = verifyPhone.replace(/\D/g, '');
      if (vDigits.length < 8) {
        throw new Error('يرجى إدخال رقم هاتف صحيح (8 أرقام على الأقل).');
      }
      if (existingLocal && existingLocal.customerPhone && !String(existingLocal.customerPhone).includes('محمي')) {
        const storedDigits = toAscii(existingLocal.customerPhone).replace(/\D/g, '');
        if (storedDigits.length >= 8 && vDigits.slice(-9) !== storedDigits.slice(-9)) {
          throw new Error('رقم الهاتف غير مطابق للرقم المسجل في هذا الطلب.');
        }
      }

      const items = Array.isArray(payload.items) ? payload.items : (existingLocal?.items || []);
      if (!items.length) {
        throw new Error('يجب أن يحتوي الطلب على صنف بن واحد على الأقل.');
      }

      // Compute updated totals safely
      const allowedWeights = [100, 250, 500, 1000];
      const cleanItems = items.map((i) => {
        const pricePerKg = Math.min(10000, Math.max(50, Math.round(Number(i.pricePerKg) || 640)));
        const weight = allowedWeights.includes(Number(i.weight)) ? Number(i.weight) : 250;
        const qty = Math.min(99, Math.max(1, Math.floor(Number(i.qty) || 1)));
        const unitPrice = Math.max(1, Math.round((pricePerKg * weight) / 1000));
        return { ...i, pricePerKg, weight, qty, unitPrice };
      });
      const purchaseType = payload.purchaseType || existingLocal?.purchaseType || 'شراء شخصي / منزلي';
      const isGift = Boolean(payload.giftWrap) || String(purchaseType).includes('هدية');
      const subtotal = cleanItems.reduce((s, i) => s + i.unitPrice * i.qty, 0);
      const itemCount = cleanItems.reduce((s, i) => s + i.qty, 0);
      const totalGrams = cleanItems.reduce((s, i) => s + i.weight * i.qty, 0);
      const discount = totalGrams >= 3000 ? Math.round(subtotal * 0.08) : 0;
      const giftFee = isGift && subtotal > 0 && subtotal < 1000 ? 50 : 0;
      const total = Math.max(0, subtotal - discount + giftFee);

      const cleanPayload = { ...payload, items: cleanItems, purchaseType, giftWrap: isGift };
      // Never overwrite stored PII with placeholder or blank values during remote edits
      if (!cleanPayload.customerName || String(cleanPayload.customerName).includes('عميل بن أبو كيان') || String(cleanPayload.customerName).trim().length < 2) {
        delete cleanPayload.customerName;
      }
      if (!cleanPayload.customerPhone || String(cleanPayload.customerPhone).includes('محمي') || toAscii(cleanPayload.customerPhone).replace(/\D/g, '').length < 8) {
        delete cleanPayload.customerPhone;
      }
      const ad = cleanPayload.addressDetails;
      const hasRealAddress = ad && typeof ad === 'object' && Boolean(ad.governorate || ad.city || ad.center || ad.street || ad.street2 || ad.landmark);
      if (!hasRealAddress) {
        delete cleanPayload.addressDetails;
        delete cleanPayload.customerAddress;
      }

      let updatedOrder = {
        ...(existingLocal || { id: fullId, orderId: fullId, status: 'جديد في الانتظار', createdAt: new Date().toISOString() }),
        ...(cleanPayload.customerName ? { customerName: cleanPayload.customerName } : {}),
        ...(cleanPayload.customerPhone ? { customerPhone: cleanPayload.customerPhone } : {}),
        ...(cleanPayload.deliveryType ? { deliveryType: cleanPayload.deliveryType } : {}),
        ...(cleanPayload.customerAddress !== undefined ? { customerAddress: cleanPayload.customerAddress } : {}),
        ...(cleanPayload.addressDetails ? { addressDetails: cleanPayload.addressDetails } : {}),
        purchaseType,
        ...(cleanPayload.paymentMethod ? { paymentMethod: cleanPayload.paymentMethod } : {}),
        ...(cleanPayload.packagingPreference !== undefined ? { packagingPreference: cleanPayload.packagingPreference } : {}),
        ...(cleanPayload.notes !== undefined ? { notes: cleanPayload.notes } : {}),
        giftWrap: isGift,
        items: cleanItems,
        itemCount,
        totalGrams,
        subtotal,
        discount,
        giftFee,
        total,
        updatedAt: new Date().toISOString(),
        statusOnly: !existingLocal,
      };

      // 1) Push real-time edit request to Firestore (auto-applied in mill.html!)
      let syncedToCloud = false;
      try {
        const fb = await ensureFirebaseClient();
        if (fb && typeof fb.submitCustomerEditRequest === 'function') {
          await fb.submitCustomerEditRequest(fullId, cleanPayload);
          syncedToCloud = true;
        }
      } catch (err) {
        console.warn('Firestore customer edit request warning:', err?.message || err);
      }

      // 2) Try Express fallback API (if running on Node.js server)
      let syncedToServer = false;
      try {
        const data = await requestJson(
          `${API_BASE}/${encodeURIComponent(fullId)}/customer-update`,
          {
            method: 'PUT',
            body: JSON.stringify(cleanPayload),
          }
        );
        if (data.order) {
          updatedOrder = { ...updatedOrder, ...data.order };
          syncedToServer = true;
        }
      } catch (err) {
        if (!syncedToCloud && !existingLocal) {
          throw err;
        }
      }

      updatedOrder.liveCloudSynced = syncedToCloud || syncedToServer;

      // 3) Persist to localStorage & broadcast instantly to other open tabs (index.html <-> tracking.html)
      try {
        const latest = readLocalReceipts();
        const next = [updatedOrder, ...latest.filter((r) => String(r.id || '').toUpperCase() !== fullId)].slice(0, 25);
        localStorage.setItem(RECEIPTS_KEY, JSON.stringify(next));
      } catch {
        // ignore quota errors
      }
      try {
        if (typeof BroadcastChannel !== 'undefined') {
          const ch = new BroadcastChannel('abukayan_orders_sync');
          ch.postMessage({ type: 'order-updated', order: updatedOrder });
          ch.close();
        }
      } catch {
        // ignore
      }
      return updatedOrder;
    },

    subscribeOrderLive(orderId, onUpdate) {
      const normalizedId = toAscii(orderId).trim().toUpperCase().replace(/^#/, '');
      const fullId = normalizedId.startsWith('AK-') ? normalizedId : 'AK-' + normalizedId;
      let active = true;
      let unsubFs = null;

      // 1) Firestore live listener on /order_status/{orderId} (pushes mill.html changes instantly!)
      ensureFirebaseClient().then((fb) => {
        if (!active || !fb || typeof fb.subscribeOrderStatus !== 'function') return;
        fb.subscribeOrderStatus(fullId, (cloudStatus) => {
          if (!active) return;
          const receipts = readLocalReceipts();
          const localMatch = receipts.find((r) => String(r.id || '').toUpperCase() === fullId);
          const hasCloudItems = Array.isArray(cloudStatus.items) && cloudStatus.items.length > 0;
          if (localMatch) {
            const merged = {
              ...localMatch,
              status: cloudStatus.status || localMatch.status,
              millNotes: cloudStatus.millNotes ?? localMatch.millNotes ?? '',
              deliveryType: cloudStatus.deliveryType || localMatch.deliveryType,
              purchaseType: cloudStatus.purchaseType || localMatch.purchaseType,
              paymentMethod: cloudStatus.paymentMethod || localMatch.paymentMethod,
              packagingPreference: cloudStatus.packagingPreference ?? localMatch.packagingPreference ?? '',
              giftWrap: cloudStatus.giftWrap !== undefined ? Boolean(cloudStatus.giftWrap) : Boolean(localMatch.giftWrap),
              items: hasCloudItems ? cloudStatus.items : (localMatch.items || []),
              itemCount: cloudStatus.itemCount || localMatch.itemCount,
              totalGrams: cloudStatus.totalGrams || localMatch.totalGrams,
              subtotal: cloudStatus.subtotal !== undefined ? cloudStatus.subtotal : localMatch.subtotal,
              discount: cloudStatus.discount !== undefined ? cloudStatus.discount : localMatch.discount,
              giftFee: cloudStatus.giftFee !== undefined ? cloudStatus.giftFee : localMatch.giftFee,
              total: cloudStatus.total || localMatch.total,
              updatedAt: cloudStatus.updatedAt || localMatch.updatedAt,
              liveCloudSynced: true,
            };
            onUpdate(merged, 'cloud');
          } else {
            onUpdate(
              {
                id: cloudStatus.orderId,
                orderId: cloudStatus.orderId,
                customerName: cloudStatus.customerFirstName || 'عميل بن أبو كيان',
                customerPhone: 'محمي للخصوصية',
                deliveryType: cloudStatus.deliveryType || '—',
                customerAddress: 'محفوظ لدى المطحنة',
                purchaseType: cloudStatus.purchaseType || 'شراء',
                paymentMethod: cloudStatus.paymentMethod || 'مسجل بالطلب',
                packagingPreference: cloudStatus.packagingPreference || '',
                sourcePage: cloudStatus.sourcePage || 'متجر بن أبو كيان',
                status: cloudStatus.status,
                millNotes: cloudStatus.millNotes || '',
                notes: '',
                giftWrap: Boolean(cloudStatus.giftWrap),
                items: hasCloudItems ? cloudStatus.items : [],
                itemCount: cloudStatus.itemCount || 0,
                totalGrams: cloudStatus.totalGrams || 0,
                subtotal: cloudStatus.subtotal !== undefined ? cloudStatus.subtotal : (cloudStatus.total || 0),
                discount: cloudStatus.discount || 0,
                giftFee: cloudStatus.giftFee || 0,
                total: cloudStatus.total || 0,
                createdAt: cloudStatus.createdAt,
                updatedAt: cloudStatus.updatedAt,
                liveCloudSynced: true,
                statusOnly: true,
              },
              'cloud'
            );
          }
        }).then((unsub) => {
          if (active && typeof unsub === 'function') unsubFs = unsub;
          else if (typeof unsub === 'function') unsub();
        }).catch(() => {});
      });

      // 2) Same-browser cross-tab sync (index.html <-> tracking.html)
      let ch = null;
      const onBroadcast = (e) => {
        if (!active || !e.data || e.data.type !== 'order-updated') return;
        if (String(e.data.order?.id || '').toUpperCase() === fullId) {
          onUpdate(e.data.order, 'tab');
        }
      };
      try {
        if (typeof BroadcastChannel !== 'undefined') {
          ch = new BroadcastChannel('abukayan_orders_sync');
          ch.addEventListener('message', onBroadcast);
        }
      } catch {
        // ignore
      }

      const onStorage = (e) => {
        if (!active || e.key !== RECEIPTS_KEY) return;
        const localMatch = readLocalReceipts().find((r) => String(r.id || '').toUpperCase() === fullId);
        if (localMatch) onUpdate(localMatch, 'storage');
      };
      window.addEventListener('storage', onStorage);

      return () => {
        active = false;
        if (typeof unsubFs === 'function') unsubFs();
        if (ch) {
          try { ch.close(); } catch {}
        }
        window.removeEventListener('storage', onStorage);
      };
    },
  };
})();
