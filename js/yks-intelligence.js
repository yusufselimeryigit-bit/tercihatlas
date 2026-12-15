/**
 * TercihAtlas — YKS Strategic Intelligence Suite (v143)
 * 1) ÖSYM Official Rank Threshold (Baraj) & Critical Condition (Bk.) Guard Shield
 * 2) 24-Slot Balanced Official ÖSYM Draft Preference List Builder (All 21,493 Programs, 0ms)
 * 3) Official ÖSYM DGS Transition Map (Önlisans TYT -> 4-Year Lisans Pathways)
 */

import { foldTrText, getScoreTypeDeptRibbon } from './ea-yokatlas.js?v=175';
import { SF_SYM } from './sf-symbols.js?v=176';

export const USER_SCORE_TYPES = [
  { id: 'EA', label: 'EA', desc: 'Eşit Ağırlık' },
  { id: 'SAY', label: 'SAY', desc: 'Sayısal' },
  { id: 'SÖZ', label: 'SÖZ', desc: 'Sözel' },
  { id: 'DİL', label: 'DİL', desc: 'Yabancı Dil' },
  { id: 'TYT', label: 'TYT', desc: 'Önlisans (2 Yıl)' },
];

/* ============================================================================
 * 1. ÖSYM Resmi Başarı Sırası Baraj & Kritik Koşul Kalkanı
 * ============================================================================ */
const ENG_BARAJ_EXEMPT_RE = /orman\s+mühendis|ziraat\s+mühendis|su\s+ürünleri\s+mühendis|ağaç\s+işleri\s+endüstri|balıkçılık\s+teknolojisi|su\s+bilimleri\s+ve\s+mühendis/i;

export function getOfficialOsymBaraj(program) {
  if (!program || program.scoreType === 'TYT' || program.isLisans === false) return null;
  const dept = String(program.department || program.deptGroup || '');
  const base = dept.replace(/\s*\([^)]*\)/g, '').trim();
  const pt = String(program.scoreType || '').toUpperCase();

  if (/^tıp$/i.test(base) || /^tıp\b/i.test(base)) {
    return { limit: 50000, scoreType: 'SAY', field: 'Tıp', label: 'İlk 50.000 (SAY)' };
  }
  if (/diş\s+hekimliği/i.test(base)) {
    return { limit: 80000, scoreType: 'SAY', field: 'Diş Hekimliği', label: 'İlk 80.000 (SAY)' };
  }
  if (/eczacılık/i.test(base)) {
    return { limit: 100000, scoreType: 'SAY', field: 'Eczacılık', label: 'İlk 100.000 (SAY)' };
  }
  if (/^hukuk$/i.test(base) || /\bhukuk\b/i.test(base)) {
    return { limit: 100000, scoreType: 'EA', field: 'Hukuk', label: 'İlk 100.000 (EA)' };
  }
  if (/^mimarlık$/i.test(base) || /\bmimarlık\b/i.test(base)) {
    if (!/iç\s+mimarlık|peyzaj\s+mimarlığı/i.test(base)) {
      return { limit: 250000, scoreType: 'SAY', field: 'Mimarlık', label: 'İlk 250.000 (SAY)' };
    }
  }
  if (/mühendisliği/i.test(base) && !ENG_BARAJ_EXEMPT_RE.test(base)) {
    return { limit: 300000, scoreType: 'SAY', field: 'Mühendislik', label: 'İlk 300.000 (SAY)' };
  }
  if (/öğretmenliği|rehberlik\s+ve\s+psikolojik\s+danışmanlık/i.test(base)) {
    return { limit: 300000, scoreType: pt || 'EA', field: 'Öğretmenlik / PDR', label: `İlk 300.000 (${pt || 'İlgili Puan'})` };
  }
  return null;
}

export function evaluateOsymGuards(program, { targetRank = null, estimatedRanks = null } = {}) {
  if (!program) return { baraj: null, barajBreached: false, alerts: [] };
  const baraj = getOfficialOsymBaraj(program);
  const pt = String(program.scoreType || '').toUpperCase();
  const estForPt = estimatedRanks?.[pt]?.rank ?? null;
  const userRank = Number(estForPt) > 0 ? Number(estForPt) : Number(targetRank) > 0 ? Number(targetRank) : null;
  const barajBreached = Boolean(baraj && userRank && userRank > baraj.limit);

  const alerts = [];
  const dept = String(program.department || '');
  const condTexts = (program.conditions || []).map((c) => String(c?.text || '')).join(' ');
  const combined = `${dept} ${condTexts}`;

  if (baraj) {
    alerts.push({
      key: 'baraj',
      severity: barajBreached ? 'danger' : 'info',
      short: barajBreached ? `Baraj Riski (${baraj.label})` : `Baraj: ${baraj.label}`,
      title: barajBreached
        ? `ÖSYM ${baraj.field} barajı ${baraj.label}. Mevcut hedef/tahmini sıran (${userRank.toLocaleString('tr-TR')}) barajın altında — tercih yapabilmek için ilk ${baraj.limit.toLocaleString('tr-TR')} şart.`
        : `Resmi ÖSYM başarı sırası barajı: ${baraj.label}.`,
    });
  }

  if (/\buolp\b/i.test(dept)) {
    alerts.push({
      key: 'uolp',
      severity: 'warn',
      short: 'UOLP · Yurt Dışı Harcı',
      title: 'Çift Diploma (UOLP) programında Türkiye harcına ek olarak yurt dışı partner üniversite harcı ve yaşam gideri bulunur.',
    });
  }

  if (
    /pilotaj|kabin\s+hizmetleri|sivil\s+savunma\s+ve\s+itfaiyecilik|deniz\s+ulaştırma|gemi\s+makineleri/i.test(dept) ||
    /boy[\s-]+kilo|\bboy\s+(?:şart|sınır|ölç|en\s+az)|\bkilo\s+(?:şart|sınır)|vücut\s+kitle|sağlık\s+kurulu|heyet\s+raporu|milli\s+savunma|içişleri|güvenlik\s+soruşturma|uçuşa\s+elverişli|gemiadamı/i.test(combined)
  ) {
    alerts.push({
      key: 'health',
      severity: 'warn',
      short: 'Sağlık / Fiziki Şart',
      title: 'Bu programda boy-kilo, sağlık kurulu raporu, yaş sınırı veya güvenlik soruşturması gibi özel ÖSYM koşulu bulunabilir. Kılavuz Bk. maddelerini mutlaka kontrol et.',
    });
  }

  if (/erkek\)|kız\)|kadın\)/i.test(dept)) {
    alerts.push({
      key: 'gender',
      severity: 'warn',
      short: 'Cinsiyet Koşulu',
      title: 'Program adında belirli cinsiyet / kurum adına kontenjan şartı yer alıyor.',
    });
  }

  if (/zorunlu\s+hazırlık|hazırlık\s+sınıfı\s+zorunlu/i.test(condTexts) || (/(ingilizce|almanca|fransızca)/i.test(program.language || '') && !/%30/.test(program.language || ''))) {
    alerts.push({
      key: 'prep',
      severity: 'neutral',
      short: 'Yabancı Dil / Hazırlık',
      title: 'Eğitim dili yabancı dil olduğu için muafiyet geçilemezse +1 yıl hazırlık sınıfı eklenir.',
    });
  }

  return { baraj, barajBreached, alerts };
}

export function renderOsymGuardMiniPillsHtml(guard, escapeHtml, { excludeKeys = [] } = {}) {
  if (!guard) return '';
  const skip = new Set(excludeKeys || []);
  const notable = (guard.alerts || []).filter(
    (a) => (a.severity === 'danger' || a.severity === 'warn') && !skip.has(a.key),
  );
  if (!notable.length) return '';
  return notable
    .slice(0, 2)
    .map(
      (a) =>
        `<span class="osym-guard-pill is-${a.severity} sf-inline-lbl" title="${escapeHtml(a.title)}">${a.severity === 'danger' ? SF_SYM.warning : SF_SYM.shield} ${escapeHtml(a.short)}</span>`,
    )
    .join('');
}

export function renderOsymGuardBannerHtml(guard, escapeHtml) {
  if (!guard || !guard.alerts?.length) return '';
  const items = guard.alerts.filter((a) => a.severity !== 'neutral' || guard.baraj);
  if (!items.length) return '';
  return `<section class="osym-guard-banner ${guard.barajBreached ? 'has-danger' : ''}" aria-label="ÖSYM Baraj ve Kritik Koşul Kalkanı">
    <div class="osym-guard-banner-head">
      <strong class="sf-inline-lbl">${guard.barajBreached ? `${SF_SYM.warning} ÖSYM Baraj &amp; Koşul Uyarısı` : `${SF_SYM.shield} ÖSYM Baraj &amp; Kritik Koşul Kalkanı`}</strong>
    </div>
    <div class="osym-guard-banner-list">
      ${items
        .map(
          (a) => `<div class="osym-guard-row is-${a.severity}">
            <span class="osym-guard-tag">${escapeHtml(a.short)}</span>
            <p>${escapeHtml(a.title)}</p>
          </div>`,
        )
        .join('')}
    </div>
  </section>`;
}

/* ============================================================================
 * 2. Official ÖSYM DGS Transition Map (Önlisans TYT -> 4-Year Lisans Pathways)
 * ============================================================================ */
const DGS_TRANSITIONS = [
  { match: ['bilgisayar programcılığı', 'bilgisayar teknolojisi', 'web tasarımı ve kodlama', 'bilişim güvenliği', 'siber güvenlik', 'yapay zeka operatörlüğü', 'bulut bilişim', 'oyun geliştirme'], pt: 'SAY', targets: ['Bilgisayar Mühendisliği', 'Yazılım Mühendisliği', 'Yönetim Bilişim Sistemleri', 'Bilişim Sistemleri Mühendisliği', 'Matematik', 'İstatistik', 'Yapay Zeka Mühendisliği'], tip: 'DGS Sayısal puanıyla en yüksek rekabetli geçiş grubu. Matematik netini 40+ hedeflemek devlet üniversitelerinin kapısını açar.' },
  { match: ['ilk ve acil yardim', 'ilk ve acil yardım', 'paramedik'], pt: 'SAY', targets: ['Hemşirelik', 'Acil Yardım ve Afet Yönetimi', 'Sağlık Yönetimi'], tip: 'DGS Sayısal (Hemşirelik) veya EA (Acil Yardım / Sağlık Yönetimi) ile 4 yıllığa tamamlanabilir.' },
  { match: ['anestezi'], pt: 'SAY', targets: ['Hemşirelik', 'Acil Yardım ve Afet Yönetimi', 'Sağlık Yönetimi'], tip: 'Hemşirelik geçişlerinde DGS Sayısal puanı yüksek seyreder; klinik deneyimi olan adaylarda tercih yoğunluğu yüksektir.' },
  { match: ['tıbbi görüntüleme', 'radyoterapi', 'nükleer tıp'], pt: 'SAY', targets: ['Hemşirelik', 'Sağlık Yönetimi', 'Acil Yardım ve Afet Yönetimi'], tip: 'Sağlık Yönetimi (EA) kontenjanı geniştir; Hemşirelik (SAY) için güçlü matematik neti gerekir.' },
  { match: ['fizyoterapi'], pt: 'SAY', targets: ['Fizyoterapi ve Rehabilitasyon', 'Ergoterapi', 'Hemşirelik', 'Sağlık Yönetimi'], tip: 'Doğrudan Fizyoterapi ve Rehabilitasyon lisansına geçilebilir; kontenjan sınırlı olduğu için ilk %5 DGS Sayısal bandı önemlidir.' },
  { match: ['ağız ve diş sağlığı', 'diş protez'], pt: 'EA', targets: ['Sağlık Yönetimi', 'Acil Yardım ve Afet Yönetimi'], tip: 'Diş Hekimliği fakültesine DGS geçişi bulunmaz; Sağlık Yönetimi ve Acil Yardım lisanslarına geçilebilir.' },
  { match: ['tıbbi laboratuvar', 'patoloji laboratuvar'], pt: 'SAY', targets: ['Biyoloji', 'Moleküler Biyoloji ve Genetik', 'Biyomühendislik', 'Hemşirelik', 'Sağlık Yönetimi'], tip: 'Moleküler Biyoloji ve Genetik ile Hemşirelik en popüler DGS Sayısal hedefleridir.' },
  { match: ['diyaliz', 'ameliyathane', 'perfüzyon', 'elektronörofizyoloji'], pt: 'SAY', targets: ['Hemşirelik', 'Sağlık Yönetimi', 'Acil Yardım ve Afet Yönetimi'], tip: 'Hemşirelik için DGS Sayısal, Sağlık Yönetimi için DGS EA puanı kullanılır.' },
  { match: ['odyometri'], pt: 'SAY', targets: ['Odyoloji', 'Fizik', 'Özel Eğitim Öğretmenliği', 'Sağlık Yönetimi'], tip: 'Doğrudan Odyoloji (SAY) lisansına geçiş hakkı vardır.' },
  { match: ['optisyenlik'], pt: 'SAY', targets: ['Fizik', 'Acil Yardım ve Afet Yönetimi', 'Sağlık Yönetimi'], tip: 'Optik müessese açma yetkisi önlisansta da bulunur; lisans tamamlamak isteyenler Fizik veya Sağlık Yönetimi seçer.' },
  { match: ['eczane hizmetleri'], pt: 'SAY', targets: ['Kimya', 'Biyokimya', 'Sağlık Yönetimi'], tip: 'Eczacılık fakültesine DGS geçişi yoktur; Kimya / Biyokimya veya Sağlık Yönetimi tercih edilir.' },
  { match: ['çocuk gelişimi'], pt: 'EA', targets: ['Okul Öncesi Öğretmenliği', 'Çocuk Gelişimi', 'Özel Eğitim Öğretmenliği', 'Sosyal Hizmet'], tip: 'Okul Öncesi Öğretmenliği (SÖZ) ve Çocuk Gelişimi (EA) en güçlü DGS rotalarıdır; öğretmenlik geçişlerinde DGS Sözel çok değerlidir.' },
  { match: ['adalet', 'mahkeme büro', 'ceza infaz'], pt: 'EA', targets: ['Hukuk', 'Kamu Yönetimi', 'Siyaset Bilimi ve Kamu Yönetimi'], tip: 'Hukuk Fakültesi için DGS Eşit Ağırlıkta çok yüksek sıralama (genellikle ilk 1.500–2.500) ve yüksek ÖBP gerekir.' },
  { match: ['aşçılık'], pt: 'SÖZ', targets: ['Gastronomi ve Mutfak Sanatları', 'Beslenme ve Diyetetik', 'Yiyecek ve İçecek İşletmeciliği', 'Turizm İşletmeciliği'], tip: 'Gastronomi ve Mutfak Sanatları için DGS Sözel puanı kullanılır; vakıf burslu seçenekleri güçlüdür.' },
  { match: ['sivil havacılık kabin', 'sivil hava ulaştırma', 'havacılık'], pt: 'EA', targets: ['Havacılık Yönetimi', 'Lojistik Yönetimi', 'Turizm İşletmeciliği', 'Uluslararası Lojistik'], tip: 'Havacılık Yönetimi (EA) geçişlerinde ders saydırma oranı yüksektir.' },
  { match: ['uçak teknolojisi', 'uçak gövde'], pt: 'SAY', targets: ['Uçak Mühendisliği', 'Havacılık ve Uzay Mühendisliği', 'Makine Mühendisliği', 'Uçak Gövde ve Motor Bakımı'], tip: 'Mühendislik fakültelerine geçiş için güçlü DGS Sayısal neti gerekir.' },
  { match: ['muhasebe ve vergi', 'maliye'], pt: 'EA', targets: ['İşletme', 'İktisat', 'Maliye', 'Uluslararası Ticaret ve Finansman', 'Muhasebe ve Finans Yönetimi', 'Ekonomi'], tip: 'EA puanıyla İİBF bölümlerine geniş kontenjanla geçiş yapılabilir; 3. sınıftan başlama şansı yüksektir.' },
  { match: ['bankacılık ve sigortacılık', 'menkul kıymetler'], pt: 'EA', targets: ['Bankacılık ve Finans', 'Ekonomi ve Finans', 'İktisat', 'İşletme', 'Sigortacılık', 'Uluslararası Ticaret ve Finansman'], tip: 'Finans ve İİBF lisanslarına çok geniş geçiş ağı sunar.' },
  { match: ['dış ticaret', 'lojistik', 'deniz ve liman'], pt: 'EA', targets: ['Uluslararası Ticaret ve Finansman', 'Uluslararası Ticaret ve Lojistik', 'Lojistik Yönetimi', 'İşletme', 'İktisat'], tip: 'Uluslararası Ticaret ve Lojistik lisanslarında birçok önlisans dersi doğrudan muaf sayılır.' },
  { match: ['işletme yönetimi', 'büro yönetimi', 'insan kaynakları', 'pazarlama', 'yerel yönetimler'], pt: 'EA', targets: ['İşletme', 'Yönetim Bilişim Sistemleri', 'İktisat', 'İnsan Kaynakları Yönetimi', 'Siyaset Bilimi ve Kamu Yönetimi'], tip: 'Hem örgün hem AÖF üzerinden lisans tamamlama esnekliği en yüksek gruptur.' },
  { match: ['tıbbi dokümantasyon'], pt: 'EA', targets: ['Sağlık Yönetimi', 'İşletme'], tip: 'Sağlık Yönetimi lisansına doğrudan geçiş yapılabilir.' },
  { match: ['turizm ve otel', 'turizm ve seyahat', 'turist rehberliği'], pt: 'EA', targets: ['Turizm İşletmeciliği', 'Turizm Rehberliği', 'Gastronomi ve Mutfak Sanatları', 'İşletme'], tip: 'Turizm İşletmeciliği (EA) ve Turizm Rehberliği (SÖZ/DİL) geçişleri en yaygın yollardır.' },
  { match: ['elektrik', 'elektronik teknolojisi', 'kontrol ve otomasyon', 'mekatronik', 'biyomedikal cihaz', 'haberleşme'], pt: 'SAY', targets: ['Elektrik-Elektronik Mühendisliği', 'Mekatronik Mühendisliği', 'Bilgisayar Mühendisliği', 'Biyomedikal Mühendisliği', 'Enerji Sistemleri Mühendisliği'], tip: 'DGS Sayısal ile doğrudan Mühendislik Fakültelerine geçiş yapılabilir.' },
  { match: ['makine', 'otomotiv teknolojisi', 'iklimlendirme', 'kaynak teknolojisi', 'imalat'], pt: 'SAY', targets: ['Makine Mühendisliği', 'Otomotiv Mühendisliği', 'Endüstri Mühendisliği', 'Metalurji ve Malzeme Mühendisliği', 'Mekatronik Mühendisliği'], tip: 'Makine ve Endüstri Mühendisliği geçişleri teknik MYO öğrencileri için en güçlü kariyer sıçramasıdır.' },
  { match: ['inşaat teknolojisi', 'yapı denetimi', 'geoteknik'], pt: 'SAY', targets: ['İnşaat Mühendisliği', 'Mimarlık'], tip: 'İnşaat Mühendisliği ve Mimarlık fakültelerine DGS Sayısal ile geçiş mümkündür.' },
  { match: ['mimari restorasyon', 'iç mekan tasarımı', 'mimari dekoratif'], pt: 'SAY', targets: ['Mimarlık', 'İç Mimarlık', 'İç Mimarlık ve Çevre Tasarımı', 'Şehir ve Bölge Planlama'], tip: 'İç Mimarlık ve Çevre Tasarımı (EA) ile Mimarlık (SAY) arasında puan türüne göre strateji seçilebilir.' },
  { match: ['harita ve kadastro', 'coğrafi bilgi'], pt: 'SAY', targets: ['Harita Mühendisliği', 'Geomatik Mühendisliği', 'Şehir ve Bölge Planlama', 'Çevre Mühendisliği'], tip: 'Harita ve Geomatik Mühendisliği geçişlerinde kontenjan/aday oranı diğer mühendisliklere göre daha avantajlıdır.' },
  { match: ['grafik tasarımı', 'fotoğrafçılık', 'basım ve yayım', 'görsel', 'radyo ve televizyon'], pt: 'SÖZ', targets: ['Görsel İletişim Tasarımı', 'Grafik Tasarımı', 'Radyo, Televizyon ve Sinema', 'Yeni Medya ve İletişim', 'İletişim Tasarımı ve Yönetimi'], tip: 'DGS Sözel puanıyla iletişim ve güzel sanatlar fakültelerine geçilebilir.' },
  { match: ['halkla ilişkiler', 'medya ve iletişim', 'sosyal medya'], pt: 'SÖZ', targets: ['Halkla İlişkiler ve Reklamcılık', 'Yeni Medya ve İletişim', 'Gazetecilik', 'İletişim Bilimleri'], tip: 'Sözel ağırlıklı adaylar için yüksek yerleşme şansı sunan iletişim lisanslarıdır.' },
  { match: ['sosyal hizmetler', 'yaşlı bakımı', 'engelli bakımı', 'evde hasta'], pt: 'EA', targets: ['Sosyal Hizmet', 'Sosyoloji', 'Hemşirelik', 'Fizyoterapi ve Rehabilitasyon', 'Sağlık Yönetimi'], tip: 'Sosyal Hizmet (EA) ve Yaşlı/Engelli Bakımı mezunları için Hemşirelik (SAY) geçişleri popülerdir.' },
  { match: ['gıda teknolojisi', 'gıda kalite'], pt: 'SAY', targets: ['Gıda Mühendisliği', 'Beslenme ve Diyetetik', 'Kimya', 'Tarımsal Biyoteknoloji'], tip: 'Gıda Mühendisliği ve Beslenme ve Diyetetik en sık tercih edilen DGS Sayısal hedefleridir.' },
  { match: ['deniz ulaştırma', 'gemi makineleri', 'gemi inşaatı', 'yat kaptanlığı'], pt: 'SAY', targets: ['Deniz Ulaştırma İşletme Mühendisliği', 'Gemi Makineleri İşletme Mühendisliği', 'Gemi İnşaatı ve Gemi Makineleri Mühendisliği'], tip: 'Uzakyol vardiya zabitliği / mühendisliği hedefleyen denizcilik MYO öğrencileri için doğrudan rota.' },
  { match: ['sivil savunma', 'iş sağlığı ve güvenliği'], pt: 'SAY', targets: ['Acil Yardım ve Afet Yönetimi', 'İş Sağlığı ve Güvenliği', 'Sağlık Yönetimi', 'Sosyal Hizmet'], tip: 'A/B/C sınıfı İSG uzmanlığı ve afet yönetimi lisanslarına doğrudan geçilebilir.' },
  { match: ['uygulamalı ingilizce', 'çevirmenlik'], pt: 'SÖZ', targets: ['İngilizce Mütercim ve Tercümanlık', 'İngiliz Dili ve Edebiyatı', 'Amerikan Kültürü ve Edebiyatı', 'Turizm Rehberliği'], tip: 'DGS Sözel puanı ile İngilizce Mütercim Tercümanlık ve Dil-Edebiyat bölümlerine geçilebilir.' },
];

export function getDgsTransitionsForProgram(program) {
  if (!program || (program.scoreType !== 'TYT' && program.isLisans !== false)) return null;
  const hay = foldTrText(`${program.deptGroup || ''} ${program.department || ''}`);
  for (const row of DGS_TRANSITIONS) {
    if (row.match.some((m) => hay.includes(foldTrText(m)))) {
      return row;
    }
  }
  return {
    pt: 'EA / SÖZ',
    targets: ['İşletme', 'İktisat', 'Kamu Yönetimi', 'Uluslararası İlişkiler', 'Halkla İlişkiler ve Reklamcılık'],
    tip: 'Önlisans mezunları kendi alanlarına ek olarak AÖF ve örgün İİBF / İletişim lisanslarına DGS ile geçiş yapabilir. Güncel ÖSYM DGS Tablo-2 üzerinden alan bazlı eşleşmeleri teyit et.',
  };
}

export function renderDgsTransitionCardHtml(program, { escapeHtml } = {}) {
  const dgs = getDgsTransitionsForProgram(program);
  if (!dgs) return '';
  return `<section class="drawer-section dgs-transition-section">
    <div class="section-heading">
      <span class="sf-inline-lbl">${SF_SYM.gradCap} DGS ile Geçilebilecek Lisans Bölümleri</span>
      <span class="pill" style="background:rgba(175,82,222,0.12);color:#8944ab;font-weight:650;">DGS · ${escapeHtml(dgs.pt)}</span>
    </div>
    <div class="sheet-card dgs-card">
      <div class="dgs-chips-wrap">
        ${dgs.targets
          .map(
            (t) =>
              `<button type="button" class="dgs-target-chip" data-dgs-search-dept="${escapeHtml(t)}" title="${escapeHtml(t)} 4 yıllık bölümlerini TercihAtlas’ta incele">
                <span>${escapeHtml(t)}</span>
                <span aria-hidden="true">↗</span>
              </button>`,
          )
          .join('')}
      </div>
      <p class="dgs-tip">${escapeHtml(dgs.tip)}</p>
    </div>
  </section>`;
}

/* ============================================================================
 * 3. 24-Slot Official ÖSYM Balanced Draft Preference Builder (All 21,493 Programs)
 * ============================================================================ */
export const DRAFT24_STRATEGY_OPTIONS = [
  { id: 'balanced', label: 'Dengeli 24’lük', desc: '4 Sürpriz · 12 Hedef · 8 Garanti', counts: { hayal: 4, hedef: 12, guvenli: 8 } },
  { id: 'ambitious', label: 'İddialı', desc: '8 Sürpriz · 10 Hedef · 6 Garanti', counts: { hayal: 8, hedef: 10, guvenli: 6 } },
  { id: 'safe', label: 'Garantici', desc: '2 Sürpriz · 10 Hedef · 12 Garanti', counts: { hayal: 2, hedef: 10, guvenli: 12 } },
];

export const DRAFT24_BUDGET_OPTIONS = [
  { id: 'all', label: 'Tümü (Devlet + Vakıf)' },
  { id: 'state', label: 'Sadece Devlet (Ücretsiz)' },
  { id: 'state_full', label: 'Devlet + %100 Burslu Vakıf' },
  { id: 'state_half', label: 'Devlet + Burslu / %50 İndirimli' },
];

export function generate24OsymDraftPlan(atlas, opts = {}) {
  if (!atlas?.programs?.length) return [];
  const scoreType = String(opts.scoreType || 'EA').toUpperCase();
  const rank = Math.max(100, Number(opts.targetRank) || 25000);
  const strategy = DRAFT24_STRATEGY_OPTIONS.find((s) => s.id === opts.strategy) || DRAFT24_STRATEGY_OPTIONS[0];
  const budget = opts.budget || 'all';
  const excludeSet = new Set(opts.excludeCodes || []);

  const rawDepts = String(opts.deptQuery || '')
    .split(/[,;]+/)
    .map((s) => foldTrText(s))
    .filter(Boolean);
  const selectedDeptChips = Array.isArray(opts.selectedDepts) ? opts.selectedDepts.map((d) => foldTrText(d)).filter(Boolean) : [];
  const deptFilters = [...new Set([...selectedDeptChips, ...rawDepts])];

  const rawCities = Array.isArray(opts.cities) ? opts.cities : [];
  const citySet = rawCities.length ? new Set(rawCities.map((c) => c.toUpperCase())) : null;

  const pool = [];
  for (const p of atlas.programs) {
    if (p.scoreType !== scoreType) continue;
    if (excludeSet.has(p.code)) continue;
    const r = Number(p.latestRank);
    if (!Number.isFinite(r) || r <= 0) continue;

    // Baraj guard: never recommend a program whose official ÖSYM threshold the user's rank breaches
    const baraj = getOfficialOsymBaraj(p);
    if (baraj && rank > baraj.limit) continue;

    if (budget === 'state' && p.universityType !== 'DEVLET') continue;
    if (budget === 'state_full') {
      const ok = p.universityType === 'DEVLET' || (p.universityType === 'VAKIF' && /burslu/i.test(p.scholarship || ''));
      if (!ok) continue;
    }
    if (budget === 'state_half') {
      const ok = p.universityType === 'DEVLET' || (p.universityType === 'VAKIF' && /burslu|%50/i.test(p.scholarship || ''));
      if (!ok) continue;
    }

    if (citySet && !citySet.has(String(p.city || '').toUpperCase())) continue;

    if (deptFilters.length) {
      const hay = foldTrText(`${p.deptGroup || ''} ${p.department || ''}`);
      if (!deptFilters.some((tok) => hay.includes(tok))) continue;
    }

    pool.push(p);
  }

  // Band definitions relative to user's rank
  const hayalMin = Math.max(1, Math.round(rank * 0.45));
  const hayalMax = Math.round(rank * 0.88);
  const hedefMin = hayalMax + 1;
  const hedefMax = Math.round(rank * 1.32);
  const guvenliMin = hedefMax + 1;
  const guvenliMax = Math.round(rank * 2.4);

  const pickBand = (minR, maxR, count, riskKey, usedCodes) => {
    const cands = pool
      .filter((p) => !usedCodes.has(p.code) && p.latestRank >= minR && p.latestRank <= maxR)
      .sort((a, b) => a.latestRank - b.latestRank);
    if (!cands.length) return [];
    // Spread evenly across the band so the 24 slots form a smooth ladder
    const picked = [];
    if (cands.length <= count) {
      for (const c of cands) {
        usedCodes.add(c.code);
        picked.push({ ...c, _draftRisk: riskKey });
      }
      return picked;
    }
    const step = (cands.length - 1) / Math.max(1, count - 1);
    for (let i = 0; i < count; i++) {
      const idx = Math.min(cands.length - 1, Math.round(i * step));
      const c = cands[idx];
      if (!usedCodes.has(c.code)) {
        usedCodes.add(c.code);
        picked.push({ ...c, _draftRisk: riskKey });
      }
    }
    // Fill any rounding shortage from remaining band items
    for (const c of cands) {
      if (picked.length >= count) break;
      if (!usedCodes.has(c.code)) {
        usedCodes.add(c.code);
        picked.push({ ...c, _draftRisk: riskKey });
      }
    }
    return picked;
  };

  const used = new Set();
  let chosen = [
    ...pickBand(hayalMin, hayalMax, strategy.counts.hayal, 'hayal', used),
    ...pickBand(hedefMin, hedefMax, strategy.counts.hedef, 'hedef', used),
    ...pickBand(guvenliMin, guvenliMax, strategy.counts.guvenli, 'guvenli', used),
  ];

  // If fewer than 24 due to narrow filters, pad smoothly with closest remaining programs around targetRank
  if (chosen.length < 24) {
    const rest = pool
      .filter((p) => !used.has(p.code))
      .sort((a, b) => Math.abs(a.latestRank - rank) - Math.abs(b.latestRank - rank));
    for (const c of rest) {
      if (chosen.length >= 24) break;
      used.add(c.code);
      const rk = c.latestRank < rank * 0.88 ? 'hayal' : c.latestRank > rank * 1.32 ? 'guvenli' : 'hedef';
      chosen.push({ ...c, _draftRisk: rk });
    }
  }

  // Strictly sort top-to-bottom by 2026 rank -> zero dead preferences!
  chosen.sort((a, b) => (a.latestRank ?? 9e9) - (b.latestRank ?? 9e9));
  return chosen.slice(0, 24);
}

const DRAFT24_QUICK_CITIES = ['İSTANBUL', 'ANKARA', 'İZMİR', 'BURSA', 'ESKİŞEHİR', 'ANTALYA', 'KOCAELİ'];

export function renderDraft24ModalHtml(form, previewItems, selectedCodesSet, busy, escapeHtml) {
  const pt = form.scoreType || 'EA';
  const ribbon = getScoreTypeDeptRibbon(pt).slice(0, 9);
  const selectedDepts = new Set(form.selectedDepts || []);
  const selectedCities = new Set(form.cities || []);
  const fmtR = (v) => (v != null && Number.isFinite(Number(v)) ? Number(v).toLocaleString('tr-TR') : '—');
  const riskLbl = { hayal: 'Sürpriz', hedef: 'Hedef', guvenli: 'Garanti' };

  return `
    <div class="d24-wrap">
      <form id="draft24Form" class="d24-form">
        <div class="d24-field">
          <label class="field-label">1. Puan Türü</label>
          <div class="segmented d24-pt-bar" role="tablist">
            ${USER_SCORE_TYPES.map(
              (s) =>
                `<button type="button" class="seg-btn seg-btn-sm ${pt === s.id ? 'active' : ''}" data-d24-pt="${s.id}">${s.label}</button>`,
            ).join('')}
          </div>
        </div>

        <div class="d24-row-2">
          <label class="d24-field">
            <span class="field-label">2. Sıralaman (${escapeHtml(pt)})</span>
            <input id="d24RankInput" class="input tabular" type="number" min="1" max="3000000" required value="${Number(form.targetRank) || 25000}" placeholder="Örn. 28000" />
          </label>

          <label class="d24-field">
            <span class="field-label">3. Üniversite &amp; Burs Tercihi</span>
            <select id="d24BudgetSelect" class="select">
              ${DRAFT24_BUDGET_OPTIONS.map(
                (b) => `<option value="${b.id}" ${form.budget === b.id ? 'selected' : ''}>${escapeHtml(b.label)}</option>`,
              ).join('')}
            </select>
          </label>
        </div>

        <div class="d24-field">
          <span class="field-label">4. İstediğin Bölümler <small style="font-weight:450;color:var(--text-tertiary);">(boş bırakırsan tüm ${escapeHtml(pt)} bölümlerinden seçer)</small></span>
          <div class="d24-chips">
            ${ribbon
              .map(
                (d) =>
                  `<button type="button" class="d24-chip ${selectedDepts.has(d.id) ? 'active' : ''}" data-d24-dept="${escapeHtml(d.id)}">${escapeHtml(d.pillLabel || d.label)}</button>`,
              )
              .join('')}
          </div>
          <input id="d24DeptQuery" class="input" type="text" value="${escapeHtml(form.deptQuery || '')}" placeholder="Ek bölüm yaz (virgülle ayır: Örn. Yazılım, Yapay Zeka...)" style="margin-top:6px;" />
        </div>

        <div class="d24-field">
          <span class="field-label">5. Şehir Tercihi <small style="font-weight:450;color:var(--text-tertiary);">(seçmezsen Türkiye geneli)</small></span>
          <div class="d24-chips">
            ${DRAFT24_QUICK_CITIES.map(
              (c) =>
                `<button type="button" class="d24-chip ${selectedCities.has(c) ? 'active' : ''}" data-d24-city="${c}">${c.charAt(0) + c.slice(1).toLocaleLowerCase('tr')}</button>`,
            ).join('')}
          </div>
        </div>

        <div class="d24-field">
          <span class="field-label">6. Risk Dağılım Stratejisi</span>
          <div class="d24-strategy-grid">
            ${DRAFT24_STRATEGY_OPTIONS.map(
              (st) => `<button type="button" class="d24-strat-card ${form.strategy === st.id ? 'active' : ''}" data-d24-strat="${st.id}">
                <strong>${escapeHtml(st.label)}</strong>
                <span>${escapeHtml(st.desc)}</span>
              </button>`,
            ).join('')}
          </div>
        </div>

        <button type="submit" class="btn btn-primary d24-submit-btn" ${busy ? 'disabled' : ''}>
          ${busy ? '21.493 Program Taranıyor...' : `${SF_SYM.wand} 24’lü ÖSYM Taslak Liste Oluştur`}
        </button>
      </form>

      ${Array.isArray(previewItems)
        ? previewItems.length
          ? `<div class="d24-preview-box">
              <div class="d24-preview-head">
                <div>
                  <strong>${previewItems.length} Tercihlik ÖSYM Taslağı Hazır</strong>
                  <span>Ölü tercihsiz · Baraj kontrolünden geçmiş · İstemediğin satırların tikini kaldırabilirsin</span>
                </div>
                <span class="pill tabular">${selectedCodesSet.size} seçili</span>
              </div>

              <div class="d24-preview-list">
                ${previewItems
                  .map((p, idx) => {
                    const checked = selectedCodesSet.has(p.code);
                    const rk = p._draftRisk || 'hedef';
                    return `<label class="d24-preview-row ${checked ? '' : 'is-unchecked'}">
                      <input type="checkbox" data-d24-toggle="${escapeHtml(p.code)}" ${checked ? 'checked' : ''} />
                      <span class="d24-slot-idx tabular">#${String(idx + 1).padStart(2, '0')}</span>
                      <div class="d24-row-main">
                        <strong>${escapeHtml(p.department)}</strong>
                        <span>${escapeHtml(p.university)} · ${escapeHtml(p.city)}${p.scholarship ? ` · ${escapeHtml(p.scholarship)}` : ''}</span>
                      </div>
                      <div class="d24-row-right tabular">
                        <strong>#${fmtR(p.latestRank)}</strong>
                        <span class="pill pill-risk-${rk}" style="font-size:10px;padding:1px 6px;">${riskLbl[rk]}</span>
                      </div>
                    </label>`;
                  })
                  .join('')}
              </div>

              <div class="d24-apply-bar">
                <button type="button" class="btn btn-primary" id="d24SaveNewScenarioBtn" ${selectedCodesSet.size ? '' : 'disabled'}>
                  Yeni Senaryo Olarak Kaydet (${selectedCodesSet.size})
                </button>
                <button type="button" class="btn btn-soft" id="d24AppendActiveBtn" ${selectedCodesSet.size ? '' : 'disabled'}>
                  Aktif Listeme Ekle
                </button>
              </div>
            </div>`
          : `<div class="d24-empty">Bu kriterlere uyan program bulunamadı. Şehir veya bölüm filtresini biraz genişletip tekrar dene.</div>`
        : ''}
    </div>
  `;
}
