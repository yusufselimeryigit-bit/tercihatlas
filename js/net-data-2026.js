// Official, bundled YÖK Atlas last-admitted nets. No network dependency except local app assets.
let promise = null;
let byCode = null;
export async function loadOfficial2026Nets() {
  if (byCode) return byCode;
  if (!promise) {
    promise = fetch('./data/yokatlas-netler-2026.json?v=1').then(res => {
      if (!res.ok) throw new Error('2026 net verisi yüklenemedi');
      return res.json();
    }).then(data => {
      if (data.year !== 2026 || !data.byCode) throw new Error('2026 net verisi geçersiz');
      byCode = new Map(Object.entries(data.byCode));
      return byCode;
    }).catch(err => { promise = null; throw err; });
  }
  return promise;
}
export function getOfficial2026Net(code) {
  return byCode?.get(String(code ?? '')) || null;
}
export function mergeOfficialNetHistory(code, ...histories) {
  const years = new Map();
  for (const history of histories) {
    if (!Array.isArray(history)) continue;
    for (const n of history) {
      if (!n || n.estimated || !Number.isInteger(Number(n.year))) continue;
      const year = Number(n.year);
      if (!years.has(year)) years.set(year, n);
    }
  }
  const official = getOfficial2026Net(code);
  if (official) years.set(2026, official);
  return [...years.entries()].sort((a,b) => b[0]-a[0]).map(([,n]) => n);
}
