import { SF_SYM } from './sf-symbols.js?v=176';

/**
 * TercihAtlas — Official UOLP (Çift Diploma) & Vakıf Tuition Guide Engine (v102)
 * Contains verified 2025–2026 / 2026–2027 TR + Abroad partner tuition fees,
 * year-by-year country/campus study schedules, language & GPA transfer criteria,
 * dual-diploma specifications, and Vakıf scholarship/tuition breakdowns.
 */

const fmtTry = (v) => {
  if (!Number.isFinite(Number(v)) || Number(v) <= 0) return '0 ₺';
  return `${Math.round(Number(v)).toLocaleString('tr-TR')} ₺`;
};

const fmtCurrency = (amount, currency = 'USD') => {
  if (!Number.isFinite(Number(amount))) return '—';
  const rounded = Math.round(Number(amount)).toLocaleString('tr-TR');
  if (currency === 'EUR') return `${rounded} €`;
  if (currency === 'CAD') return `${rounded} CAD`;
  if (currency === 'TRY') return `${rounded} ₺`;
  return `$${rounded}`;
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
export function getUolpGuideForProgram(program) {
  if (!program) return null;
  const code = String(program.code || '');
  const uni = String(program.university || '').toLocaleLowerCase('tr');
  const dept = String(program.department || '').toLocaleLowerCase('tr');
  const schol = String(program.scholarship || '').toLocaleLowerCase('tr');
  const isUolp = Boolean(program._isUolp) || /\buolp\b|çift diploma/.test(dept);
  if (!isUolp) return null;

  const isHalf = schol.includes('%50') || dept.includes('%50');
  const isFullScholarship = (schol.includes('burslu') && !schol.includes('%')) || (dept.includes('(burslu)') && !dept.includes('%'));

  // 1. İTÜ — SUNY New Paltz (İşletme)
  if (code === '105510317' || code === '105510326' || (uni.includes('istanbul teknik') && dept.includes('new paltz'))) {
    const trAnnual = isHalf ? 34296 : 68592;
    const trPrep = isHalf ? 34296 : 68592;
    const abroadAnnual = isHalf ? 11000 : 20200; // Bk.195: %50 indirim her iki kurumda öğrenim ücretinin yarısını kapsar (kampüs harçları hariç)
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
      abroadFeeLabel: isHalf ? '~$11.000 USD/yıl (%50 ind.)' : '~$20.200 USD/yıl',
      abroadFeeNote: isHalf
        ? 'Bk.195 ile öğrenim ücretinde %50 indirim (tam out-of-state ~$18.400 + ~$1.800 kampüs harcı). Yaz okulu hariç.'
        : 'Out-of-state öğrenim ücreti (~$18.400) + zorunlu kampüs harçları (~$1.800). Yaz okulu dahil genişletilmiş bahar dönemi ayrı faturalanır.',
      abroadLivingAnnual: 18500,
      abroadLivingLabel: '~$18.500 USD/yıl (Yurt + Yemek + Zorunlu Sağlık Sigortası)',
      shortBadge: isHalf ? 'İTÜ: 34.296 ₺ · ABD: ~$11.000/yıl' : 'İTÜ: 68.592 ₺ · ABD: ~$20.200/yıl',
      schedule: [
        { period: 'Hazırlık', where: 'İTÜ (İstanbul)', side: 'tr', lang: 'İngilizce', fee: `${fmtTry(trPrep)}/yıl (Muafiyet varsa atlanır)` },
        { period: '1. ve 2. Sınıf', where: 'İTÜ (İstanbul)', side: 'tr', lang: 'İngilizce', fee: `${fmtTry(trAnnual)}/yıl` },
        { period: '3. Sınıf Güz', where: 'İTÜ (İstanbul)', side: 'tr', lang: 'İngilizce', fee: `${fmtTry(trAnnual / 2)} (1 dönem)` },
        { period: '3. Sınıf Genişletilmiş Bahar', where: 'SUNY New Paltz (ABD)', side: 'abroad', lang: 'İngilizce', fee: 'Ocak–Haziran (Bahar + I. Yaz Okulu) · USD' },
        { period: '4. Sınıf (Güz & Bahar)', where: 'SUNY New Paltz (ABD)', side: 'abroad', lang: 'İngilizce', fee: isHalf ? '~$11.000 USD/yıl + yaşam' : '~$20.200 USD/yıl + yaşam' },
      ],
      diplomas: '2 Ayrı Lisans Diploması: İTÜ İşletme + SUNY New Paltz (B.S. in Business)',
      languageReq: 'İTÜ İngilizce Yeterlik veya TOEFL iBT (azami 2 yıl hazırlık süresi)',
      transferRule: 'İlk 50.000 başarı sırası barajı (Bk.309) · ABD vizesi (F-1) & akademik ortalama şartı',
      officialUrl: 'https://uolp.itu.edu.tr',
    };
  }

  // 2. ODTÜ (Ankara) — SUNY Binghamton (İşletme)
  if (code === '108410221' || code === '108410239' || (uni.includes('orta doğu teknik') && dept.includes('binghamton'))) {
    const trAnnual = isHalf ? 51444 : 102888;
    const abroadAnnual = isHalf ? 17500 : 34000;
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
      abroadFeeLabel: isHalf ? '~$17.500 USD/yıl (%50 ind.)' : '~$34.000 USD/yıl',
      abroadFeeNote: isHalf
        ? 'Bk.195 ile her iki kurumda %50 öğrenim ücreti indirimi (kampüs harçları + sigorta ayrı).'
        : 'SUNY Binghamton out-of-state tuition & fees (~$33.000–$35.000/yıl, her yıl güncellenir).',
      abroadLivingAnnual: 18500,
      abroadLivingLabel: '~$17.000–20.000 USD/yıl (Yurt + Yemek + Zorunlu Sağlık Sigortası)',
      shortBadge: isHalf ? 'ODTÜ: 51.444 ₺ · ABD: ~$17.500/yıl' : 'ODTÜ: 102.888 ₺ · ABD: ~$34.000/yıl',
      schedule: [
        { period: 'Hazırlık', where: 'ODTÜ (Ankara)', side: 'tr', lang: 'İngilizce', fee: `${fmtTry(trAnnual)}/yıl (Yeterlik varsa muaf)` },
        { period: '1. Sınıf', where: 'ODTÜ (Ankara)', side: 'tr', lang: 'İngilizce', fee: `${fmtTry(trAnnual)}/yıl` },
        { period: '2. Sınıf', where: 'SUNY Binghamton (ABD)', side: 'abroad', lang: 'İngilizce', fee: isHalf ? '~$17.500 USD + yaşam' : '~$34.000 USD + yaşam' },
        { period: '3. Sınıf', where: 'ODTÜ (Ankara)', side: 'tr', lang: 'İngilizce', fee: `${fmtTry(trAnnual)}/yıl` },
        { period: '4. Sınıf', where: 'SUNY Binghamton (ABD)', side: 'abroad', lang: 'İngilizce', fee: isHalf ? '~$17.500 USD + yaşam' : '~$34.000 USD + yaşam' },
      ],
      diplomas: '2 Ayrı Lisans Diploması: ODTÜ İşletme + Binghamton University (School of Management)',
      languageReq: 'ODTÜ İYS / TOEFL iBT (ABD 2. yıla geçmeden dil yeterliği zorunlu)',
      transferRule: 'En az 350 yerleştirme puanı barajı (Bk.226) · 1. ve 3. yıl Ankara, 2. ve 4. yıl ABD',
      officialUrl: 'https://suny.metu.edu.tr',
    };
  }

  // 3. ODTÜ (Kuzey Kıbrıs Kampüsü) — SUNY New Paltz (İşletme)
  if (code === '108410584' || (uni.includes('orta doğu teknik') && dept.includes('new paltz'))) {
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
      abroadTuitionAnnual: 20200,
      abroadCurrency: 'USD',
      abroadFeeLabel: '~$20.200 USD/yıl + 20.000 ₺/yıl harç',
      abroadFeeNote: '2. yıl Bahar\'dan 4. yıl sonuna kadar (2,5 yıl) SUNY New Paltz ücreti + ODTÜ KKTC dönemlik 10.000 ₺ kayıt harcı devam eder.',
      abroadLivingAnnual: 18500,
      abroadLivingLabel: '~$18.500 USD/yıl (ABD Yurt + Yemek + Sağlık Sigortası)',
      shortBadge: 'KKTC: 658.000 ₺ · ABD: ~$20.200/yıl',
      schedule: [
        { period: 'Hazırlık', where: 'ODTÜ KKTC Kampüsü', side: 'tr', lang: 'İngilizce', fee: '658.000 ₺/yıl + 20.000 ₺ harç' },
        { period: '1. Sınıf & 2. Sınıf Güz', where: 'ODTÜ KKTC Kampüsü', side: 'tr', lang: 'İngilizce', fee: '658.000 ₺/yıl (1,5 yıl)' },
        { period: '2. Bahar + 3. & 4. Sınıf', where: 'SUNY New Paltz (ABD)', side: 'abroad', lang: 'İngilizce', fee: '~$20.200 USD/yıl (2,5 yıl) + ABD yaşam' },
      ],
      diplomas: '2 Ayrı Lisans Diploması: ODTÜ (KKTC) + SUNY New Paltz',
      languageReq: 'İngilizce yeterlik / TOEFL iBT (ODTÜ KKTC hazırlık opsiyonlu)',
      transferRule: '2. akademik yılın bahar döneminden itibaren 2,5 yıl kesintisiz ABD\'de eğitim (Bk.323)',
      officialUrl: 'https://ncc.metu.edu.tr',
    };
  }

  // 4. İstanbul Üniversitesi — Hamburg Üniversitesi (Hukuk)
  if (code === '105690587' || (uni.includes('istanbul üniversitesi') && dept.includes('hamburg'))) {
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
      trFeeNote: '2025–2026 İÜ yıllık harcı: 7.145 ₺ (dönemlik 3.572,50 ₺ · Sadece İÜ\'de okunan yıllarda ödenir).',
      abroadTuitionAnnual: 690,
      abroadCurrency: 'EUR',
      abroadFeeLabel: '0 € Harç · ~690 €/yıl Katkı Payı',
      abroadFeeNote: 'Almanya devlet üniversitesi olduğu için öğrenim harcı ÜCRETSİZ! Sadece dönemlik ~345 € Semesterbeitrag (Almanya geneli toplu taşıma kartı dahil).',
      abroadLivingAnnual: 11500,
      abroadLivingLabel: '~950–1.150 €/ay (~11.500 €/yıl · Yurt/Oda + Sağlık Sigortası)',
      shortBadge: 'İÜ: 7.145 ₺/yıl · Hamburg: ~690 €/yıl (Harçsız)',
      schedule: [
        { period: 'Almanca Hazırlık', where: 'İstanbul Üniversitesi', side: 'tr', lang: 'Almanca', fee: '7.145 ₺/yıl (Goethe C1 / YDS 80 yoksa azami 2 yıl)' },
        { period: '1. ve 2. Sınıf (4 Yarıyıl)', where: 'Hamburg Üniversitesi (Almanya)', side: 'abroad', lang: 'Almanca', fee: '0 € harç + ~345 €/dönem + yaşam' },
        { period: '3. ve 4. Sınıf (4 Yarıyıl)', where: 'İstanbul Üniversitesi', side: 'tr', lang: 'Türkçe', fee: '7.145 ₺/yıl (2 eşit taksit)' },
      ],
      diplomas: '2 Ayrı Hukuk Diploması: Universität Hamburg (LL.B.) + İstanbul Üniversitesi Hukuk',
      languageReq: 'Almanya\'ya başlamak için C1 Almanca (Goethe Zertifikat C1 veya YDS ≥ 80)',
      transferRule: 'Mükerrer harç yok: Hamburg\'dayken İÜ\'ye, İÜ\'deyken Hamburg\'a harç ödenmez (Bk.213)',
      officialUrl: 'https://hukuk.istanbul.edu.tr',
    };
  }

  // 5. Altınbaş Üniversitesi — Köln Üniversitesi (Hukuk)
  if (code === '202910736' || code === '202910799' || (uni.includes('altınbaş') && dept.includes('köln'))) {
    const trAnnual = isFullScholarship ? 0 : Number(program.tuition) || 545000;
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
        ? 'Tam Burslu (%100): Altınbaş Üniversitesi\'nde öğrenim ücreti 0 ₺.'
        : `2026–2027 Altınbaş %50 İndirimli yıllık ücreti: ${fmtTry(trAnnual)} (KDV dahil).`,
      abroadTuitionAnnual: 712,
      abroadCurrency: 'EUR',
      abroadFeeLabel: '0 € Harç · ~712 €/yıl Katkı Payı',
      abroadFeeNote: 'Köln Üniversitesi devlet üniversitesidir — harç 0 €! Sadece dönemlik ~356 € Semesterbeitrag (Deutschlandsemesterticket dahil).',
      abroadLivingAnnual: 11000,
      abroadLivingLabel: '~950–1.100 €/ay (~11.000 €/yıl · Konaklama + Yaşam + Sigorta)',
      shortBadge: isFullScholarship ? 'Altınbaş: 0 ₺ (Burslu) · Köln: ~712 €/yıl' : `Altınbaş: ${fmtTry(trAnnual)} · Köln: ~712 €/yıl`,
      schedule: [
        { period: 'Almanca Hazırlık', where: 'Altınbaş Üniversitesi', side: 'tr', lang: 'Almanca', fee: isFullScholarship ? '0 ₺ (Burslu)' : `${fmtTry(trAnnual)}/yıl (B2 yoksa azami 2 yıl)` },
        { period: '1. ve 2. Sınıf (4 Yarıyıl)', where: 'Köln Üniversitesi (Almanya)', side: 'abroad', lang: 'Almanca', fee: '0 € harç + ~356 €/dönem + yaşam' },
        { period: '3. ve 4. Sınıf (4 Yarıyıl)', where: 'Altınbaş Üniversitesi (İstanbul)', side: 'tr', lang: 'Türkçe', fee: isFullScholarship ? '0 ₺ (Burslu)' : `${fmtTry(trAnnual)}/yıl` },
      ],
      diplomas: '2 Ayrı Hukuk Diploması: Universität zu Köln (LL.B.) + Altınbaş Üniversitesi Hukuk',
      languageReq: 'Köln\'e başlamak için en az B2 düzeyinde Almanca belgesi (Bk.252)',
      transferRule: 'İlk 2 yıl Almanya\'da Almanca, son 2 yıl İstanbul\'da Türkçe eğitim',
      officialUrl: 'https://aday.altinbas.edu.tr',
    };
  }

  // 6. İTÜ — Uluslararası Saraybosna Üniversitesi (IUS) (Ekonomi)
  if (code === '105500129' || (uni.includes('istanbul teknik') && dept.includes('saraybosna'))) {
    return {
      partnerName: 'Uluslararası Saraybosna Üniversitesi (IUS)',
      country: 'Bosna-Hersek',
      city: 'Saraybosna',
      flag: '🇧🇦',
      trUniShort: 'İTÜ (İstanbul)',
      trYears: 2,
      abroadYears: 2,
      prepWhere: 'IUS (Saraybosna)',
      trTuitionAnnual: 75656,
      trPrepTuition: 0,
      abroadPrepTuition: 5000,
      trFeeNote: '3. ve 4. sınıflar İTÜ\'de okunur (~75.656 ₺/yıl, 2025–2026 İTÜ-IUS UOLP tarifesi).',
      abroadTuitionAnnual: 4050,
      abroadCurrency: 'EUR',
      abroadFeeLabel: '4.050 €/yıl (%25 ind.) · Hazırlık: 5.000 €',
      abroadFeeNote: '2026–2027 ÖSYM Bk.198 Resmi: Ekonomi tam ücret 5.400 €, %25 indirimli 4.050 €/yıl. Hazırlıkta burs geçerli değildir (5.000 €).',
      abroadLivingAnnual: 5500,
      abroadLivingLabel: '~450–600 €/ay (~5.500 €/yıl · Saraybosna Yurt & Yaşam)',
      shortBadge: 'IUS: 4.050 €/yıl · İTÜ: ~75.656 ₺/yıl',
      schedule: [
        { period: 'İngilizce Hazırlık', where: 'IUS (Saraybosna)', side: 'abroad', lang: 'İngilizce', fee: '5.000 €/yıl (Burs geçerli değil · Yeterlik varsa muaf)' },
        { period: '1. ve 2. Sınıf', where: 'IUS (Saraybosna)', side: 'abroad', lang: 'İngilizce', fee: '4.050 €/yıl (%25 indirimli) + yaşam' },
        { period: '3. ve 4. Sınıf', where: 'İTÜ (İstanbul)', side: 'tr', lang: 'İngilizce', fee: '~75.656 ₺/yıl' },
      ],
      diplomas: '2 Ayrı Lisans Diploması: İTÜ Ekonomi + IUS Economics',
      languageReq: 'IUS İngilizce Yeterlik veya 32 haftalık (4 modül) ELS Hazırlık',
      transferRule: 'İlk 100.000 barajı (Bk.191) · İlk 2 yıl Saraybosna, son 2 yıl İTÜ',
      officialUrl: 'https://www.ius.edu.ba/en/tuition-fees-scholarships',
    };
  }

  // 7. İstanbul Üniversitesi — Uluslararası Saraybosna Üniversitesi (IUS) (Hukuk, İktisat, İşletme, SBUİ)
  if (
    ['105600528', '105600535', '105600542', '105600549'].includes(code) ||
    (uni.includes('istanbul üniversitesi') && dept.includes('saraybosna'))
  ) {
    const isLaw = dept.includes('hukuk');
    const isIktisat = dept.includes('iktisat');
    const iusAnnual = isLaw ? 4950 : isIktisat ? 4050 : 4500; // Bk.214 resmi 2026-27 %25 indirimli tutarlar
    const trAnnual = isLaw ? 53300 : 45100;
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
      trFeeNote: `3. ve 4. sınıflar İstanbul Üniversitesi\'nde okunur (~${fmtTry(trAnnual)}/yıl).`,
      abroadTuitionAnnual: iusAnnual,
      abroadCurrency: 'EUR',
      abroadFeeLabel: `${fmtCurrency(iusAnnual, 'EUR')}/yıl (%25 ind.) · Hazırlık: 5.000 €`,
      abroadFeeNote: `2026–2027 ÖSYM Bk.214 Resmi %25 indirimli tutar: ${fmtCurrency(iusAnnual, 'EUR')}/yıl. Hazırlıkta (5.000 €) burs geçerli değil.`,
      abroadLivingAnnual: 5500,
      abroadLivingLabel: '~450–600 €/ay (~5.500 €/yıl · Saraybosna Yurt & Yaşam)',
      shortBadge: `IUS: ${fmtCurrency(iusAnnual, 'EUR')}/yıl · İÜ: ~${fmtTry(trAnnual)}/yıl`,
      schedule: [
        { period: 'İngilizce Hazırlık', where: 'IUS (Saraybosna)', side: 'abroad', lang: 'İngilizce', fee: '5.000 €/yıl (Burs hariç · Muafiyet sınavlı)' },
        { period: '1. ve 2. Sınıf', where: 'IUS (Saraybosna)', side: 'abroad', lang: 'İngilizce', fee: `${fmtCurrency(iusAnnual, 'EUR')}/yıl + yaşam` },
        { period: '3. ve 4. Sınıf', where: 'İstanbul Üniversitesi', side: 'tr', lang: isLaw ? 'Türkçe / İngilizce' : 'İngilizce', fee: `~${fmtTry(trAnnual)}/yıl` },
      ],
      diplomas: `2 Ayrı Lisans Diploması: İstanbul Üniversitesi + IUS (${program.deptGroup || 'EA'})`,
      languageReq: 'IUS İngilizce Yeterlik veya 32 haftalık Hazırlık Okulu',
      transferRule: '4 dönem sonunda en az 2.50/4.00 GNO şartı (altında kalınırsa şart sağlanana kadar IUS\'ta devam — Bk.214)',
      officialUrl: 'https://aday.ius.edu.ba',
    };
  }

  // 8. Marmara Üniversitesi — Uluslararası Saraybosna Üniversitesi (IUS) (Hukuk, Psikoloji, İşletme)
  if (
    ['107200444', '107200458', '107200472'].includes(code) ||
    (uni.includes('marmara') && dept.includes('saraybosna'))
  ) {
    const isLaw = dept.includes('hukuk');
    const isIsletme = dept.includes('işletme');
    const fullEur = isIsletme ? 5500 : 6000; // Bk.297 resmi tam ücretler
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
      abroadFeeNote: `2026–2027 ÖSYM Bk.297 Resmi: Tam ücret ${fmtCurrency(fullEur, 'EUR')}, %25 indirimle ${fmtCurrency(iusAnnual, 'EUR')}/yıl. Burslar sadece IUS\'ta geçerlidir.`,
      abroadLivingAnnual: 5500,
      abroadLivingLabel: '~450–600 €/ay (~5.500 €/yıl · Saraybosna Yurt & Yaşam)',
      shortBadge: `IUS: ${fmtCurrency(iusAnnual, 'EUR')}/yıl · MÜ: ~${fmtTry(trAnnual)}/yıl`,
      schedule: [
        { period: 'İngilizce Hazırlık', where: 'IUS (Saraybosna)', side: 'abroad', lang: 'İngilizce', fee: '5.000 €/yıl (Burs geçerli değil)' },
        { period: '1. ve 2. Sınıf', where: 'IUS (Saraybosna)', side: 'abroad', lang: 'İngilizce', fee: `${fmtCurrency(iusAnnual, 'EUR')}/yıl + yaşam` },
        { period: '3. ve 4. Sınıf', where: 'Marmara Üniversitesi (İstanbul)', side: 'tr', lang: 'İngilizce / Türkçe', fee: `~${fmtTry(trAnnual)}/yıl` },
      ],
      diplomas: `2 Ayrı Lisans Diploması: Marmara Üniversitesi + IUS`,
      languageReq: 'IUS İngilizce Yeterlik veya 32 haftalık Hazırlık Okulu',
      transferRule: 'MÜ\'ye geçiş için 2. yıl sonunda min. 2.50/4.00 GNO + en az 108 AKTS şartı (Bk.297)',
      officialUrl: 'https://oidb.marmara.edu.tr/uolp-uluslararasi-saraybosna-universitesi',
    };
  }

  // 9. Dokuz Eylül Üniversitesi — SUNY Albany (İşletme, İktisat, SBUİ)
  if (
    ['103110936', '103110927', '103190740'].includes(code) ||
    (uni.includes('dokuz eylül') && dept.includes('albany'))
  ) {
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
      abroadTuitionAnnual: 33000,
      abroadCurrency: 'USD',
      abroadFeeLabel: '~$33.000 USD/yıl',
      abroadFeeNote: 'SUNY Albany University Center out-of-state tuition (~$29.400) + zorunlu kampüs harçları (~$3.650).',
      abroadLivingAnnual: 18000,
      abroadLivingLabel: '~$17.500–19.000 USD/yıl (Yurt + Yemek + Sigorta)',
      shortBadge: 'DEÜ: 57.160 ₺ · ABD: ~$33.000/yıl',
      schedule: [
        { period: 'İngilizce Hazırlık', where: 'Dokuz Eylül Üni. (İzmir)', side: 'tr', lang: 'İngilizce', fee: '57.160 ₺/yıl (Yeterlik varsa muaf)' },
        { period: '1. ve 2. Sınıf', where: 'Dokuz Eylül Üni. (İzmir)', side: 'tr', lang: 'İngilizce', fee: '57.160 ₺/yıl' },
        { period: '3. ve 4. Sınıf', where: 'SUNY Albany (ABD)', side: 'abroad', lang: 'İngilizce', fee: '~$33.000 USD/yıl + yaşam' },
      ],
      diplomas: `2 Ayrı Lisans Diploması: Dokuz Eylül Üniversitesi + University at Albany (SUNY)`,
      languageReq: 'DEÜ İngilizce Yeterlik / TOEFL iBT (ABD geçişi öncesi zorunlu)',
      transferRule: 'İlk 2 yıl İzmir\'de, 3. ve 4. yıl ABD\'de (Bk.183)',
      officialUrl: 'https://isletme.deu.edu.tr/tr/suny-albany-programlari',
    };
  }

  // 10. Anadolu Üniversitesi — SUNY Cortland (İktisat)
  if (code === '101010291' || (uni.includes('anadolu') && dept.includes('cortland'))) {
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
      trFeeNote: '2026–2027 ÖSYM Bk.165 Resmi: Hazırlık + 1. ve 2. sınıflar için yıllık 25.000 ₺ (Yaz okulu hariç).',
      abroadTuitionAnnual: 19000,
      abroadCurrency: 'USD',
      abroadFeeLabel: '~$19.000 USD/yıl',
      abroadFeeNote: 'SUNY Cortland out-of-state tuition (~$17.200) + zorunlu kampüs harçları (~$1.800).',
      abroadLivingAnnual: 17500,
      abroadLivingLabel: '~$17.500 USD/yıl (Yurt + Yemek + Sigorta)',
      shortBadge: 'Anadolu: 25.000 ₺ · ABD: ~$19.000/yıl',
      schedule: [
        { period: 'İngilizce Hazırlık', where: 'Anadolu Üni. (Eskişehir)', side: 'tr', lang: 'İngilizce', fee: '25.000 ₺/yıl (Muafiyet varsa atlanır)' },
        { period: '1. ve 2. Sınıf', where: 'Anadolu Üni. (Eskişehir)', side: 'tr', lang: 'İngilizce', fee: '25.000 ₺/yıl' },
        { period: '3. ve 4. Sınıf', where: 'SUNY Cortland (ABD)', side: 'abroad', lang: 'İngilizce', fee: '~$19.000 USD/yıl + yaşam' },
      ],
      diplomas: '2 Ayrı Lisans Diploması: Anadolu Üniversitesi İktisat + SUNY Cortland Economics',
      languageReq: 'Anadolu Üni. İngilizce Yeterlik / TOEFL iBT',
      transferRule: 'İlk 2 yıl Eskişehir\'de, 3. ve 4. yıl ABD\'de (Bk.165)',
      officialUrl: 'https://uib.anadolu.edu.tr/cift-diploma-programlari',
    };
  }

  // 11. Pamukkale Üniversitesi — SUNY Cortland (Ekonomi)
  if (code === '108690317' || (uni.includes('pamukkale') && dept.includes('cortland'))) {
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
      trFeeNote: '2026–2027 ÖSYM Bk.50 Resmi: Hazırlık + 1. ve 2. sınıflar için yıllık 57.000 ₺ (Yaz okulu hariç).',
      abroadTuitionAnnual: 19000,
      abroadCurrency: 'USD',
      abroadFeeLabel: '~$19.000 USD/yıl',
      abroadFeeNote: 'SUNY Cortland out-of-state tuition (~$17.200) + zorunlu kampüs harçları (~$1.800).',
      abroadLivingAnnual: 17500,
      abroadLivingLabel: '~$17.500 USD/yıl (Yurt + Yemek + Sigorta)',
      shortBadge: 'PAÜ: 57.000 ₺ · ABD: ~$19.000/yıl',
      schedule: [
        { period: 'İngilizce Hazırlık', where: 'Pamukkale Üni. (Denizli)', side: 'tr', lang: 'İngilizce', fee: '57.000 ₺/yıl (Muafiyet varsa atlanır)' },
        { period: '1. ve 2. Sınıf', where: 'Pamukkale Üni. (Denizli)', side: 'tr', lang: 'İngilizce', fee: '57.000 ₺/yıl' },
        { period: '3. ve 4. Sınıf', where: 'SUNY Cortland (ABD)', side: 'abroad', lang: 'İngilizce', fee: '~$19.000 USD/yıl + yaşam' },
      ],
      diplomas: '2 Ayrı Lisans Diploması: Pamukkale Üniversitesi Ekonomi + SUNY Cortland Economics',
      languageReq: 'PAÜ İngilizce Yeterlik / TOEFL iBT',
      transferRule: 'İlk 2 yıl Denizli\'de, 3. ve 4. yıl ABD\'de (Bk.50)',
      officialUrl: 'https://www.pau.edu.tr/iibf/tr/sayfa/suny-cift-diploma-programlari',
    };
  }

  // 12. Dokuz Eylül Üniversitesi — Gence Devlet Üniversitesi (İktisat)
  if (code === '103100430' || (uni.includes('dokuz eylül') && dept.includes('gence'))) {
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
      abroadTuitionAnnual: 1000,
      abroadCurrency: 'USD',
      abroadFeeLabel: '~1.000 AZN / ~$600–1.000 USD/yıl',
      abroadFeeNote: 'Azerbaycan Gence Devlet Üniversitesi yabancı öğrenci yıllık harcı (~1.000 AZN bandında).',
      abroadLivingAnnual: 4000,
      abroadLivingLabel: '~300–450 USD/ay (~4.000 USD/yıl · Gence Yaşam)',
      shortBadge: 'DEÜ: 56.000 ₺ · Azerbaycan: ~$800/yıl',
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
  if (code === '206100451' || (uni.includes('yeditepe') && dept.includes('huron'))) {
    const trAnnual = Number(program.tuition) || 1525000;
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
      trFeeNote: `2026–2027 Yeditepe Üniversitesi yıllık ücreti: ${fmtTry(trAnnual)} (KDV dahil).`,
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
  if (code === '206100500' || (uni.includes('yeditepe') && (dept.includes('wilmington') || dept.includes('uncw')))) {
    const trAnnual = Number(program.tuition) || 1525000;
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
      trFeeNote: `2026–2027 Yeditepe Üniversitesi yıllık ücreti: ${fmtTry(trAnnual)} (KDV dahil).`,
      abroadTuitionAnnual: 24500,
      abroadCurrency: 'USD',
      abroadFeeLabel: '~$24.500 USD/yıl',
      abroadFeeNote: 'UNCW out-of-state öğrenim ücreti ve kampüs harçları (~$24.150–$25.380 USD/yıl + sağlık sigortası).',
      abroadLivingAnnual: 16000,
      abroadLivingLabel: '~$16.000 USD/yıl (ABD Yurt + Yemek + Sigorta)',
      shortBadge: `Yeditepe: ${fmtTry(trAnnual)} · ABD: ~$24.500/yıl`,
      schedule: [
        { period: 'İngilizce Hazırlık', where: 'Yeditepe Üni. (İstanbul)', side: 'tr', lang: 'İngilizce', fee: `${fmtTry(trAnnual)}/yıl (Muafiyet varsa atlanır)` },
        { period: '1. ve 2. Sınıf', where: 'Yeditepe Üni. (İstanbul)', side: 'tr', lang: 'İngilizce', fee: `${fmtTry(trAnnual)}/yıl` },
        { period: '3. ve 4. Sınıf', where: 'UNCW (ABD, North Carolina)', side: 'abroad', lang: 'İngilizce', fee: '~$24.500 USD/yıl + yaşam' },
      ],
      diplomas: '2 Ayrı Lisans Diploması: Yeditepe Üniversitesi + UNCW (Cameron School of Business)',
      languageReq: 'Yeditepe İngilizce Yeterlik / TOEFL iBT (ABD geçişi için)',
      transferRule: 'İlk 2 yıl İstanbul\'da, son 2 yıl ABD North Carolina\'da (Bk.269)',
      officialUrl: 'https://yeditepe.edu.tr',
    };
  }

  return null;
}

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
      text: uolp.shortBadge,
      title: `${uolp.trUniShort} (${fmtTry(uolp.trTuitionAnnual)}/yıl) + ${uolp.partnerName} (${uolp.abroadFeeLabel})`,
    };
  }

  const schol = String(program.scholarship || '').toLocaleLowerCase('tr');
  const rawType = String(program.universityType || program.uniType || '').toLocaleUpperCase('tr');
  const isVakifOrKktc = rawType === 'VAKIF' || rawType === 'KKTC' || rawType === 'YURTDIŞI';
  const tu = Number(program.tuition);
  const tuEur = Number(program.tuitionEur);

  if (isVakifOrKktc) {
    if (schol.includes('burslu') && !schol.includes('%')) {
      return {
        kind: 'free',
        text: '0 ₺ · %100 Burslu',
        title: 'Tam burslu kontenjan (zorunlu hazırlık + 4 yıl ücretsiz)',
      };
    }
    if (Number.isFinite(tuEur) && tuEur > 0) {
      const tag = schol.includes('%50')
        ? `${fmtCurrency(tuEur, 'EUR')}/yıl (%50 ind.)`
        : schol.includes('%25')
          ? `${fmtCurrency(tuEur, 'EUR')}/yıl (%25 ind.)`
          : `${fmtCurrency(tuEur, 'EUR')}/yıl`;
      return {
        kind: 'paid',
        text: tag,
        title: `2026–2027 yıllık ücret: ${fmtCurrency(tuEur, 'EUR')} (~${fmtTry(tu || tuEur * 39)})`,
      };
    }
    if (Number.isFinite(tu) && tu > 0) {
      const tag = schol.includes('%50')
        ? `${fmtTry(tu)}/yıl (%50 ind.)`
        : schol.includes('%25')
          ? `${fmtTry(tu)}/yıl (%25 ind.)`
          : `${fmtTry(tu)}/yıl`;
      return {
        kind: 'paid',
        text: tag,
        title: `2026–2027 KDV dahil net yıllık öğrenim ücreti: ${fmtTry(tu)}`,
      };
    }
  }

  if (Number.isFinite(tu) && tu > 0) {
    return {
      kind: 'paid',
      text: `${fmtTry(tu)}/yıl`,
      title: `Yıllık öğrenim ücreti: ${fmtTry(tu)}`,
    };
  }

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
  const infl = Math.max(0, Math.min(120, Number(inflationPct) || 50)) / 100;
  const langLower = String(program.language || '').toLocaleLowerCase('tr');
  const defaultPrep = /ingilizce|almanca|fransızca|rusça|arapça/.test(langLower);
  const usePrep = includePrep === null || includePrep === undefined ? defaultPrep : Boolean(includePrep);
  const baseYear = 2026;

  if (uolp) {
    const currency = uolp.abroadCurrency || 'USD';
    const baseUsd = Number.isFinite(Number(usdTry)) && Number(usdTry) > 0 ? Number(usdTry) : Math.round((Number(eurTry) || 41) * 0.93);
    const defaultFx = currency === 'EUR' ? Math.round(baseUsd * 1.08) : currency === 'CAD' ? Math.round(baseUsd * 0.72) : Math.round(baseUsd);
    const activeFx = Number.isFinite(Number(fxRate)) && Number(fxRate) > 10 ? Number(fxRate) : defaultFx;
    const trAnnual = Number(uolp.trTuitionAnnual) || 0;
    const trPrep = Number(uolp.trPrepTuition ?? trAnnual) || 0;
    const abroadAnnualFx = Number(uolp.abroadTuitionAnnual) || 0;
    const abroadLivingFx = includeAbroadLiving ? Number(uolp.abroadLivingAnnual) || 0 : 0;
    const totalTrYrs = Number(uolp.trYears) || 2;
    const totalAbroadYrs = Number(uolp.abroadYears) || 2;

    const rows = [];
    let yrIdx = 0;
    if (usePrep) {
      const prepAbroad = Number(uolp.abroadPrepTuition) || 0;
      const isAbroadPrep = prepAbroad > 0;
      const tlVal = isAbroadPrep ? Math.round((prepAbroad + abroadLivingFx) * activeFx) : Math.round(trPrep);
      rows.push({
        label: 'Hazırlık',
        acadYear: `${baseYear + yrIdx}–${String(baseYear + yrIdx + 1).slice(-2)}`,
        where: isAbroadPrep ? `${uolp.flag} ${uolp.country}` : '🇹🇷 Türkiye',
        isAbroad: isAbroadPrep,
        fxAmount: isAbroadPrep ? Math.round(prepAbroad + abroadLivingFx) : null,
        tlAmount: tlVal,
        baseTlAmount: tlVal,
      });
      yrIdx++;
    }

    // Distribute 4 undergraduate years across TR and Abroad (supports 2.5+1.5, 2+2, 1.5+2.5, 3+1)
    let remTr = totalTrYrs;
    let remAb = totalAbroadYrs;
    for (let u = 1; u <= 4; u++) {
      const trFrac = Math.min(1, Math.max(0, remTr));
      remTr = Math.max(0, Number((remTr - trFrac).toFixed(2)));
      const abFrac = Math.min(1 - trFrac, Math.max(0, remAb));
      remAb = Math.max(0, Number((remAb - abFrac).toFixed(2)));

      const trInflFactor = Math.pow(1 + infl, yrIdx);
      const abInflFactor = Math.pow(1.04, yrIdx); // ~4% annual abroad university fee adjustment
      const trTl = Math.round(trAnnual * trFrac * trInflFactor);
      const trBaseTl = Math.round(trAnnual * trFrac);
      const abFx = Math.round((abroadAnnualFx + abroadLivingFx) * abFrac * abInflFactor);
      const abBaseFx = Math.round((abroadAnnualFx + abroadLivingFx) * abFrac);
      const abTl = Math.round(abFx * activeFx);
      const abBaseTl = Math.round(abBaseFx * defaultFx);

      const where =
        trFrac > 0 && abFrac > 0
          ? `🇹🇷 + ${uolp.flag} Karma`
          : abFrac > 0
            ? `${uolp.flag} ${uolp.country}`
            : '🇹🇷 Türkiye';

      rows.push({
        label: `${u}. Sınıf`,
        acadYear: `${baseYear + yrIdx}–${String(baseYear + yrIdx + 1).slice(-2)}`,
        where,
        isAbroad: abFrac > 0,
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

  // Paid Vakıf / KKTC
  const scholLower = String(program.scholarship || '').toLocaleLowerCase('tr');
  const isFullBurs = scholLower.includes('burslu') && !scholLower.includes('%');
  const tu = Number(program.tuition);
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
        <div class="tshock-sub">${isUolp ? 'Türkiye yılları enflasyonla, yurt dışı yılları seçili ortalama kur ile yıl yıl hesaplanır.' : 'Yıllık vakıf artış oranını oynatarak mezuniyete kadar ödeyeceğin gerçek tutarı gör.'}</div>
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
        <input type="range" id="tshockInflSlider" min="15" max="80" step="5" value="${infl}" />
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
export function renderTuitionAndUolpDetailHtml(program, { usdTry = null, eurTry = 41, inflationPct = 50, fxRate = null, includePrep = null, escapeHtml } = {}) {
  if (!program) return '';
  const uolp = getUolpGuideForProgram(program);
  const resolvedUsd = Number.isFinite(Number(usdTry)) && Number(usdTry) > 0 ? Number(usdTry) : Math.round((Number(eurTry) || 41) * 0.93);
  const resolvedEur = Math.round(resolvedUsd * 1.08);
  const cadTry = Math.round(resolvedUsd * 0.72);
  const simOpts = { usdTry: resolvedUsd, eurTry: resolvedEur, inflationPct, fxRate, includePrep, escapeHtml };

  if (uolp) {
    const rate = uolp.abroadCurrency === 'EUR' ? resolvedEur : uolp.abroadCurrency === 'CAD' ? cadTry : resolvedUsd;
    const totalTrTuition = Math.round((uolp.trTuitionAnnual || 0) * (uolp.trYears || 2));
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
          <strong class="uolp-fee-big tabular">${uolp.trTuitionAnnual > 0 ? `${fmtTry(uolp.trTuitionAnnual)} / yıl` : '0 ₺ / yıl (Burslu)'}</strong>
          <div class="uolp-fee-meta">${escapeHtml(uolp.trFeeNote)}</div>
          <div class="uolp-fee-foot tabular">
            <span>Türkiye süresi: <strong>${String(uolp.trYears).replace('.', ',')} yıl</strong></span>
            <span>Toplam TR ücreti: <strong>${fmtTry(totalTrTuition)}</strong></span>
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
            <span>${uolp.abroadYears} yıl okul: <strong>~${fmtCurrency(totalAbroadTuitionFx, uolp.abroadCurrency)}</strong> (~${fmtTry(totalAbroadTuitionTry)})</span>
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
          <strong class="tabular">~${fmtCurrency(totalAbroadLivingFx, uolp.abroadCurrency)}${prepAbroadFx ? ` (+ ${fmtCurrency(prepAbroadFx, uolp.abroadCurrency)} hazırlık)` : ''}</strong>
        </div>
      </div>

      ${renderTuitionShockSimBoxHtml(program, simOpts)}

      <div class="uolp-source-bar">
        <span>Not: Yurt dışı üniversite ücretleri her akademik yıl ilgili ülke tarafından güncellenir; vize (I-20 / Bloke Hesap) ve sağlık sigortası öğrenciye aittir.</span>
        ${uolp.officialUrl ? `<a class="btn btn-soft btn-sm" href="${escapeHtml(uolp.officialUrl)}" target="_blank" rel="noopener">Resmi UOLP Sayfası ↗</a>` : ''}
      </div>
    </section>`;
  }

  // Vakıf, KKTC & paid ÖSYM YURTDIŞI detailed tuition & scholarship card
  const rawType = String(program.universityType || program.uniType || '').toLocaleUpperCase('tr');
  const isVakifOrKktc = rawType === 'VAKIF' || rawType === 'KKTC' || rawType === 'YURTDIŞI';
  const tu = Number(program.tuition);
  const tuEur = Number(program.tuitionEur);
  if (!isVakifOrKktc && !(Number.isFinite(tu) && tu > 0)) return '';

  const schol = String(program.scholarship || '').trim();
  const scholLower = schol.toLocaleLowerCase('tr');
  const isFullBurs = scholLower.includes('burslu') && !scholLower.includes('%');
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
      <span>2026–2027 Öğrenim Ücreti &amp; Burs Detayları</span>
      <span class="pill ${isFullBurs ? 'pill-risk-guvenli' : 'pill-accent'}">${escapeHtml(schol || (isFullBurs ? '%100 Burslu' : 'Ücretli'))}</span>
    </div>

    <div class="vakif-fee-grid tabular">
      <div class="vakif-fee-tile is-primary">
        <span>Net Yıllık Ücret (${Number.isFinite(tuEur) && tuEur > 0 ? 'Euro Tarifesi' : 'KDV Dahil'})</span>
        <strong>${isFullBurs ? '0 ₺' : Number.isFinite(tuEur) && tuEur > 0 ? `${fmtCurrency(tuEur, 'EUR')} (~${fmtTry(tu || tuEur * eurTry)})` : Number.isFinite(tu) && tu > 0 ? fmtTry(tu) : 'Üniversiteden teyit ediniz'}</strong>
        <small>${isFullBurs
          ? '%100 tam burslu kontenjan'
          : isHalf && fullListTuition
            ? `İndirimsiz tam ücret: ${fmtTry(fullListTuition)} → %50 indirim`
            : isQuarter && fullListTuition
              ? `İndirimsiz tam ücret: ${fmtTry(fullListTuition)} → %25 indirim`
              : 'İndirimsiz yıllık kılavuz ücreti'}</small>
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
        <strong>${isFullBurs ? '0 ₺' : hasPrep && withPrepTotal ? `${fmtTry(baseYearTotal)} – ${fmtTry(withPrepTotal)}` : baseYearTotal ? fmtTry(baseYearTotal) : '—'}</strong>
        <small>${isFullBurs
          ? `Zorunlu hazırlık (1 yıl) + ${normalYears} yıl normal öğrenim boyunca geçerli (Bk.21)`
          : 'Yıllık TÜFE/ÜFE artış oranları üniversite mütevelli heyeti tarafından belirlenir'}</small>
      </div>
    </div>

    ${renderTuitionShockSimBoxHtml(program, simOpts)}

    <div class="vakif-note-strip">
      <span><strong>Burs &amp; Ödeme Kuralı:</strong> Vakıf üniversitelerinde ÖSYM bursları zorunlu hazırlık (1 yıl) + normal ${degreeWord.toLocaleLowerCase('tr')} süresince (${normalYears} yıl) kesintisiz geçerlidir (Bk.21). Peşin/taksit indirimleri ve kardeş/tercih bursları için üniversitenin mali işler sayfası kontrol edilmelidir.</span>
    </div>
  </section>`;
}
