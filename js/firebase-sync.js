/** TercihAtlas — per-user, revision-guarded Firebase RTDB synchronization. */
import { loadFirebaseSdk } from './firebase-sdk.js?v=199';
import { readCloudEnvelope, mayWriteCloudValue } from './sync-policy.js?v=199';

export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyDhUR1tvPLnwWJr0AHJf5CmWnUxH9ua5sA',
  authDomain: 'tercihatlas-2027.firebaseapp.com',
  databaseURL: 'https://tercihatlas-2027-default-rtdb.firebaseio.com',
  projectId: 'tercihatlas-2027',
  storageBucket: 'tercihatlas-2027.firebasestorage.app',
  messagingSenderId: '1075081181083',
  appId: '1:1075081181083:web:992419e15662eecdd3933e',
};

const DEVICE_ID = (() => {
  try {
    let id = sessionStorage.getItem('tercihatlas_dev_id');
    if (!id) { id = crypto.randomUUID?.() || `dev-${Date.now()}-${Math.random()}`; sessionStorage.setItem('tercihatlas_dev_id', id); }
    return id;
  } catch { return `dev-${Date.now()}-${Math.random()}`; }
})();

let appPromise = null;
let dbPromise = null;
let generation = 0;
let unsubscribe = [];

export async function getFirebaseApp() {
  if (!appPromise) {
    appPromise = loadFirebaseSdk('app').then(({getApps, initializeApp}) =>
      getApps().find((a) => a.name === 'tercihatlas') || initializeApp(FIREBASE_CONFIG, 'tercihatlas'));
  }
  try { return await appPromise; } catch (err) { appPromise = null; throw err; }
}

async function ensureDb() {
  if (!dbPromise) dbPromise = Promise.all([getFirebaseApp(), loadFirebaseSdk('database')]).then(([app, sdk]) => ({ sdk, db: sdk.getDatabase(app) }));
  try { return await dbPromise; } catch (err) { dbPromise = null; throw err; }
}

export function getUserRootPath(uid) {
  const safeUid = String(uid || '').trim();
  if (!safeUid || /[.#$/[\]]/.test(safeUid)) throw new Error('Geçersiz kullanıcı kimliği.');
  return `tercihAtlas/users/${safeUid}`;
}
const getUserStatePath = (uid) => `${getUserRootPath(uid)}/state`;
const getUserProfilePath = (uid) => `${getUserRootPath(uid)}/profile`;

export async function pushUserProfileToCloud(uid, profile = {}) {
  const {db,sdk} = await ensureDb();
  const payload = {
    displayName: String(profile.displayName || '').trim().slice(0, 64),
    email: String(profile.email || '').trim().slice(0, 120),
    targetRank: Number(profile.targetRank) || 15000,
    updatedAt: new Date().toISOString(),
  };
  await sdk.set(sdk.ref(db, getUserProfilePath(uid)), payload);
  return payload;
}

export async function pushUserStateToCloud(uid, stateObj, expectedToken) {
  if (expectedToken === undefined) throw Object.assign(new Error('Bulut kaydı doğrulanmadan veri yazılmaz.'), { code: 'sync/conflict' });
  const {db,sdk} = await ensureDb();
  const envelope = {
    updatedAt: stateObj?.updatedAt || new Date().toISOString(),
    deviceId: DEVICE_ID,
    revision: globalThis.crypto?.randomUUID?.() || `rev-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    programCount: Array.isArray(stateObj?.programs) ? stateObj.programs.length : 0,
    scenarioCount: Array.isArray(stateObj?.scenarios) ? stateObj.scenarios.length : 1,
    examCount: Array.isArray(stateObj?.examHistory) ? stateObj.examHistory.length : 0,
    payloadJson: JSON.stringify(stateObj),
  };
  // Hydrate the local transaction cache. A failed read is never a missing record.
  const stateRef = sdk.ref(db, getUserStatePath(uid));
  const observed = await sdk.get(stateRef);
  if (!mayWriteCloudValue(observed.val(), expectedToken)) throw Object.assign(new Error('Bulut verisi değişti. Yerel kopyan korunuyor.'), { code: 'sync/conflict' });
  const result = await sdk.runTransaction(stateRef, (current) =>
    mayWriteCloudValue(current, expectedToken) ? envelope : undefined, { applyLocally: false });
  if (!result.committed) throw Object.assign(new Error('Başka bir cihaz veriyi değiştirdi. Yeniden eşitlemeyi seç.'), { code: 'sync/conflict' });
  return readCloudEnvelope(result.snapshot.val());
}

/** null means a successful read of a genuinely missing record, never a fetch error. */
export async function pullUserStateOnce(uid) {
  const {db,sdk} = await ensureDb();
  const snap = await sdk.get(sdk.ref(db, getUserStatePath(uid)));
  return readCloudEnvelope(snap.val());
}

export async function deleteUserCloudData(uid) {
  stopFirebaseLiveSync();
  const {db,sdk} = await ensureDb();
  await sdk.remove(sdk.ref(db, getUserRootPath(uid)));
}

export function stopFirebaseLiveSync() {
  generation++;
  for (const cancel of unsubscribe.splice(0)) cancel();
}

/** Listen only; conflict policy belongs to the app and never writes implicitly. */
export async function startUserLiveSync({ uid, onSnapshot, onStatus }) {
  stopFirebaseLiveSync();
  if (!uid) return;
  const session = generation;
  onStatus?.('syncing','Bulut bağlanıyor...');
  try {
    const {db,sdk} = await ensureDb();
    if (session !== generation) return;
    const active = () => session === generation;
    let connected=false, snapshotGeneration=0;
    const handle = snap => {
      if(!active() || !connected)return;
      snapshotGeneration++;
      try { onSnapshot?.(readCloudEnvelope(snap.val())); }
      catch(err){onStatus?.('error',err?.message || 'Eşitleme Hatası');}
    };
    unsubscribe.push(sdk.onValue(sdk.ref(db,'.info/connected'), snap => {
      if(!active())return;
      connected=Boolean(snap.val());
      if(!connected){onStatus?.('error','Çevrimdışı');return;}
      const before=snapshotGeneration;
      sdk.get(sdk.ref(db,getUserStatePath(uid))).then(result=> {
        if(active() && connected && before===snapshotGeneration)handle(result);
      }).catch(err=>{ if(active())onStatus?.('error',err?.message || 'Bağlantı Hatası'); });
    }));
    unsubscribe.push(sdk.onValue(sdk.ref(db,getUserStatePath(uid)), handle,
      err => { if (active()) onStatus?.('error',err?.message || 'Bağlantı Hatası'); }));
  } catch (err) {
    if (session === generation) onStatus?.('error',err?.message || 'Bulut bağlantısı kurulamadı.');
  }
}
