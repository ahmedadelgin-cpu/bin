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

      if (localMatch && cloudStatus) {
        return [
          {
            ...localMatch,
            status: cloudStatus.status || localMatch.status,
            millNotes: cloudStatus.millNotes ?? localMatch.millNotes ?? '',
            updatedAt: cloudStatus.updatedAt || localMatch.updatedAt,
            liveCloudSynced: true,
          },
        ];
      }

      if (localMatch) {
        return [localMatch];
      }

      if (cloudStatus) {
        // Safe PII-free view from any device using exact Order ID
        return [
          {
            id: cloudStatus.orderId,
            orderId: cloudStatus.orderId,
            customerName: 'عميل بن أبو كيان',
            customerPhone: 'محمي للخصوصية',
            deliveryType: cloudStatus.deliveryType || '—',
            customerAddress: 'يُعرض العنوان الكامل على الجهاز الذي تم منه الطلب أو لدى المطحنة',
            purchaseType: cloudStatus.purchaseType || 'شراء',
            paymentMethod: '—',
            sourcePage: 'متجر بن أبو كيان',
            status: cloudStatus.status,
            millNotes: cloudStatus.millNotes || '',
            notes: '',
            giftWrap: false,
            items: [],
            itemCount: cloudStatus.itemCount || 0,
            totalGrams: cloudStatus.totalGrams || 0,
            subtotal: cloudStatus.total || 0,
            discount: 0,
            giftFee: 0,
            total: cloudStatus.total || 0,
            createdAt: cloudStatus.createdAt,
            updatedAt: cloudStatus.updatedAt,
            liveCloudSynced: true,
            statusOnly: true,
          },
        ];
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
      const data = await requestJson(
        `${API_BASE}/${encodeURIComponent(orderId)}/customer-update`,
        {
          method: 'PUT',
          body: JSON.stringify(payload),
        }
      );
      if (data.order) {
        try {
          const receipts = readLocalReceipts();
          const next = [data.order, ...receipts.filter((r) => r.id !== data.order.id)].slice(0, 25);
          localStorage.setItem(RECEIPTS_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
      }
      return data.order;
    },
  };
})();
