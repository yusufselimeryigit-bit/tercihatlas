/**
 * TercihAtlas — v51:
 * TYT & AYT Konu Takip Haritası (YKS 2027 Curriculum Matrix)
 */

import { escapeHtml, formatRank } from './utils.js?v=198';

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

export function renderTopicTrackerViewHtml(
  topicProgress = {},
  { examFilter = 'all', statusFilter = 'all', subjectFilter = 'all', openSubjects = [] } = {},
) {
  const stats = computeTopicStats(topicProgress);
  const opened = new Set(openSubjects);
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
              (subj) => { const open = opened.has(subj.id) || subjectFilter === subj.id; return `
              <section class="panel topic-subject-card topic-accordion-v14">
                <button type="button" class="topic-subject-head topic-accordion-toggle" data-topic-toggle="${subj.id}" aria-expanded="${open}" aria-controls="topics-${subj.id}">
                  <div>
                    <div class="topic-subject-title-row">
                      <span class="topic-exam-tag">${subj.exam}</span>
                      <strong>${escapeHtml(subj.subject)}</strong>
                    </div>
                    <span class="topic-subject-stat tabular">${subj.done}/${subj.total} tamam · %${subj.pct}${subj.review ? ` · ${subj.review} tekrar` : ''}</span>
                  </div>
                  <svg class="topic-accordion-chevron" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m9 5 7 7-7 7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
                </button>
                <div class="topic-mini-bar"><div style="width:${subj.pct}%"></div></div>
                <div class="topic-accordion-body" id="topics-${subj.id}" ${open ? '' : 'hidden'}>
                  <button class="topic-bulk-btn" type="button" data-topic-bulk="${subj.id}" title="${subj.done === subj.total ? 'Bu dersi sıfırla' : 'Tüm konuları tamamlandı işaretle'}">
                    ${subj.done === subj.total ? 'Sıfırla' : 'Tümünü Tamamla'}
                  </button>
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
                </div>
              </section>`; },
            )
            .join('')}
        </div>`
      : `<div class="panel panel-full" style="text-align:center;padding:34px 20px;color:var(--text-secondary);">
          Bu filtreye uyan konu bulunamadı. Filtreleri sıfırlayarak tüm YKS 2027 konularını görebilirsin.
        </div>`}
  `;
}
