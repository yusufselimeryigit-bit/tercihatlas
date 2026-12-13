/**
 * TercihAtlas — Authenticated Per-User Firebase Realtime Database Sync Engine (v136)
 * Dedicated Firebase project: tercihatlas-2027 (strictly isolated under tercihAtlas/users/{uid}).
 * Guest mode stays 100% on-device; cloud sync activates only for signed-in users.
 */

import { initializeApp, getApps } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {
  getDatabase,
  ref,
  set,
  get,
  remove,
  onValue,
  off,
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js';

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
    if (!id) {
      id = `dev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
      sessionStorage.setItem('tercihatlas_dev_id', id);
    }
    return id;
  } catch {
    return `dev-${Math.random().toString(36).slice(2, 9)}`;
  }
})();

let fbApp = null;
let fbDb = null;
let activeStateRef = null;
let activeConnRef = null;
let activeListener = null;
let activeConnListener = null;
let lastAppliedUpdatedAt = null;
let initialized = false;

export function getFirebaseApp() {
  if (!fbApp) {
    const existing = getApps().find((a) => a.name === 'tercihatlas');
    fbApp = existing || initializeApp(FIREBASE_CONFIG, 'tercihatlas');
  }
  return fbApp;
}

function ensureDb() {
  if (!fbDb) {
    fbDb = getDatabase(getFirebaseApp());
  }
  return fbDb;
}

function getUserRootPath(uid) {
  const safeUid = String(uid || '').trim();
  if (!safeUid || /[.#$/[\]]/.test(safeUid)) {
    throw new Error('Geçersiz kullanıcı kimliği.');
  }
  return `tercihAtlas/users/${safeUid}`;
}

function getUserStatePath(uid) {
  return `${getUserRootPath(uid)}/state`;
}

function getUserProfilePath(uid) {
  return `${getUserRootPath(uid)}/profile`;
}

export async function pushUserProfileToCloud(uid, profile = {}) {
  const db = ensureDb();
  const payload = {
    displayName: String(profile.displayName || '').trim().slice(0, 64),
    email: String(profile.email || '').trim().slice(0, 120),
    targetRank: Number(profile.targetRank) || 15000,
    updatedAt: new Date().toISOString(),
  };
  await set(ref(db, getUserProfilePath(uid)), payload);
  return payload;
}

export async function pushUserStateToCloud(uid, stateObj) {
  const db = ensureDb();
  const updatedAt = stateObj?.updatedAt || new Date().toISOString();
  const envelope = {
    updatedAt,
    deviceId: DEVICE_ID,
    programCount: Array.isArray(stateObj?.programs) ? stateObj.programs.length : 0,
    scenarioCount: Array.isArray(stateObj?.scenarios) ? stateObj.scenarios.length : 1,
    examCount: Array.isArray(stateObj?.examHistory) ? stateObj.examHistory.length : 0,
    payloadJson: JSON.stringify(stateObj),
  };
  lastAppliedUpdatedAt = updatedAt;
  await set(ref(db, getUserStatePath(uid)), envelope);
  return envelope;
}

export async function pullUserStateOnce(uid) {
  const db = ensureDb();
  const snap = await get(ref(db, getUserStatePath(uid)));
  if (!snap.exists()) return null;
  const val = snap.val();
  if (!val?.payloadJson) return null;
  return {
    data: JSON.parse(val.payloadJson),
    updatedAt: val.updatedAt || null,
    deviceId: val.deviceId || null,
  };
}

export async function deleteUserCloudData(uid) {
  const db = ensureDb();
  stopFirebaseLiveSync();
  await remove(ref(db, getUserRootPath(uid)));
}

export function stopFirebaseLiveSync() {
  if (activeStateRef && activeListener) {
    off(activeStateRef, 'value', activeListener);
  }
  if (activeConnRef && activeConnListener) {
    off(activeConnRef, 'value', activeConnListener);
  }
  activeStateRef = null;
  activeConnRef = null;
  activeListener = null;
  activeConnListener = null;
  initialized = false;
}

/**
 * Starts real-time WebSocket synchronization strictly scoped to the signed-in user's uid.
 */
export function startUserLiveSync({
  uid,
  getLocalState,
  isLocalMeaningful,
  onRemoteState,
  onStatus,
  skipInitialReconcile = false,
}) {
  stopFirebaseLiveSync();
  if (!uid) return;
  const db = ensureDb();
  activeStateRef = ref(db, getUserStatePath(uid));
  activeConnRef = ref(db, '.info/connected');

  onStatus?.('syncing', 'Bulut bağlanıyor...');

  activeConnListener = (snap) => {
    const connected = Boolean(snap.val());
    if (connected) {
      if (initialized) onStatus?.('synced', 'Bulut Aktif');
    } else if (initialized) {
      onStatus?.('error', 'Çevrimdışı');
    }
  };
  onValue(activeConnRef, activeConnListener);

  let firstSnapshot = true;

  activeListener = (snap) => {
    try {
      const local = getLocalState();
      const localHasData = isLocalMeaningful(local);
      const localTime = local?.updatedAt ? new Date(local.updatedAt).getTime() : 0;

      if (!snap.exists() || !snap.val()?.payloadJson) {
        firstSnapshot = false;
        initialized = true;
        if (localHasData) {
          pushUserStateToCloud(uid, local)
            .then(() => onStatus?.('synced', 'Bulut Aktif'))
            .catch(() => onStatus?.('error', 'Yazma Hatası'));
        } else {
          onStatus?.('synced', 'Bulut Aktif');
        }
        return;
      }

      const val = snap.val();
      const cloudTime = val.updatedAt ? new Date(val.updatedAt).getTime() : 0;

      if (!firstSnapshot && val.deviceId === DEVICE_ID) {
        onStatus?.('synced', 'Bulut Aktif');
        return;
      }

      const cloudData = JSON.parse(val.payloadJson);
      const cloudHasData = isLocalMeaningful(cloudData);

      if (firstSnapshot) {
        firstSnapshot = false;
        initialized = true;
        if (skipInitialReconcile) {
          lastAppliedUpdatedAt = val.updatedAt || null;
          onStatus?.('synced', 'Bulut Aktif');
          return;
        }
        if (!localHasData && cloudHasData) {
          lastAppliedUpdatedAt = val.updatedAt || null;
          onRemoteState(cloudData, { initial: true, updatedAt: val.updatedAt });
          onStatus?.('synced', 'Bulut Aktif');
        } else if (localHasData && !cloudHasData) {
          pushUserStateToCloud(uid, local)
            .then(() => onStatus?.('synced', 'Bulut Aktif'))
            .catch(() => onStatus?.('error', 'Yazma Hatası'));
        } else if (cloudTime >= localTime) {
          lastAppliedUpdatedAt = val.updatedAt || null;
          onRemoteState(cloudData, { initial: true, updatedAt: val.updatedAt });
          onStatus?.('synced', 'Bulut Aktif');
        } else {
          pushUserStateToCloud(uid, local)
            .then(() => onStatus?.('synced', 'Bulut Aktif'))
            .catch(() => onStatus?.('error', 'Yazma Hatası'));
        }
        return;
      }

      if (val.updatedAt && val.updatedAt === lastAppliedUpdatedAt) {
        onStatus?.('synced', 'Bulut Aktif');
        return;
      }
      lastAppliedUpdatedAt = val.updatedAt || null;
      onRemoteState(cloudData, { initial: false, updatedAt: val.updatedAt });
      onStatus?.('synced', 'Bulut Aktif');
    } catch (err) {
      onStatus?.('error', err?.message || 'Eşitleme Hatası');
    }
  };

  onValue(activeStateRef, activeListener, (err) => {
    onStatus?.('error', err?.message || 'Bağlantı Hatası');
  });
}
