/** Firebase is optional at startup: no CDN module is a static dependency of the offline app. */
const sdkUrls = {
  app: 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js',
  auth: 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js',
  database: 'https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js',
};
const loaded = new Map();
const attempts = new Map();

export async function loadFirebaseSdk(name) {
  if (!sdkUrls[name]) throw new Error('Geçersiz Firebase modülü');
  if (loaded.has(name)) return loaded.get(name);
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw Object.assign(new Error('Çevrimdışısın. Misafir modunda çalışabilirsin.'), { code: 'auth/network-request-failed' });
  }
  const attempt = attempts.get(name) || 0;
  const url = sdkUrls[name] + (attempt ? '?retry=' + attempt : '');
  let timer;
  const promise = Promise.race([
    import(url),
    new Promise((_, reject) => { timer = setTimeout(() => reject(Object.assign(new Error('Firebase bağlantısı kurulamadı.'), { code: 'auth/timeout' })), 10000); }),
  ]).finally(() => clearTimeout(timer));
  loaded.set(name, promise);
  try {
    return await promise;
  } catch (err) {
    if (loaded.get(name) === promise) {
      loaded.delete(name);
      attempts.set(name, attempt + 1);
    }
    throw err;
  }
}
