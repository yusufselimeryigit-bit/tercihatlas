import { SF_SYM } from './sf-symbols.js?v=176';

/**
 * TercihAtlas — Official UOLP (Çift Diploma) & Vakıf Tuition Guide Engine (v102)
 * Contains verified 2025–2026 / 2026–2027 TR + Abroad partner tuition fees,
 * year-by-year country/campus study schedules, language & GPA transfer criteria,
 * dual-diploma specifications, and Vakıf scholarship/tuition breakdowns.
 */

const fmtTry = (v) => {
  if (v == null || !Number.isFinite(Number(v))) return '—';
  if (Number(v) <= 0) return '0 ₺';
  return `${Math.round(Number(v)).toLocaleString('tr-TR')} ₺`;
};

const fmtCurrency = (amount, currency = 'USD') => {
  if (!Number.isFinite(Number(amount))) return '—';
  const rounded = Math.round(Number(amount)).toLocaleString('tr-TR');
  if (currency === 'EUR') return `${rounded} €`;
  if (currency === 'CAD') return `${rounded} CAD`;
  if (currency === 'TRY') return `${rounded} ₺`;
  if (currency === 'USD') return `$${rounded}`;
  return `${rounded} ${currency}`;
};

function getProgramNormalYears(program) {
  const explicit = Number(program?.durationYears);
  if (Number.isFinite(explicit) && explicit >= 2 && explicit <= 6) return Math.round(explicit);
  if (program?.scoreType === 'TYT' || program?.isLisans === false) return 2;
  const dept = String(program?.department || '').toLocaleLowerCase('tr');
  if (/\btıp\b/.test(dept) && !dept.includes('mühendislik') && !dept.includes('veteriner')) return 6;
  if (/diş hekimliği|eczacılık|veteriner/.test(dept)) return 5;
  return 4;
}

/**
 * Resolves full verified UOLP (Çift Diploma) details for any UOLP program
 * by program code or university + department pattern.
 */
function resolveUolpGuide(program) {
  if (!program) return null;
  const code = String(program.code || '');
  const uni = String(program.university || '').toLocaleLowerCase('tr');
  const dept = String(program.department || '').toLocaleLowerCase('tr');
  const schol = String(program.scholarship || '').toLocaleLowerCase('tr');

  const isHalf = ['105510326','108410239','108410257','108410072','202910799'].includes(code) || schol.includes('%50') || dept.includes('%50');
  const isFullScholarship = code === '202910736' || (schol.includes('burslu') && !schol.includes('%')) || (dept.includes('(burslu)') && !dept.includes('%'));

  // 1. İTÜ — SUNY New Paltz (İşletme)
  if (['105510317','105510326'].includes(code)) {
    const trAnnual = isHalf ? 34296 : 68592;
    const trPrep = isHalf ? 34296 : 68592;
    const abroadAnnual = isHalf ? 10337 : 19172; // Bk.195: %50 indirim her iki kurumda öğrenim ücretinin yarısını kapsar (kampüs harçları hariç)
    return {
      partnerName: 'SUNY New Paltz',
      country: 'ABD',
      city: 'New Paltz, New York',
      flag: '🇺🇸',
      trUniShort: 'İTÜ (İstanbul)',
      trYears: 2.5,
      abroadYears: 1.5,
      prepWhere: 'İTÜ (İstanbul)',
      trTuitionAnnual: trAnnual,
      trPrepTuition: trPrep,
      trFeeNote: isHalf
        ? '2026–2027 İTÜ resmi %50 indirimli (tam: 68.592 ₺/yıl · Güz & Bahar 2 eşit taksit)'
        : '2026–2027 İTÜ resmi yıllık öğrenim ücreti (Hazırlık & lisans: 68.592 ₺ · 2 eşit taksit)',
      abroadTuitionAnnual: abroadAnnual,
      abroadCurrency: 'USD',
      abroadFeeLabel: isHalf ? '~$10.337 USD/yıl (%50 ind.)' : '~$19.172 USD/yıl',
      abroadFeeNote: isHalf
        ? 'Bk.195 ile öğrenim ücretinde %50 indirim (2026–2027 New Paltz öğrenim ücreti 17.670 USD + 1.502 USD kampüs harcı; indirim yalnız öğrenim ücretinde). Yaz okulu hariç.'
        : '2026–2027 New Paltz yayımlanan normal yıllık out-of-state tarife: 17.670 USD + 1.502 USD kampüs harcı. Yaz okulu dahil genişletilmiş bahar dönemi ayrı faturalanır.',
      abroadLivingAnnual: 18500,
      abroadLivingLabel: '~$18.500 USD/yıl (Yurt + Yemek + Zorunlu Sağlık Sigortası)',
      shortBadge: isHalf ? 'İTÜ: 34.296 ₺ · ABD: ~$10.337/yıl' : 'İTÜ: 68.592 ₺ · ABD: ~$19.172/yıl',
      schedule: [
        { period: 'Hazırlık', where: 'İTÜ (İstanbul)', side: 'tr', lang: 'İngilizce', fee: `${fmtTry(trPrep)}/yıl (Muafiyet varsa atlanır)` },
        { period: '1. ve 2. Sınıf', where: 'İTÜ (İstanbul)', side: 'tr', lang: 'İngilizce', fee: `${fmtTry(trAnnual)}/yıl` },
        { period: '3. Sınıf Güz', where: 'İTÜ (İstanbul)', side: 'tr', lang: 'İngilizce', fee: `${fmtTry(trAnnual / 2)} (1 dönem)` },
        { period: '3. Sınıf Genişletilmiş Bahar', where: 'SUNY New Paltz (ABD)', side: 'abroad', lang: 'İngilizce', fee: 'Ocak–Haziran (Bahar + I. Yaz Okulu) · USD' },
        { period: '4. Sınıf (Güz & Bahar)', where: 'SUNY New Paltz (ABD)', side: 'abroad', lang: 'İngilizce', fee: isHalf ? '~$10.337 USD/yıl + yaşam' : '~$19.172 USD/yıl + yaşam' },
      ],
      diplomas: '2 Ayrı Lisans Diploması: İTÜ İşletme + SUNY New Paltz (B.S. in Business)',
      languageReq: 'İTÜ İngilizce Yeterlik veya TOEFL iBT (azami 2 yıl hazırlık süresi)',
      transferRule: 'İlk 50.000 başarı sırası barajı (Bk.309) · ABD vizesi (F-1) & akademik ortalama şartı',
      officialUrl: 'https://uolp.itu.edu.tr',
    };
  }

  // 2. ODTÜ (Ankara) — SUNY Binghamton (İşletme)
  if (['108410221','108410239','108410248','108410257'].includes(code)) {
    const trAnnual = isHalf ? 51444 : 102888;
    const abroadAnnual = isHalf ? 17500 : 35000;
    return {
      partnerName: 'SUNY Binghamton University',
      country: 'ABD',
      city: 'Binghamton, New York',
      flag: '🇺🇸',
      trUniShort: 'ODTÜ (Ankara)',
      trYears: 2,
      abroadYears: 2,
      prepWhere: 'ODTÜ (Ankara)',
      trTuitionAnnual: trAnnual,
      trPrepTuition: trAnnual,
      trFeeNote: isHalf
        ? '2026–2027 ODTÜ resmi %50 indirimli: 51.444 ₺/yıl (tam: 102.888 ₺ · dönemlik 25.722 ₺)'
        : '2026–2027 ODTÜ resmi yıllık öğrenim ücreti: 102.888 ₺ (dönemlik 51.444 ₺ · 2 taksit)',
      abroadTuitionAnnual: abroadAnnual,
      abroadCurrency: 'USD',
      abroadFeeLabel: isHalf ? '~$17.500 USD/yıl (%50 ind.)' : '~$35.000 USD/yıl',
      abroadFeeNote: isHalf
        ? 'Bk.195 ile her iki kurumda %50 öğrenim ücreti indirimi (kampüs harçları + sigorta ayrı).'
        : 'ODTÜ 2026–2027 resmî ücret sayfasındaki yıllık yaklaşık 35.000 USD; kesin fatura üniversiteye bağlı.',
      abroadLivingAnnual: 18500,
      abroadLivingLabel: '~$17.000–20.000 USD/yıl (Yurt + Yemek + Zorunlu Sağlık Sigortası)',
      shortBadge: isHalf ? 'ODTÜ: 51.444 ₺ · ABD: ~$17.500/yıl' : 'ODTÜ: 102.888 ₺ · ABD: ~$35.000/yıl',
      schedule: [
        { period: 'Hazırlık', where: 'ODTÜ (Ankara)', side: 'tr', lang: 'İngilizce', fee: `${fmtTry(trAnnual)}/yıl (Yeterlik varsa muaf)` },
        { period: '1. Sınıf', where: 'ODTÜ (Ankara)', side: 'tr', lang: 'İngilizce', fee: `${fmtTry(trAnnual)}/yıl` },
        { period: '2. Sınıf', where: 'SUNY Binghamton (ABD)', side: 'abroad', lang: 'İngilizce', fee: isHalf ? '~$17.500 USD + yaşam' : '~$35.000 USD + yaşam' },
        { period: '3. Sınıf', where: 'ODTÜ (Ankara)', side: 'tr', lang: 'İngilizce', fee: `${fmtTry(trAnnual)}/yıl` },
        { period: '4. Sınıf', where: 'SUNY Binghamton (ABD)', side: 'abroad', lang: 'İngilizce', fee: isHalf ? '~$17.500 USD + yaşam' : '~$35.000 USD + yaşam' },
      ],
      diplomas: '2 Ayrı Lisans Diploması: ODTÜ + Binghamton University',
      languageReq: 'ODTÜ İYS / TOEFL iBT (ABD 2. yıla geçmeden dil yeterliği zorunlu)',
      transferRule: 'En az 350 yerleştirme puanı barajı (Bk.226) · 1. ve 3. yıl Ankara, 2. ve 4. yıl ABD',
      officialUrl: 'https://suny.metu.edu.tr',
    };
  }

  // ODTÜ Ankara — English Language Teaching: distinct from the KKTC business program.
  if (['108410063','108410072'].includes(code)) {
    const trAnnual = isHalf ? 45750 : 91500;
    const foreignTotal = isHalf ? 17500 : 35000;
    return {
      partnerName:'SUNY New Paltz', country:'ABD', city:'New Paltz, New York', flag:'🇺🇸', trUniShort:'ODTÜ (Ankara)',
      trYears:3, abroadYears:1, campusPlan:[1,1,0,1], prepSide:'tr',
      prepWhere:'ODTÜ (Ankara)', trTuitionAnnual:trAnnual, trPrepTuition:trAnnual,
      trFeeNote:'2026–2027 ODTÜ resmî dönemlik 45.750 ₺; %50 kontenjanında yarısı.',
      abroadTuitionAnnual:foreignTotal, abroadCurrency:'USD',
      abroadFeeLabel:`~${fmtCurrency(foreignTotal)} (ABD toplamı)`,
      abroadFeeNote:'2026–2027 ODTÜ New Paltz toplamı yaklaşık 35.000 USD (iki yaz okulu dahil, 13 ay); %50 indirimli hesap yaklaşık olup kesin fatura teyit gerekir.',
      abroadLivingAnnual:20000, abroadLivingLabel:'~20.000 USD (13 ay toplam yaşam)',
      shortBadge:`ODTÜ: ${fmtTry(trAnnual)}/yıl · ABD: ~${fmtCurrency(foreignTotal)} toplam`,
      schedule:[
        {period:'Hazırlık',where:'ODTÜ (Ankara)',side:'tr',lang:'İngilizce',fee:`${fmtTry(trAnnual)}/yıl`},
        {period:'1. ve 2. Sınıf',where:'ODTÜ (Ankara)',side:'tr',lang:'İngilizce',fee:`${fmtTry(trAnnual)}/yıl`},
        {period:'3. Sınıf ve iki yaz okulu',where:'SUNY New Paltz (ABD)',side:'abroad',lang:'İngilizce',fee:`~${fmtCurrency(foreignTotal)} (toplam yaklaşık)`},
        {period:'4. Sınıf',where:'ODTÜ (Ankara)',side:'tr',lang:'İngilizce',fee:`${fmtTry(trAnnual)}/yıl`},
      ],
      diplomas:'ODTÜ İngilizce Öğretmenliği + SUNY New Paltz',
      languageReq:'ODTÜ İngilizce yeterlik ve ABD geçiş koşulları.',
      transferRule:'1, 2 ve 4. sınıf ODTÜ; 3. sınıf ve iki yaz okulu New Paltz.',
      officialUrl:'https://suny.metu.edu.tr/ucretler',
      trVerified:true, trSourceUrl:'https://suny.metu.edu.tr/ucretler', abroadSourceUrl:'https://suny.metu.edu.tr/ucretler',
    };
  }

  // 3. ODTÜ (Kuzey Kıbrıs Kampüsü) — SUNY New Paltz (İşletme)
  if (code === '108410584') {
    return {
      partnerName: 'SUNY New Paltz',
      country: 'ABD',
      city: 'New Paltz, New York',
      flag: '🇺🇸',
      trUniShort: 'ODTÜ Kuzey Kıbrıs Kampüsü',
      trYears: 1.5,
      abroadYears: 2.5,
      prepWhere: 'ODTÜ KKTC Kampüsü',
      trTuitionAnnual: 658000,
      trPrepTuition: 658000,
      trFeeNote: '2026–2027 ODTÜ KKTC T.C. uyruklu yıllık ücreti: 658.000 ₺ (KDV dahil) + dönemlik 10.000 ₺ kayıt harcı.',
      abroadTuitionAnnual: 19172,
      abroadCurrency: 'USD',
      abroadFeeLabel: '~$19.172 USD/yıl',
      abroadFeeNote: 'New Paltz 2026–2027 genel yıllık tarife: 17.670 USD + 1.502 USD kampüs harcı; yaz okulu ve kayıt harçları ayrıca teyit edilmeli.',
      abroadLivingAnnual: 18500,
      abroadLivingLabel: '~$18.500 USD/yıl (ABD Yurt + Yemek + Sağlık Sigortası)',
      shortBadge: 'KKTC: 658.000 ₺ · ABD: ~$19.172/yıl',
      schedule: [
        { period: 'Hazırlık', where: 'ODTÜ KKTC Kampüsü', side: 'tr', lang: 'İngilizce', fee: '658.000 ₺/yıl + 20.000 ₺ harç' },
        { period: '1. Sınıf & 2. Sınıf Güz', where: 'ODTÜ KKTC Kampüsü', side: 'tr', lang: 'İngilizce', fee: '658.000 ₺/yıl (1,5 yıl)' },
        { period: '2. Bahar + 3. & 4. Sınıf', where: 'SUNY New Paltz (ABD)', side: 'abroad', lang: 'İngilizce', fee: '~$19.172 USD/yıl (2,5 yıl) + ABD yaşam' },
      ],
      diplomas: '2 Ayrı Lisans Diploması: ODTÜ (KKTC) + SUNY New Paltz',
      languageReq: 'İngilizce yeterlik / TOEFL iBT (ODTÜ KKTC hazırlık opsiyonlu)',
      transferRule: '2. akademik yılın bahar döneminden itibaren 2,5 yıl kesintisiz ABD\'de eğitim (Bk.323)',
      officialUrl: 'https://ncc.metu.edu.tr',
    };
  }

  // 4. İstanbul Üniversitesi — Hamburg Üniversitesi (Hukuk)
  if (code === '105690587') {
    return {
      partnerName: 'Universität Hamburg',
      country: 'Almanya',
      city: 'Hamburg',
      flag: '🇩🇪',
      trUniShort: 'İstanbul Üniversitesi',
      trYears: 2,
      abroadYears: 2,
      prepWhere: 'İstanbul Üniversitesi (Yoğun Almanca)',
      trTuitionAnnual: 7145,
      trPrepTuition: 7145,
      trFeeNote: 'Önceki kayıt: 7.145 ₺ (2025–26, 2026–27 doğrulanmadı) (dönemlik 3.572,50 ₺ · Sadece İÜ\'de okunan yıllarda ödenir).',
      abroadTuitionAnnual: 804,
      abroadCurrency: 'EUR',
      abroadFeeLabel: '0 € Harç · ~804 €/yıl Katkı Payı',
      abroadFeeNote: 'Almanya devlet üniversitesi olduğu için öğrenim harcı ÜCRETSİZ! 2026/27 güz dönemi 402 €, yıllık yaklaşık 804 € Semesterbeitrag (Almanya geneli toplu taşıma kartı dahil).',
      abroadLivingAnnual: 11500,
      abroadLivingLabel: '~950–1.150 €/ay (~11.500 €/yıl · Yurt/Oda + Sağlık Sigortası)',
      shortBadge: 'İÜ: 7.145 ₺ (2025–26) · Hamburg: ~804 €/yıl',
      schedule: [
        { period: 'Almanca Hazırlık', where: 'İstanbul Üniversitesi', side: 'tr', lang: 'Almanca', fee: '7.145 ₺/yıl (Goethe C1 / YDS 80 yoksa azami 2 yıl)' },
        { period: '1. ve 2. Sınıf (4 Yarıyıl)', where: 'Hamburg Üniversitesi (Almanya)', side: 'abroad', lang: 'Almanca', fee: '0 € harç + ~402 €/dönem + yaşam' },
        { period: '3. ve 4. Sınıf (4 Yarıyıl)', where: 'İstanbul Üniversitesi', side: 'tr', lang: 'Türkçe', fee: '7.145 ₺/yıl (2 eşit taksit)' },
      ],
      diplomas: '2 Ayrı Hukuk Diploması: Universität Hamburg (LL.B.) + İstanbul Üniversitesi Hukuk',
      languageReq: 'Almanya\'ya başlamak için C1 Almanca (Goethe Zertifikat C1 veya YDS ≥ 80)',
      transferRule: 'Mükerrer harç yok: Hamburg\'dayken İÜ\'ye, İÜ\'deyken Hamburg\'a harç ödenmez (Bk.213)',
      officialUrl: 'https://hukuk.istanbul.edu.tr',
    };
  }

  // 5. Altınbaş Üniversitesi — Köln Üniversitesi (Hukuk)
  if (['202910736','202910799'].includes(code)) {
    const trAnnual = isFullScholarship ? 0 : Number(program.tuition) || null;
    return {
      partnerName: 'Universität zu Köln',
      country: 'Almanya',
      city: 'Köln',
      flag: '🇩🇪',
      trUniShort: 'Altınbaş Üniversitesi (İstanbul)',
      trYears: 2,
      abroadYears: 2,
      prepWhere: 'Altınbaş Üniversitesi (Almanca Hazırlık)',
      trTuitionAnnual: trAnnual,
      trPrepTuition: trAnnual,
      trFeeNote: isFullScholarship
        ? 'Tam Burslu (%100): Dört yıl Altınbaş öğrenim ücreti 0 ₺; Köln katkı payı ve yaşam giderleri ayrı.'
        : `Altınbaş %50 İndirimli yıllık ücret: ${fmtTry(trAnnual)}. Köln yılları dahil her yıl Altınbaş ücreti ödenir.`,
      abroadTuitionAnnual: 712,
      abroadCurrency: 'EUR',
      abroadFeeLabel: '0 € Harç · ~712 €/yıl Katkı Payı',
      abroadFeeNote: 'Köln Üniversitesi devlet üniversitesidir — harç 0 €! Sadece dönemlik ~356 € Semesterbeitrag (Deutschlandsemesterticket dahil).',
      abroadLivingAnnual: 11000,
      abroadLivingLabel: '~950–1.100 €/ay (~11.000 €/yıl · Konaklama + Yaşam + Sigorta)',
      shortBadge: isFullScholarship ? 'Altınbaş: 0 ₺ (Burslu) · Köln: ~712 €/yıl' : `Altınbaş: ${fmtTry(trAnnual)} · Köln: ~712 €/yıl`,
      schedule: [
        { period: 'Almanca Hazırlık', where: 'Altınbaş Üniversitesi', side: 'tr', lang: 'Almanca', fee: isFullScholarship ? '0 ₺ (Burslu)' : `${fmtTry(trAnnual)}/yıl (B2 yoksa azami 2 yıl)` },
        { period: '1. ve 2. Sınıf (4 Yarıyıl)', where: 'Köln Üniversitesi (Almanya)', side: 'abroad', lang: 'Almanca', fee: 'Altınbaş yıllık ücreti + ~356 €/dönem katkı payı + yaşam' },
        { period: '3. ve 4. Sınıf (4 Yarıyıl)', where: 'Altınbaş Üniversitesi (İstanbul)', side: 'tr', lang: 'Türkçe', fee: isFullScholarship ? '0 ₺ (Burslu)' : `${fmtTry(trAnnual)}/yıl` },
      ],
      diplomas: '2 Ayrı Hukuk Diploması: Universität zu Köln (LL.B.) + Altınbaş Üniversitesi Hukuk',
      languageReq: 'Köln\'e başlamak için en az B2 düzeyinde Almanca belgesi (Bk.252)',
      transferRule: 'İlk 2 yıl Almanya\'da Almanca, son 2 yıl İstanbul\'da Türkçe eğitim',
      officialUrl: 'https://aday.altinbas.edu.tr',
    };
  }

  // 6. İTÜ — IUS: 2026–2027 registrar tariffs matched by ÖSYM program code.
  const ituIus = {
    '105500129': ['Ekonomi', 51444, 5400, [0,0,1,1]],
    '105500101': ['Bilgisayar Mühendisliği', 68088, 6000, [0,0,1,1]],
    '105500108': ['Elektronik ve Haberleşme Mühendisliği', 68088, 6000, [0,0,1,1]],
    '105500143': ['Makine Mühendisliği', 68088, 5400, [0,0,1,1]],
    '105500150': ['Mimarlık', 68088, 6600, [0,0,1,1]],
    '105500136': ['Biyomühendislik', 68088, 5400, [0,1,1,0]],
  }[code];
  if (ituIus) {
    const [name, trAnnual, fullEur, plan] = ituIus;
    const iusAnnual = fullEur * .75;
    const trYears = plan.reduce((sum, fraction) => sum + fraction, 0);
    const trLabel = fmtTry(trAnnual);
    const abLabel = fmtCurrency(iusAnnual, 'EUR');
    return {
      partnerName: 'Uluslararası Saraybosna Üniversitesi (IUS)',
      country: 'Bosna-Hersek', city: 'Saraybosna', flag: '🇧🇦',
      trUniShort: 'İTÜ (İstanbul)', trYears, abroadYears: 4 - trYears,
      prepWhere: 'IUS (Saraybosna)', prepSide: 'abroad',
      trTuitionAnnual: trAnnual, trPrepTuition: 0, abroadPrepTuition: 5000,
      trFeeNote: `2026–2027 İTÜ Öğrenci İşleri tarifesi: ${trLabel}/yıl (%25 indirimli).`,
      abroadTuitionAnnual: iusAnnual, abroadCurrency: 'EUR',
      abroadFeeLabel: `${abLabel}/yıl (%25 ind.) · Hazırlık: 5.000 €`,
      abroadFeeNote: `2026–2027 IUS tarife: ${fmtCurrency(fullEur, 'EUR')} tam ücret, %25 indirimle ${abLabel}/yıl. Hazırlıkta indirim yok.`,
      abroadLivingAnnual: 5500, abroadLivingLabel: '~450–600 €/ay (~5.500 €/yıl · Saraybosna Yurt & Yaşam)',
      shortBadge: `IUS: ${abLabel}/yıl · İTÜ: ${trLabel}/yıl`,
      campusPlan: plan,
      schedule: [
        {period: 'İngilizce Hazırlık', where: 'IUS (Saraybosna)', side:'abroad', lang:'İngilizce', fee: '5.000 €/yıl (Burs geçerli değil · Yeterlik varsa muaf)'},
        ...plan.map((tr, i) => ({period: `${i+1}. Sınıf`, where: tr ? 'İTÜ (İstanbul)' : 'IUS (Saraybosna)', side: tr ? 'tr' : 'abroad', lang:'İngilizce', fee: `${tr ? trLabel : abLabel}/yıl`}))
      ],
      diplomas: `2 Ayrı Lisans Diploması: İTÜ + IUS · ${name}`,
      languageReq: 'İTÜ veya IUS İngilizce yeterlik koşulu; hazırlık muafiyeti mümkün.',
      transferRule: 'Dönem sırası 2026–2027 İTÜ kayıt tarifesine göre; akademik ve dil koşulları için resmî program bilgisi.',
      officialUrl: 'https://www.sis.itu.edu.tr/TR/ogrenci/katki-payi-ogrenim-ucreti/ucretler/20271020/ogrenim-ucretleri.php',
      abroadSourceUrl:'https://www.ius.edu.ba/tr/ogrenim-ucretleri-burslar',
      trVerified:true, abroadVerified:true
    };
  }

  // 7. İstanbul Üniversitesi — Uluslararası Saraybosna Üniversitesi (IUS) (Hukuk, İktisat, İşletme, SBUİ)
  const iuIus = {
    '105600528':[60000,6600], '105600535':[51000,5400],
    '105600542':[51000,6000], '105600549':[51000,6000],
    '105600493':[69200,6000], '105600500':[69200,6600], '105600507':[46000,5400],
  }[code];
  if (iuIus) {
    const isLaw = code === '105600528';
    const [trAnnual,fullEur] = iuIus;
    const iusAnnual = fullEur * .75;
    return {
      partnerName: 'Uluslararası Saraybosna Üniversitesi (IUS)',
      country: 'Bosna-Hersek',
      city: 'Saraybosna',
      flag: '🇧🇦',
      trUniShort: 'İstanbul Üniversitesi',
      trYears: 2,
      abroadYears: 2,
      prepWhere: 'IUS (Saraybosna)',
      trTuitionAnnual: trAnnual,
      abroadPrepTuition: 5000,
      trFeeNote: `3. ve 4. sınıflar İstanbul Üniversitesi\'nde okunur (2026–2027 İÜ resmî tarifesi: ${fmtTry(trAnnual)}/yıl).`,
      abroadTuitionAnnual: iusAnnual,
      abroadCurrency: 'EUR',
      abroadFeeLabel: `${fmtCurrency(iusAnnual, 'EUR')}/yıl (%25 ind.) · Hazırlık: 5.000 €`,
      abroadFeeNote: `2026–2027 IUS resmî yıllık tarife üzerinden %25 indirimli tutar: ${fmtCurrency(iusAnnual, 'EUR')}/yıl. Hazırlıkta (5.000 €) burs geçerli değil.`,
      abroadLivingAnnual: 5500,
      abroadLivingLabel: '~450–600 €/ay (~5.500 €/yıl · Saraybosna Yurt & Yaşam)',
      shortBadge: `IUS: ${fmtCurrency(iusAnnual, 'EUR')}/yıl · İÜ: ${fmtTry(trAnnual)}/yıl`,
      schedule: [
        { period: 'İngilizce Hazırlık', where: 'IUS (Saraybosna)', side: 'abroad', lang: 'İngilizce', fee: '5.000 €/yıl (Burs hariç · Muafiyet sınavlı)' },
        { period: '1. ve 2. Sınıf', where: 'IUS (Saraybosna)', side: 'abroad', lang: 'İngilizce', fee: `${fmtCurrency(iusAnnual, 'EUR')}/yıl + yaşam` },
        { period: '3. ve 4. Sınıf', where: 'İstanbul Üniversitesi', side: 'tr', lang: isLaw ? 'Türkçe / İngilizce' : 'İngilizce', fee: `~${fmtTry(trAnnual)}/yıl` },
      ],
      diplomas: `2 Ayrı Lisans Diploması: İstanbul Üniversitesi + IUS (${program.deptGroup || 'EA'})`,
      languageReq: 'IUS İngilizce Yeterlik veya 32 haftalık Hazırlık Okulu',
      transferRule: '4 dönem sonunda en az 2.50/4.00 GNO şartı (altında kalınırsa şart sağlanana kadar IUS\'ta devam — Bk.214)',
      officialUrl: 'https://ogrenci.istanbul.edu.tr/tr/content/uolp-program-ucretleri/2026-2027-egitim-ogretim-yili',
      abroadSourceUrl:'https://www.ius.edu.ba/tr/ogrenim-ucretleri-burslar', trVerified:true, abroadVerified:true,
    };
  }

  // 8. Marmara Üniversitesi — Uluslararası Saraybosna Üniversitesi (IUS) (Hukuk, Psikoloji, İşletme)
  if (['107200444', '107200458', '107200472'].includes(code)) {
    const isLaw = code === '107200444';
    const isIsletme = code === '107200472';
    const fullEur = isIsletme ? 6000 : 6600; // Bk.297 resmi tam ücretler
    const iusAnnual = Math.round(fullEur * 0.75); // %25 indirimli
    const trAnnual = isLaw ? 85740 : 60000;
    return {
      partnerName: 'Uluslararası Saraybosna Üniversitesi (IUS)',
      country: 'Bosna-Hersek',
      city: 'Saraybosna',
      flag: '🇧🇦',
      trUniShort: 'Marmara Üniversitesi (İstanbul)',
      trYears: 2,
      abroadYears: 2,
      prepWhere: 'IUS (Saraybosna)',
      trTuitionAnnual: trAnnual,
      abroadPrepTuition: 5000,
      trFeeNote: `3. ve 4. sınıflar Marmara Üniversitesi\'nde okunur (~${fmtTry(trAnnual)}/yıl, 2025–2026 Marmara UOLP tarifesi).`,
      abroadTuitionAnnual: iusAnnual,
      abroadCurrency: 'EUR',
      abroadFeeLabel: `${fmtCurrency(iusAnnual, 'EUR')}/yıl (%25 ind.) · Hazırlık: 5.000 €`,
      abroadFeeNote: `2026–2027 IUS resmi: Tam ücret ${fmtCurrency(fullEur, 'EUR')}, %25 indirimle ${fmtCurrency(iusAnnual, 'EUR')}/yıl. Burslar sadece IUS\'ta geçerlidir.`,
      abroadLivingAnnual: 5500,
      abroadLivingLabel: '~450–600 €/ay (~5.500 €/yıl · Saraybosna Yurt & Yaşam)',
      shortBadge: `IUS: ${fmtCurrency(iusAnnual, 'EUR')}/yıl · MÜ: ~${fmtTry(trAnnual)} (2025–26)`,
      schedule: [
        { period: 'İngilizce Hazırlık', where: 'IUS (Saraybosna)', side: 'abroad', lang: 'İngilizce', fee: '5.000 €/yıl (Burs geçerli değil)' },
        { period: '1. ve 2. Sınıf', where: 'IUS (Saraybosna)', side: 'abroad', lang: 'İngilizce', fee: `${fmtCurrency(iusAnnual, 'EUR')}/yıl + yaşam` },
        { period: '3. ve 4. Sınıf', where: 'Marmara Üniversitesi (İstanbul)', side: 'tr', lang: 'İngilizce / Türkçe', fee: `~${fmtTry(trAnnual)}/yıl` },
      ],
      diplomas: `2 Ayrı Lisans Diploması: Marmara Üniversitesi + IUS`,
      languageReq: 'IUS İngilizce Yeterlik veya 32 haftalık Hazırlık Okulu',
      transferRule: 'MÜ\'ye geçiş için 2. yıl sonunda min. 2.50/4.00 GNO + en az 108 AKTS şartı (Bk.297)',
      officialUrl: 'https://oidb.marmara.edu.tr/uolp-uluslararasi-saraybosna-universitesi',
      abroadSourceUrl:'https://www.ius.edu.ba/tr/ogrenim-ucretleri-burslar', abroadVerified:true,
    };
  }

  // 9. Dokuz Eylül Üniversitesi — SUNY Albany (İşletme, İktisat, SBUİ)
  if (['103110936', '103110927', '103190740'].includes(code)) {
    return {
      partnerName: 'University at Albany (SUNY Albany)',
      country: 'ABD',
      city: 'Albany, New York',
      flag: '🇺🇸',
      trUniShort: 'Dokuz Eylül Üniversitesi (İzmir)',
      trYears: 2,
      abroadYears: 2,
      prepWhere: 'Dokuz Eylül Üniversitesi (İzmir)',
      trTuitionAnnual: 57160,
      trPrepTuition: 57160,
      trFeeNote: '2026–2027 ÖSYM Bk.183 Resmi: Hazırlık + 1. ve 2. sınıflar için yıllık 57.160 ₺.',
      abroadTuitionAnnual: 35499,
      abroadCurrency: 'USD',
      abroadFeeLabel: '~$35.499 USD/yıl',
      abroadFeeNote: 'DEÜ 2026 bilgilendirme sunumu: yıllık nonresident tuition + fees 35.499 USD.',
      abroadLivingAnnual: 18000,
      abroadLivingLabel: '~$17.500–19.000 USD/yıl (Yurt + Yemek + Sigorta)',
      shortBadge: 'DEÜ: 57.160 ₺ · ABD: ~$35.499/yıl',
      schedule: [
        { period: 'İngilizce Hazırlık', where: 'Dokuz Eylül Üni. (İzmir)', side: 'tr', lang: 'İngilizce', fee: '57.160 ₺/yıl (Yeterlik varsa muaf)' },
        { period: '1. ve 2. Sınıf', where: 'Dokuz Eylül Üni. (İzmir)', side: 'tr', lang: 'İngilizce', fee: '57.160 ₺/yıl' },
        { period: '3. ve 4. Sınıf', where: 'SUNY Albany (ABD)', side: 'abroad', lang: 'İngilizce', fee: '~$35.499 USD/yıl + yaşam' },
      ],
      diplomas: `2 Ayrı Lisans Diploması: Dokuz Eylül Üniversitesi + University at Albany (SUNY)`,
      languageReq: 'DEÜ İngilizce Yeterlik / TOEFL iBT (ABD geçişi öncesi zorunlu)',
      transferRule: 'İlk 2 yıl İzmir\'de, 3. ve 4. yıl ABD\'de (Bk.183)',
      officialUrl: 'https://isletme.deu.edu.tr/tr/suny-albany-programlari',
    };
  }

  // 10. Anadolu Üniversitesi — SUNY Cortland (İktisat)
  if (code === '101010291') {
    return {
      partnerName: 'SUNY Cortland',
      country: 'ABD',
      city: 'Cortland, New York',
      flag: '🇺🇸',
      trUniShort: 'Anadolu Üniversitesi (Eskişehir)',
      trYears: 2,
      abroadYears: 2,
      prepWhere: 'Anadolu Üniversitesi (Eskişehir)',
      trTuitionAnnual: 25000,
      trPrepTuition: 25000,
      trFeeNote: '2024–2025 Anadolu program sayfası: yıllık 25.000 ₺ (2026–27 doğrulanmadı).',
      abroadTuitionAnnual: 18984,
      abroadCurrency: 'USD',
      abroadFeeLabel: '~$18.984 USD/yıl',
      abroadFeeNote: '2026–2027 genel nonresident tarife: 17.180 USD + 1.804 USD kampüs harcı; özel burslar hariç.',
      abroadLivingAnnual: 17500,
      abroadLivingLabel: '~$17.500 USD/yıl (Yurt + Yemek + Sigorta)',
      shortBadge: 'Anadolu: 25.000 ₺ (2024–25) · ABD: ~$18.984/yıl',
      schedule: [
        { period: 'İngilizce Hazırlık', where: 'Anadolu Üni. (Eskişehir)', side: 'tr', lang: 'İngilizce', fee: '25.000 ₺/yıl (Muafiyet varsa atlanır)' },
        { period: '1. ve 2. Sınıf', where: 'Anadolu Üni. (Eskişehir)', side: 'tr', lang: 'İngilizce', fee: '25.000 ₺/yıl' },
        { period: '3. ve 4. Sınıf', where: 'SUNY Cortland (ABD)', side: 'abroad', lang: 'İngilizce', fee: '~$18.984 USD/yıl + yaşam' },
      ],
      diplomas: '2 Ayrı Lisans Diploması: Anadolu Üniversitesi İktisat + SUNY Cortland Economics',
      languageReq: 'Anadolu Üni. İngilizce Yeterlik / TOEFL iBT',
      transferRule: 'İlk 2 yıl Eskişehir\'de, 3. ve 4. yıl ABD\'de (Bk.165)',
      officialUrl: 'https://uib.anadolu.edu.tr/cift-diploma-programlari',
    };
  }

  // 11. Pamukkale Üniversitesi — SUNY Cortland (Ekonomi)
  if (['108690317','108690338','108690443'].includes(code)) {
    const subject = code === '108690317'?'Ekonomi':code === '108690338'?'Siyaset Bilimi ve Kamu Yönetimi':'İngiliz Dili ve Edebiyatı';
    return {
      partnerName: 'SUNY Cortland',
      country: 'ABD',
      city: 'Cortland, New York',
      flag: '🇺🇸',
      trUniShort: 'Pamukkale Üniversitesi (Denizli)',
      trYears: 2,
      abroadYears: 2,
      prepWhere: 'Pamukkale Üniversitesi (Denizli)',
      trTuitionAnnual: 57000,
      trPrepTuition: 57000,
      trFeeNote: '2026–2027 PAÜ güz tarifesi dönemlik 28.500 ₺; yıllıklaştırılmış 57.000 ₺.',
      abroadTuitionAnnual: 11484,
      abroadCurrency: 'USD',
      abroadFeeLabel: '~$11.484 USD/yıl',
      abroadFeeNote: '2026–2027 genel nonresident ücret 17.180 + 1.804 USD; PAÜ programı ve SUNY Cortland uluslararası öğrenciler için 7.500 USD/yıl burs belirtir. Net yaklaşık, kesin burs/fatura teyidi gerekir.',
      abroadLivingAnnual: 17500,
      abroadLivingLabel: '~$17.500 USD/yıl (Yurt + Yemek + Sigorta)',
      shortBadge: 'PAÜ: 57.000 ₺ · ABD: ~$11.484/yıl',
      schedule: [
        { period: 'İngilizce Hazırlık', where: 'Pamukkale Üni. (Denizli)', side: 'tr', lang: 'İngilizce', fee: '57.000 ₺/yıl (Muafiyet varsa atlanır)' },
        { period: '1. ve 2. Sınıf', where: 'Pamukkale Üni. (Denizli)', side: 'tr', lang: 'İngilizce', fee: '57.000 ₺/yıl' },
        { period: '3. ve 4. Sınıf', where: 'SUNY Cortland (ABD)', side: 'abroad', lang: 'İngilizce', fee: '~$11.484 USD/yıl + yaşam' },
      ],
      diplomas: `2 Ayrı Lisans Diploması: Pamukkale Üniversitesi + SUNY Cortland · ${subject}`,
      languageReq: 'PAÜ İngilizce Yeterlik / TOEFL iBT',
      transferRule: 'İlk 2 yıl Denizli\'de, 3. ve 4. yıl ABD\'de (Bk.50)',
      officialUrl: 'https://www.pau.edu.tr/iibf/tr/sayfa/suny-cift-diploma-programlari',
    };
  }

  // 12. Dokuz Eylül Üniversitesi — Gence Devlet Üniversitesi (İktisat)
  if (code === '103100430') {
    return {
      partnerName: 'Gence Devlet Üniversitesi',
      country: 'Azerbaycan',
      city: 'Gence',
      flag: '🇦🇿',
      trUniShort: 'Dokuz Eylül Üniversitesi (İzmir)',
      trYears: 2,
      abroadYears: 2,
      prepWhere: 'Gerekirse 1 yıl Azerice dil kursu (Gence)',
      trTuitionAnnual: 56000,
      trPrepTuition: 0,
      trFeeNote: '2026–2027 ÖSYM Bk.345 Resmi: DEÜ 1. ve 2. sınıflar için yıllık 56.000 ₺.',
      abroadTuitionAnnual: null,
      abroadCurrency: 'AZN',
      abroadFeeLabel: '~1.000 AZN/yıl (2026–27 doğrulanmadı)',
      abroadFeeNote: 'Eski yaklaşık tutar; çift diploma için 2026–27 tarife teyit edilmedi. Kur ve toplam hesaplanmaz.',
      projectionUnavailable:true,
      abroadLivingAnnual: null,
      abroadLivingLabel: '~300–450 USD/ay (~4.000 USD/yıl · Gence Yaşam)',
      shortBadge: 'DEÜ: 56.000 ₺ · Azerbaycan: ~1.000 AZN (teyitsiz)',
      schedule: [
        { period: '1. ve 2. Sınıf', where: 'Dokuz Eylül Üni. (İzmir)', side: 'tr', lang: 'Türkçe', fee: '56.000 ₺/yıl' },
        { period: '3. ve 4. Sınıf', where: 'Gence Devlet Üni. (Azerbaycan)', side: 'abroad', lang: 'Azerbaycan Türkçesi', fee: '~1.000 AZN (~$600–1.000)/yıl + yaşam' },
      ],
      diplomas: '2 Ayrı Lisans Diploması: Dokuz Eylül Üniversitesi + Gence Devlet Üniversitesi',
      languageReq: 'DEÜ\'de Türkçe, Gence\'de Azerbaycan Türkçesi (yeterlik sınavı geçilemezse 1 yıl dil kursu)',
      transferRule: 'İlk 2 yıl İzmir\'de, 3. ve 4. yıl Gence\'de (Bk.345)',
      officialUrl: 'https://iibf.deu.edu.tr/iktisat-uolp-gence-devlet-universitesi',
    };
  }

  // 13. Yeditepe Üniversitesi — Batı Kanada Huron Üniversitesi (Ekonomi)
  if (code === '206100451') {
    const trAnnual = Number(program.tuition) || null;
    return {
      partnerName: 'Huron University College (Western Univ.)',
      country: 'Kanada',
      city: 'London, Ontario',
      flag: '🇨🇦',
      trUniShort: 'Yeditepe Üniversitesi (İstanbul)',
      trYears: 2,
      abroadYears: 2,
      prepWhere: 'Yeditepe Üniversitesi (İstanbul)',
      trTuitionAnnual: trAnnual,
      trPrepTuition: trAnnual,
      trFeeNote: `Katalogda kayıtlı Yeditepe Üniversitesi yıllık ücreti: ${fmtTry(trAnnual)} (KDV dahil).`,
      abroadTuitionAnnual: 40000,
      abroadCurrency: 'CAD',
      abroadFeeLabel: '~$40.000 CAD/yıl (~$29.000 USD)',
      abroadFeeNote: 'Huron University College uluslararası lisans öğrenim ücreti (~38.000–45.000 CAD/yıl + zorunlu sağlık sigortası).',
      abroadLivingAnnual: 16500,
      abroadLivingLabel: '~$16.500 CAD/yıl (Kanada Yurt + Yemek + Sigorta)',
      shortBadge: `Yeditepe: ${fmtTry(trAnnual)} · Kanada: ~40.000 CAD/yıl`,
      schedule: [
        { period: 'İngilizce Hazırlık', where: 'Yeditepe Üni. (İstanbul)', side: 'tr', lang: 'İngilizce', fee: `${fmtTry(trAnnual)}/yıl (Muafiyet varsa atlanır)` },
        { period: '1. ve 2. Sınıf', where: 'Yeditepe Üni. (İstanbul)', side: 'tr', lang: 'İngilizce', fee: `${fmtTry(trAnnual)}/yıl` },
        { period: '3. ve 4. Sınıf', where: 'Huron University (Kanada)', side: 'abroad', lang: 'İngilizce', fee: '~40.000 CAD/yıl + yaşam' },
      ],
      diplomas: '2 Ayrı Lisans Diploması: Yeditepe Üniversitesi + Huron University (Western University, Kanada)',
      languageReq: 'Yeditepe İngilizce Yeterlik / IELTS 6.5+ (Kanada geçişi için)',
      transferRule: 'İlk 2 yıl İstanbul\'da, son 2 yıl Kanada Ontario\'da (Bk.269)',
      officialUrl: 'https://yeditepe.edu.tr',
    };
  }

  // 14. Yeditepe Üniversitesi — North Carolina Wilmington (UNCW) (İşletme)
  if (code === '206100500') {
    const trAnnual = Number(program.tuition) || null;
    return {
      partnerName: 'Univ. of North Carolina Wilmington (UNCW)',
      country: 'ABD',
      city: 'Wilmington, North Carolina',
      flag: '🇺🇸',
      trUniShort: 'Yeditepe Üniversitesi (İstanbul)',
      trYears: 2,
      abroadYears: 2,
      prepWhere: 'Yeditepe Üniversitesi (İstanbul)',
      trTuitionAnnual: trAnnual,
      trPrepTuition: trAnnual,
      trFeeNote: `Katalogda kayıtlı Yeditepe Üniversitesi yıllık ücreti: ${fmtTry(trAnnual)} (KDV dahil).`,
      abroadTuitionAnnual: 26098,
      abroadCurrency: 'USD',
      abroadFeeLabel: '~$26.098 USD/yıl',
      abroadFeeNote: '2026–2027 UNCW genel nonresident tarife: 23.275 USD öğrenim + 2.823 USD harç; sigorta ayrı.',
      abroadLivingAnnual: 16000,
      abroadLivingLabel: '~$16.000 USD/yıl (ABD Yurt + Yemek + Sigorta)',
      shortBadge: `Yeditepe: ${fmtTry(trAnnual)} · ABD: ~$26.098/yıl`,
      schedule: [
        { period: 'İngilizce Hazırlık', where: 'Yeditepe Üni. (İstanbul)', side: 'tr', lang: 'İngilizce', fee: `${fmtTry(trAnnual)}/yıl (Muafiyet varsa atlanır)` },
        { period: '1. ve 2. Sınıf', where: 'Yeditepe Üni. (İstanbul)', side: 'tr', lang: 'İngilizce', fee: `${fmtTry(trAnnual)}/yıl` },
        { period: '3. ve 4. Sınıf', where: 'UNCW (ABD, North Carolina)', side: 'abroad', lang: 'İngilizce', fee: '~$26.098 USD/yıl + yaşam' },
      ],
      diplomas: '2 Ayrı Lisans Diploması: Yeditepe Üniversitesi + UNCW (Cameron School of Business)',
      languageReq: 'Yeditepe İngilizce Yeterlik / TOEFL iBT (ABD geçişi için)',
      transferRule: 'İlk 2 yıl İstanbul\'da, son 2 yıl ABD North Carolina\'da (Bk.269)',
      officialUrl: 'https://yeditepe.edu.tr',
    };
  }

  return null;
}

// The domestic campus fraction per school year, e.g. 0.5 = one semester.
// Fee obligations may differ from physical presence (Altınbaş charges every year).
const UOLP_PLAN_BY_CODE = Object.freeze({
  '105510317':[1,1,.5,0], '105510326':[1,1,.5,0],
  '108410221':[1,0,1,0], '108410239':[1,0,1,0], '108410248':[1,0,1,0], '108410257':[1,0,1,0],
  '108410584':[1,.5,0,0], '105690587':[0,0,1,1],
  '202910736':[0,0,1,1], '202910799':[0,0,1,1],
  '105600528':[0,0,1,1], '105600535':[0,0,1,1], '105600542':[0,0,1,1],
  '105600549':[0,0,1,1], '105600493':[0,0,1,1], '105600500':[0,0,1,1], '105600507':[0,0,1,1],
  '107200444':[0,0,1,1], '107200458':[0,0,1,1], '107200472':[0,0,1,1],
  '103110936':[1,1,0,0], '103110927':[1,1,0,0], '103190740':[1,1,0,0],
  '101010291':[1,1,0,0], '108690317':[1,1,0,0], '108690338':[1,1,0,0], '108690443':[1,1,0,0],
  '103100430':[1,1,0,0], '206100451':[1,1,0,0], '206100500':[1,1,0,0],
});

const ITU_TARIFF_URL = 'https://www.sis.itu.edu.tr/TR/ogrenci/katki-payi-ogrenim-ucreti/ucretler/20271020/ogrenim-ucretleri.php';
const NEW_PALTZ_TARIFF_URL = 'https://www.newpaltz.edu/financialaid/costs.html';
const METU_TARIFF_URL = 'https://suny.metu.edu.tr/ucretler';
const CORTLAND_TARIFF_URL = 'https://www2.cortland.edu/cost-aid/student-accounts-office/tuition-and-costs/';
const DEU_TARIFF_URL = 'https://denizcilik.deu.edu.tr/wp-content/uploads/2026/08/2026_YKS_Rehber_E-Kayit.pdf#page=5';
const isUolpProgram = (program) => Boolean(program?._isUolp) || /\buolp\b|çift diploma|suny/i.test(String(program?.department || ''));

export function getUolpGuideForProgram(program) {
  const guide = resolveUolpGuide(program);
  if (!guide) return null;
  const code = String(program.code || '');
  const plan = guide.campusPlan || UOLP_PLAN_BY_CODE[code];
  if (!Array.isArray(plan) || plan.length !== 4 || plan.some(f => ![0,.5,1].includes(f))) return null;
  guide.campusPlan = plan;
  guide.trFeePlan = ['202910736','202910799'].includes(code) ? [1,1,1,1] : plan;
  guide.trFeeYears = guide.trFeePlan.reduce((a,b) => a + b, 0);
  guide.prepSide ||= guide.schedule[0]?.period.toLocaleLowerCase('tr').includes('hazırlık') ? guide.schedule[0].side : 'tr';
  guide.trYears = plan.reduce((a,b) => a + b, 0);
  guide.abroadYears = plan.length - guide.trYears;
  if (['105510317','105510326'].includes(code)) {
    guide.trVerified = true; guide.trSourceUrl = ITU_TARIFF_URL; guide.abroadSourceUrl = NEW_PALTZ_TARIFF_URL;
    guide.abroadFeeNote += ' Yaz okulu ayrıca ücretlendirileceği için hesap tahmindir.';
  } else if (['108410221','108410239','108410248','108410257'].includes(code)) {
    guide.trVerified = true; guide.trSourceUrl = METU_TARIFF_URL; guide.abroadSourceUrl = METU_TARIFF_URL;
    guide.abroadFeeNote += ' Kampüs harçlarının ve %50 indirimin kesin uygulaması için fatura teyidi gerekir.';
  } else if (code === '108410584') {
    guide.trVerified = true; guide.trSourceUrl = 'https://ncc.metu.edu.tr/tr/node/1531'; guide.abroadSourceUrl = NEW_PALTZ_TARIFF_URL;
    // 20.000 TL registration fee is published separately; charged for home campus semesters
    // only in this model; other registration periods need confirmation.
    guide.registrationFeeAnnual = 20000;
    guide.trFeeNote += ' Modelde KKTC dönemleri için ayrıca kayıt harcı eklenir.';
  } else if (code === '105690587') {
    guide.trSourceUrl = 'https://hukuk.istanbul.edu.tr'; guide.abroadSourceUrl = 'https://www.uni-hamburg.de/campuscenter/studienorganisation/studienverlauf/beitraege-gebuehren/semesterbeitrag';
    guide.projectionUnavailable = true; // stale 2025/26 price, no false current totals.
  } else if (['202910736','202910799'].includes(code)) {
    guide.trVerified = code === '202910736' || (program.tuitionVerification === 'verified' && program.tuitionCurrency === 'TRY');
    guide.trSourceUrl = 'https://altinbas.edu.tr/akademik/fakulteler/hukuk/cift-diplomali-hukuk-lisans-programi/ucretleri-ve-burslari.web';
    guide.abroadSourceUrl = 'https://studsek.uni-koeln.de/studium/rueckmeldung__semesterbeitrag/uebersicht_semesterbeitraege_seit_dem_sommersemester_2015/index_ger.html';
    guide.abroadFeeNote = '2026/27 güz dönemi katkı payı 355,65 € (yıllıklandırılmış yaklaşık 712 €). Altınbaş ücreti Köln yıllarında da devam eder.';
    if (!guide.trVerified) guide.projectionUnavailable = true;
  } else if (['103110936','103110927','103190740'].includes(code)) {
    guide.trVerified = true; guide.trSourceUrl = DEU_TARIFF_URL;
    guide.abroadSourceUrl = 'https://isletme.deu.edu.tr/wp-content/uploads/2026/11/DEU-SOPHOMORES-2026-10-09.pdf#page=37';
  } else if (code === '101010291') {
    guide.trSourceUrl = 'https://abp.anadolu.edu.tr/tr/program/hakkinda/214/8/1'; guide.abroadSourceUrl = CORTLAND_TARIFF_URL;
    guide.projectionUnavailable = true;
  } else if (['108690317','108690338','108690443'].includes(code)) {
    guide.trVerified = true; guide.trSourceUrl = 'https://d.pau.edu.tr/8f24a66f#page=1'; guide.abroadSourceUrl = CORTLAND_TARIFF_URL;
  } else if (code === '103100430') {
    guide.trVerified = true; guide.trSourceUrl = DEU_TARIFF_URL;
  } else if (['206100451','206100500'].includes(code)) {
    guide.trVerified = program.tuitionVerification === 'verified' && program.tuitionCurrency === 'TRY';
    guide.trSourceUrl = program.tuitionSourceUrl || 'https://yeditepe.edu.tr';
    if (code === '206100500') guide.abroadSourceUrl = 'https://uncw.edu/seahawk-life/money-matters/financial-aid/affording-your-education/cost-of-attendance';
    if (!guide.trVerified) guide.projectionUnavailable = true;
  }
  guide.trSourceUrl ||= guide.officialUrl;
  if (['107200444','107200458','107200472'].includes(code)) guide.projectionUnavailable = true;
  if (guide.trTuitionAnnual == null || guide.abroadTuitionAnnual == null) guide.projectionUnavailable = true;
  guide.tuitionVerification = guide.trVerified && guide.abroadVerified ? 'verified' : 'unverified';
  if (!guide.trVerified) {
    guide.trFeeNote += ' 2026–27 doğrulanmadı; önceki kayıt/tahmin, kesin ücret değildir.';
    if (!guide.shortBadge.includes('2025–26') && !guide.shortBadge.includes('2024–25')) {
      // Preserve the two-column card, but visibly mark the domestic reference.
      guide.shortBadge = guide.shortBadge.replace(/(^| · )((?:Altınbaş|Yeditepe):[^·]+?)(?= · |$)/, '$1$2 (teyitsiz)');
    }
  }
  if (!guide.abroadVerified) guide.abroadFeeNote += ' Yurt dışı tutar yaklaşık referanstır; UOLP faturası ayrıca doğrulanmalıdır.';
  return guide;
}

const PARTIAL_UOLP_TARIFFS = {
  '105590153': {text:'İTÜ: 68.592 ₺/yıl',url:ITU_TARIFF_URL},
  '105510089': {text:'İTÜ: 90.784 ₺/yıl',url:ITU_TARIFF_URL},
  '105510256': {text:'İTÜ: 90.784 ₺/yıl',url:ITU_TARIFF_URL},
  '105590123': {text:'İTÜ: 90.784 ₺/yıl',url:ITU_TARIFF_URL},
  '105590132': {text:'İTÜ: 90.784 ₺/yıl',url:ITU_TARIFF_URL},
  '105590136': {text:'İTÜ: 114.288 ₺/yıl',url:ITU_TARIFF_URL},
  '105511078': {text:'İTÜ: 5.000 USD karşılığı TL/yıl',url:ITU_TARIFF_URL},
  '105510026': {text:'İTÜ: 114.288 ₺/yıl',url:ITU_TARIFF_URL},
  '105510035': {text:'İTÜ: 57.144 ₺/yıl',url:ITU_TARIFF_URL},
  '103190712': {text:'DEÜ: 40.000 ₺/yıl',url:DEU_TARIFF_URL},
  '107200437': {text:'IUS: 4.050 €/yıl (%25 ind.)',url:'https://www.ius.edu.ba/tr/ogrenim-ucretleri-burslar'},
  '107200479': {text:'IUS: 4.500 €/yıl (%25 ind.)',url:'https://www.ius.edu.ba/tr/ogrenim-ucretleri-burslar'},
  '107200486': {text:'IUS: 4.050 €/yıl (%25 ind.)',url:'https://www.ius.edu.ba/tr/ogrenim-ucretleri-burslar'},
};

const feeMeta = (program) => {
  const verified = program?.tuitionVerification === 'verified';
  const currency = String(program?.tuitionCurrency || (Number(program?.tuitionEur) > 0 ? 'EUR' : 'TRY'));
  const amount = program?.tuitionAmount != null ? Number(program.tuitionAmount)
    : Number(currency === 'EUR' ? program?.tuitionEur : program?.tuition);
  return {
    verified, amount: Number.isFinite(amount) && amount > 0 ? amount : null, currency,
    year: verified || program?.tuitionVerification === 'free' ? String(program.tuitionYear || '2026–2027') : '2026–27 doğrulanmadı',
    source: /^https?:\/\//i.test(String(program?.tuitionSourceUrl || '')) ? program.tuitionSourceUrl : '',
    note: String(program?.tuitionNote || ''),
  };
};

/**
 * Returns a concise, high-clarity tuition summary for ANY program (UOLP, Vakıf, KKTC, Devlet)
 * used on search result rows, mobile cards, and saved preference cards.
 */
export function getCompactTuitionBadge(program) {
  if (!program) return null;
  const uolp = getUolpGuideForProgram(program);
  if (uolp) {
    return {
      kind: 'uolp',
      verification:uolp.tuitionVerification,
      text: uolp.shortBadge,
      title: `${uolp.trUniShort} (${fmtTry(uolp.trTuitionAnnual)}/yıl) + ${uolp.partnerName} (${uolp.abroadFeeLabel}) · ${uolp.tuitionVerification === 'verified' ? '2026–27 resmî tarife' : 'Kısmen tahmini/teyitsiz; ayrıntıya bakınız'}`,
    };
  }

  if (isUolpProgram(program)) {
    const partial = PARTIAL_UOLP_TARIFFS[String(program.code || '')];
    if (partial) return {kind:'uolp',verification:'unverified',text:partial.text+' · Diğer ücret: Teyit gerekli', title:'2026–27 yalnız bu ücret doğrulandı; çift diploma toplamı henüz teyitsiz.'};
    return {kind:'unverified', verification:'unverified', text:'Çift diploma · ücret doğrulanmadı', title:'2026–27 programın her iki kampüsüne ait güvenilir ücret ve dönem verisi henüz eşleştirilemedi.'};
  }
  const schol = String(program.scholarship || '').toLocaleLowerCase('tr');
  const rawType = String(program.universityType || program.uniType || '').toLocaleUpperCase('tr');
  const isPaidType = ['VAKIF','KKTC','YURTDIŞI','KKTC/DİĞER','DİĞER','YURT DIŞI'].includes(rawType) || /ücretli|indirimli/.test(schol) && !schol.includes('ücretsiz');
  if (program.tuitionVerification === 'free' && !isPaidType && !schol.includes('burslu')) return null;
  if (program.tuitionVerification === 'free' || (isPaidType && schol.includes('burslu') && !schol.includes('%'))) {
    return {kind:'free',verification:'free',text:'0 ₺ · %100 Burslu',title:'Burs kapsamındaki öğrenim ücreti; kayıt, yaşam ve ek masraflar ayrı olabilir.'};
  }
  const meta = feeMeta(program);
  if (meta.amount != null) {
    const price = fmtCurrency(meta.amount,meta.currency);
    return {
      kind:meta.verified?'paid':'unverified',
      verification:meta.verified?'verified':'unverified',
      text:meta.verified?`${price}/yıl${Number(program.tuitionAdditionalFee)>0?' · Materyal '+fmtTry(program.tuitionAdditionalFee)+'/yıl':''}`:program.tuitionVerification==='conflicting'?`${price}/yıl · teyit gerekli`:`2026–27 doğrulanmadı · ${price} (eski kayıt)`,
      title:meta.verified?`${meta.year} doğrulanmış yıllık öğrenim ücreti`:program.tuitionVerification==='conflicting'?'2026–27 resmî kaynak tutarsızlığı: kesin tutarı kayıt biriminden teyit ediniz.':'2026–27 doğrulanmadı; önceki kayıt kesin veya güncel ücret değildir.'
    };
  }
  if (isPaidType || program.tuitionVerification === 'unverified') return {kind:'unverified', verification:'unverified', text:'2026–27 ücret doğrulanmadı',title:'Güncel öğrenim ücretini üniversiteden teyit ediniz.'};
  return null;
}

/**
 * Computes a year-by-year 4–5 year nominal TL cost projection under user-controlled
 * annual Vakıf/TR tuition inflation (%) and target foreign exchange rate (for UOLP).
 */
export function computeTuitionShockProjection(
  program,
  { inflationPct = 50, fxRate = null, includePrep = null, includeAbroadLiving = true, usdTry = null, eurTry = 41 } = {},
) {
  if (!program) return null;
  const uolp = getUolpGuideForProgram(program);
  const pct = inflationPct == null || inflationPct === '' ? 50 : Number(inflationPct);
  const infl = Math.max(0, Math.min(120, Number.isFinite(pct) ? pct : 50)) / 100;
  const langLower = String(program.language || '').toLocaleLowerCase('tr');
  const defaultPrep = /ingilizce|almanca|fransızca|rusça|arapça/.test(langLower);
  const usePrep = includePrep === null || includePrep === undefined ? defaultPrep : Boolean(includePrep);
  const baseYear = 2026;

  if (uolp) {
    if (uolp.projectionUnavailable) return null;
    const currency = uolp.abroadCurrency || 'USD';
    const baseUsd = Number.isFinite(Number(usdTry)) && Number(usdTry) > 0 ? Number(usdTry) : Math.round((Number(eurTry) || 41) * 0.93);
    const defaultFx = currency === 'EUR' ? (Number(eurTry) > 0 ? Number(eurTry) : Math.round(baseUsd * 1.08)) : currency === 'CAD' ? Math.round(baseUsd * 0.72) : currency === 'TRY' ? 1 : baseUsd;
    const activeFx = Number.isFinite(Number(fxRate)) && Number(fxRate) > 0 ? Number(fxRate) : defaultFx;
    const trAnnual = Number(uolp.trTuitionAnnual) || 0;
    const registrationFeeAnnual = Number(uolp.registrationFeeAnnual) || 0;
    const trPrep = (Number(uolp.trPrepTuition ?? trAnnual) || 0) + registrationFeeAnnual;
    const abroadAnnualFx = Number(uolp.abroadTuitionAnnual) || 0;
    const abroadLivingFx = includeAbroadLiving ? Number(uolp.abroadLivingAnnual) || 0 : 0;

    const rows = [];
    let yrIdx = 0;
    if (usePrep) {
      const prepAbroad = Number(uolp.abroadPrepTuition) || 0;
      const isAbroadPrep = uolp.prepSide === 'abroad';
      const tlVal = isAbroadPrep ? Math.round((prepAbroad + abroadLivingFx) * activeFx) : Math.round(trPrep);
      rows.push({
        label: 'Hazırlık',
        acadYear: `${baseYear + yrIdx}–${String(baseYear + yrIdx + 1).slice(-2)}`,
        where: isAbroadPrep ? `${uolp.flag} ${uolp.country}` : `🇹🇷 ${uolp.trUniShort}`,
        isAbroad: isAbroadPrep,
        fxAmount: isAbroadPrep ? Math.round(prepAbroad + abroadLivingFx) : null,
        tlAmount: tlVal,
        baseTlAmount: isAbroadPrep ? Math.round((prepAbroad + abroadLivingFx)*defaultFx) : Math.round(trPrep),
      });
      yrIdx++;
    }

    // Use the same explicit, chronological campus plan shown in the study roadmap.
    for (let u = 1; u <= uolp.campusPlan.length; u++) {
      const trFrac = uolp.campusPlan[u-1];
      const abFrac = 1-trFrac;
      const trFeeFrac = uolp.trFeePlan[u-1];

      const trInflFactor = Math.pow(1 + infl, yrIdx);
      const abInflFactor = Math.pow(1.04, yrIdx); // ~4% annual abroad university fee adjustment
      const trBaseTl = Math.round(trAnnual * trFeeFrac + registrationFeeAnnual*trFrac);
      const trTl = Math.round(trBaseTl * trInflFactor);
      const abFx = Math.round((abroadAnnualFx + abroadLivingFx) * abFrac * abInflFactor);
      const abBaseFx = Math.round((abroadAnnualFx + abroadLivingFx) * abFrac);
      const abTl = Math.round(abFx * activeFx);
      const abBaseTl = Math.round(abBaseFx * defaultFx);

      const where =
        trFrac > 0 && abFrac > 0
          ? `${uolp.trUniShort} + ${uolp.flag} Karma`
          : abFrac > 0
            ? `${uolp.flag} ${uolp.country}`
            : `🇹🇷 ${uolp.trUniShort}`;

      rows.push({
        label: `${u}. Sınıf`,
        acadYear: `${baseYear + yrIdx}–${String(baseYear + yrIdx + 1).slice(-2)}`,
        where,
        isAbroad: abFrac > 0,
        trFraction:trFrac, abroadFraction:abFrac, trFeeFraction:trFeeFrac,
        fxAmount: abFx > 0 ? abFx : null,
        tlAmount: trTl + abTl,
        baseTlAmount: trBaseTl + abBaseTl,
      });
      yrIdx++;
    }

    const totalTl = rows.reduce((s, r) => s + r.tlAmount, 0);
    const totalBaseTl = rows.reduce((s, r) => s + r.baseTlAmount, 0);
    const totalFx = rows.reduce((s, r) => s + (r.fxAmount || 0), 0);
    return {
      kind: 'uolp',
      tuitionVerification:uolp.tuitionVerification,
      currency,
      activeFx,
      defaultFx,
      inflationPct: Math.round(infl * 100),
      usePrep,
      includeAbroadLiving,
      rows,
      totalTl,
      totalBaseTl,
      totalFx,
      diffTl: totalTl - totalBaseTl,
    };
  }

  // No incomplete UOLP schedule or guessed foreign exchange in a generic projection.
  if (isUolpProgram(program)) return null;
  const meta = feeMeta(program);
  if (!meta.verified || meta.currency !== 'TRY') return null;
  // Paid Vakıf / KKTC
  const scholLower = String(program.scholarship || '').toLocaleLowerCase('tr');
  const isFullBurs = scholLower.includes('burslu') && !scholLower.includes('%');
  const tu = meta.amount;
  if (isFullBurs || !Number.isFinite(tu) || tu <= 0) return null;

  const normalYears = getProgramNormalYears(program);
  const rows = [];
  let yrIdx = 0;
  if (usePrep) {
    rows.push({
      label: 'Hazırlık',
      acadYear: `${baseYear}–${String(baseYear + 1).slice(-2)}`,
      where: '🇹🇷 Kampüs',
      isAbroad: false,
      fxAmount: null,
      tlAmount: Math.round(tu),
      baseTlAmount: Math.round(tu),
    });
    yrIdx++;
  }
  for (let u = 1; u <= normalYears; u++) {
    const tlVal = Math.round(tu * Math.pow(1 + infl, yrIdx));
    rows.push({
      label: `${u}. Sınıf`,
      acadYear: `${baseYear + yrIdx}–${String(baseYear + yrIdx + 1).slice(-2)}`,
      where: '🇹🇷 Kampüs',
      isAbroad: false,
      fxAmount: null,
      tlAmount: tlVal,
      baseTlAmount: Math.round(tu),
    });
    yrIdx++;
  }
  const totalTl = rows.reduce((s, r) => s + r.tlAmount, 0);
  const totalBaseTl = rows.reduce((s, r) => s + r.baseTlAmount, 0);
  return {
    kind: 'vakif',
    currency: 'TRY',
    activeFx: null,
    defaultFx: null,
    inflationPct: Math.round(infl * 100),
    usePrep,
    normalYears,
    includeAbroadLiving: false,
    rows,
    totalTl,
    totalBaseTl,
    totalFx: 0,
    diffTl: totalTl - totalBaseTl,
  };
}

export function renderTuitionShockSimBodyHtml(program, opts = {}) {
  const escapeHtml = opts.escapeHtml || ((s) => String(s || ''));
  const sim = computeTuitionShockProjection(program, opts);
  if (!sim) return '';

  const fmtCompact = (v) => {
    const n = Math.round(Number(v) || 0);
    if (n >= 1000000) return `${(n / 1000000).toFixed(2).replace('.', ',')}M ₺`;
    return fmtTry(n);
  };
  const ratio = sim.totalBaseTl > 0 ? ((sim.totalTl / sim.totalBaseTl - 1) * 100).toFixed(0) : '0';

  return `
    <div class="tshock-summary-row tabular">
      <div class="tshock-kpi is-main">
        <span>${sim.rows.length} Yıllık Enflasyonlu Toplam</span>
        <strong>${fmtCompact(sim.totalTl)}</strong>
        <small>${fmtTry(sim.totalTl)}${sim.totalFx > 0 ? ` · ~${fmtCurrency(sim.totalFx, sim.currency)}` : ''}</small>
      </div>
      <div class="tshock-kpi">
        <span>Sabit Cari Fiyatla Fark</span>
        <strong class="${sim.diffTl > 0 ? 'is-warn' : ''}">${sim.diffTl > 0 ? `+${fmtCompact(sim.diffTl)}` : '0 ₺'}</strong>
        <small>Cari: ${fmtCompact(sim.totalBaseTl)}${Number(ratio) > 0 ? ` (+%${ratio})` : ''}</small>
      </div>
    </div>

    <div class="tshock-table-wrap">
      <table class="tshock-table tabular">
        <thead>
          <tr>
            <th>Dönem</th>
            <th>Yıl</th>
            <th>Yer</th>
            <th style="text-align:right;">Tahmini Ödeme</th>
          </tr>
        </thead>
        <tbody>
          ${sim.rows
            .map(
              (r) => `<tr class="${r.isAbroad ? 'is-abroad-row' : ''}">
                <td><strong>${escapeHtml(r.label)}</strong></td>
                <td class="tshock-yr">${escapeHtml(r.acadYear)}</td>
                <td>${escapeHtml(r.where)}</td>
                <td style="text-align:right;">
                  <strong>${fmtTry(r.tlAmount)}</strong>
                  ${r.fxAmount ? `<small class="tshock-fx">(${fmtCurrency(r.fxAmount, sim.currency)})</small>` : ''}
                </td>
              </tr>`,
            )
            .join('')}
        </tbody>
      </table>
    </div>`;
}

function renderTuitionShockSimBoxHtml(program, opts = {}) {
  const sim = computeTuitionShockProjection(program, opts);
  if (!sim) return '';
  const isUolp = sim.kind === 'uolp';
  const infl = sim.inflationPct;
  const fx = sim.activeFx;
  const fxLabel = sim.currency === 'EUR' ? 'EUR/₺' : sim.currency === 'CAD' ? 'CAD/₺' : 'USD/₺';

  return `<div class="tuition-shock-sim" id="tuitionShockSimBox">
    <div class="tshock-head">
      <div>
        <div class="tshock-title sf-inline-lbl">${SF_SYM.chart} ${sim.rows.length} Yıllık Enflasyon${isUolp ? ' &amp; Kur Şoku' : ' Maliyet'} Simülatörü</div>
        <div class="tshock-sub">${isUolp ? '2026–27 baz tarife; TR ücretleri seçili zamla, döviz ücretleri sabit kur ve varsayılan yıllık %4 artışla modellenir. Yaklaşık tahmindir.' : 'Yıllık zam varsayımıyla tahmini toplamı hesapla; gelecek tarife kesin değildir.'}</div>
      </div>
      <div class="tshock-presets" role="group" aria-label="Enflasyon senaryoları">
        ${[
          { v: 35, lbl: '%35 Ilımlı' },
          { v: 50, lbl: '%50 Baz' },
          { v: 65, lbl: '%65 Yüksek' },
        ]
          .map(
            (pr) => `<button type="button" class="tshock-preset-btn ${infl === pr.v ? 'active' : ''}" data-tshock-preset="${pr.v}">${pr.lbl}</button>`,
          )
          .join('')}
      </div>
    </div>

    <div class="tshock-controls">
      <label class="tshock-slider-field">
        <span>Yıllık Zam</span>
        <input type="range" id="tshockInflSlider" min="0" max="120" step="5" value="${infl}" />
        <strong class="tabular" id="tshockInflVal">%${infl}</strong>
      </label>
      ${isUolp
        ? `<label class="tshock-slider-field">
            <span>Ort. ${fxLabel}</span>
            <input type="range" id="tshockFxSlider" min="32" max="80" step="1" value="${fx}" />
            <strong class="tabular" id="tshockFxVal">${fx} ₺</strong>
          </label>`
        : ''}
      <button type="button" class="tshock-prep-chip ${sim.usePrep ? 'active' : ''}" id="tshockPrepToggle" aria-pressed="${sim.usePrep ? 'true' : 'false'}">
        ${sim.usePrep ? `✓ Hazırlık Dahil (${(sim.normalYears || 4) + 1} Yıl)` : `Hazırlık Muaf (${sim.normalYears || 4} Yıl)`}
      </button>
    </div>

    <div id="tuitionShockSimBody">${renderTuitionShockSimBodyHtml(program, opts)}</div>
  </div>`;
}

/**
 * Renders the full Apple HIG Tuition, Scholarship & UOLP Year-by-Year Study Roadmap card
 * inside #detailDrawer (right under the 4 Hero KPI tiles).
 */
export function renderTuitionAndUolpDetailHtml(program, { usdTry = null, eurTry = 41, inflationPct = 50, fxRate = null, includePrep = null, escapeHtml = (v)=>String(v ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;') } = {}) {
  if (!program) return '';
  const uolp = getUolpGuideForProgram(program);
  const resolvedUsd = Number.isFinite(Number(usdTry)) && Number(usdTry) > 0 ? Number(usdTry) : Math.round((Number(eurTry) || 41) * 0.93);
  const resolvedEur = Number(eurTry) > 0 ? Number(eurTry) : Math.round(resolvedUsd * 1.08);
  const cadTry = Math.round(resolvedUsd * 0.72);
  const simOpts = { usdTry: resolvedUsd, eurTry: resolvedEur, inflationPct, fxRate, includePrep, escapeHtml };

  if (uolp) {
    const rate = uolp.abroadCurrency === 'EUR' ? resolvedEur : uolp.abroadCurrency === 'CAD' ? cadTry : resolvedUsd;
    const totalTrTuition = Math.round((uolp.trTuitionAnnual || 0) * uolp.trFeeYears + (uolp.registrationFeeAnnual || 0)*uolp.trYears);
    const totalAbroadTuitionFx = Math.round((uolp.abroadTuitionAnnual || 0) * (uolp.abroadYears || 2));
    const totalAbroadTuitionTry = Math.round(totalAbroadTuitionFx * rate);
    const totalAbroadLivingFx = Math.round((uolp.abroadLivingAnnual || 0) * (uolp.abroadYears || 2));
    const prepAbroadFx = Number(uolp.abroadPrepTuition) || 0;

    return `<section class="drawer-section uolp-detail-section">
      <div class="section-heading">
        <span>${uolp.flag} Çift Diploma (UOLP) Ücretleri &amp; Dönem Takvimi</span>
        <span class="pill" style="background:rgba(88,86,214,0.12);color:#4f46e5;font-weight:650;">${escapeHtml(uolp.partnerName)} · ${escapeHtml(uolp.country)}</span>
      </div>

      <div class="uolp-fee-pair">
        <div class="uolp-fee-card is-tr">
          <div class="uolp-fee-kicker">🇹🇷 Türkiye Ayağı · ${escapeHtml(uolp.trUniShort)}</div>
          <strong class="uolp-fee-big tabular">${uolp.trTuitionAnnual == null ? 'Teyit gerekli' : uolp.trTuitionAnnual > 0 ? `${fmtTry(uolp.trTuitionAnnual)} / yıl` : '0 ₺ / yıl (Burslu)'}</strong>
          <div class="uolp-fee-meta">${escapeHtml(uolp.trFeeNote)}</div>
          <div class="uolp-fee-foot tabular">
            <span>Yerel kampüs: <strong>${String(uolp.trYears).replace('.', ',')} yıl</strong> · Ücret: <strong>${String(uolp.trFeeYears).replace('.', ',')} yıl</strong></span>
            <span>Toplam TR ücreti: <strong>${uolp.trVerified ? fmtTry(totalTrTuition) : '2026–27 teyitsiz'}</strong></span>
          </div>
        </div>

        <div class="uolp-fee-card is-abroad">
          <div class="uolp-fee-kicker">${uolp.flag} Yurt Dışı Ayağı · ${escapeHtml(uolp.partnerName)}</div>
          <strong class="uolp-fee-big tabular">${escapeHtml(uolp.abroadFeeLabel)}</strong>
          <div class="uolp-fee-meta">${escapeHtml(uolp.abroadFeeNote)}</div>
          <div class="uolp-fee-living">
            <span>Tahmini yurt dışı yaşam:</span> <strong>${escapeHtml(uolp.abroadLivingLabel)}</strong>
          </div>
          <div class="uolp-fee-foot tabular">
            <span>Yurt dışı süresi: <strong>${String(uolp.abroadYears).replace('.', ',')} yıl</strong></span>
            <span>${uolp.abroadYears} yıl okul: <strong>${uolp.projectionUnavailable ? 'Teyit gerekli' : '~'+fmtCurrency(totalAbroadTuitionFx, uolp.abroadCurrency)}</strong>${uolp.projectionUnavailable?'':` (~${fmtTry(totalAbroadTuitionTry)})`}</span>
          </div>
        </div>
      </div>

      <div class="uolp-roadmap-box">
        <div class="uolp-roadmap-title">Hangi Sene Nerede Okuyacaksın? (Yıl Yıl Program Akışı)</div>
        <div class="uolp-timeline">
          ${uolp.schedule
            .map(
              (st) => `<div class="uolp-step is-${st.side}">
                <div class="uolp-step-dot" aria-hidden="true"></div>
                <div class="uolp-step-body">
                  <div class="uolp-step-top">
                    <strong class="uolp-step-period">${escapeHtml(st.period)}</strong>
                    <span class="uolp-where-pill is-${st.side}">${st.side === 'tr' ? '🇹🇷' : uolp.flag} ${escapeHtml(st.where)}</span>
                    <span class="uolp-lang-tag">${escapeHtml(st.lang)}</span>
                  </div>
                  <div class="uolp-step-fee tabular">${escapeHtml(st.fee)}</div>
                </div>
              </div>`,
            )
            .join('')}
        </div>
      </div>

      <div class="uolp-facts-grid">
        <div class="uolp-fact-item">
          <span>Verilen Çift Diploma</span>
          <strong>${escapeHtml(uolp.diplomas)}</strong>
        </div>
        <div class="uolp-fact-item">
          <span>Dil Yeterlilik Şartı</span>
          <strong>${escapeHtml(uolp.languageReq)}</strong>
        </div>
        <div class="uolp-fact-item">
          <span>Geçiş &amp; Baraj Koşulları</span>
          <strong>${escapeHtml(uolp.transferRule)}</strong>
        </div>
        <div class="uolp-fact-item">
          <span>Tahmini Yurt Dışı Yaşam (${String(uolp.abroadYears).replace('.', ',')} Yıl)</span>
          <strong class="tabular">~${uolp.abroadLivingAnnual==null?'Teyit gerekli':fmtCurrency(totalAbroadLivingFx, uolp.abroadCurrency)}${prepAbroadFx ? ` (+ ${fmtCurrency(prepAbroadFx, uolp.abroadCurrency)} hazırlık)` : ''}</strong>
        </div>
      </div>

      ${uolp.projectionUnavailable ? '<div class="uolp-source-bar">Maliyet tahmini için güncel iki kampüs ücreti doğrulanmalıdır.</div>' : renderTuitionShockSimBoxHtml(program, simOpts)}

      <div class="uolp-source-bar">
        <span>Tarife dönemi 2026–27 olan değerler resmî kaynakta doğrulandı; tahmini ve eski rakamlar ayrıca belirtilmiştir. Gelecek yıllar, yaz okulu, vize ve yaşam giderleri değişebilir.</span>
        ${uolp.trSourceUrl ? `<a class="btn btn-soft btn-sm" href="${escapeHtml(uolp.trSourceUrl)}" target="_blank" rel="noopener">Yerel kaynak ↗</a>` : ''}
        ${uolp.abroadSourceUrl ? `<a class="btn btn-soft btn-sm" href="${escapeHtml(uolp.abroadSourceUrl)}" target="_blank" rel="noopener">Yurt dışı kaynak ↗</a>` : ''}
      </div>
    </section>`;
  }

  if (isUolpProgram(program)) {
    const partial = PARTIAL_UOLP_TARIFFS[String(program.code || '')];
    return `<section class="drawer-section uolp-detail-section"><div class="section-heading"><span>Çift Diploma (UOLP) Ücretleri</span></div>${partial?`<div class="uolp-fee-card"><strong>${escapeHtml(partial.text)}</strong><small>2026–27 doğrulanmış kısmi ücret (yalnız ilgili kampüs). Diğer kampüs, hazırlık ve dönem sırası ayrı teyit edilmeli.</small><a class="btn btn-soft btn-sm" href="${escapeHtml(partial.url)}" target="_blank" rel="noopener">Ücret kaynağı ↗</a></div>`:''}<p>Çift diploma ücret tarifesinin tamamı doğrulanmadı. Başka programın ücretini veya dört yıllık tek kampüs toplamını göstermiyoruz. Üniversitenin çift diploma biriminden teyit ediniz.</p></section>`;
  }

  // Vakıf, KKTC & paid ÖSYM YURTDIŞI detailed tuition & scholarship card
  const rawType = String(program.universityType || program.uniType || '').toLocaleUpperCase('tr');
  const isVakifOrKktc = ['VAKIF','KKTC','YURTDIŞI','KKTC/DİĞER','DİĞER','YURT DIŞI'].includes(rawType);
  const meta = feeMeta(program);
  const tu = meta.amount;
  if (!isVakifOrKktc && !tu && !Number(program.tuitionAdditionalFee) && program.tuitionVerification !== 'unverified' && program.tuitionVerification !== 'conflicting') return '';
  if (program.tuitionVerification !== 'free' && !meta.verified) {
    return `<section class="drawer-section vakif-tuition-section"><div class="section-heading"><span>Öğrenim Ücreti &amp; Burs Detayları</span></div><div class="vakif-fee-tile"><span>${program.tuitionVerification==='conflicting'?'2026–27 kaynakları çelişkili':'2026–27 doğrulanmadı'}</span><strong>${tu ? fmtCurrency(tu,meta.currency)+(program.tuitionVerification==='conflicting'?' (kılavuz tutarı; teyit gerekli)':' (önceki kayıt)') : 'Üniversiteden teyit ediniz'}</strong><small>Bu veriden güncel toplam hesaplanmaz.</small>${meta.note?`<small>${escapeHtml(meta.note)}</small>`:''}${meta.source?`<a class="btn btn-soft btn-sm" href="${escapeHtml(meta.source)}" target="_blank" rel="noopener">Kaynak ↗</a>`:''}</div></section>`;
  }

  const schol = String(program.scholarship || '').trim();
  const scholLower = schol.toLocaleLowerCase('tr');
  const isFullBurs = program.tuitionVerification === 'free' || scholLower.includes('burslu') && !scholLower.includes('%');
  const isHalf = scholLower.includes('%50');
  const isQuarter = scholLower.includes('%25');
  const langLower = String(program.language || '').toLocaleLowerCase('tr');
  const hasPrep = /ingilizce|almanca|fransızca|rusça|arapça/.test(langLower);
  const normalYears = getProgramNormalYears(program);
  const isOnlisans = normalYears <= 2;
  const degreeWord = isOnlisans ? 'Önlisans' : 'Lisans';
  const semesters = normalYears * 2;

  const fullListTuition =
    !isFullBurs && Number.isFinite(tu) && tu > 0
      ? isHalf
        ? Math.round(tu * 2)
        : isQuarter
          ? Math.round(tu / 0.75)
          : tu
      : null;

  const baseYearTotal = !isFullBurs && Number.isFinite(tu) && tu > 0 ? tu * normalYears : 0;
  const withPrepTotal = !isFullBurs && Number.isFinite(tu) && tu > 0 ? tu * (normalYears + 1) : 0;

  return `<section class="drawer-section vakif-tuition-section">
    <div class="section-heading">
      <span>${escapeHtml(meta.year)} Öğrenim Ücreti &amp; Burs Detayları</span>
      <span class="pill ${isFullBurs ? 'pill-risk-guvenli' : 'pill-accent'}">${escapeHtml(schol || (isFullBurs ? '%100 Burslu' : 'Ücretli'))}</span>
    </div>

    <div class="vakif-fee-grid tabular">
      <div class="vakif-fee-tile is-primary">
        <span>Net Yıllık Ücret (${escapeHtml(meta.currency)})</span>
        <strong>${isFullBurs ? '0 ₺' : tu ? fmtCurrency(tu,meta.currency) : 'Üniversiteden teyit ediniz'}</strong>
        <small>${isFullBurs
          ? '%100 tam burslu kontenjan'
          : isHalf && fullListTuition
            ? `İndirimsiz tam ücret: ${fmtCurrency(fullListTuition,meta.currency)} → %50 indirim`
            : isQuarter && fullListTuition
              ? `İndirimsiz tam ücret: ${fmtCurrency(fullListTuition,meta.currency)} → %25 indirim`
              : 'Doğrulanmış yıllık öğrenim ücreti'}</small>
      </div>

      <div class="vakif-fee-tile">
        <span>Eğitim Süresi &amp; Hazırlık</span>
        <strong>${hasPrep ? `1 Yıl Hazırlık + ${normalYears} Yıl` : `${normalYears} Yıl ${degreeWord}`}</strong>
        <small>${hasPrep
          ? `Yeterlik sınavını geçenler hazırlıktan muaf olup ${normalYears} yılda mezun olur`
          : `Normal öğretim süresi ${semesters} yarıyıl (${normalYears} akademik yıl)`}</small>
      </div>

      <div class="vakif-fee-tile">
        <span>Toplam Okul Ücreti (Cari Fiyat)</span>
        <strong>${isFullBurs ? '0 ₺' : hasPrep && withPrepTotal ? `${fmtCurrency(baseYearTotal,meta.currency)} – ${fmtCurrency(withPrepTotal,meta.currency)}` : baseYearTotal ? fmtCurrency(baseYearTotal,meta.currency) : '—'}</strong>
        <small>${isFullBurs
          ? `Zorunlu hazırlık (1 yıl) + ${normalYears} yıl normal öğrenim boyunca geçerli (Bk.21)`
          : 'Yıllık TÜFE/ÜFE artış oranları üniversite mütevelli heyeti tarafından belirlenir'}</small>
      </div>
    </div>

    ${renderTuitionShockSimBoxHtml(program, simOpts)}

    ${meta.note ? `<div class="vakif-note-strip">${escapeHtml(meta.note)}</div>` : ''}
    ${meta.source ? `<div class="uolp-source-bar"><a class="btn btn-soft btn-sm" href="${escapeHtml(meta.source)}" target="_blank" rel="noopener">Ücret kaynağı ↗</a></div>` : ''}
    <div class="vakif-note-strip">
      <span><strong>Burs &amp; Ödeme Kuralı:</strong> Vakıf üniversitelerinde ÖSYM bursları zorunlu hazırlık (1 yıl) + normal ${degreeWord.toLocaleLowerCase('tr')} süresince (${normalYears} yıl) kesintisiz geçerlidir (Bk.21). Peşin/taksit indirimleri ve kardeş/tercih bursları için üniversitenin mali işler sayfası kontrol edilmelidir.</span>
    </div>
  </section>`;
}
