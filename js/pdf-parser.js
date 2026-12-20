/**
 * TercihAtlas — Universal Offline Turkish Exam Result PDF Parser (v187)
 * Runs 100% locally & offline on-device using bundled PDF.js (`js/vendor/pdfjs/`).
 * Handles:
 *  - Score-ordered institution lists (Final, 3D, Bilgi Sarmal, Özdebir, Hız ve Renk, K12, KurumNet,
 *    Okulistik, Bilfen, Okyanus, Çözüm, TÖDER, EBA, Apotemi, Aydın, Endemik, Limit, Paraf, Palme, Miray)
 *  - Both decimal nets (32,50 / 32.5) AND integer nets (32 / 40 / 0) via exact N. sub-column geometry
 *  - Automatic D - Y/4 fallback when a PDF prints only Doğru / Yanlış columns without a Net column
 *  - 2-line / 3-line stacked student blocks
 *  - Individual vertical student report cards (1 subject per row)
 *  - Scanned / image-only PDF detection with friendly guidance
 */

const LOCAL_PDFJS_URL = new URL('./vendor/pdfjs/pdf.min.mjs', import.meta.url).href;
const LOCAL_WORKER_URL = new URL('./vendor/pdfjs/pdf.worker.min.mjs', import.meta.url).href;
const CDN_PDFJS_URL = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.8.69/build/pdf.min.mjs';
const CDN_WORKER_URL = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.8.69/build/pdf.worker.min.mjs';

let pdfjsLibPromise = null;

async function getPdfJs() {
  if (!pdfjsLibPromise) {
    pdfjsLibPromise = import(LOCAL_PDFJS_URL)
      .then((lib) => {
        lib.GlobalWorkerOptions.workerSrc = LOCAL_WORKER_URL;
        return lib;
      })
      .catch(() =>
        import(CDN_PDFJS_URL).then((lib) => {
          lib.GlobalWorkerOptions.workerSrc = CDN_WORKER_URL;
          return lib;
        }),
      );
  }
  return pdfjsLibPromise;
}

export function foldTurkish(str) {
  return String(str || '')
    .replace(/İ/g, 'i')
    .replace(/I/g, 'i')
    .replace(/ı/g, 'i')
    .replace(/Ş/g, 's')
    .replace(/ş/g, 's')
    .replace(/Ğ/g, 'g')
    .replace(/ğ/g, 'g')
    .replace(/Ü/g, 'u')
    .replace(/ü/g, 'u')
    .replace(/Ö/g, 'o')
    .replace(/ö/g, 'o')
    .replace(/Ç/g, 'c')
    .replace(/ç/g, 'c')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

const SUBJECT_MAX_Q = {
  turkce: 40,
  sosyal: 20,
  tar: 10,
  cog: 10,
  fel: 12,
  din: 10,
  mat: 40,
  geo: 20,
  fen: 20,
  fiz: 14,
  kim: 13,
  biy: 13,
  matematik: 40,
  fizik: 14,
  kimya: 13,
  biyoloji: 13,
  edebiyat: 40,
  tarih1: 12,
  cografya1: 10,
  tarih2: 14,
  cografya2: 14,
  felsefe: 16,
  ydt: 80,
};

function parseDecimalToken(str) {
  const s = String(str || '').trim();
  // Exclude 3-decimal YKS scores like 412,568; accept 1 or 2 decimal places
  if (!/^-?\d{1,3}[.,]\d{1,2}$/.test(s)) return null;
  const n = Number(s.replace(',', '.'));
  return Number.isFinite(n) ? n : null;
}

function parseNetOrIntToken(str, maxVal = 45) {
  const dec = parseDecimalToken(str);
  if (dec !== null) {
    return dec >= -15 && dec <= maxVal ? { num: dec, isInt: false } : null;
  }
  const s = String(str || '').trim();
  if (/^-?\d{1,2}$/.test(s)) {
    const n = Number(s);
    if (Number.isFinite(n) && n >= -10 && n <= maxVal) {
      return { num: n, isInt: true };
    }
  }
  return null;
}

function parseNonNegIntToken(str, maxVal = 80) {
  const s = String(str || '').trim();
  if (!/^\d{1,2}$/.test(s)) return null;
  const n = Number(s);
  return Number.isFinite(n) && n >= 0 && n <= maxVal ? n : null;
}

/**
 * Classifies a PDF table header label into a canonical subject key.
 * Strips trailing question counts like "TÜR-40", "MAT (40)", "EDB/24".
 */
export function classifyHeader(rawLabel, examType) {
  const cleaned = foldTurkish(rawLabel)
    .replace(/[\(\[\{]\s*\d{1,2}\s*[\)\]\}]/g, ' ')
    .replace(/[-/]\s*(40|30|24|20|14|13|12|11|10|80|7|6|5)\b/g, ' ')
    .replace(/\./g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned || cleaned.length > 28) return null;
  if (/^(d|y|b|n|dog|yan|bos|net|sira|sr|sinif|sube|der|tg|il|ilce|kurum|og no|ogr no|no|adi|soyadi|ad soyad|puan|puani|tyt|ayt|say|ea|soz|dil|genel|yuzdelik|baraj)$/.test(cleaned)) {
    return null;
  }
  if (cleaned.includes('toplam') || cleaned === 'top' || cleaned === 'top net') return 'toplam';

  if (examType === 'TYT') {
    if (cleaned.includes('turkce') || /^(trk|tur|turk|tyt tur|tyt trk)$/.test(cleaned)) return 'turkce';
    if (cleaned.includes('sosyal') || /^(sos|tyt sos)$/.test(cleaned)) return 'sosyal';
    if (cleaned.includes('tarih') || cleaned === 'tar') return 'tar';
    if (cleaned.includes('cografya') || cleaned === 'cog') return 'cog';
    if (cleaned === 's fel' || cleaned === 'sfel' || cleaned.includes('sec fel') || cleaned.includes('felsefe') || cleaned === 'fel') return 'fel';
    if (cleaned.includes('din') || cleaned === 'dkab' || cleaned === 'dkb') return 'din';
    if (cleaned.includes('geo')) return 'geo';
    if (cleaned.includes('mat') || cleaned === 't mat') return 'mat';
    if (cleaned.includes('fen') || cleaned === 'fkb') return 'fen';
    if (cleaned.includes('fiz')) return 'fiz';
    if (cleaned.includes('kim')) return 'kim';
    if (cleaned.includes('biy')) return 'biy';
    return null;
  }

  // AYT mode
  if (cleaned.includes('geo')) return 'geo';
  if (cleaned.includes('mat')) return 'matematik';
  if (cleaned.includes('fiz')) return 'fizik';
  if (cleaned.includes('kim')) return 'kimya';
  if (cleaned.includes('biy')) return 'biyoloji';
  if (cleaned.includes('edb sos') || cleaned.includes('ed sos') || cleaned === 'edsos1' || cleaned === 'edsos') return 'edebiyat';
  if (cleaned.includes('edeb') || cleaned === 'tde' || cleaned === 't d e' || cleaned === 'edb' || cleaned.includes('turk dili')) return 'edebiyat';
  if (cleaned.includes('tar 2') || cleaned === 'tar2' || cleaned.includes('tarih 2') || cleaned.includes('tarih-2') || cleaned === 'tar-2') return 'tarih2';
  if (cleaned.includes('tar') || cleaned === 'tar1' || cleaned === 'tar-1') return 'tarih1';
  if (cleaned.includes('cog 2') || cleaned === 'cog2' || cleaned.includes('cografya 2') || cleaned.includes('cografya-2') || cleaned === 'cog-2') return 'cografya2';
  if (cleaned.includes('cog') || cleaned === 'cog1' || cleaned === 'cog-1') return 'cografya1';
  if (cleaned.includes('fel') || cleaned.includes('psik') || cleaned.includes('sosy') || cleaned.includes('mant')) return 'felsefe';
  if (cleaned.includes('din') || cleaned === 'dkab' || cleaned === 'dkb') return 'din';
  if (cleaned === 'ydt' || cleaned.includes('yabanci dil') || cleaned.includes('ingiliz')) return 'ydt';
  return null;
}

/**
 * Groups PDF.js text items on one page into visual horizontal rows sorted top-to-bottom,
 * with items inside each row sorted left-to-right by X coordinate.
 */
export function groupItemsIntoRows(textItems) {
  const rows = [];
  for (const item of textItems) {
    const text = String(item.str || '').trim();
    if (!text) continue;
    const x = item.transform[4];
    const y = item.transform[5];
    const w = item.width || 0;

    let row = rows.find((r) => Math.abs(r.y - y) <= 4.8);
    if (!row) {
      row = { y, items: [] };
      rows.push(row);
    }
    row.items.push({ text, x, y, cx: x + w / 2, w });
  }
  rows.sort((a, b) => b.y - a.y);
  for (const r of rows) {
    r.items.sort((a, b) => a.x - b.x);
    r.text = r.items.map((i) => i.text).join(' ');
  }
  return rows;
}

/**
 * Finds subject header columns & exact D / Y / N sub-column X coordinates from the top rows.
 */
function detectColumns(page1Rows, examType) {
  const topRows = page1Rows.slice(0, 22);
  const columns = [];
  let headerRowY = null;

  for (const row of topRows) {
    const hits = [];
    for (const item of row.items) {
      const key = classifyHeader(item.text, examType);
      if (key) {
        hits.push({ key, label: item.text, x: item.x, cx: item.cx, w: item.w, y: row.y });
      }
    }
    if (hits.length >= 2) {
      columns.push(...hits);
      if (headerRowY === null || row.y < headerRowY) headerRowY = row.y;
    }
  }

  columns.sort((a, b) => a.x - b.x);
  const deduped = [];
  for (const col of columns) {
    const prev = deduped[deduped.length - 1];
    if (prev && Math.abs(prev.cx - col.cx) < 12 && prev.key === col.key) continue;
    deduped.push(col);
  }

  // Locate D / Y / N sub-header tokens directly beneath (or near) the subject header row
  const subD = [];
  const subY = [];
  const subN = [];
  for (const row of topRows) {
    if (headerRowY !== null && row.y > headerRowY + 6) continue;
    for (const item of row.items) {
      const tok = foldTurkish(item.text).replace(/\./g, '').trim();
      if (/^(n|net|nt)$/.test(tok)) subN.push(item.cx);
      else if (/^(d|dog|dgr|dogru)$/.test(tok)) subD.push(item.cx);
      else if (/^(y|yan|ynl|yanlis)$/.test(tok)) subY.push(item.cx);
    }
  }

  subD.sort((a, b) => a - b);
  subY.sort((a, b) => a - b);
  subN.sort((a, b) => a - b);

  // Compute each column's horizontal boundary [leftBound, rightBound] from neighboring headers
  for (let i = 0; i < deduped.length; i++) {
    const col = deduped[i];
    const prev = deduped[i - 1];
    const next = deduped[i + 1];
    col.leftBound = prev ? (prev.cx + col.cx) / 2 : col.x - 28;
    col.rightBound = next ? (col.cx + next.cx) / 2 : col.cx + 55;

    const pickInRange = (arr, bias = 0) => {
      let best = null;
      let bestDist = Infinity;
      for (const px of arr) {
        if (px < col.leftBound - 6 || px > col.rightBound + 6) continue;
        const d = Math.abs(px - (col.cx + bias));
        if (d < bestDist && d < 46) {
          bestDist = d;
          best = px;
        }
      }
      return best;
    };

    col.dX = pickInRange(subD, -12);
    col.yX = pickInRange(subY, 0);
    col.netX = pickInRange(subN, 12);
    col.hasExplicitNetCol = col.netX !== null;
    if (col.netX === null) col.netX = col.cx;
  }

  return deduped;
}

function extractExamMeta(page1Rows, fileName) {
  const topLines = page1Rows.slice(0, 12).map((r) => r.text);
  let examDate = null;
  let examName = String(fileName || 'Deneme').replace(/\.pdf$/i, '');

  for (const line of topLines) {
    const dateMatch = line.match(/(\d{2}[./-]\d{2}[./-]\d{4}|\d{4}-\d{2}-\d{2})/);
    if (dateMatch && !examDate) examDate = dateMatch[1];
    if (
      !line.includes('Sezon') &&
      !line.includes('Şehir') &&
      !line.includes('Sınav Tarihi') &&
      !line.includes('SIRALI LİSTE') &&
      !line.includes('ÖĞ.NO') &&
      /(TYT|AYT|YKS|DENEME|SARMAL|RENK|ÖZDEBİR|TÖDER|3D|APOTEMİ|AYDIN|ENDEMİK|PROLİG|LİMİT|PARAF|PALME|MİRAY|BİLFEN|OKYANUS|ÇÖZÜM|FİNAL|K12|OKULİSTİK|EBA)/i.test(line)
    ) {
      examName = line.replace(/^Sınav Adı\s*:?\s*/i, '').trim();
    }
  }

  return { examName, examDate };
}

function matchesStudent(rowText, queryTokens) {
  const norm = foldTurkish(rowText);
  return queryTokens.every((t) => norm.includes(t));
}

function looksLikeNewStudentRow(row) {
  if (!row?.items?.length) return false;
  const first = row.items[0]?.text?.trim() || '';
  if (!/^\d{1,4}$/.test(first)) return false;
  // Contains at least two alphabetic words (name + surname)
  const words = row.text.match(/[A-Za-zÇĞİÖŞÜçğıöşü]{3,}/g) || [];
  return words.length >= 2;
}

function extractInstitutionRank(matchedRow, allRows, queryTokens) {
  let institutionRank = null;
  if (matchedRow?.items?.length) {
    const firstToken = queryTokens[0] || '';
    const nameItem = matchedRow.items.find((it) => foldTurkish(it.text).includes(firstToken));
    const nameX = nameItem ? nameItem.x : Infinity;

    for (const item of matchedRow.items) {
      if (item.x >= nameX) break;
      const t = item.text.trim();
      if (/^\d{1,4}$/.test(t)) {
        const n = Number(t);
        if (n >= 1 && n <= 5000) {
          institutionRank = n;
          break;
        }
      }
    }
  }

  let totalParticipants = null;
  if (institutionRank !== null && Array.isArray(allRows)) {
    let maxRank = institutionRank;
    let rankedRows = 0;
    for (const r of allRows) {
      const first = r.items?.[0]?.text?.trim();
      if (first && /^\d{1,4}$/.test(first)) {
        const n = Number(first);
        if (n >= 1 && n <= 5000) {
          rankedRows += 1;
          if (n > maxRank && n <= rankedRows + 50) maxRank = n;
        }
      }
    }
    if (rankedRows >= 5) totalParticipants = Math.max(maxRank, institutionRank);
  }

  return { institutionRank, totalParticipants };
}

function aggregateNets(colValues, examType) {
  const r2 = (v) => Number(Number(v).toFixed(2));
  const sumKeys = (keys) => {
    let sum = 0;
    let found = false;
    for (const k of keys) {
      if (colValues[k] !== undefined && colValues[k] !== null) {
        sum += colValues[k];
        found = true;
      }
    }
    return found ? r2(sum) : null;
  };

  if (examType === 'TYT') {
    const turkce = sumKeys(['turkce']);
    const sosyal = colValues.sosyal !== undefined ? r2(colValues.sosyal) : sumKeys(['tar', 'cog', 'fel', 'din']);
    const matematik = sumKeys(['mat', 'geo']);
    const fen = colValues.fen !== undefined ? r2(colValues.fen) : sumKeys(['fiz', 'kim', 'biy']);
    const total = r2((turkce || 0) + (sosyal || 0) + (matematik || 0) + (fen || 0));
    return {
      tyt: { turkce, sosyal, matematik, fen },
      total,
    };
  }

  const ayt = {
    matematik: sumKeys(['matematik', 'geo']),
    fizik: sumKeys(['fizik']),
    kimya: sumKeys(['kimya']),
    biyoloji: sumKeys(['biyoloji']),
    edebiyat: sumKeys(['edebiyat']),
    tarih1: sumKeys(['tarih1']),
    cografya1: sumKeys(['cografya1']),
    tarih2: sumKeys(['tarih2']),
    cografya2: sumKeys(['cografya2']),
    felsefe: sumKeys(['felsefe']),
    din: sumKeys(['din']),
  };
  const total = r2(Object.values(ayt).filter((v) => v !== null).reduce((a, b) => a + b, 0));
  return { ayt, total };
}

/**
 * Extracts column values from a horizontal student row using:
 *  Pass A: Exact Net column X coordinate (accepts BOTH decimals AND integers!)
 *  Pass B: D - Y/4 fallback if D & Y sub-columns exist but Net wasn't captured
 */
function extractFromHorizontalRow(row, columns) {
  const colValues = {};
  let usedDyFallback = false;
  const items = row?.items || [];
  if (!items.length || !columns.length) return { colValues, usedDyFallback };

  // Pre-extract decimal tokens for classic 1-to-1 fast path
  const decimalItems = items
    .map((item) => ({ ...item, num: parseDecimalToken(item.text) }))
    .filter((item) => item.num !== null && item.num >= -15 && item.num <= 125);

  if (decimalItems.length === columns.length && columns.length >= 3) {
    for (let i = 0; i < columns.length; i++) {
      const col = columns[i];
      if (col.key === 'toplam') continue;
      colValues[col.key] = (colValues[col.key] || 0) + decimalItems[i].num;
    }
    return { colValues, usedDyFallback };
  }

  // Pass A: Match nearest numeric token (decimal OR integer when explicit N. col exists) to col.netX
  const usedIdx = new Set();
  for (const col of columns) {
    if (col.key === 'toplam') continue;
    const maxQ = SUBJECT_MAX_Q[col.key] || 45;
    const tol = col.hasExplicitNetCol ? 19 : 36;
    let bestIdx = -1;
    let bestDist = Infinity;

    for (let i = 0; i < items.length; i++) {
      if (usedIdx.has(i)) continue;
      const parsed = col.hasExplicitNetCol
        ? parseNetOrIntToken(items[i].text, maxQ)
        : (() => {
            const d = parseDecimalToken(items[i].text);
            return d !== null && d >= -15 && d <= maxQ ? { num: d, isInt: false } : null;
          })();
      if (!parsed) continue;
      const dist = Math.abs(items[i].cx - col.netX);
      if (dist < bestDist && dist <= tol) {
        bestDist = dist;
        bestIdx = i;
      }
    }

    if (bestIdx !== -1) {
      usedIdx.add(bestIdx);
      const val = parseNetOrIntToken(items[bestIdx].text, maxQ)?.num;
      if (val !== undefined) {
        colValues[col.key] = (colValues[col.key] || 0) + val;
      }
      continue;
    }

    // Pass B: D - Y/4 fallback if D & Y sub-columns were detected
    if (col.dX !== null && col.yX !== null) {
      let bestD = null;
      let bestDDist = Infinity;
      let bestY = null;
      let bestYDist = Infinity;
      for (let i = 0; i < items.length; i++) {
        const iv = parseNonNegIntToken(items[i].text, maxQ);
        if (iv === null) continue;
        const dd = Math.abs(items[i].cx - col.dX);
        if (dd < bestDDist && dd <= 18) {
          bestDDist = dd;
          bestD = iv;
        }
        const yd = Math.abs(items[i].cx - col.yX);
        if (yd < bestYDist && yd <= 18) {
          bestYDist = yd;
          bestY = iv;
        }
      }
      if (bestD !== null) {
        const yVal = bestY ?? 0;
        if (bestD + yVal <= maxQ + 2) {
          const calcNet = Number((bestD - yVal * 0.25).toFixed(2));
          colValues[col.key] = (colValues[col.key] || 0) + calcNet;
          usedDyFallback = true;
        }
      }
    }
  }

  return { colValues, usedDyFallback };
}

/**
 * Fallback parser for vertical individual student report card PDFs (1 subject per row).
 * Supports both decimal nets AND integer D / Y / Net rows!
 */
function parseVerticalReportCard(allRows, examType) {
  const colValues = {};
  let usedDyFallback = false;

  for (const row of allRows) {
    const text = row.text;
    const prefix = text.split(/\s+-?\d/)[0] || text.split(/\d/)[0] || '';
    const key = classifyHeader(prefix, examType);
    if (!key || key === 'toplam' || colValues[key] !== undefined) continue;

    const maxQ = SUBJECT_MAX_Q[key] || 45;
    const decimals = [];
    const ints = [];
    for (const item of row.items) {
      const dec = parseDecimalToken(item.text);
      if (dec !== null && dec >= -10 && dec <= maxQ) {
        decimals.push(dec);
      } else {
        const iv = parseNonNegIntToken(item.text, maxQ);
        if (iv !== null) ints.push(iv);
      }
    }

    if (decimals.length > 0) {
      colValues[key] = decimals[0];
    } else if (ints.length >= 3) {
      // Common Turkish vertical table: [Soru Sayısı, Doğru, Yanlış, (Boş), Net] or [Doğru, Yanlış, Net]
      const [a, b, c, d] = ints;
      if (a <= maxQ && b <= maxQ && Math.abs((a - b * 0.25) - c) <= 0.3) {
        colValues[key] = c;
      } else if (ints.length >= 4 && a === maxQ && b + c <= maxQ) {
        colValues[key] = Number((b - c * 0.25).toFixed(2));
        usedDyFallback = true;
      } else if (b + c <= maxQ) {
        colValues[key] = Number((b - c * 0.25).toFixed(2));
        usedDyFallback = true;
      }
    } else if (ints.length === 2 && ints[0] + ints[1] <= maxQ) {
      colValues[key] = Number((ints[0] - ints[1] * 0.25).toFixed(2));
      usedDyFallback = true;
    }
  }

  if (!Object.keys(colValues).length) return null;
  return { ...aggregateNets(colValues, examType), rawSubjects: colValues, usedDyFallback };
}

/**
 * Pure row-based parser exported for unit testing and direct reuse.
 */
export function parseExamRows(pageRows, { examType = 'TYT', studentName = '', fileName = 'Deneme.pdf' } = {}) {
  const allRows = pageRows.flat();
  const totalChars = allRows.reduce((acc, r) => acc + r.text.replace(/\s+/g, '').length, 0);
  if (totalChars < 30) {
    throw new Error(
      'Bu PDF taranmış fotoğraf/resim formatında görünüyor (seçilebilir metin yok). Netlerini "+ Elle Deneme Ekle" ile 10 saniyede girebilirsin.',
    );
  }

  const page1Rows = pageRows[0] || [];
  const { examName, examDate } = extractExamMeta(page1Rows, fileName);
  const queryTokens = foldTurkish(studentName).split(' ').filter((t) => t.length >= 2);
  if (!queryTokens.length) {
    throw new Error('Aranacak öğrenci adı veya öğrenci numarası boş olamaz.');
  }

  const columns = detectColumns(page1Rows, examType);

  // Search for student's row across all pages (collect up to 2 following rows for stacked layouts)
  let matchedRow = null;
  let candidateRows = [];
  for (const rows of pageRows) {
    for (let idx = 0; idx < rows.length; idx++) {
      if (matchesStudent(rows[idx].text, queryTokens)) {
        matchedRow = rows[idx];
        candidateRows = [rows[idx]];
        for (let step = 1; step <= 2; step++) {
          const next = rows[idx + step];
          if (!next) break;
          if (Math.abs(rows[idx].y - next.y) > 42) break;
          if (looksLikeNewStudentRow(next)) break;
          candidateRows.push(next);
        }
        break;
      }
    }
    if (matchedRow) break;
  }

  if (!matchedRow) {
    throw new Error(
      `PDF içinde "${studentName}" bulunamadı. İsim yazımını (veya listedeki öğrenci numarasını) kontrol edip tekrar dene.`,
    );
  }

  const { institutionRank, totalParticipants } = extractInstitutionRank(matchedRow, allRows, queryTokens);

  // Try horizontal extraction on matched row and any stacked sub-rows, picking the richest match
  if (columns.length >= 2) {
    let best = { colValues: {}, usedDyFallback: false };
    for (const cRow of candidateRows) {
      const res = extractFromHorizontalRow(cRow, columns);
      if (Object.keys(res.colValues).length > Object.keys(best.colValues).length) {
        best = res;
      }
    }

    const detectedCount = Object.keys(best.colValues).length;
    if (detectedCount >= 2) {
      const agg = aggregateNets(best.colValues, examType);
      const warnings = [];
      if (examType === 'TYT' && detectedCount < 4) {
        warnings.push('Bazı TYT dersleri bu kurum formatında farklı adlandırılmış olabilir — kaydetmeden önce kontrol et.');
      }
      if (best.usedDyFallback) {
        warnings.push('Net sütunu yerine Doğru/Yanlış değerlerinden otomatik net (D − Y/4) hesaplandı.');
      }
      return {
        examType,
        examName,
        examDate,
        institutionRank,
        totalParticipants,
        matchedLine: matchedRow.text,
        rawSubjects: best.colValues,
        detectedCount,
        usedDyFallback: best.usedDyFallback,
        warnings,
        ...agg,
      };
    }
  }

  // Fallback: individual student vertical report card
  const vertical = parseVerticalReportCard(allRows, examType);
  if (vertical) {
    return {
      examType,
      examName,
      examDate,
      institutionRank,
      totalParticipants,
      matchedLine: matchedRow.text,
      detectedCount: Object.keys(vertical.rawSubjects || {}).length,
      warnings: ['Bireysel karne formatı algılandı — kaydetmeden önce netleri hızlıca kontrol et.'],
      ...vertical,
    };
  }

  throw new Error(
    `PDF'de "${studentName}" satırı bulundu ancak ${examType} ders sütunları otomatik eşleşemedi. Yanlış sınav türü (TYT/AYT) seçmiş olabilirsin veya bu okul farklı bir tablo düzeni kullanıyor; "+ Elle Deneme Ekle" ile hızlıca kaydedebilirsin.`,
  );
}

/**
 * Main entry point: parses an uploaded File (PDF) for a student's TYT or AYT nets.
 * @param {File} file
 * @param {{ examType: 'TYT'|'AYT', studentName: string }} options
 */
export async function parseExamPdfFile(file, { examType = 'TYT', studentName = '' } = {}) {
  const pdfjs = await getPdfJs();
  const buffer = await file.arrayBuffer();
  const doc = await pdfjs.getDocument({ data: buffer }).promise;

  const pageRows = [];
  for (let p = 1; p <= doc.numPages; p++) {
    const page = await doc.getPage(p);
    const tc = await page.getTextContent();
    pageRows.push(groupItemsIntoRows(tc.items));
  }

  return parseExamRows(pageRows, {
    examType,
    studentName,
    fileName: file?.name || 'Deneme.pdf',
  });
}
