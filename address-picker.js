(function () {
  const getCountries = () =>
    Array.isArray(window.ABUKAYAN_COUNTRIES) && window.ABUKAYAN_COUNTRIES.length
      ? window.ABUKAYAN_COUNTRIES
      : [{ iso: 'EG', flag: '🇪🇬', name: 'مصر — Egypt', short: 'مصر', en: 'Egypt', group: 'arab', code: '+20', placeholder: '01012345678', min: 10, max: 11 }];

  const esc = (v) =>
    window.abukayanEscape
      ? window.abukayanEscape(v)
      : String(v ?? '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

  const toAscii = (s) =>
    window.abukayanToAsciiDigits
      ? window.abukayanToAsciiDigits(s)
      : String(s ?? '')
          .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
          .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));

  const getFlagHtml = (country, sizeClass = 'w-5 h-3.5') =>
    window.abukayanFlagImgHtml
      ? window.abukayanFlagImgHtml(country, sizeClass)
      : `<span class="text-sm leading-none">${country?.flag || '🌐'}</span>`;

  const findCountryByIso = (iso) => {
    const list = getCountries();
    if (window.abukayanFindCountryByIso) return window.abukayanFindCountryByIso(iso) || list[0];
    return list.find((c) => c.iso === String(iso || '').toUpperCase()) || list[0];
  };

  const findCountryByPhone = (raw) =>
    window.abukayanFindCountryByPhone ? window.abukayanFindCountryByPhone(raw) : null;

  const matchCountryByName = (name) =>
    window.abukayanMatchCountryByName ? window.abukayanMatchCountryByName(name) : null;

  const getRegions = (iso) =>
    window.abukayanGetRegions ? window.abukayanGetRegions(iso) || [] : [];

  const getCities = (iso, region) =>
    window.abukayanGetCities ? window.abukayanGetCities(iso, region) || [] : [];

  const getGroupedCities = (iso, region) => {
    if (window.abukayanGetGroupedCities) return window.abukayanGetGroupedCities(iso, region) || [];
    const list = getCities(iso, region);
    return list.length ? [{ region: region || '', cities: list }] : [];
  };

  const findRegionForCity = (iso, city) =>
    window.abukayanFindRegionForCity ? window.abukayanFindRegionForCity(iso, city) : '';

  const getCenters = (iso, region, city) =>
    window.abukayanGetCenters ? window.abukayanGetCenters(iso, region, city) || [] : [];

  const getLocationStats = (iso) => {
    if (window.abukayanGetLocationStats) return window.abukayanGetLocationStats(iso);
    return {
      regions: getRegions(iso).length,
      cities: getCities(iso, '').length,
      centers: getCenters(iso, '', '').length,
    };
  };

  const ICONS = {
    user: '<svg class="w-3.5 h-3.5 shrink-0 text-[#8f5c3e]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>',
    phone: '<svg class="w-3.5 h-3.5 shrink-0 text-[#8f5c3e]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>',
    pin: '<svg class="w-3.5 h-3.5 shrink-0 text-[#8f5c3e]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a2 2 0 01-2.828 0l-4.243-4.243a8 8 0 1111.314 0z"/><path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>',
    globe: '<svg class="w-3.5 h-3.5 shrink-0 text-[#8f5c3e]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9"/></svg>',
    map: '<svg class="w-3.5 h-3.5 shrink-0 text-[#8f5c3e]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"/></svg>',
    city: '<svg class="w-3.5 h-3.5 shrink-0 text-[#8f5c3e]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>',
    layers: '<svg class="w-3.5 h-3.5 shrink-0 text-[#8f5c3e]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>',
    road: '<svg class="w-3.5 h-3.5 shrink-0 text-[#8f5c3e]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 20L8 4m12 16L16 4M12 6v2m0 4v2m0 4v2"/></svg>',
    home: '<svg class="w-3.5 h-3.5 shrink-0 text-[#8f5c3e]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/></svg>',
    landmark: '<svg class="w-3.5 h-3.5 shrink-0 text-[#8f5c3e]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-4h6v4"/></svg>',
    bag: '<svg class="w-3.5 h-3.5 shrink-0 text-[#8f5c3e]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/></svg>',
    card: '<svg class="w-3.5 h-3.5 shrink-0 text-[#8f5c3e]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="2"/><path stroke-linecap="round" stroke-linejoin="round" d="M2 10h20"/></svg>',
    truck: '<svg class="w-3.5 h-3.5 shrink-0 text-[#8f5c3e]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 17a2 2 0 11-4 0 2 2 0 014 0zm10 0a2 2 0 11-4 0 2 2 0 014 0z"/><path stroke-linecap="round" stroke-linejoin="round" d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8h4l3 4v4a1 1 0 01-1 1h-1"/></svg>',
    box: '<svg class="w-3.5 h-3.5 shrink-0 text-[#8f5c3e]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/></svg>',
    gift: '<svg class="w-3.5 h-3.5 shrink-0 text-[#8f5c3e]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7"/></svg>',
    note: '<svg class="w-3.5 h-3.5 shrink-0 text-[#8f5c3e]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>',
    weight: '<svg class="w-3.5 h-3.5 shrink-0 text-[#8f5c3e]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 3v3m0 0a3 3 0 100 6 3 3 0 000-6zm-7 9h14l-1.5 9h-11L5 15z"/></svg>',
    flame: '<svg class="w-3.5 h-3.5 shrink-0 text-[#8f5c3e]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z"/></svg>',
    store: '<svg class="w-3.5 h-3.5 shrink-0 text-[#8f5c3e]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 9l1-5h16l1 5M5 9v10a1 1 0 001 1h12a1 1 0 001-1V9M9 20v-6h6v6"/></svg>',
  };

  const PURCHASE_TYPES = [
    { value: 'شراء شخصي / منزلي', label: 'شراء شخصي / منزلي' },
    { value: 'طلب هدية وتغليف فاخر', label: 'طلب هدية وتغليف فاخر' },
    { value: 'طلب جملة للمقاهي', label: 'طلب جملة للمقاهي' },
  ];

  const PAYMENT_METHODS = [
    'الدفع عند الاستلام',
    'فودافون كاش',
    'إنستاباي',
  ];

  const DELIVERY_TYPES = [
    'توصيل للمنزل (دليفري)',
    'استلام من مطحنة أبو كيان',
  ];

  const PACKAGING_OPTIONS = [
    { value: 'تقسيم حسب اختيار كل صنف', label: 'حسب اختيار كل صنف' },
    { value: 'أكياس 250 جم (ربع كيلو)', label: 'أكياس 250 جم (ربع كيلو)' },
    { value: 'أكياس 500 جم (نصف كيلو)', label: 'أكياس 500 جم (نصف كيلو)' },
    { value: 'أكياس 1 كيلو (حفظ حراري)', label: 'أكياس 1 كيلو (حفظ حراري)' },
  ];

  const STATUSES = [
    'جديد في الانتظار',
    'جاري التحميص والطحن',
    'جاري التعبئة والتغليف',
    'جاهز للتسليم',
    'تم التسليم',
  ];

  function resolveOrderCountry(order) {
    if (!order) return null;
    const code = order.addressDetails?.countryCode;
    if (code) {
      const hit = findCountryByIso(code);
      if (hit && hit.iso === String(code).toUpperCase()) return hit;
    }
    if (order.customerPhone && !String(order.customerPhone).includes('محمي')) {
      const hit = findCountryByPhone(order.customerPhone);
      if (hit && hit.country) return hit.country;
    }
    if (order.addressDetails?.country) {
      const byName = matchCountryByName(order.addressDetails.country);
      if (byName) return byName;
    }
    return null;
  }

  function fieldRow(icon, label, valueHtml, extraClass = '') {
    return `
      <div class="flex items-start gap-2 text-xs ${extraClass}">
        <span class="mt-0.5 w-6 h-6 rounded-lg bg-[#f6ede3] border border-[#e6d2bc] flex items-center justify-center shrink-0">${icon}</span>
        <div class="min-w-0 flex-1">
          <p class="text-[10px] font-bold text-stone-500 leading-tight">${label}</p>
          <div class="text-xs font-bold text-stone-900 mt-0.5 break-words">${valueHtml}</div>
        </div>
      </div>`;
  }

  function renderOrderDetailsHTML(order, opts = {}) {
    const o = order || {};
    const d = o.addressDetails && typeof o.addressDetails === 'object' ? o.addressDetails : {};
    const cObj = resolveOrderCountry(o);
    const flagHtml = cObj ? getFlagHtml(cObj, 'w-4 h-3') : '';
    const phoneRaw = o.customerPhone || '—';
    const isProtected = Boolean(o.statusOnly) || String(phoneRaw).includes('محمي');
    const phoneHtml = isProtected
      ? `<span class="text-stone-500 font-normal">${esc(phoneRaw)}</span>`
      : `<span class="inline-flex items-center gap-1.5 flex-wrap" dir="ltr">${flagHtml}${opts.clickablePhone ? `<a href="tel:${esc(phoneRaw)}" class="font-mono text-[#593624] font-bold hover:underline">${esc(phoneRaw)}</a>` : `<span class="font-mono text-[#593624]">${esc(phoneRaw)}</span>`}</span>`;

    const totalGrams = Number(o.totalGrams) || (o.items || []).reduce((s, i) => s + (Number(i.weight) || 250) * (Number(i.qty) || 1), 0);
    const weightText = totalGrams >= 1000 ? `${(totalGrams / 1000).toFixed(2)} كجم` : `${totalGrams} جم`;
    const ptLabel = o.purchaseType === 'شراء' ? 'شراء شخصي / منزلي' : (o.purchaseType || 'شراء شخصي / منزلي');
    const giftText = o.giftWrap ? 'علبة هدايا فاخرة' : 'تغليف قياسي محكم';

    // Address rows (matching cart checkout fields 1:1)
    const hasStructured = Boolean(d.country || d.governorate || d.city || d.center || d.street || d.street2 || d.landmark);
    let addressBodyHtml = '';
    if (hasStructured) {
      const countryDisplay = d.country || (cObj ? cObj.short : '');
      const addrItems = [];
      if (countryDisplay) {
        addrItems.push(
          fieldRow(
            ICONS.globe,
            'الدولة (Country)',
            `<span class="inline-flex items-center gap-1.5 flex-wrap">${flagHtml}<span>${esc(countryDisplay)}${cObj && cObj.en ? ` <span class="text-[10px] text-stone-400 font-normal">— ${esc(cObj.en)}</span>` : ''}</span></span>`
          )
        );
      }
      if (d.governorate) addrItems.push(fieldRow(ICONS.map, 'المحافظة / الولاية (Governorate)', esc(d.governorate)));
      if (d.city) addrItems.push(fieldRow(ICONS.city, 'المدينة / المنطقة (City)', esc(d.city)));
      if (d.center) addrItems.push(fieldRow(ICONS.layers, 'المركز / الحي (Center)', esc(d.center)));
      if (d.street) addrItems.push(fieldRow(ICONS.road, 'الشارع (Street)', esc(d.street)));
      if (d.street2) addrItems.push(fieldRow(ICONS.home, 'العنوان التفصيلي (Street 2)', esc(d.street2)));
      if (d.landmark) addrItems.push(fieldRow(ICONS.landmark, 'علامة مميزة (Landmark)', esc(d.landmark)));
      addressBodyHtml = `<div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">${addrItems.join('')}</div>`;
    } else {
      addressBodyHtml = fieldRow(
        ICONS.pin,
        'العنوان المسجل',
        `<span class="text-stone-700 font-medium">${esc(o.customerAddress || 'استلام من مطحنة أبو كيان')}</span>`
      );
    }

    const notesBlock = o.notes
      ? `<div class="mt-3 pt-3 border-t border-stone-200/80">${fieldRow(ICONS.note, 'ملاحظات العميل للمطحنة', `<span class="text-[#3d2417] font-medium leading-relaxed">${esc(o.notes)}</span>`)}</div>`
      : '';

    return `
      <div class="grid grid-cols-1 ${opts.layout === 'stacked' ? 'gap-3' : 'lg:grid-cols-12 gap-3.5'}">
        <!-- Customer Card -->
        <div class="${opts.layout === 'stacked' ? '' : 'lg:col-span-4'} bg-[#faf7f2] border border-stone-200 rounded-2xl p-3.5 space-y-2.5">
          <div class="flex items-center gap-1.5 text-[11px] font-extrabold text-[#593624] border-b border-stone-200/80 pb-2">
            ${ICONS.user}
            <span>بيانات العميل</span>
          </div>
          ${fieldRow(ICONS.user, 'اسم العميل', esc(o.customerName || '—'))}
          ${fieldRow(ICONS.phone, 'رقم الهاتف (مصري / دولي)', phoneHtml)}
          ${fieldRow(ICONS.weight, 'إجمالي الوزن المطلوب', `<span class="font-mono tabular-nums">${esc(weightText)}</span>`)}
          ${o.sourcePage ? fieldRow(ICONS.store, 'مصدر الطلب', `<span class="text-stone-700 font-medium">${esc(o.sourcePage)}</span>`) : ''}
        </div>

        <!-- Address Information Card -->
        <div class="${opts.layout === 'stacked' ? '' : 'lg:col-span-5'} bg-[#faf7f2] border border-stone-200 rounded-2xl p-3.5 space-y-2.5">
          <div class="flex items-center justify-between gap-2 border-b border-stone-200/80 pb-2">
            <span class="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-[#593624]">
              ${ICONS.pin}
              <span>معلومات العنوان (Address Information)</span>
            </span>
            ${cObj ? `<span class="inline-flex items-center gap-1 text-[10px] font-bold text-stone-600 shrink-0">${flagHtml}<span class="font-mono">${esc(cObj.iso)}</span></span>` : ''}
          </div>
          ${addressBodyHtml}
        </div>

        <!-- Fulfillment & Payment Card -->
        <div class="${opts.layout === 'stacked' ? '' : 'lg:col-span-3'} bg-[#faf7f2] border border-stone-200 rounded-2xl p-3.5 space-y-2.5">
          <div class="flex items-center gap-1.5 text-[11px] font-extrabold text-[#593624] border-b border-stone-200/80 pb-2">
            ${ICONS.bag}
            <span>التجهيز والدفع</span>
          </div>
          ${fieldRow(ICONS.bag, 'نوع عملية الشراء', esc(ptLabel))}
          ${fieldRow(ICONS.card, 'طريقة الدفع', esc(o.paymentMethod || 'الدفع عند الاستلام'))}
          ${fieldRow(ICONS.truck, 'طريقة الاستلام', esc(o.deliveryType || '—'))}
          ${fieldRow(ICONS.box, 'حجم الكيس للتعبئة', esc(o.packagingPreference || 'حسب اختيار كل صنف'))}
          ${fieldRow(ICONS.gift, 'تغليف الهدايا', esc(giftText))}
        </div>
      </div>
      ${notesBlock}
    `;
  }

  function renderCountryOptions(query, selectedIso, mode) {
    const q = toAscii(String(query || '')).trim().toLowerCase();
    const list = getCountries();
    const matches = list.filter((c) => {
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
      return '<div class="px-3 py-4 text-center text-[11px] text-stone-400">لا توجد دولة مطابقة للبحث</div>';
    }
    const rowHtml = (c) => {
      const sel = c.iso === selectedIso;
      return `<button type="button" data-ap-pick-country="${c.iso}" data-ap-mode="${mode}" class="w-full px-3 py-2 flex items-center justify-between gap-2 text-right text-xs transition-colors ${sel ? 'bg-[#f6ede3] text-[#28170f] font-extrabold' : 'text-stone-700 hover:bg-stone-100'}"><span class="flex items-center gap-2 min-w-0">${getFlagHtml(c, 'w-5 h-3.5')}<span class="truncate">${esc(c.short)}</span><span class="text-[10px] text-stone-400 truncate hidden sm:inline">${esc(c.en || '')}</span></span><span class="font-mono text-[11px] font-bold text-stone-500 shrink-0" dir="ltr">${esc(c.code)}</span></button>`;
    };
    const arabs = matches.filter((c) => c.group === 'arab');
    const world = matches.filter((c) => c.group !== 'arab');
    let html = '';
    if (arabs.length) {
      html += `<div class="px-3 py-1.5 text-[10px] font-bold text-[#8f5c3e] bg-[#faf7f2] sticky top-0 border-b border-stone-100">مصر والدول العربية (${arabs.length})</div>` + arabs.map(rowHtml).join('');
    }
    if (world.length) {
      html += `<div class="px-3 py-1.5 text-[10px] font-bold text-stone-500 bg-[#faf7f2] sticky top-0 border-y border-stone-100">دول العالم (${world.length})</div>` + world.map(rowHtml).join('');
    }
    return html;
  }

  function renderSimpleLocList(options, query, currentValue, pickType, emptyHint) {
    const rawList = Array.isArray(options) ? options : [];
    const q = toAscii(String(query || '')).trim().toLowerCase();
    const matches = q ? rawList.filter((i) => String(i).toLowerCase().includes(q)) : rawList;
    if (!matches.length) {
      return rawList.length
        ? `<div class="px-3 py-3 text-center text-[11px] text-stone-500">لا توجد نتيجة مطابقة لـ «${esc(query)}» — يمكنك الإبقاء على ما كتبته يدوياً</div>`
        : `<div class="px-3 py-3 text-center text-[11px] text-stone-400">${esc(emptyHint || 'اكتب الاسم مباشرة')}</div>`;
    }
    const cur = String(currentValue || '').trim();
    const title = pickType === 'center' ? 'الأحياء والمراكز المتاحة' : 'المناطق / الولايات المتاحة';
    return (
      `<div class="px-3 py-1.5 text-[10px] font-bold text-[#8f5c3e] bg-[#faf7f2] sticky top-0 border-b border-stone-100 flex items-center justify-between"><span>${title}</span><span class="font-mono">${matches.length}</span></div>` +
      matches
        .map((item) => {
          const sel = cur && cur === item;
          return `<button type="button" data-ap-pick-loc="${pickType}" data-ap-val="${esc(item)}" class="w-full px-3 py-2 text-right text-xs transition-colors flex items-center justify-between gap-2 ${sel ? 'bg-[#f6ede3] text-[#28170f] font-extrabold' : 'text-stone-700 hover:bg-stone-100'}"><span class="truncate">${esc(item)}</span>${sel ? '<span class="text-[#8f5c3e] text-[10px] shrink-0">✓</span>' : ''}</button>`;
        })
        .join('')
    );
  }

  function renderGroupedCities(groups, query, currentValue) {
    const rawGroups = Array.isArray(groups) ? groups : [];
    const q = toAscii(String(query || '')).trim().toLowerCase();
    const cur = String(currentValue || '').trim();
    let total = 0;
    const sections = [];
    rawGroups.forEach((grp) => {
      const regName = String(grp.region || '').trim();
      const cities = Array.isArray(grp.cities) ? grp.cities : [];
      const matched = q
        ? regName.toLowerCase().includes(q)
          ? cities
          : cities.filter((ct) => String(ct).toLowerCase().includes(q))
        : cities;
      if (matched.length) {
        total += matched.length;
        sections.push({ region: regName, cities: matched });
      }
    });
    if (!total) {
      return rawGroups.length
        ? `<div class="px-3 py-3 text-center text-[11px] text-stone-500">لا توجد مدينة مطابقة لـ «${esc(query)}» — يمكنك الإبقاء على ما كتبته يدوياً</div>`
        : '<div class="px-3 py-3 text-center text-[11px] text-stone-400">اكتب اسم المدينة أو المنطقة مباشرة</div>';
    }
    const showHeaders = rawGroups.length > 1 || (sections[0] && sections[0].region);
    let html = `<div class="px-3 py-1.5 text-[10px] font-bold text-[#8f5c3e] bg-[#faf7f2] sticky top-0 z-10 border-b border-stone-100 flex items-center justify-between"><span>المدن والمناطق المتاحة</span><span class="font-mono">${total}</span></div>`;
    sections.forEach((sec) => {
      if (showHeaders && sec.region) {
        html += `<div class="px-3 py-1 text-[10px] font-bold text-stone-500 bg-stone-50 border-y border-stone-100 flex items-center justify-between"><span>${esc(sec.region)}</span><span class="font-mono text-[9px] text-stone-400">${sec.cities.length}</span></div>`;
      }
      html += sec.cities
        .map((ct) => {
          const sel = cur && cur === ct;
          return `<button type="button" data-ap-pick-loc="city" data-ap-val="${esc(ct)}" data-ap-region="${esc(sec.region)}" class="w-full px-3 py-2 text-right text-xs transition-colors flex items-center justify-between gap-2 ${sel ? 'bg-[#f6ede3] text-[#28170f] font-extrabold' : 'text-stone-700 hover:bg-stone-100'}"><span class="truncate">${esc(ct)}</span>${sel ? '<span class="text-[#8f5c3e] text-[10px] shrink-0">✓</span>' : ''}</button>`;
        })
        .join('');
    });
    return html;
  }

  function mount(container, options = {}) {
    if (!container) return null;
    const p = options.prefix || 'ap';
    const showStatus = Boolean(options.showStatus);
    const showMillNotes = Boolean(options.showMillNotes);
    const showCustomerIdentity = options.showCustomerIdentity !== false;
    const defaultCountry = getCountries()[0];
    const egRegions = getRegions('EG');
    const changeListeners = [];

    container.innerHTML = `
      <div class="space-y-4" data-ap-root="${p}">
        ${showCustomerIdentity ? `
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label for="${p}-cust-name" class="inline-flex items-center gap-1.5 text-xs font-bold text-stone-700 mb-1">
              ${ICONS.user}<span>اسم العميل <span class="text-rose-600">*</span></span>
            </label>
            <input id="${p}-cust-name" type="text" placeholder="الاسم بالكامل" class="w-full h-11 px-3.5 text-sm bg-white border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8f5c3e]" />
          </div>

          <div class="relative" id="${p}-phone-wrap">
            <div class="flex items-center justify-between mb-1">
              <label for="${p}-cust-phone" class="inline-flex items-center gap-1.5 text-xs font-bold text-stone-700">
                ${ICONS.phone}<span>رقم الهاتف (مصري أو دولي) <span class="text-rose-600">*</span></span>
              </label>
              <span id="${p}-phone-counter" class="text-[11px] font-mono text-stone-400">0/11</span>
            </div>
            <div class="flex items-stretch bg-white border border-stone-300 rounded-xl focus-within:ring-2 focus-within:ring-[#8f5c3e] relative">
              <input id="${p}-cust-phone" type="tel" inputmode="tel" dir="ltr" placeholder="01012345678" class="flex-1 h-11 px-3.5 text-sm font-mono text-left bg-transparent rounded-r-xl focus:outline-none min-w-0" />
              <button id="${p}-phone-country-btn" type="button" dir="ltr" aria-haspopup="listbox" aria-expanded="false" class="h-11 px-3 bg-stone-50 hover:bg-stone-100 border-r border-stone-200 rounded-l-xl inline-flex items-center gap-1.5 text-xs font-bold text-stone-800 shrink-0 transition-colors">
                <span id="${p}-phone-btn-flag" class="inline-flex items-center">${getFlagHtml(defaultCountry, 'w-5 h-3.5')}</span>
                <span id="${p}-phone-btn-code" class="font-mono">${esc(defaultCountry.code)}</span>
                <span class="text-[9px] text-stone-400">▼</span>
              </button>
            </div>
            <div id="${p}-phone-dropdown" class="hidden absolute left-0 right-0 top-[calc(100%+4px)] z-50 bg-white border border-stone-200 rounded-2xl shadow-2xl overflow-hidden">
              <div class="p-2 border-b border-stone-100 bg-stone-50">
                <input id="${p}-phone-search" type="search" placeholder="ابحث باسم الدولة أو الكود (+966)..." class="w-full h-9 px-3 text-xs bg-white border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8f5c3e]" />
              </div>
              <div id="${p}-phone-list" class="max-h-60 overflow-y-auto divide-y divide-stone-50"></div>
            </div>
            <div class="flex items-center justify-between text-[10px] text-stone-400 mt-1 px-0.5 gap-2">
              <span id="${p}-phone-country-label" class="inline-flex items-center gap-1.5 text-stone-600 font-bold truncate">${getFlagHtml(defaultCountry, 'w-4 h-3')}<span>${esc(defaultCountry.short)} (${esc(defaultCountry.code)})</span></span>
              <span class="shrink-0">198 دولة · مصري ودولي</span>
            </div>
          </div>
        </div>
        ` : ''}

        <!-- Structured Collapsible Address Information Card -->
        <div class="bg-white border border-stone-200 rounded-2xl">
          <button type="button" id="${p}-address-toggle" class="w-full px-4 py-3 flex items-center justify-between text-right bg-stone-50/70 hover:bg-stone-100/70 rounded-t-2xl transition-colors">
            <span class="inline-flex items-center gap-2 text-xs font-extrabold text-stone-800">
              ${ICONS.pin}
              <span>معلومات العنوان (Address Information)</span>
            </span>
            <span id="${p}-address-chevron" class="text-stone-400 text-xs">▲</span>
          </button>

          <div id="${p}-address-body" class="p-4 space-y-3 border-t border-stone-200">
            <div id="${p}-loc-summary" class="flex items-center justify-between gap-2 bg-[#faf7f2] border border-stone-200/80 rounded-xl px-3 py-1.5 text-[10px] text-stone-600"></div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <!-- Country -->
              <div class="relative" id="${p}-addr-country-wrap">
                <label for="${p}-addr-country-btn" class="inline-flex items-center gap-1 text-[11px] font-bold text-stone-600 mb-1">
                  ${ICONS.globe}<span>الدولة (Country) <span class="text-rose-500">*</span></span>
                </label>
                <button id="${p}-addr-country-btn" type="button" aria-haspopup="listbox" aria-expanded="false" class="w-full h-10 px-3 text-xs font-bold bg-[#faf7f2] hover:bg-stone-100 border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8f5c3e] flex items-center justify-between gap-2 text-right transition-colors">
                  <span class="flex items-center gap-2 min-w-0">
                    <span id="${p}-addr-btn-flag" class="inline-flex items-center">${getFlagHtml(defaultCountry, 'w-5 h-3.5')}</span>
                    <span id="${p}-addr-btn-name" class="truncate">${esc(defaultCountry.name)}</span>
                  </span>
                  <span class="text-[9px] text-stone-400 shrink-0">▼</span>
                </button>
                <div id="${p}-addr-dropdown" class="hidden absolute right-0 top-[calc(100%+4px)] w-72 sm:w-80 max-w-[calc(100vw-3rem)] z-50 bg-white border border-stone-200 rounded-2xl shadow-2xl overflow-hidden">
                  <div class="p-2 border-b border-stone-100 bg-stone-50">
                    <input id="${p}-addr-search" type="search" placeholder="ابحث عن الدولة بالعربي أو الإنجليزي..." class="w-full h-9 px-3 text-xs bg-white border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8f5c3e]" />
                  </div>
                  <div id="${p}-addr-list" class="max-h-60 overflow-y-auto divide-y divide-stone-50"></div>
                </div>
              </div>

              <!-- Governorate / Region -->
              <div class="relative" id="${p}-region-wrap">
                <div class="flex items-center justify-between gap-1 mb-1">
                  <label for="${p}-gov-select" class="inline-flex items-center gap-1 text-[11px] font-bold text-stone-600">
                    ${ICONS.map}<span>المحافظة / الولاية (Governorate)</span>
                  </label>
                  <span id="${p}-region-count" class="hidden text-[10px] font-bold text-[#8f5c3e] shrink-0"></span>
                </div>
                <select id="${p}-gov-select" class="w-full h-10 px-3 text-xs font-bold bg-[#faf7f2] border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8f5c3e]">
                  <option value="">اختر المحافظة (27 محافظة)...</option>
                  ${egRegions.map((g) => `<option value="${esc(g)}">${esc(g)}</option>`).join('')}
                </select>
                <div id="${p}-region-input-wrap" class="hidden relative">
                  <input id="${p}-region-input" type="text" autocomplete="off" placeholder="اختر أو اكتب الولاية / الإمارة..." class="w-full h-10 pr-3 pl-14 text-xs bg-[#faf7f2] border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8f5c3e]" />
                  <button id="${p}-region-clear" type="button" aria-label="مسح" class="hidden absolute left-7 top-0 bottom-0 w-6 flex items-center justify-center text-xs text-stone-400 hover:text-stone-700">×</button>
                  <button id="${p}-region-toggle" type="button" aria-label="عرض" class="absolute left-0 top-0 bottom-0 w-7 flex items-center justify-center text-[10px] text-stone-500 hover:text-stone-800">▼</button>
                  <div id="${p}-region-dropdown" class="hidden absolute left-0 top-[calc(100%+4px)] w-64 sm:w-72 max-w-[calc(100vw-3rem)] z-50 bg-white border border-stone-200 rounded-2xl shadow-2xl overflow-hidden">
                    <div id="${p}-region-list" class="max-h-60 overflow-y-auto divide-y divide-stone-50"></div>
                  </div>
                </div>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <!-- City -->
              <div class="relative" id="${p}-city-wrap">
                <div class="flex items-center justify-between gap-1 mb-1">
                  <label for="${p}-city-input" class="inline-flex items-center gap-1 text-[11px] font-bold text-stone-600">
                    ${ICONS.city}<span>المدينة / المنطقة (City)</span>
                  </label>
                  <span id="${p}-city-count" class="text-[10px] font-bold text-[#8f5c3e] shrink-0"></span>
                </div>
                <div class="relative">
                  <input id="${p}-city-input" type="text" autocomplete="off" placeholder="اختر أو اكتب المدينة..." class="w-full h-10 pr-3 pl-14 text-xs bg-[#faf7f2] border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8f5c3e]" />
                  <button id="${p}-city-clear" type="button" aria-label="مسح" class="hidden absolute left-7 top-0 bottom-0 w-6 flex items-center justify-center text-xs text-stone-400 hover:text-stone-700">×</button>
                  <button id="${p}-city-toggle" type="button" aria-label="عرض" class="absolute left-0 top-0 bottom-0 w-7 flex items-center justify-center text-[10px] text-stone-500 hover:text-stone-800">▼</button>
                </div>
                <div id="${p}-city-dropdown" class="hidden absolute right-0 top-[calc(100%+4px)] w-64 sm:w-72 max-w-[calc(100vw-3rem)] z-50 bg-white border border-stone-200 rounded-2xl shadow-2xl overflow-hidden">
                  <div id="${p}-city-list" class="max-h-60 overflow-y-auto divide-y divide-stone-50"></div>
                </div>
              </div>

              <!-- Center / District -->
              <div class="relative" id="${p}-center-wrap">
                <div class="flex items-center justify-between gap-1 mb-1">
                  <label for="${p}-center-input" class="inline-flex items-center gap-1 text-[11px] font-bold text-stone-600">
                    ${ICONS.layers}<span>المركز / الحي (Center)</span>
                  </label>
                  <span id="${p}-center-count" class="text-[10px] font-bold text-[#8f5c3e] shrink-0"></span>
                </div>
                <div class="relative">
                  <input id="${p}-center-input" type="text" autocomplete="off" placeholder="اختر أو اكتب الحي / المركز..." class="w-full h-10 pr-3 pl-14 text-xs bg-[#faf7f2] border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8f5c3e]" />
                  <button id="${p}-center-clear" type="button" aria-label="مسح" class="hidden absolute left-7 top-0 bottom-0 w-6 flex items-center justify-center text-xs text-stone-400 hover:text-stone-700">×</button>
                  <button id="${p}-center-toggle" type="button" aria-label="عرض" class="absolute left-0 top-0 bottom-0 w-7 flex items-center justify-center text-[10px] text-stone-500 hover:text-stone-800">▼</button>
                </div>
                <div id="${p}-center-dropdown" class="hidden absolute left-0 top-[calc(100%+4px)] w-72 max-w-[calc(100vw-3rem)] z-50 bg-white border border-stone-200 rounded-2xl shadow-2xl overflow-hidden">
                  <div id="${p}-center-list" class="max-h-60 overflow-y-auto divide-y divide-stone-50"></div>
                </div>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label for="${p}-street" class="inline-flex items-center gap-1 text-[11px] font-bold text-stone-600 mb-1">
                  ${ICONS.road}<span>الشارع (Street)</span>
                </label>
                <input id="${p}-street" type="text" placeholder="اسم الشارع..." class="w-full h-10 px-3 text-xs bg-[#faf7f2] border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8f5c3e]" />
              </div>
              <div>
                <label for="${p}-street2" class="inline-flex items-center gap-1 text-[11px] font-bold text-stone-600 mb-1">
                  ${ICONS.home}<span>العنوان التفصيلي (Street 2)</span>
                </label>
                <input id="${p}-street2" type="text" placeholder="عمارة / دور / شقة (اختياري)..." class="w-full h-10 px-3 text-xs bg-[#faf7f2] border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8f5c3e]" />
              </div>
            </div>

            <div>
              <label for="${p}-landmark" class="inline-flex items-center gap-1 text-[11px] font-bold text-stone-600 mb-1">
                ${ICONS.landmark}<span>علامة مميزة (Landmark)</span>
              </label>
              <input id="${p}-landmark" type="text" placeholder="بجوار مسجد / أمام صيدلية / كمبوند (اختياري)..." class="w-full h-10 px-3 text-xs bg-[#faf7f2] border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8f5c3e]" />
            </div>

            <div id="${p}-addr-preview" class="hidden text-[11px] bg-[#faf7f2] border border-[#d8b590]/60 rounded-xl px-3 py-2 text-[#3d2417] flex items-center gap-1.5 flex-wrap leading-relaxed"></div>
          </div>
        </div>

        <!-- Fulfillment, Payment & Packaging -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label for="${p}-purchase-type" class="inline-flex items-center gap-1.5 text-xs font-bold text-stone-700 mb-1">
              ${ICONS.bag}<span>نوع عملية الشراء</span>
            </label>
            <select id="${p}-purchase-type" class="w-full h-11 px-3 text-xs font-bold bg-white border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8f5c3e]">
              ${PURCHASE_TYPES.map((pt) => `<option value="${esc(pt.value)}">${esc(pt.label)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label for="${p}-payment-method" class="inline-flex items-center gap-1.5 text-xs font-bold text-stone-700 mb-1">
              ${ICONS.card}<span>طريقة الدفع</span>
            </label>
            <select id="${p}-payment-method" class="w-full h-11 px-3 text-xs font-bold bg-white border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8f5c3e]">
              ${PAYMENT_METHODS.map((pm) => `<option value="${esc(pm)}">${esc(pm)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label for="${p}-delivery-type" class="inline-flex items-center gap-1.5 text-xs font-bold text-stone-700 mb-1">
              ${ICONS.truck}<span>طريقة الاستلام</span>
            </label>
            <select id="${p}-delivery-type" class="w-full h-11 px-3 text-xs font-bold bg-white border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8f5c3e]">
              ${DELIVERY_TYPES.map((dt) => `<option value="${esc(dt)}">${esc(dt)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label for="${p}-packaging-pref" class="inline-flex items-center gap-1.5 text-xs font-bold text-stone-700 mb-1">
              ${ICONS.box}<span>حجم الكيس للتعبئة</span>
            </label>
            <select id="${p}-packaging-pref" class="w-full h-11 px-3 text-xs font-bold bg-white border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8f5c3e]">
              ${PACKAGING_OPTIONS.map((pk) => `<option value="${esc(pk.value)}">${esc(pk.label)}</option>`).join('')}
            </select>
          </div>
        </div>

        ${showStatus ? `
        <div>
          <label for="${p}-status" class="inline-flex items-center gap-1.5 text-xs font-bold text-stone-700 mb-1">
            ${ICONS.flame}<span>حالة الطلب بالمطحنة</span>
          </label>
          <select id="${p}-status" class="w-full h-11 px-3 text-xs font-bold bg-[#f6ede3] border border-[#b67d46] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8f5c3e]">
            ${STATUSES.map((st) => `<option value="${esc(st)}">${esc(st)}</option>`).join('')}
          </select>
        </div>
        ` : ''}

        <!-- Notes -->
        <div>
          <label for="${p}-notes" class="inline-flex items-center gap-1.5 text-xs font-bold text-stone-700 mb-1">
            ${ICONS.note}<span>ملاحظات العميل للمطحنة (اختياري)</span>
          </label>
          <textarea id="${p}-notes" rows="2" placeholder="مثال: زيادة الحبهان، درجة تحميص مخصصة، أو تقسيم الطلب إلى أرباع..." class="w-full p-3 text-xs bg-white border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8f5c3e]"></textarea>
        </div>

        ${showMillNotes ? `
        <div>
          <label for="${p}-mill-notes" class="inline-flex items-center gap-1.5 text-xs font-bold text-[#593624] mb-1">
            ${ICONS.flame}<span>ملاحظة إدارة المطحنة للعميل (تظهر في صفحة المتابعة)</span>
          </label>
          <textarea id="${p}-mill-notes" rows="2" placeholder="تحديث مباشر يظهر للعميل في صفحة متابعة الطلب..." class="w-full p-3 text-xs bg-[#faf7f2] border border-[#d8b590] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8f5c3e]"></textarea>
        </div>
        ` : ''}

        <!-- Gift Wrap -->
        <label class="flex items-center gap-2.5 text-xs font-bold text-stone-700 cursor-pointer pt-1">
          <input id="${p}-gift-wrap" type="checkbox" class="w-4 h-4 rounded border-stone-300 accent-[#593624]" />
          ${ICONS.gift}
          <span>إضافة تغليف هدايا فاخر (50 ج.م · مجاني للطلبات فوق 1,000 ج.م)</span>
        </label>
      </div>
    `;

    const $ = (id) => container.querySelector(`#${p}-${id}`);

    let phoneIso = defaultCountry.iso;
    let addrIso = defaultCountry.iso;

    const allDropdowns = () =>
      [
        $('phone-dropdown'),
        $('addr-dropdown'),
        $('region-dropdown'),
        $('city-dropdown'),
        $('center-dropdown'),
      ].filter(Boolean);

    function closeAllDropdowns(except) {
      allDropdowns().forEach((el) => {
        if (el !== except) el.classList.add('hidden');
      });
    }

    function updateClearBtns() {
      const pairs = [
        ['region-input', 'region-clear'],
        ['city-input', 'city-clear'],
        ['center-input', 'center-clear'],
      ];
      pairs.forEach(([inpId, btnId]) => {
        const inp = $(inpId);
        const btn = $(btnId);
        if (inp && btn) btn.classList.toggle('hidden', !inp.value.trim());
      });
    }

    function getCurrentRegionValue() {
      return addrIso === 'EG' ? $('gov-select').value : $('region-input').value.trim();
    }

    function updateSummaryAndCounts() {
      const c = findCountryByIso(addrIso);
      const stats = getLocationStats(addrIso);
      const reg = getCurrentRegionValue();
      const city = $('city-input').value.trim();
      const regCount = getRegions(addrIso).length;
      const cityCount = getCities(addrIso, reg).length;
      const centerCount = getCenters(addrIso, reg, city).length;

      const sumEl = $('loc-summary');
      if (sumEl) {
        sumEl.innerHTML = `<span class="inline-flex items-center gap-1.5 font-bold text-[#28170f]">${getFlagHtml(c, 'w-4 h-3')}<span>${esc(c.short)}</span></span><span class="text-stone-500">${stats.regions} منطقة · ${stats.cities} مدينة · ${stats.centers} حي</span>`;
      }

      const rcEl = $('region-count');
      if (rcEl) {
        rcEl.textContent = regCount > 0 ? `${regCount} متاح` : '';
        rcEl.classList.toggle('hidden', !(addrIso !== 'EG' && regCount > 0));
      }
      const ccEl = $('city-count');
      if (ccEl) ccEl.textContent = cityCount > 0 ? `${cityCount} متاح` : '';
      const ctrEl = $('center-count');
      if (ctrEl) ctrEl.textContent = centerCount > 0 ? `${centerCount} متاح` : '';
    }

    function updateAddressPreview() {
      const prev = $('addr-preview');
      if (!prev) return;
      const c = findCountryByIso(addrIso);
      const parts = [
        c.short,
        getCurrentRegionValue(),
        $('city-input').value.trim(),
        $('center-input').value.trim(),
        $('street').value.trim(),
        $('street2').value.trim(),
        $('landmark').value.trim(),
      ].filter(Boolean);
      if (parts.length <= 1) {
        prev.classList.add('hidden');
        return;
      }
      prev.classList.remove('hidden');
      prev.innerHTML = `${getFlagHtml(c, 'w-4 h-3')}<span class="font-bold">${esc(parts.join(' — '))}</span>`;
    }

    function syncPhoneUI() {
      if (!showCustomerIdentity) return;
      const c = findCountryByIso(phoneIso);
      $('phone-btn-flag').innerHTML = getFlagHtml(c, 'w-5 h-3.5');
      $('phone-btn-code').textContent = c.code;
      $('phone-country-label').innerHTML = `${getFlagHtml(c, 'w-4 h-3')}<span>${esc(c.short)} (${esc(c.code)})</span>`;
      $('cust-phone').placeholder = c.placeholder || '123456789';
      updatePhoneCounter();
    }

    function updatePhoneCounter() {
      if (!showCustomerIdentity) return;
      const c = findCountryByIso(phoneIso);
      const digits = toAscii($('cust-phone').value).replace(/\D/g, '');
      const maxLen = c.max || 12;
      $('phone-counter').textContent = `${digits.length}/${maxLen}`;
    }

    function setAddrCountry(iso, clearFields = false) {
      addrIso = findCountryByIso(iso).iso;
      const c = findCountryByIso(addrIso);
      $('addr-btn-flag').innerHTML = getFlagHtml(c, 'w-5 h-3.5');
      $('addr-btn-name').textContent = c.name || c.short;

      const isEG = addrIso === 'EG';
      $('gov-select').classList.toggle('hidden', !isEG);
      $('region-input-wrap').classList.toggle('hidden', isEG);

      if (clearFields) {
        $('gov-select').value = '';
        $('region-input').value = '';
        $('city-input').value = '';
        $('center-input').value = '';
      }
      updateClearBtns();
      updateSummaryAndCounts();
      updateAddressPreview();
    }

    function refreshRegionList(query = '') {
      const list = $('region-list');
      if (list) list.innerHTML = renderSimpleLocList(getRegions(addrIso), query, $('region-input').value, 'region', 'اكتب اسم المنطقة أو الولاية');
    }
    function refreshCityList(query = '') {
      const list = $('city-list');
      if (list) list.innerHTML = renderGroupedCities(getGroupedCities(addrIso, getCurrentRegionValue()), query, $('city-input').value);
    }
    function refreshCenterList(query = '') {
      const list = $('center-list');
      if (list) list.innerHTML = renderSimpleLocList(getCenters(addrIso, getCurrentRegionValue(), $('city-input').value.trim()), query, $('center-input').value, 'center', 'اكتب اسم الحي أو المركز');
    }

    // Collapsible toggle
    $('address-toggle').addEventListener('click', () => {
      const hidden = $('address-body').classList.toggle('hidden');
      $('address-chevron').textContent = hidden ? '▼' : '▲';
    });

    // Phone country picker
    if (showCustomerIdentity) {
      $('phone-country-btn').addEventListener('click', () => {
        const dd = $('phone-dropdown');
        const opening = dd.classList.contains('hidden');
        closeAllDropdowns(dd);
        dd.classList.toggle('hidden', !opening);
        if (opening) {
          $('phone-search').value = '';
          $('phone-list').innerHTML = renderCountryOptions('', phoneIso, 'phone');
          setTimeout(() => $('phone-search').focus(), 20);
        }
      });
      $('phone-search').addEventListener('input', (e) => {
        $('phone-list').innerHTML = renderCountryOptions(e.target.value, phoneIso, 'phone');
      });
      $('phone-list').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-ap-pick-country]');
        if (!btn) return;
        phoneIso = btn.dataset.apPickCountry;
        syncPhoneUI();
        closeAllDropdowns();
      });
      $('cust-phone').addEventListener('input', () => {
        const raw = toAscii($('cust-phone').value);
        if (raw.trim().startsWith('+')) {
          const hit = findCountryByPhone(raw);
          if (hit && hit.country && hit.country.iso !== phoneIso) {
            phoneIso = hit.country.iso;
            syncPhoneUI();
          }
        }
        updatePhoneCounter();
      });
    }

    // Address country picker
    $('addr-country-btn').addEventListener('click', () => {
      const dd = $('addr-dropdown');
      const opening = dd.classList.contains('hidden');
      closeAllDropdowns(dd);
      dd.classList.toggle('hidden', !opening);
      if (opening) {
        $('addr-search').value = '';
        $('addr-list').innerHTML = renderCountryOptions('', addrIso, 'addr');
        setTimeout(() => $('addr-search').focus(), 20);
      }
    });
    $('addr-search').addEventListener('input', (e) => {
      $('addr-list').innerHTML = renderCountryOptions(e.target.value, addrIso, 'addr');
    });
    $('addr-list').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-ap-pick-country]');
      if (!btn) return;
      const picked = btn.dataset.apPickCountry;
      setAddrCountry(picked, true);
      if (showCustomerIdentity) {
        phoneIso = picked;
        syncPhoneUI();
      }
      closeAllDropdowns();
    });

    // EG Governorate change
    $('gov-select').addEventListener('change', () => {
      $('city-input').value = '';
      $('center-input').value = '';
      updateClearBtns();
      updateSummaryAndCounts();
      updateAddressPreview();
    });

    // Region popover
    const openRegionDD = () => {
      const dd = $('region-dropdown');
      closeAllDropdowns(dd);
      refreshRegionList('');
      dd.classList.remove('hidden');
    };
    $('region-input').addEventListener('focus', openRegionDD);
    $('region-input').addEventListener('click', openRegionDD);
    $('region-input').addEventListener('input', (e) => {
      refreshRegionList(e.target.value);
      updateClearBtns();
      updateSummaryAndCounts();
      updateAddressPreview();
    });
    $('region-toggle').addEventListener('click', () => {
      const dd = $('region-dropdown');
      if (dd.classList.contains('hidden')) openRegionDD();
      else dd.classList.add('hidden');
    });
    $('region-clear').addEventListener('click', () => {
      $('region-input').value = '';
      $('city-input').value = '';
      $('center-input').value = '';
      updateClearBtns();
      updateSummaryAndCounts();
      updateAddressPreview();
      openRegionDD();
    });
    $('region-list').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-ap-pick-loc="region"]');
      if (!btn) return;
      $('region-input').value = btn.dataset.apVal;
      $('city-input').value = '';
      $('center-input').value = '';
      closeAllDropdowns();
      updateClearBtns();
      updateSummaryAndCounts();
      updateAddressPreview();
    });

    // City popover (grouped + smart auto-fill region)
    const openCityDD = () => {
      const dd = $('city-dropdown');
      closeAllDropdowns(dd);
      refreshCityList('');
      dd.classList.remove('hidden');
    };
    $('city-input').addEventListener('focus', openCityDD);
    $('city-input').addEventListener('click', openCityDD);
    $('city-input').addEventListener('input', (e) => {
      refreshCityList(e.target.value);
      updateClearBtns();
      updateSummaryAndCounts();
      updateAddressPreview();
    });
    $('city-toggle').addEventListener('click', () => {
      const dd = $('city-dropdown');
      if (dd.classList.contains('hidden')) openCityDD();
      else dd.classList.add('hidden');
    });
    $('city-clear').addEventListener('click', () => {
      $('city-input').value = '';
      $('center-input').value = '';
      updateClearBtns();
      updateSummaryAndCounts();
      updateAddressPreview();
      openCityDD();
    });
    $('city-list').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-ap-pick-loc="city"]');
      if (!btn) return;
      const pickedCity = btn.dataset.apVal;
      const pickedRegion = btn.dataset.apRegion || findRegionForCity(addrIso, pickedCity);
      $('city-input').value = pickedCity;
      if (pickedRegion && !getCurrentRegionValue()) {
        if (addrIso === 'EG') $('gov-select').value = pickedRegion;
        else $('region-input').value = pickedRegion;
      }
      $('center-input').value = '';
      closeAllDropdowns();
      updateClearBtns();
      updateSummaryAndCounts();
      updateAddressPreview();
    });

    // Center popover
    const openCenterDD = () => {
      const dd = $('center-dropdown');
      closeAllDropdowns(dd);
      refreshCenterList('');
      dd.classList.remove('hidden');
    };
    $('center-input').addEventListener('focus', openCenterDD);
    $('center-input').addEventListener('click', openCenterDD);
    $('center-input').addEventListener('input', (e) => {
      refreshCenterList(e.target.value);
      updateClearBtns();
      updateAddressPreview();
    });
    $('center-toggle').addEventListener('click', () => {
      const dd = $('center-dropdown');
      if (dd.classList.contains('hidden')) openCenterDD();
      else dd.classList.add('hidden');
    });
    $('center-clear').addEventListener('click', () => {
      $('center-input').value = '';
      updateClearBtns();
      updateAddressPreview();
      openCenterDD();
    });
    $('center-list').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-ap-pick-loc="center"]');
      if (!btn) return;
      $('center-input').value = btn.dataset.apVal;
      closeAllDropdowns();
      updateClearBtns();
      updateAddressPreview();
    });

    ['street', 'street2', 'landmark'].forEach((id) => {
      $(id).addEventListener('input', updateAddressPreview);
    });

    // Notify listeners for pricing recalc
    ['purchase-type', 'gift-wrap'].forEach((id) => {
      $(id).addEventListener('change', () => {
        changeListeners.forEach((fn) => fn(getValues()));
      });
    });

    // Close dropdowns on outside click inside container/document
    document.addEventListener('click', (e) => {
      if (!container.contains(e.target)) {
        closeAllDropdowns();
      } else {
        const insideWrap = e.target.closest(`#${p}-phone-wrap, #${p}-addr-country-wrap, #${p}-region-wrap, #${p}-city-wrap, #${p}-center-wrap`);
        if (!insideWrap) closeAllDropdowns();
      }
    });

    function ensureSelectValue(sel, val) {
      if (!sel) return;
      const str = String(val || '').trim();
      if (!str) return;
      if (!Array.from(sel.options).some((opt) => opt.value === str)) {
        const opt = document.createElement('option');
        opt.value = str;
        opt.textContent = str;
        sel.appendChild(opt);
      }
      sel.value = str;
    }

    function setOrder(order) {
      const o = order || {};
      const d = o.addressDetails && typeof o.addressDetails === 'object' ? o.addressDetails : {};
      const cObj = resolveOrderCountry(o) || defaultCountry;

      if (showCustomerIdentity) {
        $('cust-name').value = o.customerName || '';
        const phoneStr = String(o.customerPhone || '');
        const hit = findCountryByPhone(phoneStr);
        phoneIso = (hit && hit.country && hit.country.iso) || cObj.iso || 'EG';
        $('cust-phone').value = phoneStr;
        syncPhoneUI();
      }

      setAddrCountry(d.countryCode || cObj.iso || 'EG', true);

      const govVal = d.governorate || '';
      if (addrIso === 'EG') {
        if (govVal) ensureSelectValue($('gov-select'), govVal);
      } else {
        $('region-input').value = govVal;
      }

      $('city-input').value = d.city || '';
      $('center-input').value = d.center || '';
      $('street').value = d.street || (!Object.keys(d).length ? o.customerAddress || '' : '');
      $('street2').value = d.street2 || '';
      $('landmark').value = d.landmark || '';

      const ptVal = o.purchaseType === 'شراء' ? 'شراء شخصي / منزلي' : (o.purchaseType || 'شراء شخصي / منزلي');
      ensureSelectValue($('purchase-type'), ptVal);
      ensureSelectValue($('payment-method'), o.paymentMethod || 'الدفع عند الاستلام');
      ensureSelectValue($('delivery-type'), o.deliveryType || 'توصيل للمنزل (دليفري)');
      ensureSelectValue($('packaging-pref'), o.packagingPreference || 'تقسيم حسب اختيار كل صنف');
      $('notes').value = o.notes || '';
      $('gift-wrap').checked = Boolean(o.giftWrap);

      if (showStatus) ensureSelectValue($('status'), o.status || 'جديد في الانتظار');
      if (showMillNotes) $('mill-notes').value = o.millNotes || '';

      updateClearBtns();
      updateSummaryAndCounts();
      updateAddressPreview();
    }

    function getValues() {
      const c = findCountryByIso(addrIso);
      const gov = getCurrentRegionValue();
      const city = $('city-input').value.trim();
      const center = $('center-input').value.trim();
      const street = $('street').value.trim();
      const street2 = $('street2').value.trim();
      const landmark = $('landmark').value.trim();

      const addressDetails = { country: c.short, countryCode: c.iso };
      if (gov) addressDetails.governorate = gov;
      if (city) addressDetails.city = city;
      if (center) addressDetails.center = center;
      if (street) addressDetails.street = street;
      if (street2) addressDetails.street2 = street2;
      if (landmark) addressDetails.landmark = landmark;

      const fullParts = [c.short, gov, city, center, street, street2, landmark].filter(Boolean);
      const out = {
        deliveryType: $('delivery-type').value,
        purchaseType: $('purchase-type').value,
        paymentMethod: $('payment-method').value,
        packagingPreference: $('packaging-pref').value,
        customerAddress: fullParts.join(' — '),
        addressDetails,
        notes: $('notes').value.trim(),
        giftWrap: $('gift-wrap').checked,
      };

      if (showCustomerIdentity) {
        out.customerName = $('cust-name').value.trim();
        let phoneVal = toAscii($('cust-phone').value).trim();
        const pc = findCountryByIso(phoneIso);
        const rawDigits = phoneVal.replace(/\D/g, '');
        if (phoneVal && !phoneVal.startsWith('+') && pc.iso !== 'EG' && rawDigits.length >= 6) {
          phoneVal = `${pc.code}${rawDigits}`;
        }
        out.customerPhone = phoneVal;
      }

      if (showStatus) out.status = $('status').value;
      if (showMillNotes) out.millNotes = $('mill-notes').value.trim();

      return out;
    }

    function validate(opts = {}) {
      const v = getValues();
      if (showCustomerIdentity && opts.requireIdentity !== false) {
        if (!v.customerName || v.customerName.length < 2) {
          return { ok: false, error: 'يرجى إدخال اسم العميل بشكل صحيح (حرفان على الأقل).' };
        }
        const digits = toAscii(v.customerPhone).replace(/\D/g, '');
        if (digits.length < 8) {
          return { ok: false, error: 'يرجى إدخال رقم هاتف صحيح (8 أرقام على الأقل).' };
        }
      }
      if (opts.requireAddress && v.deliveryType.includes('توصيل')) {
        if (!v.addressDetails.governorate || !v.addressDetails.city) {
          return { ok: false, error: 'يرجى تحديد المحافظة / المنطقة والمدينة للتوصيل.' };
        }
      }
      return { ok: true, values: v };
    }

    updateSummaryAndCounts();
    updateAddressPreview();

    return {
      setOrder,
      getValues,
      validate,
      onChange(fn) {
        if (typeof fn === 'function') changeListeners.push(fn);
      },
    };
  }

  function mountPhoneVerify(container, opts = {}) {
    if (!container) return null;
    const p = opts.prefix || 'pv';
    const defCountry = getCountries()[0];
    let iso = defCountry.iso;

    container.innerHTML = `
      <div class="relative" id="${p}-wrap">
        <div class="flex items-center justify-between mb-1.5">
          <label for="${p}-input" class="text-xs font-bold text-stone-800">${esc(opts.label || 'تأكيد رقم الهاتف المسجل في الطلب (مصري أو دولي) *')}</label>
          <span id="${p}-counter" class="text-[11px] font-mono text-stone-500">0/${defCountry.max || 11}</span>
        </div>
        <div class="flex items-stretch bg-white border-2 border-[#b67d46] rounded-xl focus-within:ring-2 focus-within:ring-[#8f5c3e] relative shadow-sm">
          <input id="${p}-input" type="tel" required inputmode="tel" dir="ltr" placeholder="${esc(defCountry.placeholder || '01012345678')}" class="flex-1 h-11 px-3.5 text-sm font-mono text-left bg-transparent rounded-r-xl focus:outline-none min-w-0" />
          <button id="${p}-btn" type="button" dir="ltr" aria-haspopup="listbox" aria-expanded="false" class="h-11 px-3 bg-stone-50 hover:bg-stone-100 border-r border-stone-200 rounded-l-xl inline-flex items-center gap-1.5 text-xs font-bold text-stone-800 shrink-0 transition-colors">
            <span id="${p}-flag" class="inline-flex items-center">${getFlagHtml(defCountry, 'w-5 h-3.5')}</span>
            <span id="${p}-code" class="font-mono">${esc(defCountry.code)}</span>
            <span class="text-[9px] text-stone-400">▼</span>
          </button>
        </div>
        <div id="${p}-dd" class="hidden absolute left-0 right-0 bottom-[calc(100%+4px)] z-50 bg-white border border-stone-200 rounded-2xl shadow-2xl overflow-hidden">
          <div class="p-2 border-b border-stone-100 bg-stone-50">
            <input id="${p}-search" type="search" placeholder="ابحث باسم الدولة أو الكود (+966)..." class="w-full h-9 px-3 text-xs bg-white border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8f5c3e]" />
          </div>
          <div id="${p}-list" class="max-h-56 overflow-y-auto divide-y divide-stone-50"></div>
        </div>
        <div class="flex items-center justify-between text-[10px] text-stone-500 mt-1.5 px-0.5 gap-2">
          <span id="${p}-label" class="inline-flex items-center gap-1.5 font-bold text-stone-700 truncate">${getFlagHtml(defCountry, 'w-4 h-3')}<span>${esc(defCountry.short)} (${esc(defCountry.code)})</span></span>
          <span class="shrink-0">يدعم الإدخال التلقائي (+966، +1، 010)</span>
        </div>
        ${opts.hint !== false ? `<p class="text-[11px] text-[#593624] mt-1.5">لحماية طلبك، اختر الدولة وأدخل نفس رقم الهاتف المسجل عند إنشاء الطلب لاعتماد التعديل.</p>` : ''}
      </div>
    `;

    const $ = (id) => container.querySelector(`#${p}-${id}`);

    function syncUI() {
      const c = findCountryByIso(iso);
      $('flag').innerHTML = getFlagHtml(c, 'w-5 h-3.5');
      $('code').textContent = c.code;
      $('label').innerHTML = `${getFlagHtml(c, 'w-4 h-3')}<span>${esc(c.short)} (${esc(c.code)})</span>`;
      $('input').placeholder = c.placeholder || '123456789';
      updateCounter();
    }

    function updateCounter() {
      const c = findCountryByIso(iso);
      const digits = toAscii($('input').value).replace(/\D/g, '');
      $('counter').textContent = `${digits.length}/${c.max || 12}`;
    }

    $('btn').addEventListener('click', () => {
      const dd = $('dd');
      const opening = dd.classList.contains('hidden');
      dd.classList.toggle('hidden', !opening);
      if (opening) {
        $('search').value = '';
        $('list').innerHTML = renderCountryOptions('', iso, 'pv');
        setTimeout(() => $('search').focus(), 20);
      }
    });
    $('search').addEventListener('input', (e) => {
      $('list').innerHTML = renderCountryOptions(e.target.value, iso, 'pv');
    });
    $('list').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-ap-pick-country]');
      if (!btn) return;
      iso = btn.dataset.apPickCountry;
      syncUI();
      $('dd').classList.add('hidden');
    });
    $('input').addEventListener('input', () => {
      const raw = toAscii($('input').value);
      if (raw.trim().startsWith('+')) {
        const hit = findCountryByPhone(raw);
        if (hit && hit.country && hit.country.iso !== iso) {
          iso = hit.country.iso;
          syncUI();
        }
      }
      updateCounter();
    });
    document.addEventListener('click', (e) => {
      if (!container.contains(e.target)) $('dd').classList.add('hidden');
    });

    return {
      setPhone(val) {
        const s = String(val || '');
        const hit = findCountryByPhone(s);
        if (hit && hit.country) iso = hit.country.iso;
        $('input').value = s.includes('محمي') ? '' : s;
        syncUI();
      },
      getPhone() {
        let val = toAscii($('input').value).trim();
        const c = findCountryByIso(iso);
        const digits = val.replace(/\D/g, '');
        if (val && !val.startsWith('+') && c.iso !== 'EG' && digits.length >= 6) {
          val = `${c.code}${digits}`;
        }
        return val;
      },
    };
  }

  const CATEGORY_LABELS = {
    turkish: 'تركي ومحوج',
    specialty: 'عالمي ومختص',
    espresso: 'إسبريسو',
    flavored: 'فرنساوي وعربي',
  };

  function categoryLabel(cat, fallbackSource) {
    const k = String(cat || '').trim().toLowerCase();
    if (CATEGORY_LABELS[k]) return CATEGORY_LABELS[k];
    return fallbackSource || 'الرئيسية';
  }

  function renderTrackingSummaryHTML(order, opts = {}) {
    const o = order || {};
    const d = o.addressDetails && typeof o.addressDetails === 'object' ? o.addressDetails : {};
    const cObj = resolveOrderCountry(o);
    const flagHtml = cObj ? getFlagHtml(cObj, 'w-4 h-3') : '';
    const phoneRaw = o.customerPhone || '—';
    const isProtected = Boolean(o.statusOnly) || String(phoneRaw).includes('محمي');
    const phoneLine = isProtected
      ? `<p class="text-[11px] text-stone-500 mt-1">محمي للخصوصية</p>`
      : `<p class="mt-1 inline-flex items-center gap-1.5 flex-wrap text-xs" dir="ltr">${flagHtml}${opts.clickablePhone ? `<a href="tel:${esc(phoneRaw)}" class="font-mono font-bold text-[#593624] hover:underline">${esc(phoneRaw)}</a>` : `<span class="font-mono font-bold text-stone-700">${esc(phoneRaw)}</span>`}</p>`;

    const shortAddrParts = [d.governorate, d.city, d.center].filter(Boolean);
    const addrSub = isProtected
      ? 'محفوظ لدى المطحنة'
      : (shortAddrParts.length ? shortAddrParts.join(' — ') : (o.customerAddress || 'محفوظ لدى المطحنة'));

    const ptLabel = o.purchaseType === 'شراء' ? 'شراء' : (o.purchaseType || 'شراء شخصي / منزلي');
    const payLine = isProtected ? 'الدفع: مسجل بالطلب' : `الدفع: ${o.paymentMethod || 'الدفع عند الاستلام'}`;
    const srcLine = `المصدر: ${o.sourcePage || 'متجر بن أبو كيان'}`;

    const totalGrams = Number(o.totalGrams) || (o.items || []).reduce((s, i) => s + (Number(i.weight) || 250) * (Number(i.qty) || 1), 0);
    const weightText = totalGrams >= 1000
      ? `${(totalGrams / 1000).toFixed(totalGrams % 1000 === 0 ? 0 : 2)} كجم`
      : `${totalGrams} جم`;
    const packLine = `التغليف: ${o.giftWrap ? 'هدايا فاخرة' : 'قياسي'}`;
    const bagLine = o.packagingPreference ? o.packagingPreference : (o.deliveryType || 'استلام / توصيل');

    const hasFullDetails = !isProtected && (
      Object.keys(d).length > 0 ||
      Boolean(o.customerAddress) ||
      Boolean(o.notes)
    );

    const detailsToggle = hasFullDetails
      ? `
        <details class="group mt-3 border border-stone-200 rounded-2xl bg-white overflow-hidden">
          <summary class="cursor-pointer select-none px-4 py-3 flex items-center justify-between gap-2 text-xs font-bold text-[#593624] hover:bg-[#faf7f2] transition-colors list-none">
            <span class="inline-flex items-center gap-2">
              ${ICONS.pin}
              <span>عرض تفاصيل العنوان الكاملة والأيقونات</span>
              ${cObj ? `<span class="inline-flex items-center gap-1 text-[10px] font-bold text-stone-500">${flagHtml}<span>${esc(cObj.short)}</span></span>` : ''}
            </span>
            <span class="text-[10px] text-stone-400 transition-transform group-open:rotate-180">▼</span>
          </summary>
          <div class="p-4 pt-2 border-t border-stone-100 space-y-3">
            ${renderOrderDetailsHTML(o, opts)}
          </div>
        </details>`
      : '';

    return `
      <div class="bg-[#faf7f2] border border-stone-200 rounded-2xl p-5 sm:p-6 grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 items-start">
        <!-- 1. Recipient Info -->
        <div class="space-y-1 text-right">
          <p class="text-[11px] font-bold text-stone-500">بيانات المستلم</p>
          <p class="text-sm sm:text-[15px] font-extrabold text-stone-900">${esc(o.customerName || 'عميل بن أبو كيان')}</p>
          ${phoneLine}
          <p class="text-[11px] text-stone-500 leading-relaxed pt-0.5">${esc(addrSub)}</p>
        </div>

        <!-- 2. Purchase Type & Payment -->
        <div class="space-y-1 text-right md:border-r md:border-stone-200/80 md:pr-6">
          <p class="text-[11px] font-bold text-stone-500">نوع الشراء والدفع</p>
          <p class="text-sm sm:text-[15px] font-extrabold text-stone-900">${esc(ptLabel)}</p>
          <p class="text-[11px] text-stone-600">${esc(payLine)}</p>
          <p class="text-[11px] text-stone-500">${esc(srcLine)}</p>
        </div>

        <!-- 3. Requested Specs -->
        <div class="space-y-1 text-right md:border-r md:border-stone-200/80 md:pr-6">
          <p class="text-[11px] font-bold text-stone-500">المواصفات المطلوبة</p>
          <p class="text-sm sm:text-[15px] font-extrabold text-stone-900">${totalGrams > 0 ? `الوزن الكلي: ${esc(weightText)}` : esc(bagLine)}</p>
          <p class="text-[11px] text-stone-600">${esc(packLine)}</p>
          ${totalGrams > 0 ? `<p class="text-[11px] text-stone-500">${esc(bagLine)}</p>` : ''}
        </div>
      </div>
      ${detailsToggle}
    `;
  }

  window.AbuKayanAddressPicker = {
    ICONS,
    STATUSES,
    PURCHASE_TYPES,
    PAYMENT_METHODS,
    DELIVERY_TYPES,
    PACKAGING_OPTIONS,
    resolveOrderCountry,
    categoryLabel,
    renderOrderDetailsHTML,
    renderTrackingSummaryHTML,
    mount,
    mountPhoneVerify,
  };
})();
