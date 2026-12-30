// Official, bundled YÖK Atlas last-admitted nets, including 2023–2025.
// Only local app assets are used. Omitted official subject values stay null.
const TYT_KEYS = ['turkce', 'sosyal', 'matematik', 'fen'];
const AYT_KEYS = {
  SAY: ['matematik', 'fizik', 'kimya', 'biyoloji'],
  EA: ['matematik', 'edebiyat', 'tarih1', 'cografya1'],
  'SÖZ': ['edebiyat', 'tarih1', 'cografya1', 'tarih2', 'cografya2', 'felsefe', 'din'],
  'DİL': [], TYT: [],
};
let promise = null;
let byCode = null;
let historical = null;
const numeric = n => typeof n === 'number' && Number.isFinite(n);
const total = values => values.length && values.every(numeric) ? Math.round(values.reduce((a,b)=>a+b,0)*100)/100 : null;
const unpack = row => {
  const [year,puanTuru,tabanPuan,obp,katsayi,tytValues,aytValues,ydt] = row;
  const aytKeys = AYT_KEYS[puanTuru] || [];
  return {year,estimated:false,puanTuru,tabanPuan,obp,katsayi,
    tyt:Object.fromEntries(TYT_KEYS.map((k,i)=>[k,tytValues[i]??null])),
    tytTotal:total(tytValues),
    ayt:Object.fromEntries(aytKeys.map((k,i)=>[k,aytValues[i]??null])),
    aytTotal:total(aytValues),ydt:ydt??null};
};
async function readLocal(path) {
  const r=await fetch(path);if(!r.ok)throw new Error('Yerel net verisi yüklenemedi');return r.json();
}
export async function loadOfficial2026Nets() {
  if (byCode && historical) return byCode;
  if (!promise) {
    promise = Promise.all([
      byCode ? Promise.resolve(null) : readLocal('./data/yokatlas-netler-2026.json?v=1').then(data=>{
        if(data.year!==2026||!data.byCode)throw new Error('2026 net verisi geçersiz');
        byCode=new Map(Object.entries(data.byCode));
      }),
      historical ? Promise.resolve(null) : readLocal('./data/yokatlas-netler-2023-2025.json?v=1').then(data=>{
        if(data.schema!==1||!data.byCode)throw new Error('Geçmiş net verisi geçersiz');
        historical=new Map(Object.entries(data.byCode));
      })
    ]).then(()=>byCode).finally(()=>{promise=null;});
  }
  return promise;
}
export function getOfficial2026Net(code) {
  return byCode?.get(String(code ?? '')) || null;
}
function preserveVerifiedOldFields(net, old) {
  // Old bundled records can retain a field removed from the new source, only if
  // matching reference score/OBP and all overlapping subject values identify the same record.
  if (!old || old.estimated || (old.puanTuru && old.puanTuru !== net.puanTuru)) return net;
  const metadataMatches = [
    [net.obp,old.obp],[net.tabanPuan,old.tabanPuan],
  ].filter(([a,b])=>numeric(a)&&numeric(b));
  if(!metadataMatches.length||metadataMatches.some(([a,b])=>Math.abs(a-b)>0.001))return net;
  for(const group of ['tyt','ayt'])for(const k of Object.keys(net[group])){
    if(numeric(net[group][k])&&numeric(old[group]?.[k])&&net[group][k]!==old[group][k])return net;
  }
  if(numeric(net.ydt)&&numeric(old.ydt)&&net.ydt!==old.ydt)return net;
  const mergeGroup=(a,b)=>Object.fromEntries(Object.entries(a).map(([k,v])=>[k,v??(numeric(b?.[k])?b[k]:null)]));
  const tyt=mergeGroup(net.tyt,old.tyt),ayt=mergeGroup(net.ayt,old.ayt);
  return {...net,tyt,ayt,tytTotal:total(Object.values(tyt)),aytTotal:total(Object.values(ayt)),
    ydt:net.puanTuru==='DİL'?(net.ydt??(numeric(old.ydt)?old.ydt:null)):null};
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
  for(const row of historical?.get(String(code??'')) || []){
    const net=unpack(row);
    years.set(net.year,preserveVerifiedOldFields(net,years.get(net.year)));
  }
  const official = getOfficial2026Net(code);
  if (official) years.set(2026, official);
  return [...years.entries()].sort((a,b) => b[0]-a[0]).map(([,n]) => n);
}
