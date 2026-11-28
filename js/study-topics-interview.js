/**
 * TercihAtlas — v51:
 *  1) TYT & AYT Konu Takip Haritası (AI-Linked YKS 2027 Curriculum Matrix)
 *  2) AI Tercih Mülakatı (5-Question Indecision Solver -> Auto-fills Decision Matrix)
 */

import { escapeHtml, formatRank } from './utils.js?v=40';

// ============================================================================
// 1. YKS 2027 TYT & AYT Konu Takip Haritası (ÖSYM Ağırlıklı Müfredat)
// Status codes: 0 = Başlanmadı, 1 = Tekrar Gerekli, 2 = Tamam
// ============================================================================
export const YKS_TOPICS_CATALOG = [
  {
    id: 'tyt-turkce',
    exam: 'TYT',
    subject: 'TYT Türkçe',
    topics: [
      { id: 'tt-sozcuk', name: 'Sözcükte & Cümlede Anlam', weight: 'high', avgQ: '6-7 soru' },
      { id: 'tt-paragraf', name: 'Paragraf (Ana Düşünce & Akış)', weight: 'high', avgQ: '20+ soru' },
      { id: 'tt-ses', name: 'Ses Bilgisi', weight: 'mid', avgQ: '1-2 soru' },
      { id: 'tt-yazim', name: 'Yazım Kuralları', weight: 'high', avgQ: '2 soru' },
      { id: 'tt-noktalama', name: 'Noktalama İşaretleri', weight: 'high', avgQ: '2 soru' },
      { id: 'tt-sozcuk-yapi', name: 'Sözcükte Yapı & Ekler', weight: 'mid', avgQ: '1-2 soru' },
      { id: 'tt-sozcuk-tur', name: 'Sözcük Türleri (İsim, Sıfat, Fiil...)', weight: 'mid', avgQ: '2-3 soru' },
      { id: 'tt-cumle-oge', name: 'Cümlenin Ögeleri & Türleri', weight: 'mid', avgQ: '1-2 soru' },
      { id: 'tt-anlatim', name: 'Anlatım Bozukluğu', weight: 'base', avgQ: '0-1 soru' },
    ],
  },
  {
    id: 'tyt-mat',
    exam: 'TYT',
    subject: 'TYT Matematik',
    topics: [
      { id: 'tm-temel', name: 'Temel Kavramlar & Sayı Basamakları', weight: 'high', avgQ: '3-4 soru' },
      { id: 'tm-bolme', name: 'Bölme, Bölünebilme, EBOB-EKOK', weight: 'mid', avgQ: '1-2 soru' },
      { id: 'tm-rasyonel', name: 'Rasyonel Sayılar & Basit Eşitsizlikler', weight: 'mid', avgQ: '2 soru' },
      { id: 'tm-mutlak', name: 'Mutlak Değer', weight: 'mid', avgQ: '1-2 soru' },
      { id: 'tm-uslu-koklu', name: 'Üslü ve Köklü Sayılar', weight: 'high', avgQ: '2-3 soru' },
      { id: 'tm-carpan', name: 'Çarpanlara Ayırma & Oran-Orantı', weight: 'mid', avgQ: '2 soru' },
      { id: 'tm-problemler', name: 'Problemler (Sayı, Yaş, Yüzde, Hareket, İşçi)', weight: 'high', avgQ: '11-13 soru' },
      { id: 'tm-kume', name: 'Kümeler & Mantık', weight: 'mid', avgQ: '2 soru' },
      { id: 'tm-fonksiyon', name: 'Fonksiyonlar', weight: 'high', avgQ: '2 soru' },
      { id: 'tm-polinom', name: 'Polinomlar & 2. Derece Denklemler', weight: 'mid', avgQ: '1-2 soru' },
      { id: 'tm-pko', name: 'Permütasyon, Kombinasyon, Olasılık', weight: 'high', avgQ: '2-3 soru' },
      { id: 'tm-veri', name: 'Veri & İstatistik', weight: 'base', avgQ: '1 soru' },
    ],
  },
  {
    id: 'tyt-geo',
    exam: 'TYT',
    subject: 'TYT Geometri',
    topics: [
      { id: 'tg-ucgen', name: 'Doğruda & Üçgende Açılar, Özel Üçgenler', weight: 'high', avgQ: '3 soru' },
      { id: 'tg-benzerlik', name: 'Üçgende Benzerlik & Alan', weight: 'high', avgQ: '2 soru' },
      { id: 'tg-cokgen', name: 'Çokgenler & Dörtgenler', weight: 'high', avgQ: '2-3 soru' },
      { id: 'tg-cember', name: 'Çember & Daire', weight: 'mid', avgQ: '1 soru' },
      { id: 'tg-kati', name: 'Katı Cisimler (Prizma, Piramit)', weight: 'high', avgQ: '2 soru' },
    ],
  },
  {
    id: 'tyt-fizik',
    exam: 'TYT',
    subject: 'TYT Fizik',
    topics: [
      { id: 'tf-madde', name: 'Fizik Bilimine Giriş & Madde Özellikleri', weight: 'mid', avgQ: '1 soru' },
      { id: 'tf-hareket', name: 'Hareket, Kuvvet & İş-Güç-Enerji', weight: 'high', avgQ: '2 soru' },
      { id: 'tf-isi', name: 'Isı, Sıcaklık ve Genleşme', weight: 'high', avgQ: '1 soru' },
      { id: 'tf-elektrik', name: 'Elektrostatik & Elektrik Devreleri', weight: 'high', avgQ: '1-2 soru' },
      { id: 'tf-basinc', name: 'Basınç ve Kaldırma Kuvveti', weight: 'high', avgQ: '1 soru' },
      { id: 'tf-dalga-optik', name: 'Dalgalar ve Optik', weight: 'high', avgQ: '2 soru' },
    ],
  },
  {
    id: 'tyt-kimya',
    exam: 'TYT',
    subject: 'TYT Kimya',
    topics: [
      { id: 'tk-atom', name: 'Kimya Bilimi, Atom & Periyodik Sistem', weight: 'high', avgQ: '2 soru' },
      { id: 'tk-tur', name: 'Kimyasal Türler Arası Etkileşimler', weight: 'high', avgQ: '1 soru' },
      { id: 'tk-hal', name: 'Maddenin Halleri & Doğa Kimyası', weight: 'mid', avgQ: '1 soru' },
      { id: 'tk-mol', name: 'Kimyanın Temel Kanunları & Mol', weight: 'high', avgQ: '1 soru' },
      { id: 'tk-karisim', name: 'Karışımlar', weight: 'high', avgQ: '1 soru' },
      { id: 'tk-asit', name: 'Asitler, Bazlar, Tuzlar & Kimya Her Yerde', weight: 'high', avgQ: '1-2 soru' },
    ],
  },
  {
    id: 'tyt-biyo',
    exam: 'TYT',
    subject: 'TYT Biyoloji',
    topics: [
      { id: 'tb-canli', name: 'Canlıların Ortak Özellikleri & Temel Bileşenler', weight: 'high', avgQ: '1-2 soru' },
      { id: 'tb-hucre', name: 'Hücre ve Organeller / Madde Geçişleri', weight: 'high', avgQ: '1-2 soru' },
      { id: 'tb-sinif', name: 'Canlıların Sınıflandırılması', weight: 'mid', avgQ: '1 soru' },
      { id: 'tb-bolunme', name: 'Mitoz, Mayoz & Üreme', weight: 'high', avgQ: '1 soru' },
      { id: 'tb-kalitim', name: 'Kalıtım', weight: 'high', avgQ: '1 soru' },
      { id: 'tb-ekoloji', name: 'Ekosistem Ekolojisi', weight: 'mid', avgQ: '1 soru' },
    ],
  },
  {
    id: 'tyt-sosyal',
    exam: 'TYT',
    subject: 'TYT Sosyal (Tar/Coğ/Fel/Din)',
    topics: [
      { id: 'ts-tarih-ilk', name: 'İlk & Orta Çağ, Türk-İslam Tarihi', weight: 'mid', avgQ: '2 soru' },
      { id: 'ts-osmanli', name: 'Osmanlı Tarihi & İnkılap Tarihi', weight: 'high', avgQ: '3 soru' },
      { id: 'ts-cog-harita', name: 'Doğa, Harita, İklim & İç/Dış Kuvvetler', weight: 'high', avgQ: '3 soru' },
      { id: 'ts-cog-nufus', name: 'Nüfus, Bölgeler & Doğal Afetler', weight: 'high', avgQ: '2 soru' },
      { id: 'ts-felsefe', name: 'Felsefe Temel Kavramlar & Akımlar', weight: 'mid', avgQ: '5 soru' },
      { id: 'ts-din', name: 'Din Kültürü Kavramları', weight: 'mid', avgQ: '5 soru' },
    ],
  },
  {
    id: 'ayt-mat',
    exam: 'AYT',
    subject: 'AYT Matematik & Geometri',
    topics: [
      { id: 'am-polinom', name: 'Polinomlar & 2. Derece Denklemler / Karmaşık Sayılar', weight: 'high', avgQ: '3-4 soru' },
      { id: 'am-parabol', name: 'Parabol & Eşitsizlikler', weight: 'high', avgQ: '2-3 soru' },
      { id: 'am-trigo', name: 'Trigonometri', weight: 'high', avgQ: '4-5 soru' },
      { id: 'am-log', name: 'Logaritma', weight: 'high', avgQ: '2-3 soru' },
      { id: 'am-diziler', name: 'Diziler', weight: 'high', avgQ: '2 soru' },
      { id: 'am-limit', name: 'Limit ve Süreklilik', weight: 'high', avgQ: '2 soru' },
      { id: 'am-turev', name: 'Türev', weight: 'high', avgQ: '4 soru' },
      { id: 'am-integral', name: 'İntegral', weight: 'high', avgQ: '4 soru' },
      { id: 'am-pko', name: 'Permütasyon, Kombinasyon, Binom, Olasılık', weight: 'mid', avgQ: '2 soru' },
      { id: 'am-analitik', name: 'Analitik Geometri (Doğru & Çember)', weight: 'high', avgQ: '3-4 soru' },
      { id: 'am-cember-kati', name: 'Çemberde Açı/Uzunluk, Daire & Katı Cisimler', weight: 'high', avgQ: '4-5 soru' },
    ],
  },
  {
    id: 'ayt-fizik',
    exam: 'AYT',
    subject: 'AYT Fizik',
    topics: [
      { id: 'af-vektor', name: 'Vektörler, Bağıl Hareket & Newton Yasaları', weight: 'high', avgQ: '2 soru' },
      { id: 'af-atis', name: 'Atışlar, İş-Enerji & İtme-Momentum', weight: 'high', avgQ: '2-3 soru' },
      { id: 'af-tork', name: 'Tork, Denge, Ağırlık Merkezi & Basit Makineler', weight: 'high', avgQ: '2 soru' },
      { id: 'af-elektrik', name: 'Elektrik Alan, Potansiyel & Sığa', weight: 'high', avgQ: '2 soru' },
      { id: 'af-manyetizma', name: 'Manyetizma, İndüksiyon & Alternatif Akım', weight: 'high', avgQ: '2-3 soru' },
      { id: 'af-cembersel', name: 'Çembersel Hareket, Kepler & Basit Harmonik', weight: 'high', avgQ: '2-3 soru' },
      { id: 'af-dalga', name: 'Dalga Mekaniği (Girişim, Kırınım, Doppler)', weight: 'mid', avgQ: '1 soru' },
      { id: 'af-modern', name: 'Atom Fiziği, Fotoelektrik & Modern Fizik', weight: 'high', avgQ: '2-3 soru' },
    ],
  },
  {
    id: 'ayt-kimya',
    exam: 'AYT',
    subject: 'AYT Kimya',
    topics: [
      { id: 'ak-modern-atom', name: 'Modern Atom Teorisi', weight: 'high', avgQ: '1-2 soru' },
      { id: 'ak-gaz', name: 'Gazlar', weight: 'high', avgQ: '1-2 soru' },
      { id: 'ak-cozelti', name: 'Sıvı Çözeltiler & Koligatif Özellikler', weight: 'high', avgQ: '1-2 soru' },
      { id: 'ak-enerji-hiz', name: 'Kimyasal Tepkimelerde Enerji ve Hız', weight: 'high', avgQ: '2 soru' },
      { id: 'ak-denge', name: 'Kimyasal Denge, Asit-Baz & Kçç', weight: 'high', avgQ: '2-3 soru' },
      { id: 'ak-elektro', name: 'Kimya ve Elektrik (Redoks, Piller, Elektroliz)', weight: 'high', avgQ: '2 soru' },
      { id: 'ak-organik', name: 'Karbon Kimyası & Organik Bileşikler', weight: 'high', avgQ: '3-4 soru' },
    ],
  },
  {
    id: 'ayt-biyo',
    exam: 'AYT',
    subject: 'AYT Biyoloji',
    topics: [
      { id: 'ab-sinir', name: 'Sinir, Endokrin ve Duyu Organları', weight: 'high', avgQ: '2 soru' },
      { id: 'ab-destek-sind', name: 'Destek-Hareket, Sindirim & Dolaşım', weight: 'high', avgQ: '2-3 soru' },
      { id: 'ab-sol-bos', name: 'Solunum, Boşaltım & Üreme Sistemleri', weight: 'high', avgQ: '2 soru' },
      { id: 'ab-komunite', name: 'Komünite ve Popülasyon Ekolojisi', weight: 'mid', avgQ: '1 soru' },
      { id: 'ab-genden', name: 'Genden Proteine (DNA, RNA, Protein Sentezi)', weight: 'high', avgQ: '2 soru' },
      { id: 'ab-enerji', name: 'Fotosentez, Kemosentez & Hücresel Solunum', weight: 'high', avgQ: '2 soru' },
      { id: 'ab-bitki', name: 'Bitki Biyolojisi', weight: 'high', avgQ: '2 soru' },
    ],
  },
  {
    id: 'ayt-ea',
    exam: 'AYT',
    subject: 'AYT Edebiyat & Sosyal-1 (EA/SÖZ)',
    topics: [
      { id: 'ae-siir', name: 'Şiir Bilgisi & İslamiyet Öncesi / Halk Edebiyatı', weight: 'high', avgQ: '5-6 soru' },
      { id: 'ae-divan', name: 'Divan Edebiyatı', weight: 'high', avgQ: '4-5 soru' },
      { id: 'ae-tanzimat', name: 'Tanzimat, Servetifünun & Milli Edebiyat', weight: 'high', avgQ: '5-6 soru' },
      { id: 'ae-cumhuriyet', name: 'Cumhuriyet Dönemi & Edebi Akımlar', weight: 'high', avgQ: '5-6 soru' },
      { id: 'ae-tarih1', name: 'AYT Tarih-1 (Osmanlı & İnkılap Ağırlıklı)', weight: 'high', avgQ: '10 soru' },
      { id: 'ae-cog1', name: 'AYT Coğrafya-1 (Türkiye Ekonomisi & Ekosistem)', weight: 'high', avgQ: '6 soru' },
    ],
  },
];

export function computeTopicStats(topicProgress = {}) {
  let total = 0;
  let done = 0;
  let review = 0;
  let tytTotal = 0;
  let tytDone = 0;
  let aytTotal = 0;
  let aytDone = 0;
  const reviewList = [];
  const highPriorityUnstarted = [];

  for (const subj of YKS_TOPICS_CATALOG) {
    for (const t of subj.topics) {
      const st = Number(topicProgress?.[t.id]) || 0;
      total += 1;
      if (subj.exam === 'TYT') tytTotal += 1;
      else aytTotal += 1;

      if (st === 2) {
        done += 1;
        if (subj.exam === 'TYT') tytDone += 1;
        else aytDone += 1;
      } else if (st === 1) {
        review += 1;
        reviewList.push({ ...t, subject: subj.subject, exam: subj.exam });
      } else if (t.weight === 'high') {
        highPriorityUnstarted.push({ ...t, subject: subj.subject, exam: subj.exam });
      }
    }
  }

  return {
    total,
    done,
    review,
    unstarted: total - done - review,
    pct: total ? Math.round((done / total) * 100) : 0,
    tytPct: tytTotal ? Math.round((tytDone / tytTotal) * 100) : 0,
    aytPct: aytTotal ? Math.round((aytDone / aytTotal) * 100) : 0,
    reviewList,
    highPriorityUnstarted,
  };
}

export function summarizeTopicsForAi(topicProgress = {}) {
  const s = computeTopicStats(topicProgress);
  if (s.done === 0 && s.review === 0) return '';
  const parts = [`Konu Takip Durumu: Genel %${s.pct} (TYT %${s.tytPct}, AYT %${s.aytPct}) · ${s.done}/${s.total} tamamlandı.`];
  if (s.reviewList.length) {
    const names = s.reviewList.slice(0, 12).map((t) => `${t.subject}: ${t.name}`).join('; ');
    parts.push(`TEKRAR GEREKLİ (Öncelikli) Konular (${s.reviewList.length}): ${names}`);
  }
  if (s.highPriorityUnstarted.length) {
    const names = s.highPriorityUnstarted.slice(0, 8).map((t) => `${t.subject}: ${t.name}`).join('; ');
    parts.push(`Başlanmamış Yüksek Ağırlıklı Konular: ${names}`);
  }
  return parts.join('\n');
}

export function renderTopicTrackerViewHtml(
  topicProgress = {},
  { examFilter = 'all', statusFilter = 'all', subjectFilter = 'all' } = {},
) {
  const stats = computeTopicStats(topicProgress);
  const subjects = YKS_TOPICS_CATALOG.filter((s) => examFilter === 'all' || s.exam === examFilter);

  const visibleSubjects = subjects
    .filter((s) => subjectFilter === 'all' || s.id === subjectFilter)
    .map((subj) => {
      const total = subj.topics.length;
      const done = subj.topics.filter((t) => Number(topicProgress?.[t.id]) === 2).length;
      const review = subj.topics.filter((t) => Number(topicProgress?.[t.id]) === 1).length;
      const topics = subj.topics.filter((t) => {
        const st = Number(topicProgress?.[t.id]) || 0;
        if (statusFilter === 'review') return st === 1;
        if (statusFilter === 'done') return st === 2;
        if (statusFilter === 'unstarted') return st === 0;
        return true;
      });
      return { ...subj, total, done, review, pct: total ? Math.round((done / total) * 100) : 0, filteredTopics: topics };
    })
    .filter((s) => s.filteredTopics.length > 0);

  return `
    <div class="panel panel-full topic-hero-panel">
      <div class="topic-hero-top">
        <div>
          <h3 class="topic-hero-title">TYT &amp; AYT Konu Takip Haritası</h3>
          <p class="topic-hero-sub tabular">
            <strong>%${stats.pct}</strong> tamamlandı (${stats.done}/${stats.total}) · TYT <strong>%${stats.tytPct}</strong> · AYT <strong>%${stats.aytPct}</strong> · Tekrar Gerekli: <strong style="color:var(--amber);">${stats.review}</strong>
          </p>
        </div>
        <button class="ai-ink-btn" type="button" id="topicsBuildAiPlanBtn">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/></svg>
          <span>Eksik Konularıma Göre AI Planı Oluştur</span>
        </button>
      </div>

      <div class="study-progress-track" style="margin:10px 0 14px;">
        <div class="study-progress-fill" style="width:${stats.pct}%"></div>
      </div>

      <div class="topic-filters-bar">
        <div class="segmented" role="tablist" aria-label="Sınav türü filtresi">
          ${[
            { k: 'all', l: 'Tümü' },
            { k: 'TYT', l: 'TYT' },
            { k: 'AYT', l: 'AYT' },
          ]
            .map(
              (it) =>
                `<button type="button" class="seg-btn seg-btn-sm ${examFilter === it.k ? 'active' : ''}" data-topic-exam="${it.k}">${it.l}</button>`,
            )
            .join('')}
        </div>

        <div class="segmented" role="tablist" aria-label="Konu durum filtresi">
          ${[
            { k: 'all', l: 'Hepsi' },
            { k: 'review', l: `Tekrar (${stats.review})` },
            { k: 'unstarted', l: 'Başlanmadı' },
            { k: 'done', l: `Tamam (${stats.done})` },
          ]
            .map(
              (it) =>
                `<button type="button" class="seg-btn seg-btn-sm ${statusFilter === it.k ? 'active' : ''}" data-topic-status="${it.k}">${it.l}</button>`,
            )
            .join('')}
        </div>

        <select class="select topic-subj-select" id="topicSubjectSelect" aria-label="Ders seç">
          <option value="all">Tüm Dersler (${subjects.length})</option>
          ${subjects
            .map(
              (s) =>
                `<option value="${s.id}" ${subjectFilter === s.id ? 'selected' : ''}>${escapeHtml(s.subject)}</option>`,
            )
            .join('')}
        </select>
      </div>
    </div>

    ${visibleSubjects.length
      ? `<div class="topic-subjects-grid">
          ${visibleSubjects
            .map(
              (subj) => `
              <section class="panel topic-subject-card">
                <div class="topic-subject-head">
                  <div>
                    <div class="topic-subject-title-row">
                      <span class="topic-exam-tag">${subj.exam}</span>
                      <strong>${escapeHtml(subj.subject)}</strong>
                    </div>
                    <span class="topic-subject-stat tabular">${subj.done}/${subj.total} tamam · %${subj.pct}${subj.review ? ` · ${subj.review} tekrar` : ''}</span>
                  </div>
                  <button class="topic-bulk-btn" type="button" data-topic-bulk="${subj.id}" title="${subj.done === subj.total ? 'Bu dersi sıfırla' : 'Tüm konuları tamamlandı işaretle'}">
                    ${subj.done === subj.total ? 'Sıfırla' : 'Tümünü Tamamla'}
                  </button>
                </div>

                <div class="topic-mini-bar"><div style="width:${subj.pct}%"></div></div>

                <div class="topic-list">
                  ${subj.filteredTopics
                    .map((t) => {
                      const st = Number(topicProgress?.[t.id]) || 0;
                      const stClass = st === 2 ? 'is-done' : st === 1 ? 'is-review' : 'is-unstarted';
                      const stLabel = st === 2 ? 'Tamam' : st === 1 ? 'Tekrar' : 'Başlanmadı';
                      return `
                        <div class="topic-row ${stClass}">
                          <button type="button" class="topic-main-btn" data-topic-cycle="${t.id}" title="Durumu değiştir: Başlanmadı → Tekrar → Tamam">
                            <span class="topic-status-dot"></span>
                            <span class="topic-name">${escapeHtml(t.name)}</span>
                            <span class="topic-avg-q tabular">${escapeHtml(t.avgQ)}</span>
                          </button>
                          <div class="topic-quick-btns">
                            <button type="button" class="topic-q-btn ${st === 1 ? 'active-review' : ''}" data-topic-set="${t.id}" data-topic-val="1" title="Tekrar Gerekli">Tekrar</button>
                            <button type="button" class="topic-q-btn ${st === 2 ? 'active-done' : ''}" data-topic-set="${t.id}" data-topic-val="2" title="Tamamlandı">${st === 2 ? '✓ Tamam' : 'Tamam'}</button>
                          </div>
                        </div>`;
                    })
                    .join('')}
                </div>
              </section>`,
            )
            .join('')}
        </div>`
      : `<div class="panel panel-full" style="text-align:center;padding:34px 20px;color:var(--text-secondary);">
          Bu filtreye uyan konu bulunamadı. Filtreleri sıfırlayarak tüm YKS 2027 konularını görebilirsin.
        </div>`}
  `;
}

// ============================================================================
// 2. AI Tercih Mülakatı (5-Question Indecision Solver -> Decision Matrix)
// ============================================================================
export const INTERVIEW_QUESTIONS = [
  {
    id: 'city',
    title: '1. Şehir & Yaşam Önceliğin',
    options: [
      'Büyükşehir (İstanbul / Ankara / İzmir) şart',
      'Sakin, öğrenci ve kampüs odaklı şehir',
      'Aileme yakın veya yaşam maliyeti düşük şehir',
      'Şehir fark etmez, bölüm kalitesi belirleyici',
    ],
  },
  {
    id: 'career',
    title: '2. Mezuniyet Sonrası Ana Hedefin',
    options: [
      'Yurt dışı yüksek lisans / global kariyer / akademi',
      'Türkiye’de güçlü özel sektör & hızlı maaş artışı',
      'Girişimcilik, teknoloji veya Ar-Ge odaklı yol',
      'Dengeli, esnek ve çok yönlü kariyer',
    ],
  },
  {
    id: 'language',
    title: '3. Eğitim Dili & Uluslararası Ağ',
    options: [
      '%100 İngilizce eğitim benim için kritik',
      '%30 İngilizce veya hazırlık yeterli',
      'Türkçe eğitim de olur, dili kendim hallederim',
    ],
  },
  {
    id: 'campus',
    title: '4. Kampüs Kültürü & Sosyal Hayat',
    options: [
      'Çok önemli — güçlü kulüpler, kampüs yaşamı ve network',
      'Orta — dengeli bir kampüs ortamı yeter',
      'Önceliğim sadece akademik kadro ve diploma gücü',
    ],
  },
  {
    id: 'budget',
    title: '5. Burs & Maliyet Hassasiyeti',
    options: [
      'Devlet veya %100 Burslu dışında düşünmüyorum',
      '%50 İndirimli iyi bir vakıf da değerlendirilebilir',
      'Bütçe esnek, en iyi seçeneğe odaklanırım',
    ],
  },
];

export function buildInterviewPrompt(programs, answers, extraNote = '', userName = '') {
  const progLines = programs
    .map(
      (p, i) =>
        `${i + 1}) [KOD: ${p.code}] ${p.university} — ${p.department} (${p.city}, ${p.universityType}, ${p.scholarship}, ${p.language}, ${p.scoreType}, Son Sıralama: ${formatRank(p.latestRank)})`,
    )
    .join('\n');

  const ansLines = INTERVIEW_QUESTIONS.map(
    (q) => `- ${q.title}: ${answers?.[q.id] || 'Belirtilmedi'}`,
  ).join('\n');

  return [
    `${userName ? `${userName} için ` : ''}AI Tercih Mülakatı değerlendirmesi yap.`,
    'Öğrenci aşağıdaki bölümler arasında kararsız ve 5 kişisel öncelik sorusunu yanıtladı:',
    '',
    '=== ADAY BÖLÜMLER ===',
    progLines,
    '',
    '=== ÖĞRENCİNİN 5 ÖNCELİK CEVABI ===',
    ansLines,
    ...(extraNote ? [`- Ek kişisel not: ${extraNote}`] : []),
    '',
    'Görevin:',
    '1) Kısa, dürüst ve net bir kazanan sıralaması yap (1., 2., ...).',
    '2) Her bölümün bu öğrencinin cevaplarına göre güçlü ve zayıf yönünü 2-3 maddeyle özetle.',
    '3) Yanıtının EN SONUNA aşağıdaki formatta geçerli bir JSON bloğu ekle (1 ile 10 arasında tam sayı puanlar: city = Şehir & Yaşam, campus = Kampüs & Üniversite, interest = Bölüm İlgisi & Kariyer Uyumu):',
    '```tercihatlas-interview',
    '{',
    '  "winnerCode": "PROGRAM_KODU",',
    '  "scores": {',
    '    "PROGRAM_KODU": { "city": 9, "campus": 9, "interest": 10 }',
    '  }',
    '}',
    '```',
    'Önemli: "scores" içindeki anahtarlar yukarıdaki [KOD: ...] değerleriyle BİREBİR aynı olmalı.',
  ].join('\n');
}

export function parseInterviewMatrixResult(rawText) {
  const text = String(rawText || '');
  let matrixResult = null;
  let hasPendingJson = false;

  let cleanText = text.replace(/```tercihatlas-interview\s*([\s\S]*?)```/gi, (_full, inner) => {
    try {
      const parsed = JSON.parse(String(inner || '').trim());
      if (parsed && typeof parsed === 'object' && parsed.scores && typeof parsed.scores === 'object') {
        const clampedScores = {};
        for (const [code, sc] of Object.entries(parsed.scores)) {
          if (!sc || typeof sc !== 'object') continue;
          const clamp = (v) => Math.max(1, Math.min(10, Math.round(Number(v) || 7)));
          clampedScores[String(code)] = {
            city: clamp(sc.city),
            campus: clamp(sc.campus),
            interest: clamp(sc.interest),
          };
        }
        if (Object.keys(clampedScores).length) {
          matrixResult = {
            winnerCode: parsed.winnerCode ? String(parsed.winnerCode) : null,
            scores: clampedScores,
          };
        }
      }
    } catch {
      /* ignore malformed json */
    }
    return '';
  });

  const openIdx = cleanText.search(/```tercihatlas-interview\b/i);
  if (openIdx !== -1) {
    cleanText = cleanText.slice(0, openIdx);
    hasPendingJson = true;
  }

  return {
    cleanText: cleanText.trim(),
    matrixResult,
    hasPendingJson,
  };
}

export function renderInterviewModalHtml({
  programs = [],
  selectedCodes = [],
  answers = {},
  extraNote = '',
  step = 'setup', // 'setup' | 'result'
  streaming = false,
  rawReply = '',
  renderAiMarkdown,
  applied = false,
}) {
  if (programs.length < 2) {
    return `
      <div class="interview-empty">
        <p><strong>AI Tercih Mülakatı</strong> için tercih listende en az <strong>2 bölüm</strong> olmalı.</p>
      </div>`;
  }

  if (step === 'result') {
    const { cleanText, matrixResult, hasPendingJson } = parseInterviewMatrixResult(rawReply);
    const chosen = selectedCodes.map((c) => programs.find((p) => p.code === c)).filter(Boolean);

    const previewTableHtml =
      matrixResult && !streaming
        ? `<div class="interview-matrix-preview">
            <div class="interview-matrix-head">
              <strong>Önerilen Karar Matrisi Puanları (1 – 10)</strong>
              <span>Tek tıkla Karşılaştır ekranına aktarılır</span>
            </div>
            <div class="interview-score-cards">
              ${chosen
                .map((p) => {
                  const sc = matrixResult.scores[p.code];
                  if (!sc) return '';
                  const tot = sc.city + sc.campus + sc.interest;
                  const isWin = matrixResult.winnerCode === p.code;
                  return `
                    <div class="interview-score-card ${isWin ? 'is-winner' : ''}">
                      <div class="interview-score-top">
                        <strong>${escapeHtml(p.university)}</strong>
                        <span class="tabular">${tot}/30</span>
                      </div>
                      <div class="interview-score-dept">${escapeHtml(p.department)}</div>
                      <div class="interview-score-pills tabular">
                        <span>Şehir ${sc.city}</span>
                        <span>Kampüs ${sc.campus}</span>
                        <span>İlgi ${sc.interest}</span>
                      </div>
                    </div>`;
                })
                .join('')}
            </div>
            <div class="interview-result-actions">
              <button type="button" class="ai-ink-btn" id="interviewApplyMatrixBtn" ${applied ? 'disabled' : ''}>
                ${applied ? '✓ Karar Matrisine Aktarıldı' : 'Karar Matrisine Aktar & Karşılaştır’da Aç'}
              </button>
              <button type="button" class="btn btn-sm" id="interviewRestartBtn">Soruları Düzenle</button>
            </div>
          </div>`
        : '';

    return `
      <div class="interview-result-shell">
        <div class="interview-reply-box" id="interviewReplyBox">
          ${cleanText
            ? renderAiMarkdown(cleanText)
            : `<div class="ai-typing-dots" aria-label="Analiz ediliyor"><span></span><span></span><span></span></div>`}
          ${hasPendingJson ? `<div class="ai-action-pending">Karar Matrisi puanları hesaplanıyor...</div>` : ''}
        </div>
        ${previewTableHtml}
        ${!streaming && !matrixResult
          ? `<div class="interview-result-actions">
              <button type="button" class="btn btn-sm" id="interviewRestartBtn">Tekrar Dene</button>
            </div>`
          : ''}
      </div>`;
  }

  const allAnswered = INTERVIEW_QUESTIONS.every((q) => Boolean(answers?.[q.id]));
  const canRun = selectedCodes.length >= 2 && selectedCodes.length <= 4 && allAnswered;

  return `
    <div class="interview-setup-shell">
      <div class="interview-section">
        <div class="interview-sec-label">Kararsız Kaldığın Bölümleri Seç (2 – 4 bölüm)</div>
        <div class="interview-prog-chips">
          ${programs
            .slice(0, 24)
            .map((p, idx) => {
              const sel = selectedCodes.includes(p.code);
              return `
                <button type="button" class="interview-prog-chip ${sel ? 'selected' : ''}" data-iv-prog="${escapeHtml(p.code)}">
                  <span class="tabular">#${String(idx + 1).padStart(2, '0')}</span>
                  <strong>${escapeHtml(p.university)}</strong>
                  <span>${escapeHtml(p.department)}</span>
                </button>`;
            })
            .join('')}
        </div>
      </div>

      <div class="interview-questions-list">
        ${INTERVIEW_QUESTIONS.map(
          (q) => `
          <div class="interview-q-block">
            <div class="interview-q-title">${escapeHtml(q.title)}</div>
            <div class="interview-q-opts">
              ${q.options
                .map(
                  (opt) => `
                  <button type="button" class="interview-opt-btn ${answers?.[q.id] === opt ? 'selected' : ''}" data-iv-q="${q.id}" data-iv-opt="${escapeHtml(opt)}">
                    ${escapeHtml(opt)}
                  </button>`,
                )
                .join('')}
            </div>
          </div>`,
        ).join('')}
      </div>

      <div class="interview-section">
        <label class="interview-sec-label" for="interviewExtraNoteInput">Ek Kişisel Notun (İsteğe Bağlı)</label>
        <input class="input" id="interviewExtraNoteInput" type="text" maxlength="200" placeholder="Örn: İstanbul trafiğinden çekiniyorum, Erasmus ve yazılım kulüpleri önemli..." value="${escapeHtml(extraNote)}" />
      </div>

      <div class="interview-footer">
        <span class="interview-status-hint">${selectedCodes.length < 2 ? 'En az 2 bölüm seçmelisin' : !allAnswered ? 'Devam etmek için 5 soruyu yanıtla' : `${selectedCodes.length} bölüm için kişisel mülakat hazır`}</span>
        <button type="button" class="ai-ink-btn" id="interviewRunAiBtn" ${canRun ? '' : 'disabled'}>
          <span>Gemini ile Değerlendir &amp; Matrisi Doldur</span>
        </button>
      </div>
    </div>
  `;
}
