/**
 * TercihAtlas — Firebase Authentication Engine (v136 · App Store Ready)
 * Supports Guest-First architecture, Email/Password sign-up & sign-in, password reset,
 * email verification, and App Store Guideline 5.1.1(v) permanent account + cloud deletion.
 */

import {
  getAuth,
  initializeAuth,
  browserLocalPersistence,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  sendEmailVerification,
  updateProfile,
  signOut,
  deleteUser,
  EmailAuthProvider,
  reauthenticateWithCredential,
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import { getFirebaseApp } from './firebase-sync.js?v=136';

let authInstance = null;
let currentUser = null;

function withAuthTimeout(promise, ms = 18000) {
  let timer = null;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => {
      const err = new Error('Sunucu yanıt vermedi. İnternet bağlantını kontrol edip tekrar dene.');
      err.code = 'auth/timeout';
      reject(err);
    }, ms);
  });
  return Promise.race([promise, timeout]).finally(() => {
    if (timer) clearTimeout(timer);
  });
}

function ensureAuth() {
  if (!authInstance) {
    const app = getFirebaseApp();
    const isNative = typeof window !== 'undefined' && Boolean(window.Capacitor?.isNativePlatform?.());
    if (isNative) {
      // Capacitor iOS WKWebView (capacitor://localhost) deadlocks on default IndexedDB persistence;
      // browserLocalPersistence persists sessions cleanly in localStorage with zero hangs.
      try {
        authInstance = initializeAuth(app, { persistence: browserLocalPersistence });
      } catch {
        authInstance = getAuth(app);
      }
    } else {
      authInstance = getAuth(app);
    }
    authInstance.languageCode = 'tr';
  }
  return authInstance;
}

export function getCurrentAuthUser() {
  return currentUser || ensureAuth().currentUser || null;
}

export function translateAuthError(err) {
  const code = err?.code || '';
  switch (code) {
    case 'auth/invalid-email':
      return 'Geçerli bir e-posta adresi gir.';
    case 'auth/email-already-in-use':
      return 'Bu e-posta adresi zaten kayıtlı. Giriş Yap sekmesini kullanabilirsin.';
    case 'auth/weak-password':
      return 'Şifre en az 6 karakter olmalı.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'E-posta veya şifre hatalı.';
    case 'auth/too-many-requests':
      return 'Çok fazla deneme yapıldı. Lütfen biraz bekleyip tekrar dene.';
    case 'auth/network-request-failed':
    case 'auth/timeout':
      return 'İnternet bağlantısı kurulamadı veya sunucu zaman aşımına uğradı. Bağlantını kontrol edip tekrar dene.';
    case 'auth/requires-recent-login':
      return 'Güvenlik nedeniyle mevcut şifreni doğrulaman gerekiyor.';
    case 'auth/operation-not-allowed':
      return 'E-posta ile giriş Firebase Console üzerinde henüz etkinleştirilmemiş.';
    case 'auth/user-disabled':
      return 'Bu hesap devre dışı bırakılmış.';
    default:
      return err?.message || 'Kimlik doğrulama sırasında bir hata oluştu.';
  }
}

export function initAuthListener(callback) {
  const auth = ensureAuth();
  let resolvedInitial = false;
  let unsub = null;

  const readyPromise = new Promise((resolve) => {
    unsub = onAuthStateChanged(auth, (user) => {
      currentUser = user || null;
      const isInitial = !resolvedInitial;
      if (!resolvedInitial) {
        resolvedInitial = true;
        resolve(currentUser);
      }
      callback?.(currentUser, { initial: isInitial });
    });
  });

  return { readyPromise, unsubscribe: () => unsub?.() };
}

export async function signUpWithEmail({ email, password, displayName = '' }) {
  const auth = ensureAuth();
  const cleanEmail = String(email || '').trim();
  const cleanName = String(displayName || '').trim().slice(0, 48);
  const cred = await withAuthTimeout(createUserWithEmailAndPassword(auth, cleanEmail, password));
  if (cleanName) {
    await updateProfile(cred.user, { displayName: cleanName }).catch(() => {});
  }
  sendEmailVerification(cred.user).catch(() => {});
  currentUser = cred.user;
  return cred.user;
}

export async function signInWithEmail({ email, password }) {
  const auth = ensureAuth();
  const cleanEmail = String(email || '').trim();
  const cred = await withAuthTimeout(signInWithEmailAndPassword(auth, cleanEmail, password));
  currentUser = cred.user;
  return cred.user;
}

export async function sendPasswordReset(email) {
  const auth = ensureAuth();
  const cleanEmail = String(email || '').trim();
  if (!cleanEmail) throw new Error('E-posta adresi gir.');
  await withAuthTimeout(sendPasswordResetEmail(auth, cleanEmail));
}

export async function resendVerificationEmail() {
  const user = getCurrentAuthUser();
  if (!user) throw new Error('Aktif oturum bulunamadı.');
  await sendEmailVerification(user);
}

export async function updateAuthDisplayName(displayName) {
  const user = getCurrentAuthUser();
  if (!user) return;
  const clean = String(displayName || '').trim().slice(0, 48);
  if (!clean) return;
  await updateProfile(user, { displayName: clean }).catch(() => {});
}

export async function signOutAccount() {
  const auth = ensureAuth();
  await signOut(auth);
  currentUser = null;
}

/**
 * App Store Guideline 5.1.1(v) compliant permanent deletion:
 * 1) Re-authenticates user with password credential
 * 2) Runs beforeDeleteCloud(uid) to wipe all Firebase RTDB user data while auth token is still valid
 * 3) Permanently deletes the Firebase Authentication account
 */
export async function deleteCurrentAccount({ password, beforeDeleteCloud }) {
  const auth = ensureAuth();
  const user = auth.currentUser;
  if (!user || !user.email) {
    throw new Error('Silinecek aktif bir hesap bulunamadı.');
  }
  const cred = EmailAuthProvider.credential(user.email, String(password || ''));
  await reauthenticateWithCredential(user, cred);
  if (typeof beforeDeleteCloud === 'function') {
    await beforeDeleteCloud(user.uid);
  }
  await deleteUser(user);
  currentUser = null;
}
