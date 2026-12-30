import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const local=path.join(root,'www');
const pack=JSON.parse(readFileSync(path.join(local,'data/yokatlas-netler-2023-2025.json')));
const source=new Map();
const checkedSource=[];
for(const year of [2023,2024,2025]){
  const f=path.join(root,'source-'+year+'-private.json');
  if(!existsSync(f))continue; const raw=JSON.parse(readFileSync(f));
  assert.equal(raw.rows.length,pack.years[year].sourceRows);
  const m=new Map();for(const r of raw.rows){const k=String(r.kilavuzKodu);if(!m.has(k))m.set(k,[]);m.get(k).push(r);}source.set(year,m);checkedSource.push(year);
}
const calls=[];
globalThis.fetch=async url=>{
  assert.match(url,/^\.\/data\/[^/?]+\.json\?v=\d+$/,'no external requests');
  calls.push(url);const f=path.join(local,url.slice(2).split('?')[0]);
  return {ok:existsSync(f),json:async()=>JSON.parse(readFileSync(f))};
};
const T=['tytTrkNet','tytSosNet','tytMatNet','tytFenNet'];
const TK=['turkce','sosyal','matematik','fen'];
const A={EA:['aytMatNet','aytTdeNet','aytTrh1Net','aytCog1Net'],SAY:['aytMatNet','aytFizNet','aytKimNet','aytBioNet'],'SÖZ':['aytTdeNet','aytTrh1Net','aytCog1Net','aytTrh2Net','aytCog2Net','aytFelNet','aytDinNet'],'DİL':[],TYT:[]};
const AK={EA:['matematik','edebiyat','tarih1','cografya1'],SAY:['matematik','fizik','kimya','biyoloji'],'SÖZ':['edebiyat','tarih1','cografya1','tarih2','cografya2','felsefe','din'],'DİL':[],TYT:[]};
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const mod=await import('../www/js/ea-yokatlas.js?v=201');
const atlas=await mod.loadEaAtlas();
const counts={2023:0,2024:0,2025:0};
const missing={2023:0,2024:0,2025:0};
for(const [code,rows] of Object.entries(pack.byCode)){
  const p=atlas.byCode.get(code);assert(p,code);
  for(const [year,type,score,obp,coeff,tyt,ayt,ydt] of rows){
    const n=p.nets.find(n=>n.year===year);assert(n,code+' '+year);
    assert.equal(n.puanTuru,type);assert.equal(n.estimated,false);
    assert.equal(n.tabanPuan,score);assert.equal(n.obp,obp);assert.equal(n.katsayi,coeff);
    if(source.has(year)){
      const rs=source.get(year).get(code)||[];
      assert(rs.some(r=>r.puanTuru===type&&eq(T.map(k=>r[k]??null),tyt)&&eq(A[type].map(k=>r[k]??null),ayt)&&(type!=='DİL'||(r.ydtYdilNet??null)===ydt)&&(r.obp??null)===obp&&(r.katsayi??null)===coeff&&(r.tabanPuan??null)===score),code+' '+year+' exact source');
    }
    for(let i=0;i<tyt.length;i++)if(tyt[i]!=null)assert.equal(n.tyt[TK[i]],tyt[i]);
    for(let i=0;i<ayt.length;i++)if(ayt[i]!=null)assert.equal(n.ayt[AK[type][i]],ayt[i]);
    if(ydt!=null)assert.equal(n.ydt,ydt);
    if(Object.values(n.tyt).some(v=>v==null))assert.equal(n.tytTotal,null);
    if(Object.values(n.ayt).some(v=>v==null))assert.equal(n.aytTotal,null);
    if(tyt.includes(null)||ayt.includes(null)||(type==='DİL'&&ydt==null))missing[year]++;
    counts[year]++;
  }
  assert.equal(new Set(p.nets.map(n=>n.year)).size,p.nets.length);
}
assert.deepEqual(counts,{2023:16513,2024:17833,2025:19280});
assert.deepEqual(missing,{2023:4879,2024:2127,2025:0});
const samples=Object.keys(A).map(pt=>atlas.programs.find(p=>p.scoreType===pt&&p.nets.some(n=>n.year===2023)&&p.nets.some(n=>n.year===2025)));
assert(samples.every(Boolean));
const catalog=await import('../www/js/catalog.js?v=201');
const sample=await catalog.lookupProgramInCatalog('203910275');assert.deepEqual(sample.nets.map(n=>n.year),[2026,2025,2024,2023]);
console.log('PASS all source records, exact published values, all score types, no inferred zeros, local asset calls:',counts,'partial',missing,'raw source validated:',checkedSource,calls);
