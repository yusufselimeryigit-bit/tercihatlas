// Historical, subject-by-subject net comparisons. No network access or ranking promise.
import { escapeHtml, formatNet, formatDiplomaFromObp, TYT_FIELDS, getAytFieldsForScoreType } from './utils.js?v=199';

const normalizeType = (value) => {
  const type = String(value || '').toLocaleUpperCase('tr-TR');
  return type === 'SOZ' ? 'SÖZ' : type === 'DIL' ? 'DİL' : type;
};
const round = (value) => Math.round(value * 100) / 100;
const validNet = (value, max) => {
  if (value === null || value === undefined || (typeof value === 'string' && !value.trim()) || typeof value === 'boolean') return null;
  const n = Number(value);
  return Number.isFinite(n) && n >= -max / 4 && n <= max ? round(n) : null;
};
const examTimestamp = (exam) => {
  const raw = String(exam?.examDate || '').trim();
  const match = raw.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{2,4})$/);
  const date = match ? `${Number(match[3]) < 100 ? 2000 + Number(match[3]) : match[3]}-${match[2].padStart(2, '0')}-${match[1].padStart(2,'0')}` : raw;
  const stamp = Date.parse(date || exam?.importedAt || exam?.addedAt || '');
  return Number.isFinite(stamp) ? stamp : 0;
};

function groupFields(type) {
  const groups = [{ name: 'TYT', key: 'tyt', fields: TYT_FIELDS }];
  if (type === 'TYT') return groups;
  if (type === 'DİL') groups.push({ name:'YDT', key:'ydt', fields:[{ key:'ydt', label:'YDT Yabancı Dil', max:80 }] });
  else {
    const fields = getAytFieldsForScoreType(type);
    if (fields.length) groups.push({ name:`AYT · ${type}`, key:'ayt', fields });
  }
  return groups;
}
const fieldValue = (record, group, field) => validNet(group === 'ydt' ? record?.ydt : record?.[group]?.[field.key], field.max);

function resolveGroupSource(group, myNets, exams) {
  const hasData = (r) => group.fields.some(f => fieldValue(r, group.key, f) !== null);
  // Use one consistent source per exam group. Do not invent missing nets by merging
  // unrelated exams. Active nets are explicitly user-controlled; use those first.
  if (hasData(myNets)) return { record:myNets, label:'Aktif netlerin' };
  const latest = (exams || []).filter(e => {
    const examType = normalizeType(e?.examType);
    return examType === group.key.toUpperCase() && hasData(e);
  }).sort((a,b)=>examTimestamp(b)-examTimestamp(a))[0];
  if (!latest) return { record:null, label:'Henüz kayıt yok' };
  const date = String(latest.examDate || '').trim();
  return { record:latest, label:`Son deneme${date ? ' · ' + date : ''}` };
}

/**
 * Uses only the latest non-estimated last-admitted record for this program's score
 * type. Never treats null as zero. Values are comparisons, not thresholds.
 */
export function computeTargetNetPlan(program, myNets = {}, examHistory = [], netHistory = program?.nets) {
  if (!program) return null;
  const type = normalizeType(program.scoreType);
  const definition = groupFields(type);
  const official = (Array.isArray(netHistory) ? netHistory : []).filter(n =>
    n && !n.estimated && Number.isInteger(Number(n.year)) && Number(n.year) >= 2023 && Number(n.year) <= 2026 &&
    (!n.puanTuru || normalizeType(n.puanTuru) === type)
  ).sort((a,b)=>Number(b.year)-Number(a.year));
  // If the newest official record has holes, leave them missing, not filled from
  // someone who was last admitted in a different year.
  const reference = official[0] || null;
  const groups = definition.map(group => {
    const source = resolveGroupSource(group, myNets, examHistory);
    const rows = group.fields.map(field => {
      const current = fieldValue(source.record, group.key, field);
      const target = fieldValue(reference, group.key, field);
      const delta = current === null || target === null ? null : round(target - current);
      return { key:field.key, label:field.label.replace(/^(?:TYT|AYT|YDT)\s+/,''), max:field.max, current, target, delta, increase:delta === null ? null : Math.max(0, delta) };
    });
    const comparable = rows.filter(r => r.delta !== null);
    return { name:group.name, key:group.key, source:source.label, rows, comparableCount:comparable.length,
      targetCount:rows.filter(r=>r.target!==null).length,
      measuredCount:rows.filter(r=>r.current!==null).length,
      totalGap: comparable.length ? round(comparable.reduce((sum,r)=>sum+r.increase,0)) : null };
  });
  const comparableRows = groups.flatMap(g=>g.rows.map(r=>({...r,group:g.name}))).filter(r=>r.delta!==null);
  const priority = comparableRows.filter(r=>r.increase>0).sort((a,b)=>b.increase-a.increase).slice(0,2);
  const referenceExists = !!reference && groups.some(g=>g.targetCount>0);
  return {type, year:reference?.year ?? null, referenceExists, groups, priority,
    compared:comparableRows.length, totalSubjects:groups.reduce((n,g)=>n+g.rows.length,0), referenceDiploma:reference?.obp ?? null };
}

function renderPlan(plan) {
  if (!plan.referenceExists) return `<div class="tnp-empty" role="status">Bu bölüm için doğrulanmış son yerleşen ders netleri bulunmuyor. Tahmini net üretmiyoruz.</div>`;
  const groups = plan.groups.filter(g => g.rows.length);
  const diploma = formatDiplomaFromObp(plan.referenceDiploma);
  const headline = !plan.compared ? 'Önce kendi ders netlerini gir veya deneme kaydet.' :
    plan.priority.length ? `En büyük açık: ${plan.priority.map(r=>`${r.group.split(' · ')[0]} ${r.label} +${formatNet(r.increase)}`).join(' · ')}` :
      plan.compared === plan.totalSubjects ? 'Girilen tüm derslerde referans nete ulaştın.' : 'Karşılaştırılabilen derslerde açık yok; bazı netler eksik.';
  return `
    <div class="tnp-reference"><span>${escapeHtml(plan.year)} · Son yerleşen gerçek netleri</span>${diploma !== '—' ? `<span>Diploma ${escapeHtml(diploma)}</span>`:''}</div>
    <div class="tnp-highlight">
      <strong>${escapeHtml(headline)}</strong>
      <small>${plan.compared}/${plan.totalSubjects} ders karşılaştırıldı</small>
    </div>
    <div class="tnp-groups">${groups.map(g=>`
      <section class="tnp-group">
        <div class="tnp-group-head"><div><strong>${escapeHtml(g.name)}</strong><small>${escapeHtml(g.source)}</small></div>${g.totalGap !== null ? `<span class="tnp-group-gap">${g.totalGap > 0 ? '+'+formatNet(g.totalGap) : '0'} net <small>${g.comparableCount < g.rows.length ? 'Bilinen açık' : 'Toplam ders açığı'}</small></span>`:''}</div>
        <div class="tnp-table" role="table" aria-label="${escapeHtml(g.name)} net karşılaştırması">
          <div class="tnp-row tnp-cols" role="row"><span role="columnheader">Ders</span><span role="columnheader">Sen</span><span role="columnheader">${escapeHtml(plan.year)}</span><span role="columnheader">Artır</span></div>
          ${g.rows.map(r=>`<div class="tnp-row" role="row" data-net-subject="${escapeHtml(g.key+'_'+r.key)}"><span role="cell" class="tnp-subject">${escapeHtml(r.label)}</span><span role="cell" class="tabular">${formatNet(r.current)}</span><span role="cell" class="tabular">${formatNet(r.target)}</span><strong role="cell" class="tabular tnp-delta ${r.increase===null?'':r.increase>0?'needs-net':'met-net'}" title="${r.increase===null?'Net bilgisi eksik':r.increase>0?'Referans netle aradaki açık':'Referans nete eşit veya üzerinde'}">${r.increase===null?'—':r.increase>0?'+'+formatNet(r.increase):'0'}</strong></div>`).join('')}
        </div>
      </section>`).join('')}</div>
    <p class="tnp-note">Artır sütunu, son yerleşen kişinin ders netine kalan farktır; yerleşme için zorunlu net değildir. Ders dağılımı, diploma notu, sınav zorluğu ve kontenjan sonucu değiştirir. Negatif farklar başka derslerden düşülmez. Eksik netler (—) sıfır sayılmaz.</p>`;
}

export function renderTargetNetPlanHtml({ programs = [], myNets, examHistory, getNets = p=>p.nets, selectedCode } = {}) {
  if (!programs.length) return '';
  const selected = programs.find(p=>String(p.code)===String(selectedCode)) || programs[0];
  const plan = computeTargetNetPlan(selected,myNets,examHistory,getNets(selected));
  return `<section class="panel panel-full target-net-plan" aria-label="Hedef bölüm net planı">
    <div class="panel-title tnp-title"><span>Hedef Bölüm · Net Planı</span><span class="pill pill-accent">${escapeHtml(plan.type)}</span></div>
    <label class="tnp-select-label"><span>Hedef program</span><select class="select tnp-select" id="targetNetProgramSelect">${programs.map((p,i)=>`<option value="${escapeHtml(p.code)}" ${String(p.code)===String(selected.code)?'selected':''}>#${i+1} · ${escapeHtml(p.department)} · ${escapeHtml(p.university)}</option>`).join('')}</select></label>
    <div id="targetNetPlanResult" aria-live="polite">${renderPlan(plan)}</div>
  </section>`;
}
