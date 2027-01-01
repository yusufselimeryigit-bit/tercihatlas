import { resetMistakeOcrUi } from './mistake-ocr.js?v=20';
import { inkToolbarHtml, mountMistakeInk, sanitizeInk, compositeMistakePhoto } from './mistake-ink.js?v=18';
/**
 * TercihAtlas — Akıllı Hata Defteri (Yanlış Soru Fotoğraf & Aralıklı Tekrar Kutusu) (v186)
 * - Stores lightweight metadata in localStorage (`tercihatlas_mistakes_v1`)
 * - Stores compressed JPEG photos (max 1080px, ~75KB) 100% offline in IndexedDB (`TercihAtlasMistakesDB`)
 * - Spaced repetition: new 3 days; Again 1 day; Hard 3 days; correct advances through 7/14 days and mastered.
 * - Root-cause breakdown: Dikkat Hatası · Konu Eksiği · Süre Yetmedi · İşlem Hatası
 * - Freemium Pro gate: First 10 questions free, unlimited + spaced review queue with TercihAtlas Pro!
 */

import { escapeHtml } from './utils.js?v=198';
import { SF_SYM } from './sf-symbols.js?v=186';

export const FREE_MISTAKE_LIMIT = 10;
const MISTAKES_META_KEY_BASE = 'tercihatlas_mistakes_v1';
const IDB_NAME = 'TercihAtlasMistakesDB';
const IDB_STORE = 'photos';

let activeMistakeScopeUid = null;

export function setErrorNotebookUserScope(uid) {
  activeMistakeScopeUid = uid ? String(uid) : null;
  resetMistakeOcrUi(activeMistakeScopeUid);
  syncMistakeReviewWidget();
}

function getMistakesStorageKey() {
  return activeMistakeScopeUid ? `${MISTAKES_META_KEY_BASE}_${activeMistakeScopeUid}` : MISTAKES_META_KEY_BASE;
}

export const MISTAKE_REASONS = [
  { key: 'dikkat', label: 'Dikkat Hatası', color: '#FF9500' },
  { key: 'konu', label: 'Konu Eksiği', color: '#FF2D55' },
  { key: 'sure', label: 'Süre Yetmedi', color: '#5856D6' },
  { key: 'islem', label: 'İşlem Hatası', color: '#007AFF' },
];

export const MISTAKE_SUBJECTS = [
  'Matematik',
  'Geometri',
  'Türkçe',
  'Fizik',
  'Kimya',
  'Biyoloji',
  'Edebiyat',
  'Tarih',
  'Coğrafya',
  'Felsefe / Din',
  'YDT (Dil)',
];

const STAGE_INTERVAL_DAYS = [3, 7, 14];
const photoMemoryCache = new Map();
const pendingPhotoWrites = new Map();
const deletingPhotoScopes = new Set();

// ---- IndexedDB Photo Store (100% offline, supports hundreds of compressed photos) ----
function openPhotoDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function photoKey(id, uid = activeMistakeScopeUid) {
  return JSON.stringify([uid || null, String(id)]);
}
function closePhotoDb(db) { try { db.close(); } catch {} }
function readPhoto(db,key) {
  return new Promise((resolve,reject) => {
    const tx=db.transaction(IDB_STORE,'readonly');
    const req=tx.objectStore(IDB_STORE).get(key);
    req.onsuccess=()=>resolve(req.result || null); req.onerror=()=>reject(req.error);
  });
}
function writePhoto(db,key,value) {
  return new Promise((resolve,reject) => {
    const tx=db.transaction(IDB_STORE,'readwrite');
    if (value == null) tx.objectStore(IDB_STORE).delete(key); else tx.objectStore(IDB_STORE).put(value,key);
    tx.oncomplete=()=>resolve(); tx.onerror=()=>reject(tx.error); tx.onabort=()=>reject(tx.error || new Error('Fotoğraf kaydı tamamlanamadı.'));
  });
}
export async function saveMistakePhoto(id, dataUrl) {
  const uid=activeMistakeScopeUid;
  if(deletingPhotoScopes.has(uid))throw new Error('Hesap silme sürüyor.');
  const key=photoKey(id,uid);
  const promise=(async()=>{
    const db=await openPhotoDb();
    try { await writePhoto(db,key,dataUrl); photoMemoryCache.set(key,dataUrl); } finally { closePhotoDb(db); }
  })();
  const writes=pendingPhotoWrites.get(uid)||new Set();writes.add(promise);pendingPhotoWrites.set(uid,writes);
  try{return await promise;}finally{writes.delete(promise);if(!writes.size)pendingPhotoWrites.delete(uid);}
}
export async function loadMistakePhoto(id) {
  const uid=activeMistakeScopeUid,key=photoKey(id,uid);
  if(deletingPhotoScopes.has(uid))return null;
  const ownsMetadata=loadMistakesList().some(item=>String(item.id)===String(id));
  if (photoMemoryCache.has(key)) return photoMemoryCache.get(key);
  try {
    const db=await openPhotoDb();
    try {
      let val=await readPhoto(db,key);
      // Legacy ID-only images may be migrated exclusively when metadata belongs
      // to this scope. Never expose another scope's indexedDB image by guessing an ID.
      if (!val && ownsMetadata && !legacyPhotoReferencedElsewhere(String(id),uid) && !deletingPhotoScopes.has(uid) && activeMistakeScopeUid===uid) {
        val=await readPhoto(db,String(id));
        // Keep legacy image in place; no asynchronous read-triggered write.
      }
      if(deletingPhotoScopes.has(uid) || activeMistakeScopeUid!==uid)return null;
      if(val) photoMemoryCache.set(key,val);
      return val;
    } finally { closePhotoDb(db); }
  } catch { return null; }
}
// OCR is a separate, scoped, device-only IndexedDB value; never part of synced metadata.
function ocrKey(id,uid=activeMistakeScopeUid){return JSON.stringify([uid||null,String(id),'ocr']);}
export async function loadMistakeOcr(id) {
  const uid=activeMistakeScopeUid;
  if(deletingPhotoScopes.has(uid)||!loadMistakesList().some(x=>String(x.id)===String(id))) return null;
  const db=await openPhotoDb();
  try {
    const value=await readPhoto(db,ocrKey(id,uid));
    return activeMistakeScopeUid===uid&&!deletingPhotoScopes.has(uid)&&value?.version===1&&typeof value.text==='string'?value:null;
  } finally{closePhotoDb(db);}
}
export async function saveMistakeOcr(id,text,uid=activeMistakeScopeUid) {
  if(activeMistakeScopeUid!==uid||deletingPhotoScopes.has(uid)||!loadMistakesList().some(x=>String(x.id)===String(id)&&x.hasPhoto))throw Error('Soru bu hesapta bulunamadı.');
  const value={version:1,text:String(text??'').slice(0,30000)};
  const promise=(async()=>{const db=await openPhotoDb();try{await writePhoto(db,ocrKey(id,uid),value);}finally{closePhotoDb(db);}})();
  const writes=pendingPhotoWrites.get(uid)||new Set();writes.add(promise);pendingPhotoWrites.set(uid,writes);
  try{return await promise;}finally{writes.delete(promise);if(!writes.size)pendingPhotoWrites.delete(uid);}
}
function inkKey(id,uid=activeMistakeScopeUid){return JSON.stringify([uid||null,String(id),'ink']);}
export async function loadMistakeAnnotation(id) {
  const uid=activeMistakeScopeUid;
  if(deletingPhotoScopes.has(uid)||!loadMistakesList().some(x=>String(x.id)===String(id)))return [];
  const db=await openPhotoDb();
  try {const value=await readPhoto(db,inkKey(id,uid));return activeMistakeScopeUid===uid&&!deletingPhotoScopes.has(uid)?sanitizeInk(value):[];}
  finally {closePhotoDb(db);}
}
export async function saveMistakeAnnotation(id,strokes,uid=activeMistakeScopeUid) {
  if(activeMistakeScopeUid!==uid||deletingPhotoScopes.has(uid)||!loadMistakesList().some(x=>String(x.id)===String(id)))throw new Error('Soru artık bu hesapta değil.');
  const value=sanitizeInk(strokes);
  const promise=(async()=>{const db=await openPhotoDb();try{await writePhoto(db,inkKey(id,uid),value.length?value:null);}finally{closePhotoDb(db)}})();
  const writes=pendingPhotoWrites.get(uid)||new Set();writes.add(promise);pendingPhotoWrites.set(uid,writes);
  try{await promise;}finally{writes.delete(promise);if(!writes.size)pendingPhotoWrites.delete(uid);}
}
export async function loadMistakeComposite(id,{includeInk=true}={}) {
  const uid=activeMistakeScopeUid;const original=await loadMistakePhoto(id);
  if(!original||activeMistakeScopeUid!==uid)return null;
  const ink=includeInk?await loadMistakeAnnotation(id):[];
  if(activeMistakeScopeUid!==uid)return null;
  return ink.length?compositeMistakePhoto(original,ink):original;
}
export async function deleteMistakePhoto(id) {
  const uid=activeMistakeScopeUid,key=photoKey(id,uid);
  await Promise.allSettled([...(pendingPhotoWrites.get(uid)||[])]);
  photoMemoryCache.delete(key);
  try {
    const db=await openPhotoDb();
    try { await writePhoto(db,key,null); await writePhoto(db,inkKey(id,uid),null); await writePhoto(db,ocrKey(id,uid),null); if (!legacyPhotoReferencedElsewhere(String(id),uid)) await writePhoto(db,String(id),null); }
    finally { closePhotoDb(db); }
  } catch { /* metadata flow handles local errors */ }
}
function readRecordIds(raw) {
  if (!raw) return [];
  const parsed=JSON.parse(raw);
  const list=Array.isArray(parsed)?parsed:parsed?.mistakes;
  return Array.isArray(list)?list.map(item=>String(item?.id || '')).filter(Boolean):[];
}
function metadataKeysForUid(uid) {
  return uid ? [`${MISTAKES_META_KEY_BASE}_${uid}`,`tercihatlas_user_state_${uid}`]
    : [MISTAKES_META_KEY_BASE,'tercihatlas_guest_state_v2'];
}
function legacyPhotoReferencedElsewhere(id,uid,storage=localStorage) {
  const owned=new Set(metadataKeysForUid(uid));
  for(let i=0;i<storage.length;i++){
    const key=storage.key(i);
    if (!key || owned.has(key) || !(key===MISTAKES_META_KEY_BASE || key==='tercihatlas_guest_state_v2' || key.startsWith(MISTAKES_META_KEY_BASE+'_') || key.startsWith('tercihatlas_user_state_'))) continue;
    try { if(readRecordIds(storage.getItem(key)).includes(id)) return true; }
    catch { return true; } // corrupted or unknown other scope: preserve, never guess
  }
  return false;
}
export async function deleteUserMistakePhotos(uid, storage=localStorage) {
  if (!uid) throw new Error('Geçersiz kullanıcı kimliği.');
  deletingPhotoScopes.add(uid);
  await Promise.allSettled([...(pendingPhotoWrites.get(uid)||[])]);
  const legacyIds=new Set();
  for(const key of metadataKeysForUid(uid)) {
    for(const id of readRecordIds(storage.getItem(key))) legacyIds.add(id);
  }
  const prefix=JSON.stringify([uid]).slice(0,-1)+',';
  for(const key of photoMemoryCache.keys()) if(key.startsWith(prefix)) photoMemoryCache.delete(key);
  // A missing IndexedDB API is distinct from a verified deletion; fail closed.
  const db=await openPhotoDb();
  try {
    await new Promise((resolve,reject)=>{
      const tx=db.transaction(IDB_STORE,'readwrite');
      const store=tx.objectStore(IDB_STORE);
      const req=store.openCursor();
      req.onsuccess=()=>{
        const cursor=req.result;
        if(!cursor)return;
        const key=String(cursor.key);
        if(key.startsWith(prefix) || (legacyIds.has(key) && !legacyPhotoReferencedElsewhere(key,uid,storage)))cursor.delete();
        cursor.continue();
      };
      req.onerror=()=>reject(req.error);
      tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error || new Error('Fotoğraflar silinemedi.'));
    });
  } finally {closePhotoDb(db);}
}

export function compressQuestionImage(file, maxEdge = 1080, quality = 0.74) {
  return new Promise((resolve, reject) => {
    const drawToJpeg = (img, cleanup) => {
      try {
        let width = img.naturalWidth || img.width;
        let height = img.naturalHeight || img.height;
        if (!width || !height) {
          cleanup?.();
          reject(new Error('Görsel boyutları okunamadı'));
          return;
        }
        if (width > maxEdge || height > maxEdge) {
          const ratio = Math.min(maxEdge / width, maxEdge / height);
          width = Math.max(1, Math.round(width * ratio));
          height = Math.max(1, Math.round(height * ratio));
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        canvas.width = 0;
        canvas.height = 0;
        cleanup?.();
        resolve(dataUrl);
      } catch (err) {
        cleanup?.();
        reject(err);
      }
    };

    // Prefer ObjectURL to avoid huge Base64 memory spikes on 12MP–48MP iPhone camera shots
    if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
      const objectUrl = URL.createObjectURL(file);
      const img = new Image();
      const revoke = () => {
        try { URL.revokeObjectURL(objectUrl); } catch { /* ignore */ }
      };
      img.onload = () => drawToJpeg(img, revoke);
      img.onerror = () => {
        revoke();
        // Fallback to FileReader if ObjectURL decoding fails
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('Görsel okunamadı'));
        reader.onload = () => {
          const fallbackImg = new Image();
          fallbackImg.onerror = () => reject(new Error('Görsel çözümlenemedi'));
          fallbackImg.onload = () => drawToJpeg(fallbackImg);
          fallbackImg.src = reader.result;
        };
        reader.readAsDataURL(file);
      };
      img.src = objectUrl;
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Görsel okunamadı'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Görsel çözümlenemedi'));
      img.onload = () => drawToJpeg(img);
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

// ---- Metadata Store (Per-User Scoped) ----
export function loadMistakesList() {
  try {
    const raw = localStorage.getItem(getMistakesStorageKey());
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveMistakesList(list) {
  try {
    localStorage.setItem(getMistakesStorageKey(), JSON.stringify(Array.isArray(list) ? list : []));
    syncMistakeReviewWidget(list);
  } catch {
    /* ignore */
  }
}

// Publish only due timestamps (0 = no date, due now) for the currently active
// notebook. The serialized writes prevent a delayed account from overwriting the
// later active guest/account. The native device-only keychain item is not synced.
let mistakeWidgetSyncQueue = Promise.resolve();
export function syncMistakeReviewWidget(list = loadMistakesList()) {
  const store = globalThis.window?.Capacitor?.Plugins?.TercihAtlasStore;
  if (typeof store?.setMistakeReviewWidget !== 'function') return;
  const dueTimes = (Array.isArray(list) ? list : []).flatMap(item => {
    if (!item || Number(item.stage) >= 3) return [];
    if (!item.nextReviewAt) return [0];
    const time = Date.parse(item.nextReviewAt) / 1000;
    return [Number.isFinite(time) ? Math.max(0, time) : 0];
  }).sort((a,b) => a-b);
  mistakeWidgetSyncQueue = mistakeWidgetSyncQueue.catch(() => {}).then(() =>
    store.setMistakeReviewWidget({ dueTimes })
  ).catch(() => {});
  return mistakeWidgetSyncQueue;
}

function addDaysIso(days) {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
}

export function isMistakeDueNow(item) {
  if (!item || Number(item.stage) >= 3) return false;
  if (!item.nextReviewAt) return true;
  const due = Date.parse(item.nextReviewAt);
  return !Number.isFinite(due) || due <= Date.now();
}

export function createMistakeRecord({
  examType = 'TYT',
  subject = 'Matematik',
  topic = '',
  reason = 'konu',
  note = '',
  hasPhoto = false,
} = {}) {
  return {
    id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    examType,
    subject,
    topic: String(topic || '').trim(),
    reason,
    note: String(note || '').trim(),
    hasPhoto: Boolean(hasPhoto),
    stage: 0,
    createdAt: new Date().toISOString(),
    nextReviewAt: addDaysIso(STAGE_INTERVAL_DAYS[0]),
  };
}

// Keep the existing record schema and account-scoped storage; ratings change
// only the existing stage and review timestamps. Old records need no migration.
export function getMistakeReviewPlan(item, rating) {
  const stage = Math.min(3, Math.max(0, Math.floor(Number(item?.stage) || 0)));
  if (rating === true) rating = 'correct';
  if (rating === false) rating = 'again';
  if (rating === 'requeue') return { stage: 0, days: 3 };
  if (stage >= 3) return null;
  if (rating === 'again') return { stage: 0, days: 1 };
  if (rating === 'hard') return { stage, days: 3 };
  if (rating === 'correct') {
    const nextStage = Math.min(3, stage + 1);
    return { stage: nextStage, days: nextStage < 3 ? STAGE_INTERVAL_DAYS[nextStage] : null };
  }
  return null;
}

export function advanceMistakeReview(id, rating = 'correct') {
  const list = loadMistakesList();
  const idx = list.findIndex((x) => x.id === id);
  if (idx === -1) return null;
  const item = { ...list[idx] };
  const plan = getMistakeReviewPlan(item, rating);
  if (!plan) return null;
  item.stage = plan.stage;
  item.nextReviewAt = plan.days === null ? null : addDaysIso(plan.days);
  item.lastReviewedAt = new Date().toISOString();
  list[idx] = item;
  saveMistakesList(list);
  return item;
}

function ratingButtons(item, attr = 'data-en-rate') {
  const plan = getMistakeReviewPlan(item, 'correct');
  if (!plan) return '';
  const id = escapeHtml(item.id);
  const correctDue = plan.days === null ? 'Öğrendim' : plan.days + ' gün';
  return `<div class="en-review-ratings" role="group" aria-label="Soru çözüm değerlendirmesi">
    <button type="button" class="btn btn-sm btn-soft en-review-rating" ${attr}="again" data-en-review-id="${id}"><strong>Yanlış</strong><small>1 gün</small></button>
    <button type="button" class="btn btn-sm btn-soft en-review-rating" ${attr}="hard" data-en-review-id="${id}"><strong>Zorlandım</strong><small>3 gün</small></button>
    <button type="button" class="btn btn-sm btn-primary en-review-rating" ${attr}="correct" data-en-review-id="${id}"><strong>Doğru</strong><small>${correctDue}</small></button>
  </div>`;
}

export async function removeMistakeRecord(id) {
  const list = loadMistakesList().filter((x) => x.id !== id);
  saveMistakesList(list);
  await deleteMistakePhoto(id);
}

function formatDueLabel(item) {
  if (Number(item.stage) >= 3) return 'Öğrendim ✓';
  if (isMistakeDueNow(item)) return 'Tekrar Zamanı!';
  const diffDays = Math.max(1, Math.ceil((Date.parse(item.nextReviewAt) - Date.now()) / (24 * 60 * 60 * 1000)));
  return `${diffDays} gün sonra`;
}

export function computeMistakeAnalytics(list = []) {
  const total = list.length;
  const solved = list.filter((x) => Number(x.stage) >= 3).length;
  const active = total - solved;
  const dueCount = list.filter(isMistakeDueNow).length;

  const reasonCounts = new Map(MISTAKE_REASONS.map((r) => [r.key, 0]));
  const subjCounts = new Map();
  for (const item of list) {
    if (reasonCounts.has(item.reason)) {
      reasonCounts.set(item.reason, (reasonCounts.get(item.reason) || 0) + 1);
    }
    if (Number(item.stage) < 3) {
      subjCounts.set(item.subject, (subjCounts.get(item.subject) || 0) + 1);
    }
  }

  let topWeakSubject = null;
  let topWeakCount = 0;
  for (const [subj, cnt] of subjCounts.entries()) {
    if (cnt > topWeakCount) {
      topWeakSubject = subj;
      topWeakCount = cnt;
    }
  }

  const reasons = MISTAKE_REASONS.map((r) => {
    const count = reasonCounts.get(r.key) || 0;
    const pct = total ? Math.round((count / total) * 100) : 0;
    return { ...r, count, pct };
  });

  return { total, solved, active, dueCount, reasons, topWeakSubject, topWeakCount };
}

export function renderErrorNotebookViewHtml({
  filterMode = 'active',
  subjectFilter = 'ALL',
  formOpen = false,
  proLocked = false,
} = {}) {
  const list = loadMistakesList();
  const stats = computeMistakeAnalytics(list);
  const atFreeLimit = proLocked && list.length >= FREE_MISTAKE_LIMIT;

  const filtered = list.filter((item) => {
    if (filterMode === 'due' && !isMistakeDueNow(item)) return false;
    if (filterMode === 'active' && Number(item.stage) >= 3) return false;
    if (filterMode === 'solved' && Number(item.stage) < 3) return false;
    if (subjectFilter !== 'ALL' && item.subject !== subjectFilter) return false;
    return true;
  }).sort((a, b) => {
    if (filterMode === 'solved') return 0;
    const priority = item => Number(item.stage) >= 3 ? Infinity : (Date.parse(item.nextReviewAt) || 0);
    const first = priority(a), second = priority(b);
    return first === second ? 0 : first < second ? -1 : 1;
  });

  const reasonMeta = (key) => MISTAKE_REASONS.find((r) => r.key === key) || MISTAKE_REASONS[0];

  const reasonBarHtml = stats.total > 0
    ? `<div class="en-analytics-box">
        <div class="en-analytics-head">
          <span>En Çok Neden Net Kaybediyorum?</span>
          ${stats.topWeakSubject ? `<span class="en-weak-pill">Öncelikli Ders: <strong>${escapeHtml(stats.topWeakSubject)} (${stats.topWeakCount})</strong></span>` : ''}
        </div>
        <div class="en-stacked-bar" aria-hidden="true">
          ${stats.reasons
            .filter((r) => r.count > 0)
            .map((r) => `<i style="width:${r.pct}%;background:${r.color};"></i>`)
            .join('')}
        </div>
        <div class="en-reason-legend tabular">
          ${stats.reasons
            .map((r) => `<span><i style="background:${r.color};"></i>${escapeHtml(r.label)} <strong>%${r.pct}</strong></span>`)
            .join('')}
        </div>
      </div>`
    : '';

  const formHtml = formOpen
    ? `<form class="en-add-form" id="errorNotebookAddForm">
        <div class="en-form-grid">
          <div>
            <label class="field-label" for="enExamType">Oturum</label>
            <select class="select" id="enExamType">
              <option value="TYT">TYT</option>
              <option value="AYT">AYT</option>
              <option value="YDT">YDT</option>
            </select>
          </div>
          <div>
            <label class="field-label" for="enSubject">Ders</label>
            <select class="select" id="enSubject">
              ${MISTAKE_SUBJECTS.map((s) => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="field-label" for="enReason">Neden Yanlış Yaptım?</label>
            <select class="select" id="enReason">
              ${MISTAKE_REASONS.map((r) => `<option value="${r.key}">${escapeHtml(r.label)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="field-label" for="enTopic">Konu (Opsiyonel)</label>
            <input class="input" id="enTopic" type="text" placeholder="Örn: Türev, Paragraf, Optik..." />
          </div>
        </div>

        <label class="en-photo-drop" id="enPhotoDropLabel">
          ${SF_SYM.camera}
          <span id="enPhotoStatusText" aria-live="polite">Fotoğraf çek, galeriden seç veya buraya sürükle (%100 cihazda)</span>
          <input type="file" id="enPhotoInput" accept="image/*" style="display:none;" />
        </label>
        <button class="btn btn-sm btn-soft" type="button" id="enScanQuestionBtn" hidden>Soru Belgesi Tara</button>

        <div class="en-photo-preview-wrap" id="enPhotoPreviewWrap" style="display:none;">
          <img class="en-photo-preview-img" id="enPhotoPreviewImg" alt="Seçilen soru önizlemesi" />
          <div class="en-photo-preview-bar">
            <span class="en-photo-preview-meta tabular" id="enPhotoPreviewMeta">Fotoğraf hazır</span>
            <button type="button" class="btn btn-sm btn-soft" id="enCropPendingPhotoBtn">Kırp</button>
            <button type="button" class="btn btn-sm btn-ghost" id="enRestorePendingPhotoBtn" hidden>Orijinale dön</button>
            <button type="button" class="btn btn-sm btn-ghost" id="enRemovePendingPhotoBtn">${SF_SYM.trash} Kaldır</button>
          </div>
        </div>

        <div>
          <label class="field-label" for="enNote">Doğru Çözüm İpucu / Kendine Not</label>
          <textarea class="textarea" id="enNote" rows="2" placeholder="Örn: İşaret tablosunda çift katlı kökü unuttum; 3 gün sonra tekrar çöz."></textarea>
        </div>

        <div class="en-form-actions">
          <button type="button" class="btn btn-sm btn-ghost" id="enCancelFormBtn">Vazgeç</button>
          <button type="submit" class="btn btn-sm btn-primary" id="enSubmitMistakeBtn">Hata Defterine Kaydet</button>
        </div>
      </form>`
    : '';

  const cardsHtml = filtered.length
    ? `<div class="en-cards-grid">
        ${filtered
          .map((item) => {
            const rm = reasonMeta(item.reason);
            const due = isMistakeDueNow(item);
            const solved = Number(item.stage) >= 3;
            const stageTxt = solved ? 'Tamamlandı' : `Aşama ${Number(item.stage) + 1}/3`;
            return `<article class="en-card ${due ? 'is-due' : ''} ${solved ? 'is-solved' : ''}" data-en-card-id="${escapeHtml(item.id)}">
              <div class="en-card-top">
                <div class="en-card-badges">
                  <span class="pill pill-accent">${escapeHtml(item.examType)}</span>
                  <strong class="en-card-subj">${escapeHtml(item.subject)}</strong>
                  <span class="en-reason-tag" style="--en-rc:${rm.color};">${escapeHtml(rm.label)}</span>
                </div>
                <span class="en-due-badge ${due ? 'is-due' : solved ? 'is-solved' : ''} tabular">${escapeHtml(formatDueLabel(item))}</span>
              </div>

              ${item.topic ? `<div class="en-card-topic">${escapeHtml(item.topic)} · <span>${stageTxt}</span></div>` : `<div class="en-card-topic"><span>${stageTxt}</span></div>`}

              ${item.hasPhoto
                ? `<button type="button" class="en-thumb-btn" data-en-zoom="${escapeHtml(item.id)}" title="Soru fotoğrafını büyüt">
                    <img class="en-thumb-img" data-en-photo-id="${escapeHtml(item.id)}" alt="Yanlış soru görseli" />
                    <span class="en-thumb-overlay">Aç / çöz</span>
                  </button>`
                : ''}

              ${item.note ? `<p class="en-card-note">${escapeHtml(item.note)}</p>` : ''}

              <div class="en-card-actions">
                ${!solved
                  ? ratingButtons(item)
                  : `<button type="button" class="btn btn-sm btn-soft" data-en-rate="requeue" data-en-review-id="${escapeHtml(item.id)}">Tekrar Kutuya Al</button>`}
                <button type="button" class="btn btn-sm btn-ghost en-act-del" data-en-del="${escapeHtml(item.id)}" title="Sil">${SF_SYM.trash}</button>
              </div>
            </article>`;
          })
          .join('')}
      </div>`
    : `<div class="en-empty-box">
        <div class="en-empty-ic">${SF_SYM.camera}</div>
        <strong>${list.length === 0 ? 'Akıllı Hata Defterin Hazır' : 'Bu filtrede soru yok'}</strong>
        <p>${list.length === 0 ? 'Denemelerde yanlış yaptığın soruları fotoğraf veya notla ekle; ilk tekrar 3 gün sonra gelsin; sonraki aralık çözüm değerlendirmene göre belirlensin.' : 'Başka bir filtre seçebilir veya yeni yanlış soru ekleyebilirsin.'}</p>
        ${list.length === 0 ? `<button type="button" class="btn btn-primary btn-sm" id="enEmptyAddBtn">+ İlk Yanlış Sorunu Ekle</button>` : ''}
      </div>`;

  return `
    <div class="panel panel-full en-shell" aria-label="Akıllı Hata Defteri">
      <div class="en-head">
        <div>
          <div class="fitness-eyebrow">AKILLI TEKRAR · SONUCUNA GÖRE</div>
          <div class="en-title-row">
            <h3 class="en-title">Akıllı Hata Defteri</h3>
            ${proLocked ? `<span class="en-quota-pill tabular">${list.length}/${FREE_MISTAKE_LIMIT} ücretsiz</span>` : ''}
          </div>
          <div class="en-sub tabular">
            <strong>${stats.active}</strong> aktif · <strong style="color:${stats.dueCount > 0 ? '#FF2D55' : 'var(--text)'};">${stats.dueCount}</strong> tekrar zamanı · <strong style="color:var(--green);">${stats.solved}</strong> öğrenildi
          </div>
        </div>
        <button type="button" class="btn btn-sm btn-primary" id="enToggleAddBtn">
          ${formOpen ? 'Kapat' : `+ Yanlış Soru Ekle${atFreeLimit ? ' PRO' : ''}`}
        </button>
      </div>

      ${reasonBarHtml}
      ${formHtml}

      <div class="en-filter-bar">
        <div class="segmented" role="tablist" aria-label="Hata defteri filtresi">
          <button type="button" class="seg-btn seg-btn-sm ${filterMode === 'all' ? 'active' : ''}" data-en-filter="all">Tümü</button>
          <button type="button" class="seg-btn seg-btn-sm ${filterMode === 'active' ? 'active' : ''}" data-en-filter="active">Aktif (${stats.active})</button>
          <button type="button" class="seg-btn seg-btn-sm ${filterMode === 'due' ? 'active' : ''}" data-en-filter="due">Tekrar (${stats.dueCount})</button>
          <button type="button" class="seg-btn seg-btn-sm ${filterMode === 'solved' ? 'active' : ''}" data-en-filter="solved">Öğrendim (${stats.solved})</button>
        </div>
        <select class="select en-subj-select" id="enSubjectFilter" aria-label="Ders filtresi">
          <option value="ALL">Tüm Dersler</option>
          ${MISTAKE_SUBJECTS.map((s) => `<option value="${escapeHtml(s)}" ${subjectFilter === s ? 'selected' : ''}>${escapeHtml(s)}</option>`).join('')}
        </select>
      </div>

      ${cardsHtml}
    </div>
  `;
}

/**
 * Hydrates all visible `<img data-en-photo-id>` thumbnails asynchronously from IndexedDB.
 */
export function hydrateErrorNotebookThumbnails() {
  document.querySelectorAll('img[data-en-photo-id]').forEach(async (img) => {
    const id = img.dataset.enPhotoId;
    if (!id) return;
    const dataUrl = await loadMistakePhoto(id);
    if (dataUrl && img.isConnected) {
      img.src = dataUrl;
    }
  });
}

export async function openMistakePhotoLightbox(id, { onSolve, onRate, playHapticFn } = {}) {
  const scope=activeMistakeScopeUid;
  const item = loadMistakesList().find((x) => x.id === id);
  const dataUrl = await loadMistakePhoto(id);
  const strokes = await loadMistakeAnnotation(id).catch(()=>[]);
  if (!item || !dataUrl || scope!==activeMistakeScopeUid) return;

  let overlay = document.getElementById('mistakePhotoLightbox');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'mistakePhotoLightbox';
    overlay.className = 'modal-overlay en-lightbox-overlay';
    overlay.setAttribute('aria-hidden', 'true');
    document.body.appendChild(overlay);
  }

  let ink;
  const close = async () => {
    if(ink && !await ink.persist())return false;
    ink?.dispose?.();
    overlay.remove();
    return true;
  };

  overlay.innerHTML = `
    <div class="modal en-lightbox-modal en-ink-modal" role="dialog" aria-modal="true">
      <div class="en-lightbox-head">
        <div>
          <strong>${escapeHtml(item.examType)} · ${escapeHtml(item.subject)}</strong>
          ${item.topic ? `<span>${escapeHtml(item.topic)}</span>` : ''}
        </div>
        <div class="en-ink-head-actions"><button class="btn btn-sm btn-soft" type="button" data-ink-fullscreen aria-pressed="false">Tam ekran</button><button class="btn btn-sm btn-ghost" type="button" data-ink-collapse aria-expanded="true" hidden>Araçları gizle</button>
        <button type="button" class="drawer-close-circle" id="enLightboxCloseBtn" aria-label="Kapat">
          <svg class="sf-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
        </button></div>
      </div>
      ${inkToolbarHtml()}
      <div class="en-lightbox-stage en-ink-stage">
        <div class="en-ink-imagewrap"><img class="en-ink-photo" src="${escapeHtml(dataUrl)}" alt="Yanlış soru tam ekran" draggable="false" /><canvas class="en-ink-canvas" aria-label="Çizim katmanı"></canvas></div>
      </div>
      ${item.note ? `<div class="en-lightbox-note">${escapeHtml(item.note)}</div>` : ''}
      ${Number(item.stage) < 3
        ? `<div class="en-lightbox-foot">
            ${ratingButtons(item, 'data-en-photo-rate')}
          </div>`
        : ''}
    </div>`;

  ink=mountMistakeInk(overlay,{strokes,save:value=>saveMistakeAnnotation(id,value,scope)});
  overlay.querySelector('#enLightboxCloseBtn')?.addEventListener('click', close);
  let ratingBusy = false;
  overlay.querySelectorAll('[data-en-photo-rate]').forEach(btn => btn.addEventListener('click', async () => {
    if (ratingBusy) return;
    ratingBusy = true;
    if(!await close()) { ratingBusy = false; return; }
    if (scope !== activeMistakeScopeUid) return;
    const rating = btn.dataset.enPhotoRate;
    playHapticFn?.('commit');
    if (onRate) onRate(id, rating);
    else if (rating === 'correct') onSolve?.(id);
  }));
  overlay.onclick = (e) => {
    if (e.target === overlay) close();
  };

  overlay.classList.add('open');
  overlay.setAttribute('aria-hidden', 'false');
}
