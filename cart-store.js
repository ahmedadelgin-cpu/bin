(function () {
  const CART_KEY = 'abukayan_cart_v3';
  const RECEIPTS_KEY = 'abukayan_customer_receipts_v1';

  const COUNTRIES =
    Array.isArray(window.ABUKAYAN_COUNTRIES) && window.ABUKAYAN_COUNTRIES.length
      ? window.ABUKAYAN_COUNTRIES
      : [
          { iso: 'EG', flag: '🇪🇬', name: 'مصر — Egypt', short: 'مصر', en: 'Egypt', group: 'arab', code: '+20', placeholder: '01012345678', min: 10, max: 11 },
        ];

  const getFlagHtml = (country, sizeClass = 'w-5 h-3.5') =>
    window.abukayanFlagImgHtml
      ? window.abukayanFlagImgHtml(country, sizeClass)
      : `<span>${country?.flag || '🌐'}</span>`;

  const findCountryByIso = (iso) =>
    window.abukayanFindCountryByIso
      ? window.abukayanFindCountryByIso(iso)
      : COUNTRIES.find((x) => x.iso === iso) || COUNTRIES[0];

  const findCountryByPhone = (raw) =>
    window.abukayanFindCountryByPhone ? window.abukayanFindCountryByPhone(raw) : null;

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

  const getRegionsForCountry = (iso) => {
    if (window.abukayanGetRegions) return window.abukayanGetRegions(iso) || [];
    return iso === 'EG' ? Object.keys(EGYPT_GOVERNORATES) : [];
  };

  const getCitiesForRegion = (iso, region) => {
    if (window.abukayanGetCities) return window.abukayanGetCities(iso, region) || [];
    return iso === 'EG' ? EGYPT_GOVERNORATES[region] || [] : [];
  };

  const getCentersForLocation = (iso, region, city) => {
    if (window.abukayanGetCenters) return window.abukayanGetCenters(iso, region, city) || [];
    return [];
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
    const totalAmount = items.reduce(
      (s, i) => s + (Number(i.unitPrice) || 0) * (Number(i.qty) || 1),
      0
    );
    document.querySelectorAll('[data-cart-badge]').forEach((el) => {
      el.textContent = String(count);
    });
    document.querySelectorAll('[data-cart-total]').forEach((el) => {
      el.textContent = fmtMoney(totalAmount);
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
    const regions = getRegionsForCountry('EG');
    const list = regions.length ? regions : Object.keys(EGYPT_GOVERNORATES);
    return list.map((g) => `<option value="${esc(g)}">${esc(g)}</option>`).join('');
  }

  const getGroupedCitiesForRegion = (iso, region) => {
    if (window.abukayanGetGroupedCities) return window.abukayanGetGroupedCities(iso, region) || [];
    const list = getCitiesForRegion(iso, region);
    return list.length ? [{ region: region || '', cities: list }] : [];
  };

  const findRegionForCity = (iso, city) =>
    window.abukayanFindRegionForCity ? window.abukayanFindRegionForCity(iso, city) : '';

  const getLocationStats = (iso) => {
    if (window.abukayanGetLocationStats) return window.abukayanGetLocationStats(iso);
    return {
      regions: getRegionsForCountry(iso).length,
      cities: getCitiesForRegion(iso, '').length,
      centers: getCentersForLocation(iso, '', '').length,
    };
  };

  function renderLocationOptionsList(options, query, currentValue, pickType, emptyHint) {
    const rawList = Array.isArray(options) ? options : [];
    const q = toAscii(String(query || '')).trim().toLowerCase();
    const matches = q ? rawList.filter((item) => String(item).toLowerCase().includes(q)) : rawList;

    if (!matches.length) {
      if (!rawList.length) {
        return `<div class="px-3 py-3 text-center text-[11px] text-stone-400">${esc(emptyHint || 'اكتب الاسم مباشرة في الخانة')}</div>`;
      }
      return `<div class="px-3 py-3 text-center text-[11px] text-stone-500">لا توجد نتيجة مطابقة لـ «${esc(query)}» — يمكنك الإبقاء على ما كتبته يدوياً</div>`;
    }

    const cur = String(currentValue || '').trim();
    const header = `<div class="px-3 py-1.5 text-[10px] font-bold text-[#8f5c3e] bg-[#faf7f2] sticky top-0 border-b border-stone-100 flex items-center justify-between"><span>${pickType === 'center' ? 'الأحياء والمراكز المتاحة' : 'المناطق / الولايات المتاحة'}</span><span class="font-mono">${matches.length}</span></div>`;
    return (
      header +
      matches
        .map((item) => {
          const isSelected = cur && cur === item;
          return `<button type="button" data-pick-loc="${esc(pickType)}" data-loc-val="${esc(item)}" class="w-full px-3 py-2 text-right text-xs transition-colors flex items-center justify-between gap-2 ${isSelected ? 'bg-[#f6ede3] text-[#28170f] font-extrabold' : 'text-stone-700 hover:bg-stone-100'}"><span class="truncate">${esc(item)}</span>${isSelected ? '<span class="text-[#8f5c3e] text-[10px] shrink-0">✓</span>' : ''}</button>`;
        })
        .join('')
    );
  }

  function renderGroupedCityOptionsList(groups, query, currentValue) {
    const rawGroups = Array.isArray(groups) ? groups : [];
    const q = toAscii(String(query || '')).trim().toLowerCase();
    const cur = String(currentValue || '').trim();

    let totalMatches = 0;
    const sections = [];
    rawGroups.forEach((grp) => {
      const regName = String(grp.region || '').trim();
      const cities = Array.isArray(grp.cities) ? grp.cities : [];
      const regMatches = q && regName.toLowerCase().includes(q);
      const matched = q
        ? regMatches
          ? cities
          : cities.filter((ct) => String(ct).toLowerCase().includes(q))
        : cities;
      if (matched.length) {
        totalMatches += matched.length;
        sections.push({ region: regName, cities: matched });
      }
    });

    if (!totalMatches) {
      if (!rawGroups.length) {
        return `<div class="px-3 py-3 text-center text-[11px] text-stone-400">اكتب اسم المدينة أو المنطقة مباشرة في الخانة</div>`;
      }
      return `<div class="px-3 py-3 text-center text-[11px] text-stone-500">لا توجد مدينة مطابقة لـ «${esc(query)}» — يمكنك الإبقاء على ما كتبته يدوياً</div>`;
    }

    const showGroupHeaders = rawGroups.length > 1 || (sections[0] && sections[0].region);
    let html = `<div class="px-3 py-1.5 text-[10px] font-bold text-[#8f5c3e] bg-[#faf7f2] sticky top-0 z-10 border-b border-stone-100 flex items-center justify-between"><span>المدن والمناطق المتاحة</span><span class="font-mono">${totalMatches}</span></div>`;
    sections.forEach((sec) => {
      if (showGroupHeaders && sec.region) {
        html += `<div class="px-3 py-1 text-[10px] font-bold text-stone-500 bg-stone-50 border-y border-stone-100 flex items-center justify-between"><span>${esc(sec.region)}</span><span class="font-mono text-[9px] text-stone-400">${sec.cities.length}</span></div>`;
      }
      html += sec.cities
        .map((ct) => {
          const isSelected = cur && cur === ct;
          return `<button type="button" data-pick-loc="city" data-loc-val="${esc(ct)}" data-loc-region="${esc(sec.region)}" class="w-full px-3 py-2 text-right text-xs transition-colors flex items-center justify-between gap-2 ${isSelected ? 'bg-[#f6ede3] text-[#28170f] font-extrabold' : 'text-stone-700 hover:bg-stone-100'}"><span class="truncate">${esc(ct)}</span>${isSelected ? '<span class="text-[#8f5c3e] text-[10px] shrink-0">✓</span>' : ''}</button>`;
        })
        .join('');
    });
    return html;
  }

  function renderCountryOptionsList(query, selectedIso, mode) {
    const q = toAscii(String(query || '')).trim().toLowerCase();
    const matches = COUNTRIES.filter((c) => {
      if (!q) return true;
      return (
        c.short.toLowerCase().includes(q) ||
        (c.en || '').toLowerCase().includes(q) ||
        c.iso.toLowerCase().includes(q) ||
        c.code.includes(q) ||
        c.code.slice(1).includes(q)
      );
    });

    if (!matches.length) {
      return `<div class="px-3 py-4 text-center text-[11px] text-stone-400">لا توجد دولة مطابقة للبحث</div>`;
    }

    const rowHtml = (c) => {
      const isSelected = c.iso === selectedIso;
      return `
        <button type="button" data-pick-country="${c.iso}" data-pick-mode="${mode}" class="w-full px-3 py-2 flex items-center justify-between gap-2 text-right text-xs transition-colors ${isSelected ? 'bg-[#f6ede3] text-[#28170f] font-extrabold' : 'text-stone-700 hover:bg-stone-100'}">
          <span class="flex items-center gap-2 min-w-0">
            ${getFlagHtml(c, 'w-5 h-3.5')}
            <span class="truncate">${esc(c.short)}</span>
            <span class="text-[10px] text-stone-400 truncate hidden sm:inline">${esc(c.en || '')}</span>
          </span>
          <span class="font-mono text-[11px] font-bold text-stone-500 shrink-0" dir="ltr">${esc(c.code)}</span>
        </button>`;
    };

    const arabs = matches.filter((c) => c.group === 'arab');
    const world = matches.filter((c) => c.group !== 'arab');
    let html = '';
    if (arabs.length) {
      html += `<div class="px-3 py-1.5 text-[10px] font-bold text-[#8f5c3e] bg-[#faf7f2] sticky top-0 border-b border-stone-100">مصر والدول العربية (${arabs.length})</div>`;
      html += arabs.map(rowHtml).join('');
    }
    if (world.length) {
      html += `<div class="px-3 py-1.5 text-[10px] font-bold text-stone-500 bg-[#faf7f2] sticky top-0 border-y border-stone-100">دول العالم (${world.length})</div>`;
      html += world.map(rowHtml).join('');
    }
    return html;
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

            <!-- Phone with Flag, Searchable International Dial Code & Digit Counter -->
            <div class="relative" id="ak-phone-wrap">
              <div class="flex items-center justify-between mb-1">
                <label for="ak-cust-phone" class="text-xs font-bold text-stone-700">رقم الهاتف (مصري أو دولي) <span class="text-rose-600">*</span></label>
                <span id="ak-phone-counter" class="text-[11px] font-mono text-stone-400">0/11</span>
              </div>
              <div class="flex items-stretch bg-white border border-stone-300 rounded-xl focus-within:ring-2 focus-within:ring-[#8f5c3e] relative">
                <input id="ak-cust-phone" type="tel" required inputmode="tel" dir="ltr" placeholder="01012345678" class="flex-1 h-11 px-3.5 text-sm font-mono text-left bg-transparent rounded-r-xl focus:outline-none min-w-0" />
                <button id="ak-phone-country-btn" type="button" aria-haspopup="listbox" aria-expanded="false" aria-label="اختر مفتاح الدولة" dir="ltr" class="h-11 px-3 bg-stone-50 hover:bg-stone-100 border-r border-stone-200 rounded-l-xl inline-flex items-center gap-1.5 text-xs font-bold text-stone-800 shrink-0 transition-colors">
                  <span id="ak-phone-btn-flag" class="inline-flex items-center">${getFlagHtml(COUNTRIES[0], 'w-5 h-3.5')}</span>
                  <span id="ak-phone-btn-code" class="font-mono">+20</span>
                  <span class="text-[9px] text-stone-400">▼</span>
                </button>
              </div>
              <input id="ak-phone-country" type="hidden" value="EG" />

              <!-- Searchable Phone Dial Code Popover -->
              <div id="ak-phone-dropdown" class="hidden absolute left-0 right-0 top-[calc(100%-16px)] z-40 bg-white border border-stone-200 rounded-2xl shadow-2xl overflow-hidden mt-1">
                <div class="p-2 border-b border-stone-100 bg-stone-50">
                  <input id="ak-phone-search" type="search" placeholder="ابحث باسم الدولة (عربي/إنجليزي) أو الكود (+966)..." class="w-full h-9 px-3 text-xs bg-white border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8f5c3e]" />
                </div>
                <div id="ak-phone-list" class="max-h-60 overflow-y-auto divide-y divide-stone-50"></div>
              </div>

              <div class="flex items-center justify-between text-[10px] text-stone-400 mt-1 px-0.5 gap-2">
                <span id="ak-phone-country-label" class="inline-flex items-center gap-1.5 text-stone-600 font-bold truncate">${getFlagHtml(COUNTRIES[0], 'w-4 h-3')} <span>مصر (+20)</span></span>
                <span class="shrink-0">يدعم جميع الأكواد الدولية (+966، +1، +44، 010)</span>
              </div>
            </div>

            <!-- Structured Collapsible Address Information Card -->
            <div class="bg-white border border-stone-200 rounded-2xl">
              <button type="button" id="ak-address-toggle" class="w-full px-4 py-3 flex items-center justify-between text-right bg-stone-50/70 hover:bg-stone-100/70 rounded-t-2xl transition-colors">
                <span class="inline-flex items-center gap-2 text-xs font-extrabold text-stone-800">
                  <span class="text-[#8f5c3e]">📍</span>
                  <span>معلومات العنوان (Address Information)</span>
                </span>
                <span id="ak-address-chevron" class="text-stone-400 text-xs transition-transform">▲</span>
              </button>

              <div id="ak-address-body" class="p-4 space-y-3 border-t border-stone-200">
                <!-- Live 2026 Country Coverage Bar -->
                <div id="ak-loc-summary" class="flex items-center justify-between gap-2 bg-[#faf7f2] border border-stone-200/80 rounded-xl px-3 py-1.5 text-[10px] text-stone-600"></div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div class="relative" id="ak-addr-country-wrap">
                    <label for="ak-addr-country-btn" class="block text-[11px] font-bold text-stone-600 mb-1">الدولة (Country) <span class="text-rose-500">*</span></label>
                    <input id="ak-addr-country" type="hidden" value="EG" />
                    <button id="ak-addr-country-btn" type="button" aria-haspopup="listbox" aria-expanded="false" class="w-full h-10 px-3 text-xs font-bold bg-[#faf7f2] hover:bg-stone-100 border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8f5c3e] flex items-center justify-between gap-2 text-right transition-colors">
                      <span class="flex items-center gap-2 min-w-0">
                        <span id="ak-addr-btn-flag" class="inline-flex items-center">${getFlagHtml(COUNTRIES[0], 'w-5 h-3.5')}</span>
                        <span id="ak-addr-btn-name" class="truncate">مصر — Egypt</span>
                      </span>
                      <span class="text-[9px] text-stone-400 shrink-0">▼</span>
                    </button>

                    <!-- Searchable Address Country Popover -->
                    <div id="ak-addr-dropdown" class="hidden absolute right-0 top-[calc(100%+4px)] w-72 sm:w-80 max-w-[calc(100vw-3rem)] z-50 bg-white border border-stone-200 rounded-2xl shadow-2xl overflow-hidden">
                      <div class="p-2 border-b border-stone-100 bg-stone-50">
                        <input id="ak-addr-search" type="search" placeholder="ابحث عن الدولة بالعربي أو الإنجليزي..." class="w-full h-9 px-3 text-xs bg-white border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8f5c3e]" />
                      </div>
                      <div id="ak-addr-list" class="max-h-60 overflow-y-auto divide-y divide-stone-50"></div>
                    </div>
                  </div>

                  <div class="relative" id="ak-addr-gov-wrap">
                    <div class="flex items-center justify-between gap-1 mb-1">
                      <label for="ak-addr-gov" class="block text-[11px] font-bold text-stone-600">المحافظة (Governorate) <span class="text-rose-500">*</span></label>
                      <span id="ak-region-count" class="hidden text-[10px] font-bold text-[#8f5c3e] shrink-0"></span>
                    </div>
                    <select id="ak-addr-gov" class="w-full h-10 px-3 text-xs font-bold bg-[#faf7f2] border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8f5c3e]">
                      <option value="">اختر المحافظة (27 محافظة)...</option>
                      ${buildGovernorateOptions()}
                    </select>
                    <div id="ak-addr-gov-text-wrap" class="hidden relative">
                      <input id="ak-addr-gov-text" type="text" autocomplete="off" placeholder="اختر أو اكتب الولاية / الإمارة..." class="w-full h-10 pr-3 pl-14 text-xs bg-[#faf7f2] border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8f5c3e]" />
                      <button id="ak-region-clear" type="button" aria-label="مسح المنطقة" class="hidden absolute left-7 top-0 bottom-0 w-6 flex items-center justify-center text-xs text-stone-400 hover:text-stone-700">×</button>
                      <button id="ak-region-toggle" type="button" aria-label="عرض المناطق" class="absolute left-0 top-0 bottom-0 w-7 flex items-center justify-center text-[10px] text-stone-500 hover:text-stone-800">▼</button>
                      <div id="ak-region-dropdown" class="hidden absolute left-0 top-[calc(100%+4px)] w-64 sm:w-72 max-w-[calc(100vw-3rem)] z-50 bg-white border border-stone-200 rounded-2xl shadow-2xl overflow-hidden">
                        <div id="ak-region-list" class="max-h-60 overflow-y-auto divide-y divide-stone-50"></div>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div class="relative" id="ak-addr-city-wrap">
                    <div class="flex items-center justify-between gap-1 mb-1">
                      <label for="ak-addr-city" class="block text-[11px] font-bold text-stone-600">المدينة / المنطقة (City) <span class="text-rose-500">*</span></label>
                      <span id="ak-city-count" class="text-[10px] font-bold text-[#8f5c3e] shrink-0"></span>
                    </div>
                    <div class="relative">
                      <input id="ak-addr-city" type="text" autocomplete="off" placeholder="اختر أو اكتب المدينة..." class="w-full h-10 pr-3 pl-14 text-xs bg-[#faf7f2] border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8f5c3e]" />
                      <button id="ak-city-clear" type="button" aria-label="مسح المدينة" class="hidden absolute left-7 top-0 bottom-0 w-6 flex items-center justify-center text-xs text-stone-400 hover:text-stone-700">×</button>
                      <button id="ak-city-toggle" type="button" aria-label="عرض المدن" class="absolute left-0 top-0 bottom-0 w-7 flex items-center justify-center text-[10px] text-stone-500 hover:text-stone-800">▼</button>
                    </div>
                    <div id="ak-city-dropdown" class="hidden absolute right-0 top-[calc(100%+4px)] w-64 sm:w-72 max-w-[calc(100vw-3rem)] z-50 bg-white border border-stone-200 rounded-2xl shadow-2xl overflow-hidden">
                      <div id="ak-city-list" class="max-h-60 overflow-y-auto divide-y divide-stone-50"></div>
                    </div>
                  </div>
                  <div class="relative" id="ak-addr-center-wrap">
                    <div class="flex items-center justify-between gap-1 mb-1">
                      <label for="ak-addr-center" class="block text-[11px] font-bold text-stone-600">المركز / الحي (Center)</label>
                      <span id="ak-center-count" class="text-[10px] font-bold text-[#8f5c3e] shrink-0"></span>
                    </div>
                    <div class="relative">
                      <input id="ak-addr-center" type="text" autocomplete="off" placeholder="اختر أو اكتب الحي / المركز..." class="w-full h-10 pr-3 pl-14 text-xs bg-[#faf7f2] border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8f5c3e]" />
                      <button id="ak-center-clear" type="button" aria-label="مسح الحي" class="hidden absolute left-7 top-0 bottom-0 w-6 flex items-center justify-center text-xs text-stone-400 hover:text-stone-700">×</button>
                      <button id="ak-center-toggle" type="button" aria-label="عرض الأحياء والمراكز" class="absolute left-0 top-0 bottom-0 w-7 flex items-center justify-center text-[10px] text-stone-500 hover:text-stone-800">▼</button>
                    </div>
                    <div id="ak-center-dropdown" class="hidden absolute left-0 top-[calc(100%+4px)] w-72 max-w-[calc(100vw-3rem)] z-50 bg-white border border-stone-200 rounded-2xl shadow-2xl overflow-hidden">
                      <div id="ak-center-list" class="max-h-60 overflow-y-auto divide-y divide-stone-50"></div>
                    </div>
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

                <div id="ak-addr-preview" class="hidden text-[11px] bg-[#faf7f2] border border-[#d8b590]/60 rounded-xl px-3 py-2 text-[#3d2417] flex items-center gap-1.5 flex-wrap leading-relaxed"></div>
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

    // Country sync between phone and address (custom searchable flag dropdowns)
    const phoneCountrySel = document.getElementById('ak-phone-country');
    const addrCountrySel = document.getElementById('ak-addr-country');
    const phoneInput = document.getElementById('ak-cust-phone');
    const phoneCounter = document.getElementById('ak-phone-counter');
    const phoneLabel = document.getElementById('ak-phone-country-label');

    const phoneBtn = document.getElementById('ak-phone-country-btn');
    const phoneDropdown = document.getElementById('ak-phone-dropdown');
    const phoneSearch = document.getElementById('ak-phone-search');
    const phoneList = document.getElementById('ak-phone-list');

    const addrBtn = document.getElementById('ak-addr-country-btn');
    const addrDropdown = document.getElementById('ak-addr-dropdown');
    const addrSearch = document.getElementById('ak-addr-search');
    const addrList = document.getElementById('ak-addr-list');

    const govSelect = document.getElementById('ak-addr-gov');
    const govTextWrap = document.getElementById('ak-addr-gov-text-wrap');
    const govTextInput = document.getElementById('ak-addr-gov-text');
    const regionCountEl = document.getElementById('ak-region-count');
    const regionToggle = document.getElementById('ak-region-toggle');
    const regionDropdown = document.getElementById('ak-region-dropdown');
    const regionList = document.getElementById('ak-region-list');

    const cityInput = document.getElementById('ak-addr-city');
    const cityCountEl = document.getElementById('ak-city-count');
    const cityToggle = document.getElementById('ak-city-toggle');
    const cityDropdown = document.getElementById('ak-city-dropdown');
    const cityList = document.getElementById('ak-city-list');

    const centerInput = document.getElementById('ak-addr-center');
    const centerCountEl = document.getElementById('ak-center-count');
    const centerToggle = document.getElementById('ak-center-toggle');
    const centerDropdown = document.getElementById('ak-center-dropdown');
    const centerList = document.getElementById('ak-center-list');

    function closeCountryDropdowns() {
      phoneDropdown.classList.add('hidden');
      phoneBtn.setAttribute('aria-expanded', 'false');
      addrDropdown.classList.add('hidden');
      addrBtn.setAttribute('aria-expanded', 'false');
      regionDropdown.classList.add('hidden');
      cityDropdown.classList.add('hidden');
      centerDropdown.classList.add('hidden');
    }

    function openCountryDropdown(mode) {
      const isPhone = mode === 'phone';
      closeCountryDropdowns();
      const dd = isPhone ? phoneDropdown : addrDropdown;
      const btn = isPhone ? phoneBtn : addrBtn;
      const inp = isPhone ? phoneSearch : addrSearch;
      const listEl = isPhone ? phoneList : addrList;
      const curIso = isPhone ? phoneCountrySel.value : addrCountrySel.value;
      inp.value = '';
      listEl.innerHTML = renderCountryOptionsList('', curIso, mode);
      dd.classList.remove('hidden');
      btn.setAttribute('aria-expanded', 'true');
      setTimeout(() => inp.focus(), 20);
    }

    function getCurrentRegionValue() {
      const iso = addrCountrySel.value;
      return (iso === 'EG' ? govSelect.value : govTextInput.value).trim();
    }

    const locSummaryEl = document.getElementById('ak-loc-summary');
    const regionClearBtn = document.getElementById('ak-region-clear');
    const cityClearBtn = document.getElementById('ak-city-clear');
    const centerClearBtn = document.getElementById('ak-center-clear');

    function syncClearButtons() {
      regionClearBtn.classList.toggle('hidden', !govTextInput.value.trim());
      cityClearBtn.classList.toggle('hidden', !cityInput.value.trim());
      centerClearBtn.classList.toggle('hidden', !centerInput.value.trim());
    }

    function renderRegionPopover(filterQuery = '') {
      const iso = addrCountrySel.value;
      const regions = getRegionsForCountry(iso);
      regionList.innerHTML = renderLocationOptionsList(
        regions,
        filterQuery,
        govTextInput.value,
        'region',
        'اكتب الولاية أو الإمارة مباشرة'
      );
    }

    function renderCityPopover(filterQuery = '') {
      const iso = addrCountrySel.value;
      const region = getCurrentRegionValue();
      const groups = getGroupedCitiesForRegion(iso, region);
      cityList.innerHTML = renderGroupedCityOptionsList(groups, filterQuery, cityInput.value);
    }

    function renderCenterPopover(filterQuery = '') {
      const iso = addrCountrySel.value;
      const region = getCurrentRegionValue();
      const city = cityInput.value.trim();
      const centers = getCentersForLocation(iso, region, city);
      centerList.innerHTML = renderLocationOptionsList(
        centers,
        filterQuery,
        centerInput.value,
        'center',
        'اكتب الحي أو المركز مباشرة'
      );
    }

    function refreshLocationCounts() {
      const iso = addrCountrySel.value;
      const c = findCountryByIso(iso);
      const isEG = iso === 'EG';
      const regions = getRegionsForCountry(iso);
      const region = getCurrentRegionValue();
      const cities = getCitiesForRegion(iso, region);
      const centers = getCentersForLocation(iso, region, cityInput.value.trim());
      const stats = getLocationStats(iso);

      if (locSummaryEl) {
        const regWord = isEG ? 'محافظة' : 'منطقة';
        locSummaryEl.innerHTML = `<span class="inline-flex items-center gap-1.5 font-bold text-stone-800 truncate">${getFlagHtml(c, 'w-4 h-3')}<span>${esc(c.short)}</span></span><span class="font-mono text-[10px] text-[#8f5c3e] font-bold shrink-0">${stats.regions} ${regWord} · ${stats.cities} مدينة · ${stats.centers} حي</span>`;
      }

      regionCountEl.classList.toggle('hidden', isEG || !regions.length);
      regionCountEl.textContent = regions.length ? `${regions.length} منطقة` : '';

      cityCountEl.textContent = cities.length ? `${cities.length} مدينة` : '';
      cityInput.placeholder = cities.length
        ? 'اختر أو اكتب المدينة...'
        : 'اكتب المدينة / المنطقة...';

      centerCountEl.textContent = centers.length ? `${centers.length} حي/منطقة` : '';
      centerInput.placeholder = centers.length
        ? 'اختر أو اكتب الحي / المركز...'
        : 'الحي أو المركز...';

      syncClearButtons();
    }

    function openLocationDropdown(kind, filterQuery = '') {
      const target =
        kind === 'region' ? regionDropdown : kind === 'city' ? cityDropdown : centerDropdown;
      closeCountryDropdowns();
      if (kind === 'region') renderRegionPopover(filterQuery);
      else if (kind === 'city') renderCityPopover(filterQuery);
      else renderCenterPopover(filterQuery);
      target.classList.remove('hidden');
      try {
        target.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      } catch {
        // ignore
      }
    }

    function syncCountryUI(iso) {
      const prevIso = addrCountrySel.value;
      const c = findCountryByIso(iso);
      const changed = prevIso !== c.iso;
      phoneCountrySel.value = c.iso;
      addrCountrySel.value = c.iso;

      // Update Phone selector button + below-input country label
      document.getElementById('ak-phone-btn-flag').innerHTML = getFlagHtml(c, 'w-5 h-3.5');
      document.getElementById('ak-phone-btn-code').textContent = c.code;
      phoneInput.placeholder = c.placeholder;
      phoneLabel.innerHTML = `${getFlagHtml(c, 'w-4 h-3')} <span>${esc(c.short)} (${esc(c.code)})</span>`;
      const digits = toAscii(phoneInput.value).replace(/\D/g, '');
      phoneCounter.textContent = `${digits.length}/${c.max}`;

      // Update Address selector button
      document.getElementById('ak-addr-btn-flag').innerHTML = getFlagHtml(c, 'w-5 h-3.5');
      document.getElementById('ak-addr-btn-name').textContent = c.name || `${c.short} — ${c.en || ''}`;

      const isEG = c.iso === 'EG';
      govSelect.classList.toggle('hidden', !isEG);
      govTextWrap.classList.toggle('hidden', isEG);
      if (changed) {
        govSelect.value = '';
        govTextInput.value = '';
        cityInput.value = '';
        centerInput.value = '';
      }
      const govLabel = document.querySelector('label[for="ak-addr-gov"]');
      if (govLabel) {
        govLabel.innerHTML = isEG
          ? 'المحافظة (Governorate) <span class="text-rose-500">*</span>'
          : 'الولاية / الإمارة / المنطقة <span class="text-rose-500">*</span>';
      }
      refreshLocationCounts();
      updateAddressPreview();
    }

    function updateAddressPreview() {
      const box = document.getElementById('ak-addr-preview');
      if (!box) return;
      const c = findCountryByIso(addrCountrySel.value);
      const isEG = c.iso === 'EG';
      const gov = (isEG
        ? document.getElementById('ak-addr-gov').value
        : document.getElementById('ak-addr-gov-text').value
      ).trim();
      const city = document.getElementById('ak-addr-city').value.trim();
      const center = document.getElementById('ak-addr-center').value.trim();
      const street = document.getElementById('ak-addr-street').value.trim();
      const street2 = document.getElementById('ak-addr-street2').value.trim();
      const landmark = document.getElementById('ak-addr-landmark').value.trim();
      const parts = [gov, city, center, street, street2, landmark].filter(Boolean);
      if (!parts.length) {
        box.classList.add('hidden');
        return;
      }
      box.innerHTML = `${getFlagHtml(c, 'w-4 h-3')} <strong>${esc(c.short)}:</strong> <span>${esc(parts.join(' · '))}</span>`;
      box.classList.remove('hidden');
    }

    phoneBtn.addEventListener('click', () => {
      if (phoneDropdown.classList.contains('hidden')) openCountryDropdown('phone');
      else closeCountryDropdowns();
    });

    addrBtn.addEventListener('click', () => {
      if (addrDropdown.classList.contains('hidden')) openCountryDropdown('addr');
      else closeCountryDropdowns();
    });

    phoneSearch.addEventListener('input', () => {
      phoneList.innerHTML = renderCountryOptionsList(phoneSearch.value, phoneCountrySel.value, 'phone');
    });

    addrSearch.addEventListener('input', () => {
      addrList.innerHTML = renderCountryOptionsList(addrSearch.value, addrCountrySel.value, 'addr');
    });

    [phoneList, addrList].forEach((listEl) => {
      listEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-pick-country]');
        if (!btn) return;
        const iso = btn.dataset.pickCountry;
        syncCountryUI(iso);
        closeCountryDropdowns();
        if (btn.dataset.pickMode === 'phone') phoneInput.focus();
      });
    });

    backdrop.addEventListener('click', (e) => {
      if (
        !e.target.closest('#ak-phone-wrap') &&
        !e.target.closest('#ak-addr-country-wrap') &&
        !e.target.closest('#ak-addr-gov-wrap') &&
        !e.target.closest('#ak-addr-city-wrap') &&
        !e.target.closest('#ak-addr-center-wrap')
      ) {
        closeCountryDropdowns();
      }
    });

    // Region / City / Center clickable searchable popovers
    regionToggle.addEventListener('click', () => {
      if (regionDropdown.classList.contains('hidden')) openLocationDropdown('region', '');
      else regionDropdown.classList.add('hidden');
    });
    cityToggle.addEventListener('click', () => {
      if (cityDropdown.classList.contains('hidden')) openLocationDropdown('city', '');
      else cityDropdown.classList.add('hidden');
    });
    centerToggle.addEventListener('click', () => {
      if (centerDropdown.classList.contains('hidden')) openLocationDropdown('center', '');
      else centerDropdown.classList.add('hidden');
    });

    regionClearBtn.addEventListener('click', () => {
      govTextInput.value = '';
      cityInput.value = '';
      centerInput.value = '';
      refreshLocationCounts();
      openLocationDropdown('region', '');
      updateAddressPreview();
      govTextInput.focus();
    });
    cityClearBtn.addEventListener('click', () => {
      cityInput.value = '';
      centerInput.value = '';
      refreshLocationCounts();
      openLocationDropdown('city', '');
      updateAddressPreview();
      cityInput.focus();
    });
    centerClearBtn.addEventListener('click', () => {
      centerInput.value = '';
      syncClearButtons();
      openLocationDropdown('center', '');
      updateAddressPreview();
      centerInput.focus();
    });

    // Open reliably on focus AND click (even if already focused!)
    govTextInput.addEventListener('focus', () => openLocationDropdown('region', ''));
    govTextInput.addEventListener('click', () => openLocationDropdown('region', ''));
    cityInput.addEventListener('focus', () => openLocationDropdown('city', ''));
    cityInput.addEventListener('click', () => openLocationDropdown('city', ''));
    centerInput.addEventListener('focus', () => openLocationDropdown('center', ''));
    centerInput.addEventListener('click', () => openLocationDropdown('center', ''));

    govTextInput.addEventListener('input', () => {
      refreshLocationCounts();
      renderRegionPopover(govTextInput.value);
      regionDropdown.classList.remove('hidden');
      updateAddressPreview();
    });

    cityInput.addEventListener('input', () => {
      refreshLocationCounts();
      renderCityPopover(cityInput.value);
      cityDropdown.classList.remove('hidden');
      updateAddressPreview();
    });

    centerInput.addEventListener('input', () => {
      syncClearButtons();
      renderCenterPopover(centerInput.value);
      centerDropdown.classList.remove('hidden');
      updateAddressPreview();
    });

    [regionList, cityList, centerList].forEach((listEl) => {
      listEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-pick-loc]');
        if (!btn) return;
        const kind = btn.dataset.pickLoc;
        const val = btn.dataset.locVal || '';
        const iso = addrCountrySel.value;
        if (kind === 'region') {
          govTextInput.value = val;
          cityInput.value = '';
          centerInput.value = '';
          regionDropdown.classList.add('hidden');
          refreshLocationCounts();
        } else if (kind === 'city') {
          cityInput.value = val;
          // 2026 Smart Auto-Fill: if region isn't chosen yet, auto-fill the matching governorate/region!
          const matchedRegion = btn.dataset.locRegion || findRegionForCity(iso, val);
          if (matchedRegion && !getCurrentRegionValue()) {
            if (iso === 'EG') govSelect.value = matchedRegion;
            else govTextInput.value = matchedRegion;
          }
          centerInput.value = '';
          cityDropdown.classList.add('hidden');
          refreshLocationCounts();
        } else {
          centerInput.value = val;
          centerDropdown.classList.add('hidden');
          syncClearButtons();
        }
        updateAddressPreview();
      });
    });

    // Phone longest-prefix international auto-detect & live digit counter
    phoneInput.addEventListener('input', () => {
      const detected = findCountryByPhone(phoneInput.value);
      if (detected) {
        const rawTrim = toAscii(phoneInput.value).trim();
        const isIntlPrefix = rawTrim.startsWith('+') || rawTrim.startsWith('00');
        syncCountryUI(detected.country.iso);
        if (isIntlPrefix) {
          phoneInput.value = detected.rest;
        }
      }
      const digits = toAscii(phoneInput.value).replace(/\D/g, '');
      const cur = findCountryByIso(phoneCountrySel.value);
      phoneCounter.textContent = `${digits.length}/${cur.max}`;
    });

    // Egyptian Governorate -> Cities & Centers cascade
    govSelect.addEventListener('change', () => {
      cityInput.value = '';
      centerInput.value = '';
      refreshLocationCounts();
      updateAddressPreview();
    });

    ['ak-addr-street', 'ak-addr-street2', 'ak-addr-landmark'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('input', updateAddressPreview);
    });

    // Populate initial location counts (Egypt) immediately on drawer creation
    refreshLocationCounts();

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
      const country = findCountryByIso(phoneCountrySel.value);
      const addrCountry = findCountryByIso(addrCountrySel.value);
      const countryIso = country.iso;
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
      if (e.key === 'Escape') {
        if (
          !phoneDropdown.classList.contains('hidden') ||
          !addrDropdown.classList.contains('hidden') ||
          !regionDropdown.classList.contains('hidden') ||
          !cityDropdown.classList.contains('hidden') ||
          !centerDropdown.classList.contains('hidden')
        ) {
          closeCountryDropdowns();
          return;
        }
        closeCart();
      }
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

  function ensureFloatingQuickBar() {
    if (document.getElementById('ak-floating-bar')) return;
    if (window.location.pathname.includes('mill')) return;
    const bar = document.createElement('div');
    bar.id = 'ak-floating-bar';
    bar.className = 'fixed bottom-4 left-4 z-[85] flex items-center gap-2 print:hidden';
    bar.innerHTML = `
      <button type="button" data-open-cart="true" aria-label="فتح السلة" class="h-11 px-4 sm:px-5 rounded-full bg-[#1c120c] hover:bg-[#3d2417] text-[#f6ede3] border border-[#b67d46]/70 shadow-2xl inline-flex items-center gap-2 text-xs sm:text-sm font-bold transition-all whitespace-nowrap">
        <svg class="w-4 h-4 text-[#d8b590] shrink-0" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/></svg>
        <span>السلة (<span data-cart-badge class="font-mono">0</span>)</span>
        <span class="opacity-40">|</span>
        <span data-cart-total class="font-mono font-extrabold text-[#f3d4aa]">0 ج.م</span>
      </button>
      <a href="tracking.html" class="h-11 px-4 rounded-full bg-white hover:bg-[#f6ede3] text-[#1c120c] border border-stone-300 shadow-xl inline-flex items-center justify-center text-xs font-bold transition-all whitespace-nowrap">
        متابعة الطلب
      </a>
    `;
    document.body.appendChild(bar);
    // Add bottom padding so floating bar doesn't overlap footer content
    document.body.classList.add('pb-20');
  }

  function ensureLightboxModal() {
    if (document.getElementById('ak-lightbox')) return;
    const modal = document.createElement('div');
    modal.id = 'ak-lightbox';
    modal.className = 'hidden fixed inset-0 z-[130] bg-stone-950/85 backdrop-blur-sm flex items-center justify-center p-4';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.innerHTML = `
      <div class="relative bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-stone-200">
        <button id="ak-lightbox-close" type="button" aria-label="إغلاق الصورة" class="absolute top-3 left-3 z-10 w-10 h-10 rounded-full bg-[#1c120c]/85 hover:bg-[#1c120c] text-white font-bold text-base flex items-center justify-center shadow-lg transition-colors">
          ✕
        </button>
        <div class="bg-stone-100 aspect-[4/3] max-h-[65vh] w-full overflow-hidden flex items-center justify-center">
          <img id="ak-lightbox-img" src="" alt="" class="w-full h-full object-cover" />
        </div>
        <div class="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="space-y-1 min-w-0">
            <span id="ak-lightbox-badge" class="inline-block px-2.5 py-0.5 rounded-md bg-[#f6ede3] text-[#593624] border border-[#d8b590] text-[10px] font-bold">إصدار خاص</span>
            <h3 id="ak-lightbox-title" class="text-base sm:text-lg font-extrabold text-stone-900 truncate"></h3>
            <p id="ak-lightbox-desc" class="text-xs text-stone-500 leading-relaxed"></p>
          </div>
          <div class="shrink-0 text-left">
            <p id="ak-lightbox-price" class="font-mono text-base font-extrabold text-[#28170f]"></p>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    const closeLb = () => modal.classList.add('hidden');
    document.getElementById('ak-lightbox-close').addEventListener('click', closeLb);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeLb();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modal.classList.contains('hidden')) closeLb();
    });
  }

  function openLightboxForProduct(product) {
    if (!product) return;
    ensureLightboxModal();
    document.getElementById('ak-lightbox-img').src = product.image || '';
    document.getElementById('ak-lightbox-img').alt = product.name || '';
    document.getElementById('ak-lightbox-badge').textContent = product.tag || 'إصدار خاص';
    document.getElementById('ak-lightbox-title').textContent = product.name || '';
    document.getElementById('ak-lightbox-desc').textContent = `${product.origin || ''} — ${product.desc || ''}`;
    document.getElementById('ak-lightbox-price').textContent = product.pricePerKg
      ? `${window.abukayanCalcPrice(product.pricePerKg, 250).toLocaleString('en-US')} ج.م / 250 جم`
      : '';
    document.getElementById('ak-lightbox').classList.remove('hidden');
  }

  window.AbuKayanCart = {
    openCart,
    closeCart,
    addItem,
    openLightbox: openLightboxForProduct,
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
    ensureFloatingQuickBar();
    updateCartBadges();
    document.addEventListener('click', (e) => {
      const opener = e.target.closest('[data-open-cart="true"]');
      if (opener) {
        e.preventDefault();
        openCart();
        return;
      }
      const lbTrigger = e.target.closest('[data-lightbox-id]');
      if (lbTrigger) {
        const pid = lbTrigger.dataset.lightboxId;
        const prod = (window.ABUKAYAN_CATALOG || []).find((p) => p.id === pid);
        if (prod) {
          e.preventDefault();
          openLightboxForProduct(prod);
        }
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindGlobalTriggers);
  } else {
    bindGlobalTriggers();
  }
})();
