import {feeRecords, schoolAudit} from './tuition-2026-data.js?v=35';

export const TUITION_YEAR = '2026–2027';
export {schoolAudit};
const iso = new Set(['TRY','EUR','USD','GBP','CAD','AZN','BAM','KGS']);
export const isJointDegree = p => /\buolp\b|çift diploma|suny|çift diplomalı/i.test(String(p?.department||''));
export const isOrdinaryFreeTuition = p => {
  if (!p || isJointDegree(p) || /uzaktan öğretim|ikinci öğretim|açıköğretim|açık öğretim/i.test(String(p.department||''))) return false;
  const s = String(p.scholarship||'').toLocaleLowerCase('tr').trim();
  const paid = /ücretli|indirimli|%25|%50|%75/.test(s + ' ' + String(p.department||'').toLocaleLowerCase('tr').replace(/ücretsiz/g,''));
  return !paid && (/^burslu$|^%100 burslu$|^ücretsiz/.test(s)
    || (p.universityType==='DEVLET' && !Number(p.tuition) && !Number(p.tuitionEur)));
};
export function applyTuitionVerification(p) {
  if (!p) return p;
  const r = feeRecords[String(p.code||'')];
  if (r && typeof r.amount==='number' && Number.isFinite(r.amount) && r.amount>=0 && iso.has(r.currency) && /^https:\/\//.test(r.sourceUrl||'') && r.year==='2026-2027') {
    Object.assign(p,{tuition:r.currency==='TRY'?r.amount:null, tuitionEur:r.currency==='EUR'?r.amount:null,
      tuitionVerification:r.disputed?'conflicting':'verified', tuitionYear:TUITION_YEAR, tuitionAmount:r.amount, tuitionCurrency:r.currency,
      tuitionSourceUrl:r.sourceUrl, tuitionNote:r.note||'', tuitionAdditionalFee:r.additionalFee??null});
  } else if (isOrdinaryFreeTuition(p)) {
    Object.assign(p,{tuition:0,tuitionEur:null,tuitionVerification:'free',tuitionYear:TUITION_YEAR,tuitionAdditionalFee:null,tuitionAmount:0,tuitionCurrency:'TRY',tuitionSourceUrl:p.universityType==='DEVLET'?'https://www.resmigazete.gov.tr/eskiler/2026/08/20260815.pdf#page=6':null,tuitionNote:'Normal sürede, ilk program ve ücret muafiyeti koşulları geçerliyse 0 ₺. Özel koşullar, ikinci program, yabancı uyruk ve ek giderler hariç.'});
  } else {
    const eur=Number(p.tuitionEur), tl=Number(p.tuition);
    Object.assign(p,{tuitionVerification:'unverified',tuitionYear:null,tuitionAdditionalFee:null,tuitionAmount:eur>0?eur:tl>0?tl:null,tuitionCurrency:eur>0?'EUR':tl>0?'TRY':null,tuitionSourceUrl:null,tuitionNote:'2026–27 güncel ücret doğrulanmadı; varsa eski katalog bedeli yalnızca referanstır.'});
  }
  return p;
}
export function tuitionStatus(p) {
  return p?.tuitionVerification==='conflicting'?'2026–27 · Teyit gerekli':p?.tuitionVerification==='verified' ? '2026–27 · Doğrulandı' : p?.tuitionVerification==='free'||isOrdinaryFreeTuition(p) ? 'Ücretsiz / tam burslu' : '2026–27 doğrulanmadı';
}
export function getVerifiedAnnualTry(p,eurTry) {
  if (!p) return null;
  if (p.tuitionVerification==='free'||isOrdinaryFreeTuition(p)) return 0;
  if (p.tuitionVerification!=='verified'||p.tuitionAmount==null) return null;
  const amount=Number(p.tuitionAmount),eur=Number(eurTry);
  if (!Number.isFinite(amount)||amount<0) return null;
  const rate=p.tuitionCurrency==='TRY'?1:p.tuitionCurrency==='EUR'&&eur>0?eur:null;
  return rate===null?null:Math.round(amount*rate);
}
export function getKnownAdditionalFee(p) {
  return p?.tuitionVerification==='verified' && Number(p.tuitionAdditionalFee)>0 ? Number(p.tuitionAdditionalFee):0;
}
export function getVerifiedEducationAnnualTry(p,eurTry) {
  const t=getVerifiedAnnualTry(p,eurTry);return t===null?null:t+getKnownAdditionalFee(p);
}
export function formatAuditTuition(p) {
  if (!p) return 'Doğrulanmadı';
  if (p.tuitionVerification==='free'||isOrdinaryFreeTuition(p)) return '0 ₺';
  const amount=p.tuitionAmount;
  if (amount==null||!Number.isFinite(Number(amount))) return 'Doğrulanmadı';
  const currency=p.tuitionCurrency||'TRY';
  const fmt=new Intl.NumberFormat('tr-TR',{maximumFractionDigits:2}).format(Number(amount));
  return fmt+' '+({TRY:'₺',EUR:'€',USD:'$',GBP:'£'}[currency]||currency)+(p.tuitionVerification==='verified'?'':p.tuitionVerification==='conflicting'?' (teyit gerekli)':' (eski veri)');
}
