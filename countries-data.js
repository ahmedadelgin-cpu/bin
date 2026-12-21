(function () {
  function isoToEmoji(iso) {
    const code = String(iso || '').toUpperCase();
    if (!/^[A-Z]{2}$/.test(code)) return '🌐';
    return String.fromCodePoint(
      0x1f1e6 + (code.charCodeAt(0) - 65),
      0x1f1e6 + (code.charCodeAt(1) - 65)
    );
  }

  // [iso, code, arabicName, englishName, group, placeholder, min, max]
  // 22 Arab countries (Egypt first), followed by global countries sorted alphabetically by Arabic name
  const RAW_COUNTRIES = [
    // === مصر والدول العربية (22) ===
    ['EG', '+20', 'مصر', 'Egypt', 'arab', '01012345678', 10, 11],
    ['SA', '+966', 'السعودية', 'Saudi Arabia', 'arab', '501234567', 9, 10],
    ['AE', '+971', 'الإمارات', 'United Arab Emirates', 'arab', '501234567', 9, 10],
    ['KW', '+965', 'الكويت', 'Kuwait', 'arab', '50123456', 8, 8],
    ['QA', '+974', 'قطر', 'Qatar', 'arab', '50123456', 8, 8],
    ['BH', '+973', 'البحرين', 'Bahrain', 'arab', '39123456', 8, 8],
    ['OM', '+968', 'عُمان', 'Oman', 'arab', '91234567', 8, 8],
    ['JO', '+962', 'الأردن', 'Jordan', 'arab', '791234567', 9, 10],
    ['PS', '+970', 'فلسطين', 'Palestine', 'arab', '599123456', 9, 10],
    ['LB', '+961', 'لبنان', 'Lebanon', 'arab', '71123456', 7, 8],
    ['SY', '+963', 'سوريا', 'Syria', 'arab', '944123456', 9, 10],
    ['IQ', '+964', 'العراق', 'Iraq', 'arab', '7701234567', 10, 11],
    ['YE', '+967', 'اليمن', 'Yemen', 'arab', '771234567', 9, 9],
    ['LY', '+218', 'ليبيا', 'Libya', 'arab', '911234567', 9, 10],
    ['TN', '+216', 'تونس', 'Tunisia', 'arab', '20123456', 8, 8],
    ['DZ', '+213', 'الجزائر', 'Algeria', 'arab', '551234567', 9, 10],
    ['MA', '+212', 'المغرب', 'Morocco', 'arab', '612345678', 9, 10],
    ['MR', '+222', 'موريتانيا', 'Mauritania', 'arab', '22123456', 8, 8],
    ['SD', '+249', 'السودان', 'Sudan', 'arab', '911234567', 9, 10],
    ['SO', '+252', 'الصومال', 'Somalia', 'arab', '611234567', 8, 9],
    ['DJ', '+253', 'جيبوتي', 'Djibouti', 'arab', '77123456', 8, 8],
    ['KM', '+269', 'جزر القمر', 'Comoros', 'arab', '3212345', 7, 7],

    // === باقي دول العالم (العربية / الأوروبية / الأمريكتان / آسيا / إفريقيا / أوقيانوسيا) ===
    ['ET', '+251', 'إثيوبيا', 'Ethiopia', 'world', '911234567', 9, 10],
    ['AZ', '+994', 'أذربيجان', 'Azerbaijan', 'world', '501234567', 9, 10],
    ['AR', '+54', 'الأرجنتين', 'Argentina', 'world', '91123456789', 10, 11],
    ['AM', '+374', 'أرمينيا', 'Armenia', 'world', '77123456', 8, 8],
    ['ER', '+291', 'إريتريا', 'Eritrea', 'world', '7123456', 7, 7],
    ['ES', '+34', 'إسبانيا', 'Spain', 'world', '612345678', 9, 9],
    ['AU', '+61', 'أستراليا', 'Australia', 'world', '412345678', 9, 10],
    ['EE', '+372', 'إستونيا', 'Estonia', 'world', '51234567', 7, 8],
    ['AF', '+93', 'أفغانستان', 'Afghanistan', 'world', '701234567', 9, 9],
    ['EC', '+593', 'الإكوادور', 'Ecuador', 'world', '991234567', 9, 10],
    ['AL', '+355', 'ألبانيا', 'Albania', 'world', '671234567', 9, 9],
    ['DE', '+49', 'ألمانيا', 'Germany', 'world', '15123456789', 9, 12],
    ['AD', '+376', 'أندورا', 'Andorra', 'world', '312345', 6, 9],
    ['ID', '+62', 'إندونيسيا', 'Indonesia', 'world', '81234567890', 9, 12],
    ['AO', '+244', 'أنغولا', 'Angola', 'world', '923123456', 9, 9],
    ['UY', '+598', 'الأوروغواي', 'Uruguay', 'world', '94123456', 8, 9],
    ['UZ', '+998', 'أوزبكستان', 'Uzbekistan', 'world', '901234567', 9, 9],
    ['UG', '+256', 'أوغندا', 'Uganda', 'world', '712345678', 9, 9],
    ['UA', '+380', 'أوكرانيا', 'Ukraine', 'world', '501234567', 9, 9],
    ['IR', '+98', 'إيران', 'Iran', 'world', '9123456789', 10, 10],
    ['IE', '+353', 'أيرلندا', 'Ireland', 'world', '851234567', 9, 10],
    ['IS', '+354', 'آيسلندا', 'Iceland', 'world', '6111234', 7, 9],
    ['IT', '+39', 'إيطاليا', 'Italy', 'world', '3123456789', 9, 11],
    ['PG', '+675', 'بابوا غينيا الجديدة', 'Papua New Guinea', 'world', '70123456', 7, 8],
    ['PY', '+595', 'باراغواي', 'Paraguay', 'world', '981123456', 9, 9],
    ['BB', '+1246', 'باربادوس', 'Barbados', 'world', '2501234', 7, 7],
    ['PK', '+92', 'باكستان', 'Pakistan', 'world', '3012345678', 10, 11],
    ['PW', '+680', 'بالاو', 'Palau', 'world', '6201234', 7, 7],
    ['BS', '+1242', 'باهاماس', 'Bahamas', 'world', '3591234', 7, 7],
    ['BR', '+55', 'البرازيل', 'Brazil', 'world', '11912345678', 10, 11],
    ['PT', '+351', 'البرتغال', 'Portugal', 'world', '912345678', 9, 9],
    ['BN', '+673', 'بروناي', 'Brunei', 'world', '7123456', 7, 7],
    ['BE', '+32', 'بلجيكا', 'Belgium', 'world', '470123456', 8, 9],
    ['BG', '+359', 'بلغاريا', 'Bulgaria', 'world', '881234567', 8, 9],
    ['BZ', '+501', 'بليز', 'Belize', 'world', '6221234', 7, 7],
    ['BD', '+880', 'بنغلاديش', 'Bangladesh', 'world', '1712345678', 10, 10],
    ['PA', '+507', 'بنما', 'Panama', 'world', '61234567', 8, 8],
    ['BJ', '+229', 'بنين', 'Benin', 'world', '90011234', 8, 8],
    ['BT', '+975', 'بوتان', 'Bhutan', 'world', '17123456', 8, 8],
    ['BW', '+267', 'بوتسوانا', 'Botswana', 'world', '71123456', 7, 8],
    ['PR', '+1787', 'بورتوريكو', 'Puerto Rico', 'world', '2345678', 7, 10],
    ['BF', '+226', 'بوركينا فاسو', 'Burkina Faso', 'world', '70123456', 8, 8],
    ['BI', '+257', 'بوروندي', 'Burundi', 'world', '79123456', 8, 8],
    ['BA', '+387', 'البوسنة والهرسك', 'Bosnia and Herzegovina', 'world', '61123456', 8, 9],
    ['PL', '+48', 'بولندا', 'Poland', 'world', '512345678', 9, 9],
    ['BO', '+591', 'بوليفيا', 'Bolivia', 'world', '71234567', 8, 8],
    ['PE', '+51', 'بيرو', 'Peru', 'world', '912345678', 9, 9],
    ['BY', '+375', 'بيلاروسيا', 'Belarus', 'world', '291234567', 9, 9],
    ['TH', '+66', 'تايلاند', 'Thailand', 'world', '812345678', 9, 9],
    ['TW', '+886', 'تايوان', 'Taiwan', 'world', '912345678', 9, 9],
    ['TM', '+993', 'تركمانستان', 'Turkmenistan', 'world', '65123456', 8, 8],
    ['TR', '+90', 'تركيا', 'Turkey', 'world', '5012345678', 10, 11],
    ['TT', '+1868', 'ترينيداد وتوباغو', 'Trinidad and Tobago', 'world', '2911234', 7, 7],
    ['TD', '+235', 'تشاد', 'Chad', 'world', '63123456', 8, 8],
    ['CZ', '+420', 'التشيك', 'Czech Republic', 'world', '601123456', 9, 9],
    ['CL', '+56', 'تشيلي', 'Chile', 'world', '912345678', 9, 9],
    ['TZ', '+255', 'تنزانيا', 'Tanzania', 'world', '621234567', 9, 9],
    ['TG', '+228', 'توغو', 'Togo', 'world', '90112345', 8, 8],
    ['TV', '+688', 'توفالو', 'Tuvalu', 'world', '901234', 5, 6],
    ['TO', '+676', 'تونغا', 'Tonga', 'world', '7715123', 5, 7],
    ['TL', '+670', 'تيمور الشرقية', 'Timor-Leste', 'world', '77212345', 7, 8],
    ['JM', '+1876', 'جامايكا', 'Jamaica', 'world', '2101234', 7, 7],
    ['ME', '+382', 'الجبل الأسود', 'Montenegro', 'world', '67622901', 8, 8],
    ['GD', '+1473', 'غرينادا', 'Grenada', 'world', '4031234', 7, 7],
    ['SS', '+211', 'جنوب السودان', 'South Sudan', 'world', '977123456', 9, 9],
    ['ZA', '+27', 'جنوب أفريقيا', 'South Africa', 'world', '711234567', 9, 10],
    ['GE', '+995', 'جورجيا', 'Georgia', 'world', '555123456', 9, 9],
    ['RU', '+7', 'روسيا', 'Russia', 'world', '9123456789', 10, 11],
    ['RW', '+250', 'رواندا', 'Rwanda', 'world', '720123456', 9, 9],
    ['RO', '+40', 'رومانيا', 'Romania', 'world', '712034567', 9, 10],
    ['ZM', '+260', 'زامبيا', 'Zambia', 'world', '955123456', 9, 9],
    ['ZW', '+263', 'زيمبابوي', 'Zimbabwe', 'world', '712345678', 9, 9],
    ['CI', '+225', 'ساحل العاج', 'Ivory Coast', 'world', '0123456789', 8, 10],
    ['WS', '+685', 'ساموا', 'Samoa', 'world', '7212345', 5, 7],
    ['SM', '+378', 'سان مارينو', 'San Marino', 'world', '66661212', 6, 10],
    ['LC', '+1758', 'سانت لوسيا', 'Saint Lucia', 'world', '2845678', 7, 7],
    ['KN', '+1869', 'سانت كيتس ونيفيس', 'Saint Kitts and Nevis', 'world', '7652917', 7, 7],
    ['VC', '+1784', 'سانت فنسنت والغرينادين', 'Saint Vincent', 'world', '4301234', 7, 7],
    ['ST', '+239', 'ساو تومي وبرينسيب', 'Sao Tome and Principe', 'world', '9811234', 7, 7],
    ['LK', '+94', 'سريلانكا', 'Sri Lanka', 'world', '712345678', 9, 9],
    ['SK', '+421', 'سلوفاكيا', 'Slovakia', 'world', '912123456', 9, 9],
    ['SI', '+386', 'سلوفينيا', 'Slovenia', 'world', '31234567', 8, 8],
    ['SG', '+65', 'سنغافورة', 'Singapore', 'world', '81234567', 8, 8],
    ['SN', '+221', 'السنغال', 'Senegal', 'world', '701234567', 9, 9],
    ['SZ', '+268', 'إسواتيني', 'Eswatini', 'world', '76123456', 8, 8],
    ['SE', '+46', 'السويد', 'Sweden', 'world', '701234567', 7, 10],
    ['CH', '+41', 'سويسرا', 'Switzerland', 'world', '781234567', 9, 9],
    ['SL', '+232', 'سيراليون', 'Sierra Leone', 'world', '25123456', 8, 8],
    ['SC', '+248', 'سيشل', 'Seychelles', 'world', '2510123', 7, 7],
    ['SR', '+597', 'سورينام', 'Suriname', 'world', '7412345', 6, 7],
    ['RS', '+381', 'صربيا', 'Serbia', 'world', '601234567', 8, 9],
    ['CN', '+86', 'الصين', 'China', 'world', '13123456789', 11, 11],
    ['TJ', '+992', 'طاجيكستان', 'Tajikistan', 'world', '917123456', 9, 9],
    ['GM', '+220', 'غامبيا', 'Gambia', 'world', '3012345', 7, 7],
    ['GH', '+233', 'غانا', 'Ghana', 'world', '231234567', 9, 9],
    ['GT', '+502', 'غواتيمالا', 'Guatemala', 'world', '51234567', 8, 8],
    ['GY', '+592', 'غيانا', 'Guyana', 'world', '6091234', 7, 7],
    ['GN', '+224', 'غينيا', 'Guinea', 'world', '601123456', 9, 9],
    ['GQ', '+240', 'غينيا الاستوائية', 'Equatorial Guinea', 'world', '222123456', 9, 9],
    ['GW', '+245', 'غينيا بيساو', 'Guinea-Bissau', 'world', '955012345', 7, 9],
    ['VU', '+678', 'فانواتو', 'Vanuatu', 'world', '5912345', 5, 7],
    ['FR', '+33', 'فرنسا', 'France', 'world', '612345678', 9, 10],
    ['PH', '+63', 'الفلبين', 'Philippines', 'world', '9051234567', 10, 10],
    ['VE', '+58', 'فنزويلا', 'Venezuela', 'world', '4121234567', 10, 10],
    ['FI', '+358', 'فنلندا', 'Finland', 'world', '412345678', 8, 10],
    ['VN', '+84', 'فيتنام', 'Vietnam', 'world', '912345678', 9, 10],
    ['FJ', '+679', 'فيجي', 'Fiji', 'world', '7012345', 7, 7],
    ['CY', '+357', 'قبرص', 'Cyprus', 'world', '96123456', 8, 8],
    ['KG', '+996', 'قيرغيزستان', 'Kyrgyzstan', 'world', '700123456', 9, 9],
    ['KZ', '+77', 'كازاخستان', 'Kazakhstan', 'world', '7710009998', 9, 10],
    ['CM', '+237', 'الكاميرون', 'Cameroon', 'world', '671234567', 9, 9],
    ['HR', '+385', 'كرواتيا', 'Croatia', 'world', '912345678', 8, 9],
    ['KH', '+855', 'كمبوديا', 'Cambodia', 'world', '912345678', 8, 9],
    ['CA', '+1', 'كندا', 'Canada', 'world', '4165550199', 10, 10],
    ['CU', '+53', 'كوبا', 'Cuba', 'world', '51234567', 8, 8],
    ['KR', '+82', 'كوريا الجنوبية', 'South Korea', 'world', '1012345678', 9, 11],
    ['KP', '+850', 'كوريا الشمالية', 'North Korea', 'world', '1921234567', 8, 10],
    ['CR', '+506', 'كوستاريكا', 'Costa Rica', 'world', '83123456', 8, 8],
    ['CO', '+57', 'كولومبيا', 'Colombia', 'world', '3211234567', 10, 10],
    ['CG', '+242', 'الكونغو', 'Congo', 'world', '061234567', 9, 9],
    ['CD', '+243', 'الكونغو الديمقراطية', 'DR Congo', 'world', '991234567', 9, 9],
    ['KI', '+686', 'كيريباتي', 'Kiribati', 'world', '72001234', 5, 8],
    ['KE', '+254', 'كينيا', 'Kenya', 'world', '712123456', 9, 10],
    ['LV', '+371', 'لاتفيا', 'Latvia', 'world', '21234567', 8, 8],
    ['LA', '+856', 'لاوس', 'Laos', 'world', '2023123456', 8, 10],
    ['LR', '+231', 'ليبيريا', 'Liberia', 'world', '770123456', 7, 9],
    ['LT', '+370', 'ليتوانيا', 'Lithuania', 'world', '61234567', 8, 8],
    ['LI', '+423', 'ليختنشتاين', 'Liechtenstein', 'world', '660234567', 7, 9],
    ['LS', '+266', 'ليسوتو', 'Lesotho', 'world', '50123456', 8, 8],
    ['LU', '+352', 'لوكسمبورغ', 'Luxembourg', 'world', '628123456', 6, 9],
    ['MG', '+261', 'مدغشقر', 'Madagascar', 'world', '321234567', 9, 9],
    ['MT', '+356', 'مالطا', 'Malta', 'world', '96961234', 8, 8],
    ['ML', '+223', 'مالي', 'Mali', 'world', '65012345', 8, 8],
    ['MY', '+60', 'ماليزيا', 'Malaysia', 'world', '123456789', 9, 10],
    ['MX', '+52', 'المكسيك', 'Mexico', 'world', '2221234567', 10, 10],
    ['MW', '+265', 'مالاوي', 'Malawi', 'world', '991234567', 9, 9],
    ['MV', '+960', 'المالديف', 'Maldives', 'world', '7712345', 7, 7],
    ['GB', '+44', 'المملكة المتحدة', 'United Kingdom', 'world', '7400123456', 10, 11],
    ['MN', '+976', 'منغوليا', 'Mongolia', 'world', '88123456', 8, 8],
    ['MZ', '+258', 'موزمبيق', 'Mozambique', 'world', '821234567', 9, 9],
    ['MD', '+373', 'مولدوفا', 'Moldova', 'world', '62112345', 8, 8],
    ['MC', '+377', 'موناكو', 'Monaco', 'world', '612345678', 8, 9],
    ['MU', '+230', 'موريشيوس', 'Mauritius', 'world', '52512345', 7, 8],
    ['MM', '+95', 'ميانمار', 'Myanmar', 'world', '92123456', 8, 10],
    ['FM', '+691', 'ميكرونيزيا', 'Micronesia', 'world', '3501234', 7, 7],
    ['NA', '+264', 'ناميبيا', 'Namibia', 'world', '811234567', 8, 9],
    ['NR', '+674', 'ناورو', 'Nauru', 'world', '5551234', 7, 7],
    ['NP', '+977', 'نيبال', 'Nepal', 'world', '9841234567', 10, 10],
    ['NG', '+234', 'نيجيريا', 'Nigeria', 'world', '8021234567', 10, 10],
    ['NI', '+505', 'نيكاراغوا', 'Nicaragua', 'world', '81234567', 8, 8],
    ['NZ', '+64', 'نيوزيلندا', 'New Zealand', 'world', '211234567', 8, 10],
    ['NE', '+227', 'النيجر', 'Niger', 'world', '93123456', 8, 8],
    ['NO', '+47', 'النرويج', 'Norway', 'world', '40612345', 8, 8],
    ['AT', '+43', 'النمسا', 'Austria', 'world', '664123456', 9, 11],
    ['HT', '+509', 'هايتي', 'Haiti', 'world', '34101234', 8, 8],
    ['IN', '+91', 'الهند', 'India', 'world', '9812345678', 10, 10],
    ['HN', '+504', 'هندوراس', 'Honduras', 'world', '91234567', 8, 8],
    ['HU', '+36', 'المجر', 'Hungary', 'world', '201234567', 9, 9],
    ['NL', '+31', 'هولندا', 'Netherlands', 'world', '612345678', 9, 10],
    ['US', '+1', 'الولايات المتحدة', 'United States', 'world', '2015550123', 10, 10],
    ['JP', '+81', 'اليابان', 'Japan', 'world', '9012345678', 10, 11],
    ['GR', '+30', 'اليونان', 'Greece', 'world', '6912345678', 10, 10],
    ['SV', '+503', 'السلفادور', 'El Salvador', 'world', '70123456', 8, 8],
    ['DO', '+1809', 'جمهورية الدومينيكان', 'Dominican Republic', 'world', '2345678', 7, 10],
    ['DM', '+1767', 'دومينيكا', 'Dominica', 'world', '2251234', 7, 7],
    ['AG', '+1268', 'أنتيغوا وباربودا', 'Antigua and Barbuda', 'world', '4641234', 7, 7],
    ['DK', '+45', 'الدنمارك', 'Denmark', 'world', '32123456', 8, 8],
    ['CV', '+238', 'الرأس الأخضر', 'Cape Verde', 'world', '9911234', 7, 7],
    ['CF', '+236', 'أفريقيا الوسطى', 'Central African Republic', 'world', '70012345', 8, 8],
    ['GA', '+241', 'الغابون', 'Gabon', 'world', '06031234', 7, 8],
    ['MK', '+389', 'مقدونيا الشمالية', 'North Macedonia', 'world', '72345678', 8, 8],
    ['MH', '+692', 'جزر مارشال', 'Marshall Islands', 'world', '2351234', 7, 7],
    ['SB', '+677', 'جزر سليمان', 'Solomon Islands', 'world', '7421234', 5, 7],
    ['MO', '+853', 'ماكاو', 'Macau', 'world', '66123456', 8, 8],
    ['HK', '+852', 'هونغ كونغ', 'Hong Kong', 'world', '51234567', 8, 8],
    ['XK', '+383', 'كوسوفو', 'Kosovo', 'world', '44123456', 8, 8],
  ];

  const COUNTRIES = RAW_COUNTRIES.map(([iso, code, short, en, group, placeholder, min, max]) => ({
    iso,
    code,
    short,
    en,
    name: `${short} — ${en}`,
    group,
    flag: isoToEmoji(iso),
    placeholder,
    min,
    max,
  }));

  // Prefer US over CA for shared +1, RU over KZ for +7, and match longest dial code first
  const DIAL_SORTED = [...COUNTRIES].sort((a, b) => {
    if (b.code.length !== a.code.length) return b.code.length - a.code.length;
    if (a.iso === 'EG') return -1;
    if (b.iso === 'EG') return 1;
    if (a.iso === 'US') return -1;
    if (b.iso === 'US') return 1;
    if (a.group !== b.group) return a.group === 'arab' ? -1 : 1;
    return 0;
  });

  function getFlagUrl(iso) {
    const code = String(iso || '').toLowerCase();
    if (!/^[a-z]{2}$/.test(code)) return '';
    return `/src/assets/flags/${code}.svg`;
  }

  function flagImgHtml(country, sizeClass = 'w-5 h-3.5') {
    if (!country) return '<span aria-hidden="true">🌐</span>';
    const url = getFlagUrl(country.iso);
    const esc = (s) =>
      String(s ?? '')
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
    if (!url) return `<span aria-hidden="true">${esc(country.flag)}</span>`;
    const isSmall = sizeClass.includes('w-4');
    const w = isSmall ? 16 : 20;
    const h = isSmall ? 12 : 14;
    return `<span class="inline-flex items-center justify-center shrink-0 align-middle"><img src="${url}" alt="${esc(country.short)}" width="${w}" height="${h}" decoding="async" class="${sizeClass} block shrink-0 rounded-[3px] object-cover border border-black/15 shadow-[0_1px_2px_rgba(0,0,0,0.08)]" /></span>`;
  }

  function findCountryByIso(iso) {
    const up = String(iso || '').toUpperCase().trim();
    return COUNTRIES.find((c) => c.iso === up) || COUNTRIES[0];
  }

  function findCountryByPhone(rawPhone) {
    const cleaned = String(rawPhone ?? '')
      .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
      .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
      .replace(/[\s\-()]/g, '');

    if (!cleaned) return null;

    if (cleaned.startsWith('+') || cleaned.startsWith('00')) {
      const normalized = cleaned.startsWith('00') ? '+' + cleaned.slice(2) : cleaned;
      for (const c of DIAL_SORTED) {
        if (normalized.startsWith(c.code)) {
          return { country: c, rest: normalized.slice(c.code.length) };
        }
      }
      return null;
    }

    const digits = cleaned.replace(/\D/g, '');
    if (
      digits.startsWith('010') ||
      digits.startsWith('011') ||
      digits.startsWith('012') ||
      digits.startsWith('015')
    ) {
      return { country: COUNTRIES[0], rest: digits };
    }
    return null;
  }

  function matchCountryByName(name) {
    const q = String(name || '').trim().toLowerCase();
    if (!q) return null;
    return (
      COUNTRIES.find(
        (c) =>
          c.short.toLowerCase() === q ||
          c.en.toLowerCase() === q ||
          c.iso.toLowerCase() === q ||
          q.includes(c.short.toLowerCase()) ||
          q.includes(c.en.toLowerCase())
      ) || null
    );
  }

  window.ABUKAYAN_COUNTRIES = COUNTRIES;
  window.abukayanFlagUrl = getFlagUrl;
  window.abukayanFlagImgHtml = flagImgHtml;
  window.abukayanFindCountryByIso = findCountryByIso;
  window.abukayanFindCountryByPhone = findCountryByPhone;
  window.abukayanMatchCountryByName = matchCountryByName;
})();
