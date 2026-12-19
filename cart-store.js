(function () {
  const CART_KEY = 'abukayan_cart_v3';
  const RECEIPTS_KEY = 'abukayan_customer_receipts_v1';

  const COUNTRIES = [
    { iso: 'EG', flag: '🇪🇬', name: 'مصر — Egypt', short: 'مصر', code: '+20', placeholder: '01012345678', min: 10, max: 11 },
    { iso: 'SA', flag: '🇸🇦', name: 'السعودية — KSA', short: 'السعودية', code: '+966', placeholder: '501234567', min: 9, max: 10 },
    { iso: 'AE', flag: '🇦🇪', name: 'الإمارات — UAE', short: 'الإمارات', code: '+971', placeholder: '501234567', min: 9, max: 10 },
    { iso: 'KW', flag: '🇰🇼', name: 'الكويت — Kuwait', short: 'الكويت', code: '+965', placeholder: '50123456', min: 8, max: 8 },
    { iso: 'QA', flag: '🇶🇦', name: 'قطر — Qatar', short: 'قطر', code: '+974', placeholder: '50123456', min: 8, max: 8 },
    { iso: 'BH', flag: '🇧🇭', name: 'البحرين — Bahrain', short: 'البحرين', code: '+973', placeholder: '39123456', min: 8, max: 8 },
    { iso: 'OM', flag: '🇴🇲', name: 'عُمان — Oman', short: 'عُمان', code: '+968', placeholder: '91234567', min: 8, max: 8 },
    { iso: 'JO', flag: '🇯🇴', name: 'الأردن — Jordan', short: 'الأردن', code: '+962', placeholder: '791234567', min: 9, max: 10 },
  ];

  const EGYPT_GOVERNORATES = {
    'القاهرة': ['مدينة نصر', 'مصر الجديدة', 'المعادي', 'التجمع الخامس', 'التجمع الأول', 'الرحاب', 'مدينتي', 'الشروق', 'مدينة بدر', 'العاصمة الإدارية', 'وسط البلد', 'الزمالك', 'شبرا', 'عين شمس', 'حلوان', 'المقطم', 'العباسية'],
    'الجيزة': ['الدقي', 'المهندسين', 'الهرم', 'فيصل', '6 أكتوبر', 'الشيخ زايد', 'حدائق الأهرام', 'حدائق أكتوبر', 'العجوزة', 'إمبابة', 'الوراق', 'البدرشين', 'العياط'],
    'الإسكندرية': ['سموحة', 'سيدي جابر', 'ستانلي', 'ميامي', 'سيدي بشر', 'المنتزه', 'المندرة', 'محرم بك', 'العجمي', 'برج العرب', 'رشدي', 'جليم', 'لوران'],
    'القليوبية': ['بنها', 'شبرا الخيمة', 'العبور', 'الخصوص', 'قليوب', 'القناطر الخيرية', 'طوخ', 'شبين القناطر', 'الخانكة'],
    'الشرقية': ['الزقازيق', 'العاشر من رمضان', 'بلبيس', 'منيا القمح', 'فاقوس', 'أبو حماد', 'أبو كبير', 'ديرب نجم', 'ههيا'],
    'الدقهلية': ['المنصورة', 'طلخا', 'ميت غمر', 'السنبلاوين', 'دكرنس', 'بلقاس', 'شربين', 'المنزلة', 'أجا'],
    'البحيرة': ['دمنهور', 'كفر الدوار', 'إيتاي البارود', 'كوم حمادة', 'رشيد', 'إدكو', 'أبو حمص', 'وادي النطرون'],
    'الغربية': ['طنطا', 'المحلة الكبرى', 'كفر الزيات', 'زفتى', 'سمنود', 'بسيون', 'السنطة', 'قطور'],
    'المنوفية': ['شبين الكوم', 'السادات', 'منوف', 'أشمون', 'الباجور', 'قويسنا', 'تلا', 'بركة السبع'],
    'كفر الشيخ': ['كفر الشيخ', 'دسوق', 'فوه', 'مطوبس', 'بلطيم', 'الحامول', 'بيلا', 'قلين'],
    'دمياط': ['دمياط', 'دمياط الجديدة', 'رأس البر', 'فارسكور', 'الزرقا', 'كفر سعد'],
    'بورسعيد': ['الشرق', 'العرب', 'المناخ', 'الزهور', 'الضواحي', 'بورفؤاد'],
    'الإسماعيلية': ['الإسماعيلية', 'فايد', 'القنطرة شرق', 'القنطرة غرب', 'التل الكبير', 'أبو صوير'],
    'السويس': ['السويس', 'الأربعين', 'فيصل', 'عتاقة', 'الجناين'],
    'الفيوم': ['الفيوم', 'الفيوم الجديدة', 'سنورس', 'إطسا', 'طامية', 'إبشواي'],
    'بني سويف': ['بني سويف', 'بني سويف الجديدة', 'الواسطى', 'ناصر', 'ببا', 'الفشن'],
    'المنيا': ['المنيا', 'المنيا الجديدة', 'ملوي', 'سمالوط', 'بني مزار', 'مغاغة', 'أبو قرقاص'],
    'أسيوط': ['أسيوط', 'أسيوط الجديدة', 'ديروط', 'منفلوط', 'القوصية', 'أبنوب', 'أبو تيج'],
    'سوهاج': ['سوهاج', 'سوهاج الجديدة', 'أخميم', 'جرجا', 'طهطا', 'المراغة', 'البلينا'],
    'قنا': ['قنا', 'نجع حمادي', 'قوص', 'دشنا', 'فرشوط', 'قفط'],
    'الأقصر': ['الأقصر', 'إسنا', 'أرمنت', 'البياضية', 'القرنة'],
    'أسوان': ['أسوان', 'أسوان الجديدة', 'كوم أمبو', 'إدفو', 'دراو', 'أبو سمبل'],
    'البحر الأحمر': ['الغردقة', 'سفاجا', 'القصير', 'مرسى علم', 'رأس غارب', 'الجونة'],
    'الوادي الجديد': ['الخارجة', 'الداخلة', 'الفرافرة', 'باريس'],
    'مطروح': ['مرسى مطروح', 'العلمين الجديدة', 'الساحل الشمالي', 'سيوة', 'الحمام', 'الضبعة'],
    'شمال سيناء': ['العريش', 'الشيخ زويد', 'رفح', 'بئر العبد'],
    'جنوب سيناء': ['شرم الشيخ', 'دهب', 'نويبع', 'الطور', 'سانت كاترين', 'رأس سدر'],
  };

  const esc = (v) => (window.abukayanEscape ? window.abukayanEscape(v) : String(v ?? ''));
  const fmtMoney = (v) =>
    window.abukayanFormatMoney
      ? window.abukayanFormatMoney(v)
      : Number(v || 0).toLocaleString('en-US') + ' ج.م';
  const fmtWeight = (w) =>
    window.abukayanFormatWeight
      ? window.abukayanFormatWeight(w)
      : Number(w) === 1000
      ? '1 كيلو'
      : w + ' جم';
  const toAscii = (s) =>
    window.abukayanToAsciiDigits ? window.abukayanToAsciiDigits(s) : String(s ?? '');

  function readCart() {
    try {
      const parsed = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function writeCart(items) {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch {
      // ignore quota errors
    }
    updateCartBadges(items);
  }

  function saveCustomerReceipt(order) {
    try {
      const existing = JSON.parse(localStorage.getItem(RECEIPTS_KEY) || '[]');
      const list = Array.isArray(existing) ? existing : [];
      const next = [order, ...list.filter((o) => o.id !== order.id)].slice(0, 25);
      localStorage.setItem(RECEIPTS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }

  function updateCartBadges(items = readCart()) {
    const count = items.reduce((s, i) => s + (Number(i.qty) || 1), 0);
    document.querySelectorAll('[data-cart-badge]').forEach((el) => {
      el.textContent = String(count);
    });
  }

  function showToast(message, isError = false) {
    let wrap = document.getElementById('ak-toast-wrap');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'ak-toast-wrap';
      wrap.className = 'fixed bottom-5 left-5 z-[120] flex flex-col gap-2 max-w-xs';
      document.body.appendChild(wrap);
    }
    const toast = document.createElement('div');
    toast.className =
      'px-4 py-3 rounded-xl text-xs font-bold shadow-xl border transition-all ' +
      (isError
        ? 'bg-rose-950 text-rose-50 border-rose-700'
        : 'bg-[#1c120c] text-[#f5ede3] border-[#b67d46]');
    toast.textContent = message;
    wrap.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      setTimeout(() => toast.remove(), 220);
    }, 3000);
  }

  function computeCartPricing(items, giftWrap, purchaseType) {
    const subtotal = items.reduce(
      (sum, i) => sum + (Number(i.unitPrice) || 0) * (Number(i.qty) || 1),
      0
    );
    const totalGrams = items.reduce(
      (sum, i) => sum + (Number(i.weight) || 250) * (Number(i.qty) || 1),
      0
    );
    const isGift = Boolean(giftWrap) || String(purchaseType || '').includes('هدية');
    const discount = totalGrams >= 3000 ? Math.round(subtotal * 0.08) : 0;
    const giftFee = isGift && subtotal > 0 && subtotal < 1000 ? 50 : 0;
    const total = Math.max(0, subtotal - discount + giftFee);
    return { subtotal, totalGrams, discount, giftFee, total, isGift };
  }

  async function ensureFirebaseClient() {
    if (window.AbuKayanFirebase) return window.AbuKayanFirebase;
    try {
      const mod = await import('/firebase-service.js');
      return mod.AbuKayanFirebase || window.AbuKayanFirebase;
    } catch (err) {
      console.warn('Firebase module load warning:', err);
      return null;
    }
  }

  function buildGovernorateOptions() {
    return Object.keys(EGYPT_GOVERNORATES)
      .map((g) => `<option value="${esc(g)}">${esc(g)}</option>`)
      .join('');
  }

  function ensureDrawerMarkup() {
    if (document.getElementById('ak-cart-backdrop')) return;

    const backdrop = document.createElement('div');
    backdrop.id = 'ak-cart-backdrop';
    backdrop.className =
      'hidden fixed inset-0 z-[100] bg-stone-950/60 backdrop-blur-sm flex justify-start';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-label', 'سلة المشتريات وإتمام الطلب');

    backdrop.innerHTML = `
      <aside id="ak-cart-drawer" class="w-full max-w-lg bg-[#faf7f2] text-stone-900 h-full flex flex-col shadow-2xl border-l border-stone-200 overflow-hidden">
        <!-- Header -->
        <div class="px-5 py-4 bg-[#1c120c] text-[#f6ede3] flex items-center justify-between gap-3 shrink-0">
          <div>
            <h2 class="text-base font-extrabold">سلة المشتريات وإتمام الطلب</h2>
            <p id="ak-drawer-sub" class="text-[11px] text-[#d8b590] mt-0.5">0 منتج</p>
          </div>
          <div class="flex items-center gap-2">
            <button type="button" id="ak-clear-cart" class="text-[11px] font-bold text-[#d8b590] hover:text-white px-2.5 py-1.5 rounded-lg border border-white/15 transition-colors">
              إفراغ
            </button>
            <button type="button" id="ak-close-cart" aria-label="إغلاق السلة" class="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold text-sm transition-colors">
              ✕
            </button>
          </div>
        </div>

        <!-- Body -->
        <div class="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
          <div id="ak-cart-items" class="space-y-3"></div>

          <form id="ak-checkout-form" class="space-y-4 pt-4 border-t border-stone-200" novalidate>
            <h3 class="text-sm font-extrabold text-stone-900">تفاصيل الشراء والتجهيز بالمطحنة</h3>

            <!-- Customer Name -->
            <div>
              <label for="ak-cust-name" class="block text-xs font-bold text-stone-700 mb-1">اسم العميل <span class="text-rose-600">*</span></label>
              <input id="ak-cust-name" type="text" required placeholder="الاسم بالكامل (حروف فقط)" class="w-full h-11 px-3.5 text-sm bg-white border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8f5c3e]" />
            </div>

            <!-- Phone with Flag, Country Code & Digit Counter -->
            <div>
              <div class="flex items-center justify-between mb-1">
                <label for="ak-cust-phone" class="text-xs font-bold text-stone-700">رقم الهاتف (مصري أو دولي) <span class="text-rose-600">*</span></label>
                <span id="ak-phone-counter" class="text-[11px] font-mono text-stone-400">0/11</span>
              </div>
              <div class="flex items-stretch bg-white border border-stone-300 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-[#8f5c3e]">
                <input id="ak-cust-phone" type="tel" required inputmode="numeric" dir="ltr" placeholder="01012345678" class="flex-1 h-11 px-3.5 text-sm font-mono text-left bg-transparent focus:outline-none min-w-0" />
                <select id="ak-phone-country" aria-label="كود الدولة" dir="ltr" class="h-11 px-2.5 text-xs font-bold bg-stone-50 border-r border-stone-200 text-stone-800 focus:outline-none shrink-0 cursor-pointer">
                  ${COUNTRIES.map((c) => `<option value="${c.iso}">${c.flag} ${c.code}</option>`).join('')}
                </select>
              </div>
              <div class="flex items-center justify-between text-[10px] text-stone-400 mt-1 px-0.5">
                <span id="ak-phone-country-label">🇪🇬 مصر (+20)</span>
                <span>يدعم الإدخال التلقائي (+966، +971، 010)</span>
              </div>
            </div>

            <!-- Structured Collapsible Address Information Card -->
            <div class="bg-white border border-stone-200 rounded-2xl overflow-hidden">
              <button type="button" id="ak-address-toggle" class="w-full px-4 py-3 flex items-center justify-between text-right bg-stone-50/70 hover:bg-stone-100/70 transition-colors">
                <span class="inline-flex items-center gap-2 text-xs font-extrabold text-stone-800">
                  <span class="text-[#8f5c3e]">📍</span>
                  <span>معلومات العنوان (Address Information)</span>
                </span>
                <span id="ak-address-chevron" class="text-stone-400 text-xs transition-transform">▲</span>
              </button>

              <div id="ak-address-body" class="p-4 space-y-3 border-t border-stone-200">
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label for="ak-addr-country" class="block text-[11px] font-bold text-stone-600 mb-1">الدولة (Country) <span class="text-rose-500">*</span></label>
                    <select id="ak-addr-country" class="w-full h-10 px-3 text-xs font-bold bg-[#faf7f2] border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8f5c3e]">
                      ${COUNTRIES.map((c) => `<option value="${c.iso}">${c.flag} ${c.name}</option>`).join('')}
                    </select>
                  </div>

                  <div>
                    <label for="ak-addr-gov" class="block text-[11px] font-bold text-stone-600 mb-1">المحافظة (Governorate) <span class="text-rose-500">*</span></label>
                    <select id="ak-addr-gov" class="w-full h-10 px-3 text-xs font-bold bg-[#faf7f2] border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8f5c3e]">
                      <option value="">اختر المحافظة (27 محافظة)...</option>
                      ${buildGovernorateOptions()}
                    </select>
                    <input id="ak-addr-gov-text" type="text" placeholder="اكتب الولاية / الإمارة / المنطقة" class="hidden w-full h-10 px-3 text-xs bg-[#faf7f2] border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8f5c3e]" />
                  </div>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label for="ak-addr-city" class="block text-[11px] font-bold text-stone-600 mb-1">المدينة / المنطقة (City) <span class="text-rose-500">*</span></label>
                    <input id="ak-addr-city" list="ak-cities-list" type="text" placeholder="اختر المحافظة أولاً أو اكتب..." class="w-full h-10 px-3 text-xs bg-[#faf7f2] border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8f5c3e]" />
                    <datalist id="ak-cities-list"></datalist>
                  </div>
                  <div>
                    <label for="ak-addr-center" class="block text-[11px] font-bold text-stone-600 mb-1">المركز / الحي (Center)</label>
                    <input id="ak-addr-center" type="text" placeholder="الحي أو المركز..." class="w-full h-10 px-3 text-xs bg-[#faf7f2] border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8f5c3e]" />
                  </div>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label for="ak-addr-street" class="block text-[11px] font-bold text-stone-600 mb-1">الشارع (Street) <span class="text-rose-500">*</span></label>
                    <input id="ak-addr-street" type="text" placeholder="اسم الشارع..." class="w-full h-10 px-3 text-xs bg-[#faf7f2] border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8f5c3e]" />
                  </div>
                  <div>
                    <label for="ak-addr-street2" class="block text-[11px] font-bold text-stone-600 mb-1">العنوان التفصيلي (Street 2)</label>
                    <input id="ak-addr-street2" type="text" placeholder="عمارة / دور / شقة (اختياري)..." class="w-full h-10 px-3 text-xs bg-[#faf7f2] border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8f5c3e]" />
                  </div>
                </div>

                <div>
                  <label for="ak-addr-landmark" class="block text-[11px] font-bold text-stone-600 mb-1">علامة مميزة (Landmark)</label>
                  <input id="ak-addr-landmark" type="text" placeholder="بجوار مسجد / أمام صيدلية / كمبوند (اختياري)..." class="w-full h-10 px-3 text-xs bg-[#faf7f2] border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8f5c3e]" />
                </div>
              </div>
            </div>

            <!-- Purchase Type & Payment Method -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label for="ak-purchase-type" class="block text-xs font-bold text-stone-700 mb-1">نوع عملية الشراء</label>
                <select id="ak-purchase-type" class="w-full h-11 px-3 text-xs font-bold bg-white border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8f5c3e]">
                  <option value="شراء شخصي / منزلي">شراء</option>
                  <option value="طلب هدية وتغليف فاخر">طلب هدية وتغليف فاخر</option>
                  <option value="طلب جملة للمقاهي">طلب جملة للمقاهي</option>
                </select>
              </div>
              <div>
                <label for="ak-payment-method" class="block text-xs font-bold text-stone-700 mb-1">طريقة الدفع</label>
                <select id="ak-payment-method" class="w-full h-11 px-3 text-xs font-bold bg-white border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8f5c3e]">
                  <option value="الدفع عند الاستلام">الدفع عند الاستلام</option>
                  <option value="فودافون كاش">فودافون كاش</option>
                  <option value="إنستاباي">إنستاباي</option>
                </select>
              </div>
            </div>

            <!-- Delivery Type & Packaging Preference (100% Coffee Adapted) -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label for="ak-delivery-type" class="block text-xs font-bold text-stone-700 mb-1">طريقة الاستلام</label>
                <select id="ak-delivery-type" class="w-full h-11 px-3 text-xs font-bold bg-white border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8f5c3e]">
                  <option value="توصيل للمنزل (دليفري)">توصيل للمنزل (دليفري)</option>
                  <option value="استلام من مطحنة أبو كيان">استلام من مطحنة أبو كيان</option>
                </select>
              </div>
              <div>
                <label for="ak-packaging-pref" class="block text-xs font-bold text-stone-700 mb-1">حجم الكيس للتعبئة</label>
                <select id="ak-packaging-pref" class="w-full h-11 px-3 text-xs font-bold bg-white border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8f5c3e]">
                  <option value="تقسيم حسب اختيار كل صنف">حسب اختيار كل صنف</option>
                  <option value="أكياس 250 جم (ربع كيلو)">أكياس 250 جم (ربع كيلو)</option>
                  <option value="أكياس 500 جم (نصف كيلو)">أكياس 500 جم (نصف كيلو)</option>
                  <option value="أكياس 1 كيلو (حفظ حراري)">أكياس 1 كيلو (حفظ حراري)</option>
                </select>
              </div>
            </div>

            <!-- Notes for Mill -->
            <div>
              <label for="ak-order-notes" class="block text-xs font-bold text-stone-700 mb-1">ملاحظات للمطحنة (اختياري)</label>
              <textarea id="ak-order-notes" rows="2" placeholder="مثال: زيادة الحبهان، درجة تحميص مخصصة، أو تقسيم الطلب إلى أرباع..." class="w-full p-3 text-sm bg-white border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8f5c3e]"></textarea>
            </div>

            <!-- Gift Wrap Checkbox -->
            <label class="flex items-center gap-2.5 text-xs font-bold text-stone-700 cursor-pointer pt-1">
              <input id="ak-gift-wrap" type="checkbox" class="w-4 h-4 rounded border-stone-300 accent-[#593624]" />
              <span>إضافة تغليف هدايا فاخر (50 ج.م · مجاني للطلبات فوق 1,000 ج.م)</span>
            </label>

            <!-- Summary Box -->
            <div class="bg-white border border-stone-200 rounded-2xl p-4 space-y-2 text-xs">
              <div class="flex justify-between text-stone-600">
                <span>المجموع الفرعي (<span id="ak-total-weight" class="font-mono">0 جم</span>)</span>
                <span id="ak-subtotal" class="font-mono font-bold text-stone-900">0 ج.م</span>
              </div>
              <div id="ak-discount-row" class="hidden flex justify-between text-emerald-700 font-bold">
                <span>خصم الجملة (8% عند 3 كجم فأكثر)</span>
                <span id="ak-discount" class="font-mono">-0 ج.م</span>
              </div>
              <div class="flex justify-between text-stone-600">
                <span>التغليف</span>
                <span id="ak-gift-fee" class="font-mono font-bold text-stone-900">بدون تغليف</span>
              </div>
              <div class="flex justify-between items-baseline border-t border-stone-200 pt-2.5 text-sm font-extrabold text-stone-900">
                <span>الإجمالي النهائي</span>
                <span id="ak-grand-total" class="font-mono text-lg text-[#593624]">0 ج.م</span>
              </div>
            </div>

            <div id="ak-checkout-error" role="alert" class="hidden text-xs font-bold text-rose-800 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5"></div>

            <button id="ak-submit-order" type="submit" class="w-full h-12 bg-[#28170f] hover:bg-[#3d2417] text-[#f6ede3] font-extrabold text-sm rounded-xl transition-colors shadow-lg">
              إتمام الشراء وإرسال الطلب للمطحنة
            </button>
          </form>
        </div>
      </aside>
    `;

    document.body.appendChild(backdrop);

    document.getElementById('ak-close-cart').addEventListener('click', closeCart);
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeCart();
    });

    document.getElementById('ak-clear-cart').addEventListener('click', () => {
      if (!readCart().length) return;
      writeCart([]);
      renderDrawer();
      showToast('تم إفراغ السلة');
    });

    // Collapsible Address section
    document.getElementById('ak-address-toggle').addEventListener('click', () => {
      const body = document.getElementById('ak-address-body');
      const chev = document.getElementById('ak-address-chevron');
      const hidden = body.classList.toggle('hidden');
      chev.textContent = hidden ? '▼' : '▲';
    });

    // Country sync between phone and address
    const phoneCountrySel = document.getElementById('ak-phone-country');
    const addrCountrySel = document.getElementById('ak-addr-country');
    const phoneInput = document.getElementById('ak-cust-phone');
    const phoneCounter = document.getElementById('ak-phone-counter');
    const phoneLabel = document.getElementById('ak-phone-country-label');

    function syncCountryUI(iso) {
      const c = COUNTRIES.find((x) => x.iso === iso) || COUNTRIES[0];
      phoneCountrySel.value = c.iso;
      phoneInput.placeholder = c.placeholder;
      phoneLabel.textContent = `${c.flag} ${c.short} (${c.code})`;
      const digits = toAscii(phoneInput.value).replace(/\D/g, '');
      phoneCounter.textContent = `${digits.length}/${c.max}`;

      const isEG = c.iso === 'EG';
      document.getElementById('ak-addr-gov').classList.toggle('hidden', !isEG);
      document.getElementById('ak-addr-gov-text').classList.toggle('hidden', isEG);
    }

    phoneCountrySel.addEventListener('change', (e) => syncCountryUI(e.target.value));
    addrCountrySel.addEventListener('change', (e) => syncCountryUI(e.target.value));

    // Phone auto-detect & live digit counter
    phoneInput.addEventListener('input', () => {
      const raw = toAscii(phoneInput.value);
      for (const c of COUNTRIES) {
        if (raw.startsWith(c.code)) {
          phoneCountrySel.value = c.iso;
          phoneInput.value = raw.slice(c.code.length).trim();
          addrCountrySel.value = c.iso;
          syncCountryUI(c.iso);
          break;
        }
      }
      const digits = toAscii(phoneInput.value).replace(/\D/g, '');
      if (digits.startsWith('010') || digits.startsWith('011') || digits.startsWith('012') || digits.startsWith('015')) {
        if (phoneCountrySel.value !== 'EG') syncCountryUI('EG');
      }
      const cur = COUNTRIES.find((x) => x.iso === phoneCountrySel.value) || COUNTRIES[0];
      phoneCounter.textContent = `${digits.length}/${cur.max}`;
    });

    // Governorate -> Cities datalist
    document.getElementById('ak-addr-gov').addEventListener('change', (e) => {
      const gov = e.target.value;
      const cities = EGYPT_GOVERNORATES[gov] || [];
      const list = document.getElementById('ak-cities-list');
      list.innerHTML = cities.map((city) => `<option value="${esc(city)}"></option>`).join('');
      const cityInput = document.getElementById('ak-addr-city');
      cityInput.placeholder = cities.length ? 'اختر أو اكتب المدينة...' : 'اكتب المدينة / المنطقة...';
    });

    // Cart item quantity / remove
    document.getElementById('ak-cart-items').addEventListener('click', (e) => {
      const qtyBtn = e.target.closest('[data-ak-qty]');
      if (qtyBtn) {
        const idx = Number(qtyBtn.dataset.akQty);
        const delta = Number(qtyBtn.dataset.delta);
        const items = readCart();
        if (!items[idx]) return;
        items[idx].qty = (Number(items[idx].qty) || 1) + delta;
        if (items[idx].qty <= 0) items.splice(idx, 1);
        writeCart(items);
        renderDrawer();
        return;
      }
      const remBtn = e.target.closest('[data-ak-remove]');
      if (remBtn) {
        const items = readCart();
        items.splice(Number(remBtn.dataset.akRemove), 1);
        writeCart(items);
        renderDrawer();
      }
    });

    document.getElementById('ak-purchase-type').addEventListener('change', renderDrawerTotals);
    document.getElementById('ak-gift-wrap').addEventListener('change', renderDrawerTotals);

    // Submit Checkout Form
    document.getElementById('ak-checkout-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errBox = document.getElementById('ak-checkout-error');
      const submitBtn = document.getElementById('ak-submit-order');
      errBox.classList.add('hidden');

      const items = readCart();
      if (items.length === 0) {
        errBox.textContent = 'السلة فارغة حالياً. أضف صنف بن واحد على الأقل لإتمام الطلب.';
        errBox.classList.remove('hidden');
        return;
      }

      const customerName = document.getElementById('ak-cust-name').value.trim();
      const rawPhone = toAscii(phoneInput.value).replace(/\D/g, '');
      const countryIso = phoneCountrySel.value;
      const country = COUNTRIES.find((c) => c.iso === countryIso) || COUNTRIES[0];
      const addrCountry = COUNTRIES.find((c) => c.iso === addrCountrySel.value) || COUNTRIES[0];
      const deliveryType = document.getElementById('ak-delivery-type').value;
      const paymentMethod = document.getElementById('ak-payment-method').value;
      const purchaseType = document.getElementById('ak-purchase-type').value;
      const packagingPreference = document.getElementById('ak-packaging-pref').value;
      const notes = document.getElementById('ak-order-notes').value.trim();
      const giftWrap = document.getElementById('ak-gift-wrap').checked;

      const isEG = addrCountry.iso === 'EG';
      const governorate = (isEG
        ? document.getElementById('ak-addr-gov').value
        : document.getElementById('ak-addr-gov-text').value
      ).trim();
      const city = document.getElementById('ak-addr-city').value.trim();
      const center = document.getElementById('ak-addr-center').value.trim();
      const street = document.getElementById('ak-addr-street').value.trim();
      const street2 = document.getElementById('ak-addr-street2').value.trim();
      const landmark = document.getElementById('ak-addr-landmark').value.trim();

      if (customerName.length < 2) {
        errBox.textContent = 'يرجى إدخال اسم العميل بالكامل.';
        errBox.classList.remove('hidden');
        document.getElementById('ak-cust-name').focus();
        return;
      }
      if (rawPhone.length < country.min || rawPhone.length > country.max + 2) {
        errBox.textContent = `يرجى إدخال رقم هاتف صحيح (${country.short}: ${country.placeholder}).`;
        errBox.classList.remove('hidden');
        phoneInput.focus();
        return;
      }

      const needsAddress = deliveryType.includes('توصيل');
      if (needsAddress && (!governorate || !city || !street)) {
        document.getElementById('ak-address-body').classList.remove('hidden');
        document.getElementById('ak-address-chevron').textContent = '▲';
        errBox.textContent = 'يرجى استكمال بيانات العنوان الأساسية: المحافظة، المدينة، واسم الشارع.';
        errBox.classList.remove('hidden');
        return;
      }

      const fullPhone =
        countryIso === 'EG' && rawPhone.startsWith('0')
          ? rawPhone
          : country.code + rawPhone.replace(/^0+/, '');

      const addrParts = [addrCountry.short, governorate, city, center, street, street2, landmark].filter(Boolean);
      const customerAddress = addrParts.join(' — ');

      const payload = {
        customerName,
        customerPhone: fullPhone,
        deliveryType,
        customerAddress,
        addressDetails: {
          country: addrCountry.short,
          countryCode: addrCountry.iso,
          governorate,
          city,
          center,
          street,
          street2,
          landmark,
        },
        paymentMethod,
        purchaseType,
        packagingPreference,
        notes,
        giftWrap,
        sourcePage: document.title.split('|')[0].split('—')[0].trim() || 'المتجر',
        items,
      };

      submitBtn.disabled = true;
      submitBtn.textContent = 'جاري إرسال الطلب للمطحنة...';
      try {
        let createdOrder = null;
        const fb = await ensureFirebaseClient();
        if (fb && typeof fb.createOrderInFirestore === 'function') {
          createdOrder = await fb.createOrderInFirestore(payload);
        } else if (window.AbuKayanOrdersAPI) {
          createdOrder = await window.AbuKayanOrdersAPI.createOrder(payload);
        } else {
          throw new Error('تعذر الاتصال بخدمة الطلبات.');
        }

        // Save customer's own receipt locally so tracking.html displays full items right away
        saveCustomerReceipt(createdOrder);

        writeCart([]);
        e.target.reset();
        syncCountryUI('EG');
        closeCart();
        showToast(`تم تسجيل طلبك ${createdOrder.id} وإرساله للمطحنة بنجاح!`);
        window.location.href = `tracking.html?order=${encodeURIComponent(createdOrder.id)}&new=1`;
      } catch (err) {
        console.error('Order submit error:', err);
        errBox.textContent = 'تعذر إرسال الطلب حالياً. يرجى المحاولة مرة أخرى.';
        errBox.classList.remove('hidden');
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'إتمام الشراء وإرسال الطلب للمطحنة';
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeCart();
    });
  }

  function renderDrawerTotals() {
    const items = readCart();
    const purchaseType = document.getElementById('ak-purchase-type')?.value || 'شراء شخصي / منزلي';
    const giftWrap = document.getElementById('ak-gift-wrap')?.checked || false;
    const p = computeCartPricing(items, giftWrap, purchaseType);

    const wtEl = document.getElementById('ak-total-weight');
    if (wtEl) {
      wtEl.textContent =
        p.totalGrams >= 1000 ? (p.totalGrams / 1000).toFixed(2) + ' كجم' : p.totalGrams + ' جم';
    }
    const subEl = document.getElementById('ak-subtotal');
    if (subEl) subEl.textContent = fmtMoney(p.subtotal);

    const discRow = document.getElementById('ak-discount-row');
    if (discRow) {
      discRow.classList.toggle('hidden', p.discount <= 0);
      document.getElementById('ak-discount').textContent = '-' + fmtMoney(p.discount);
    }

    const giftFeeEl = document.getElementById('ak-gift-fee');
    if (giftFeeEl) {
      giftFeeEl.textContent = p.isGift
        ? p.giftFee > 0
          ? fmtMoney(p.giftFee)
          : 'مجاني'
        : 'بدون تغليف';
    }

    const totEl = document.getElementById('ak-grand-total');
    if (totEl) totEl.textContent = fmtMoney(p.total);
  }

  function renderDrawer() {
    ensureDrawerMarkup();
    const list = document.getElementById('ak-cart-items');
    const items = readCart();
    const totalCount = items.reduce((s, i) => s + (Number(i.qty) || 1), 0);
    document.getElementById('ak-drawer-sub').textContent =
      totalCount > 0 ? `${totalCount} عبوة` : '0 منتج';

    if (items.length === 0) {
      list.innerHTML = `
        <div class="text-center py-8 px-4 border border-dashed border-stone-300 rounded-2xl bg-white/70">
          <p class="text-sm font-bold text-stone-800 mb-1">سلة المشتريات فارغة حالياً</p>
          <p class="text-xs text-stone-500">أضف أي صنف بن من الصفحة وسوف يظهر هنا لإتمام الشراء وإرساله للمطحنة.</p>
        </div>
      `;
    } else {
      list.innerHTML = items
        .map(
          (item, idx) => `
          <div class="flex gap-3 p-3 bg-white border border-stone-200 rounded-2xl">
            <img src="${esc(item.image || window.ABUKAYAN_IMAGES.turkish)}" alt="${esc(item.name)}" class="w-16 h-16 rounded-xl object-cover shrink-0 bg-stone-100" />
            <div class="min-w-0 flex-1 space-y-1">
              <div class="flex items-start justify-between gap-2">
                <p class="text-xs font-extrabold text-stone-900 leading-snug">${esc(item.name)}</p>
                <button type="button" data-ak-remove="${idx}" aria-label="حذف" class="text-xs text-rose-700 hover:underline shrink-0">حذف</button>
              </div>
              <p class="text-[11px] text-stone-500">
                ${fmtWeight(item.weight)} · تحميص ${esc(item.roast)} · ${esc(item.grind)}
              </p>
              <div class="flex items-center justify-between pt-1">
                <div class="inline-flex items-center gap-2 bg-stone-100 px-1.5 py-0.5 rounded-lg">
                  <button type="button" data-ak-qty="${idx}" data-delta="-1" class="w-6 h-6 rounded-md bg-white border border-stone-200 font-bold text-xs text-stone-800 hover:bg-stone-50">-</button>
                  <span class="text-xs font-mono font-bold w-5 text-center">${Number(item.qty) || 1}</span>
                  <button type="button" data-ak-qty="${idx}" data-delta="1" class="w-6 h-6 rounded-md bg-white border border-stone-200 font-bold text-xs text-stone-800 hover:bg-stone-50">+</button>
                </div>
                <span class="text-xs font-mono font-extrabold text-[#593624]">
                  ${fmtMoney((Number(item.unitPrice) || 0) * (Number(item.qty) || 1))}
                </span>
              </div>
            </div>
          </div>`
        )
        .join('');
    }
    renderDrawerTotals();
  }

  function openCart() {
    ensureDrawerMarkup();
    renderDrawer();
    document.getElementById('ak-cart-backdrop').classList.remove('hidden');
  }

  function closeCart() {
    const el = document.getElementById('ak-cart-backdrop');
    if (el) el.classList.add('hidden');
  }

  function addItem(product, options = {}) {
    if (!product) return;
    const roast = options.roast || 'وسط';
    const weight = Number(options.weight) || 250;
    const grind = options.grind || product.defaultGrind || 'ناعم (تركي)';
    const unitPrice = window.abukayanCalcPrice(product.pricePerKg, weight);
    const key = `${product.id}_${roast}_${weight}_${grind}`;

    const items = readCart();
    const existing = items.find((i) => i.key === key);
    if (existing) existing.qty = Math.min(99, (Number(existing.qty) || 1) + 1);
    else {
      items.push({
        key,
        productId: product.id,
        name: product.name,
        category: product.category,
        pricePerKg: product.pricePerKg,
        roast,
        weight,
        grind,
        unitPrice,
        qty: 1,
        image: product.image,
      });
    }
    writeCart(items);
    showToast(`تمت إضافة "${product.name}" (${fmtWeight(weight)}) للسلة`);
  }

  window.AbuKayanCart = {
    openCart,
    closeCart,
    addItem,
    getItems: readCart,
    getReceipts: () => {
      try {
        const list = JSON.parse(localStorage.getItem(RECEIPTS_KEY) || '[]');
        return Array.isArray(list) ? list : [];
      } catch {
        return [];
      }
    },
    showToast,
  };

  function bindGlobalTriggers() {
    updateCartBadges();
    document.addEventListener('click', (e) => {
      const opener = e.target.closest('[data-open-cart="true"]');
      if (opener) {
        e.preventDefault();
        openCart();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindGlobalTriggers);
  } else {
    bindGlobalTriggers();
  }
})();
