/**
 * TercihAtlas — YKS 2027 Sınav Sabahı & Tercih Haftası Etkileşimli Kontrol Listesi (v195)
 * Per-user scoped readiness checklist inside Analiz -> Takvim.
 */

import { escapeHtml } from './utils.js?v=198';
import { SF_SYM } from './sf-symbols.js?v=186';

const CHECKLIST_KEY_BASE = 'tercihatlas_readiness_v1';
let activeChecklistUid = null;

export function setReadinessChecklistUserScope(uid) {
  activeChecklistUid = uid ? String(uid) : null;
}

function getChecklistKey() {
  return activeChecklistUid ? `${CHECKLIST_KEY_BASE}_${activeChecklistUid}` : CHECKLIST_KEY_BASE;
}

export const READINESS_GROUPS = {
  exam: {
    label: 'Sınav Sabahı (7)',
    items: [
      { id: 'ex-entry', title: 'Sınav Giriş Belgesi çıktısını al', sub: 'TYT ve AYT/YDT için ayrı ayrı renkli veya siyah-beyaz çıktı.' },
      { id: 'ex-id', title: 'Fotoğraflı T.C. Kimlik Kartı / Pasaport kontrolü', sub: 'Geçerli, yıpranmamış ve güncel fotoğraflı resmi kimlik hazır.' },
      { id: 'ex-school', title: 'Sınav okulunu ve ulaşım süresini önceden gör', sub: 'Trafik payı ekleyerek en geç 09:15’te okul önünde olacak plan.' },
      { id: 'ex-gate', title: '10:00 kapı kapanışı alarmı kur', sub: 'ÖSYM saat 10:00’dan sonra kesinlikle bina girişine izin vermez.' },
      { id: 'ex-water', title: 'Etiketsiz şeffaf su şişesi hazırla', sub: 'Üzerindeki bandrolü tamamen çıkarılmış şeffaf pet şişe.' },
      { id: 'ex-noelec', title: 'Saat, takı, küpe ve elektronik eşya bırak', sub: 'Sadece anahtarlık/bozuk para/elektronik olmadan sınava gir.' },
      { id: 'ex-sleep', title: 'Son akşam erken uyku & hafif kahvaltı planı', sub: 'Alışık olduğun, mideyi yormayan kahvaltı ve sakin bir sabah.' },
    ],
  },
  pref: {
    label: 'Tercih Haftası (7)',
    items: [
      { id: 'pr-obp', title: 'YKS sonuç belgesi ve OBP puanını doğrula', sub: 'Kırık OBP veya okul birinciliği durumunu kontrol et.' },
      { id: 'pr-baraj', title: 'ÖSYM başarı sırası barajlarını kontrol et', sub: 'Tıp 50K · Diş 80K · Eczacılık 100K · Hukuk 100K · Müh/Öğrt 300K.' },
      { id: 'pr-cond', title: 'Özel koşul (Bk. kodları) ve vakıf burs/ücret teyidi', sub: 'Üniversite resmi sayfasından güncel 2027 burs ve harç şartlarını oku.' },
      { id: 'pr-balance', title: 'Sürpriz / Hedef / Garanti dengesini kur', sub: 'Listenin son sıralarında en az 3 güvenli/garanti tercih bulundur.' },
      { id: 'pr-ais', title: 'AİS Kod Asistanı ile 9 haneli kodları gir', sub: 'Her kodu kopyalayıp sırasıyla ais.osym.gov.tr ekranına yapıştır.' },
      { id: 'pr-confirm', title: 'AİS’te “Tercih Bilgilerini Kontrol Et & Onayla”', sub: 'Onay ekranını görmeden tercihler geçerli sayılmaz!' },
      { id: 'pr-pdf', title: 'ÖSYM Tercih Bildirim Çıktısını PDF kaydet', sub: 'Son tercih gününden önce çıktıyı telefona ve veli grubuna kaydet.' },
    ],
  },
};

export function loadReadinessMap() {
  try {
    const raw = localStorage.getItem(getChecklistKey());
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function toggleReadinessItem(itemId) {
  const map = loadReadinessMap();
  if (map[itemId]) delete map[itemId];
  else map[itemId] = true;
  try {
    localStorage.setItem(getChecklistKey(), JSON.stringify(map));
  } catch {
    /* ignore */
  }
  return map;
}

export function renderReadinessChecklistHtml({ activeGroup = 'exam' } = {}) {
  const grpKey = activeGroup === 'pref' ? 'pref' : 'exam';
  const grp = READINESS_GROUPS[grpKey];
  const checked = loadReadinessMap();
  const doneCount = grp.items.filter((i) => Boolean(checked[i.id])).length;
  const totalCount = grp.items.length;
  const pct = totalCount ? Math.round((doneCount / totalCount) * 100) : 0;

  return `
    <div class="panel panel-full rc-shell" aria-label="YKS Sınav ve Tercih Kontrol Listesi">
      <div class="rc-head">
        <div>
          <div class="fitness-eyebrow">HAZIRLIK KONTROL LİSTESİ</div>
          <h3 class="rc-title">Sınav &amp; Tercih Çantası</h3>
          <div class="rc-sub tabular"><strong>${doneCount}/${totalCount}</strong> madde hazır (%${pct})</div>
        </div>
        <div class="segmented" role="tablist" aria-label="Kontrol listesi aşaması">
          <button type="button" class="seg-btn seg-btn-sm ${grpKey === 'exam' ? 'active' : ''}" data-rc-group="exam">Sınav Sabahı</button>
          <button type="button" class="seg-btn seg-btn-sm ${grpKey === 'pref' ? 'active' : ''}" data-rc-group="pref">Tercih Haftası</button>
        </div>
      </div>

      <div class="rc-progress-track" aria-hidden="true">
        <div class="rc-progress-fill" style="width:${pct}%"></div>
      </div>

      <div class="rc-items">
        ${grp.items
          .map((item) => {
            const isDone = Boolean(checked[item.id]);
            return `<button type="button" class="rc-row ${isDone ? 'is-done' : ''}" data-rc-toggle="${escapeHtml(item.id)}" role="checkbox" aria-checked="${isDone ? 'true' : 'false'}">
              <span class="rc-check">${isDone ? SF_SYM.checkCircle : '<span class="rc-ring"></span>'}</span>
              <div class="rc-copy">
                <strong>${escapeHtml(item.title)}</strong>
                <span>${escapeHtml(item.sub)}</span>
              </div>
            </button>`;
          })
          .join('')}
      </div>
    </div>
  `;
}
