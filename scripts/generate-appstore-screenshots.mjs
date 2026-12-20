import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

const REPO = '/Users/apple/github/tercihatlas';
const OUT_IPHONE = path.join(REPO, 'appstore-assets', 'iphone-6.9');
const OUT_IPAD = path.join(REPO, 'appstore-assets', 'ipad-13');
fs.mkdirSync(OUT_IPHONE, { recursive: true });
fs.mkdirSync(OUT_IPAD, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};

const server = http.createServer((req, res) => {
  const u = (req.url || '/').split('?')[0];
  const fp = path.join(REPO, u === '/' ? 'index.html' : u);
  if (!fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
    res.writeHead(404);
    res.end();
    return;
  }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(fp)] || 'application/octet-stream' });
  fs.createReadStream(fp).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;

const chrome = spawn(
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  [
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--remote-debugging-port=0',
    '--window-size=1400,1600',
    '--user-data-dir=' + fs.mkdtempSync('/tmp/ta-store-'),
    'about:blank',
  ],
  { stdio: ['ignore', 'pipe', 'pipe'] },
);

const wsUrl = await new Promise((resolve, reject) => {
  let buf = '';
  const t = setTimeout(() => reject(new Error('chrome timeout')), 20000);
  chrome.stderr.on('data', (c) => {
    buf += c.toString();
    const m = buf.match(/DevTools listening on (ws:\/\/[^\s]+)/);
    if (m) {
      clearTimeout(t);
      resolve(m[1]);
    }
  });
});

const targets = await (await fetch(`http://${new URL(wsUrl).host}/json`)).json();
const pageWs = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
await new Promise((r) => pageWs.addEventListener('open', r, { once: true }));
let seq = 0;
const pending = new Map();
pageWs.addEventListener('message', (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) {
    pending.get(m.id)(m);
    pending.delete(m.id);
  }
});
const cdp = (method, params = {}) =>
  new Promise((res, rej) => {
    const id = ++seq;
    pending.set(id, (m) => (m.error ? rej(new Error(m.error.message)) : res(m.result)));
    pageWs.send(JSON.stringify({ id, method, params }));
  });
const evalJs = async (expression) => {
  const r = await cdp('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.text);
  return r.result.value;
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Build rich 6-program guest seed from real yokatlas-ea3.json (ea.programs)
const ea = JSON.parse(fs.readFileSync(path.join(REPO, 'data/yokatlas-ea3.json'), 'utf8'));
const targetUnis = [
  /BOĞAZİÇİ ÜNİVERSİTESİ/i,
  /GALATASARAY ÜNİVERSİTESİ/i,
  /İSTANBUL TEKNİK ÜNİVERSİTESİ/i,
  /ORTA DOĞU TEKNİK ÜNİVERSİTESİ/i,
  /KOÇ ÜNİVERSİTESİ/i,
  /TÜRK-ALMAN ÜNİVERSİTESİ/i,
];
const seedPrograms = [];
for (const re of targetUnis) {
  const match = (ea.programs || []).find((p) => {
    if (!re.test(p.university || '')) return false;
    if (!p.latestRank || p.latestRank < 400 || p.latestRank > 25000) return false;
    return Array.isArray(p.history) && p.history.length >= 4;
  });
  if (!match) continue;
  const isVakif = /VAKIF/i.test(String(match.universityType || ''));
  const rank = match.latestRank;
  seedPrograms.push({
    ...match,
    code: String(match.code),
    universityType: isVakif ? 'Vakıf' : 'Devlet',
    scoreType: 'EA',
    latestYear: 2026,
    risk: rank < 2000 ? 'hayal' : rank <= 5000 ? 'hedef' : 'guvenli',
    subRatings: { academic: 5, campus: 5, career: 5, living: 4 },
    pros: ['Güçlü akademik kadro', 'Erasmus & yurt dışı'],
    cons: ['Ulaşım uzun'],
    yokAtlasUrl: `https://yokatlas.yok.gov.tr/lisans.php?y=${match.code}`,
    addedAt: new Date().toISOString(),
  });
}
seedPrograms.sort((a, b) => a.latestRank - b.latestRank);
console.log('Seeded programs for showcase:', seedPrograms.map((p) => `${p.university} — ${p.department} (#${p.latestRank})`));

const todayIso = new Date().toISOString().slice(0, 10);
const demoState = {
  studentName: 'Deniz Yılmaz',
  preferredScoreType: 'EA',
  homeCity: 'İstanbul',
  targetRank: 12000,
  programs: seedPrograms,
  scenarios: [{ id: 'sc-main', name: 'Ana Plan', programs: seedPrograms, createdAt: new Date().toISOString() }],
  activeScenarioId: 'sc-main',
  compareCodes: seedPrograms.slice(0, 2).map((p) => p.code),
  examHistory: [
    { id: 'ex-1', examType: 'TYT', examName: '3D Türkiye Geneli TYT-4', examDate: todayIso, total: 96.5, importedAt: new Date().toISOString() },
    { id: 'ex-2', examType: 'AYT', examName: 'Bilgi Sarmal AYT-3', examDate: todayIso, total: 63.25, importedAt: new Date().toISOString() },
    { id: 'ex-3', examType: 'AYT', examName: 'Özdebir AYT-2', examDate: todayIso, total: 59.75, importedAt: new Date().toISOString() },
  ],
  topicProgress: {
    'tt-sozcuk': 2, 'tt-paragraf': 2, 'tt-ses': 2, 'tt-yazim': 2, 'tt-noktalama': 2,
    'tm-temel': 2, 'tm-bolme': 2, 'tm-rasyonel': 2, 'tm-mutlak': 2, 'tm-uslu-koklu': 2,
    'tm-problemler': 2, 'tm-fonksiyon': 2, 'am-polinom': 2, 'am-parabol': 2, 'am-trigo': 2,
    'am-log': 2, 'am-limit': 2, 'am-turev': 2, 'tf-madde': 2, 'tf-hareket': 2,
    'tk-atom': 2, 'tb-canli': 2, 'ts-osmanli': 2,
  },
  myNets: {
    obp: 442.5,
    tyt: { turkce: 35, sosyal: 16, matematik: 27, fen: 11 },
    ayt: { matematik: 27, edebiyat: 20, tarih1: 8.5, cografya1: 5 },
  },
  yksCalculator: {
    diploma: 88.5,
    obpBroken: false,
    selectedType: 'EA',
    selectedYear: 2026,
    tyt: { turkce: { d: 35, y: 3 }, sosyal: { d: 16, y: 2 }, matematik: { d: 28, y: 3 }, fen: { d: 11, y: 2 } },
    ayt: {
      matematik: { d: 28, y: 2 }, fizik: { d: 0, y: 0 }, kimya: { d: 0, y: 0 }, biyoloji: { d: 0, y: 0 },
      edebiyat: { d: 20, y: 2 }, tarih1: { d: 9, y: 1 }, cografya1: { d: 5, y: 1 },
      tarih2: { d: 0, y: 0 }, cografya2: { d: 0, y: 0 }, felsefe: { d: 0, y: 0 }, din: { d: 0, y: 0 }, ydt: { d: 0, y: 0 },
    },
  },
  updatedAt: new Date().toISOString(),
};

const SLIDES = [
  {
    file: '01_atlas_ve_tercihler.png',
    badge: '21.493 PROGRAM · ÇEVRİMDIŞI',
    title: 'Tüm YKS Bölümleri\nTek Ekranda',
    subtitle: 'SAY, EA, SÖZ, DİL ve TYT programlarını anında ara, filtrele ve tercih listeni otomatik sırala.',
    accent: '#007AFF',
    bgA: '#F3F7FF',
    bgB: '#E4EEFF',
  },
  {
    file: '02_bolum_detay_ve_trend.png',
    badge: '2027 YERLEŞME OLASILIĞI & OLED KOYU',
    title: 'Kişisel % Olasılık ve\n4 Yıllık Taban Trendi',
    subtitle: 'Netlerinle 2027 yerleşme olasılığını, TYT/AYT net açığını ve ÖSYM koşullarını anında gör.',
    accent: '#0A84FF',
    bgA: '#090D16',
    bgB: '#121826',
    dark: true,
  },
  {
    file: '03_turkiye_haritasi.png',
    badge: '81 İL + KKTC HARİTASI',
    title: 'Türkiye Sıralama\nHaritasını Keşfet',
    subtitle: 'İllere göre taban sıralamalarını, ev şehrinden uzaklığını ve şehir dışı bütçe farkını gör.',
    accent: '#007AFF',
    bgA: '#F2F8FF',
    bgB: '#E2F1FF',
  },
  {
    file: '04_24lu_sihirbaz.png',
    badge: 'ÖSYM AİS KOD GİRİŞ ASİSTANI',
    title: '9 Haneli Kodları\nHatasız AİS’e Aktar',
    subtitle: '24’lü ÖSYM Fişi’nden tek dokunuşla kopyala, işaretleyerek ilerle ve tercih sıranı güvenceye al.',
    accent: '#34C759',
    bgA: '#F2FBF5',
    bgB: '#E2F6E9',
  },
  {
    file: '05_puan_hesapla.png',
    badge: 'ÇEVRİMDIŞI PDF OKUYUCU & HALKALAR',
    title: 'Deneme PDF’lerini Oku,\nHalkalarla Takip Et',
    subtitle: 'Okul/dershane PDF’lerinden netlerini otomatik çıkar, çalışma halkalarını doldur ve 9:16 poster paylaş.',
    accent: '#FA114F',
    bgA: '#FFF5F8',
    bgB: '#FFE5EE',
  },
  {
    file: '06_karsilastir_ve_bulut.png',
    badge: 'YAN YANA KIYASLA · KOYU MOD',
    title: 'Bölümleri Karşılaştır,\nGüvenle Karar Ver',
    subtitle: 'Sıralama, dil, burs ve şehir avantajlarını yan yana incele; tüm cihazlarında eşitle.',
    accent: '#64B5FF',
    bgA: '#0A0E17',
    bgB: '#141B29',
    dark: true,
  },
  {
    file: '07_akilli_hata_defteri.png',
    badge: 'AKILLI HATA DEFTERİ · 3G → 7G → 14G',
    title: 'Yanlış Sorularını\nKalıcı Olarak Öğren',
    subtitle: 'Yanlış soru fotoğrafını çek, neden hata yaptığını analiz et; aralıklı tekrar hatırlatmalarıyla net kazan.',
    accent: '#FF2D55',
    bgA: '#FFF4F6',
    bgB: '#FFE4EA',
  },
  {
    file: '08_net_simulatoru.png',
    badge: 'CANLI +NET ETKİSİ SİMÜLATÖRÜ',
    title: '+5 Net Artırırsan\nHangi Bölüm Açılır?',
    subtitle: 'Ders bazlı net kaydırıcılarını çek, 2026 ÖSYM kalibrasyonuyla sıralamanı ve açılan tercihlerini anında gör.',
    accent: '#FF9500',
    bgA: '#FFF9F0',
    bgB: '#FFECD4',
  },
];

async function captureAppViews({ width, height, scale, mobile }) {
  await cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile });
  await cdp('Page.enable');
  await cdp('Page.navigate', { url: `http://127.0.0.1:${port}/index.html?v=159` });
  await sleep(700);
  // Inject seeded guest state + sample mistakes + mark welcome done + reset view/theme + reload cleanly
  const sampleMistakes = [
    {
      id: 'm-demo-1',
      examType: 'AYT',
      subject: 'Matematik',
      topic: 'Türev — Ekstremum Noktaları',
      reason: 'dikkat',
      note: 'İşaret tablosunda çift katlı kökte işaret değişmediğini atladım; 3 gün sonra tekrar çöz.',
      hasPhoto: false,
      stage: 0,
      createdAt: new Date(Date.now() - 4 * 86400000).toISOString(),
      nextReviewAt: new Date(Date.now() - 3600000).toISOString(),
    },
    {
      id: 'm-demo-2',
      examType: 'TYT',
      subject: 'Türkçe',
      topic: 'Paragrafta Yapı & Akışı Bozan Cümle',
      reason: 'sure',
      note: 'Son 10 soruda hızlanınca bağlaç geçişini kaçırdım. Önce giriş-sonuç cümlesini eşleştir.',
      hasPhoto: false,
      stage: 1,
      createdAt: new Date(Date.now() - 6 * 86400000).toISOString(),
      nextReviewAt: new Date(Date.now() + 4 * 86400000).toISOString(),
    },
    {
      id: 'm-demo-3',
      examType: 'AYT',
      subject: 'Edebiyat',
      topic: 'Cumhuriyet Dönemi Roman Yazarları',
      reason: 'konu',
      note: 'Toplumcu gerçekçi yazarların eser eşleştirmelerini karttan tekrar et.',
      hasPhoto: false,
      stage: 0,
      createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
      nextReviewAt: new Date(Date.now() + 1 * 86400000).toISOString(),
    },
  ];
  await evalJs(`(() => {
    localStorage.setItem('tercihatlas_onboarded_v2', '1');
    localStorage.setItem('tercihatlas_guest_state_v2', ${JSON.stringify(JSON.stringify(demoState))});
    localStorage.setItem('tercihatlas_mistakes_v1', ${JSON.stringify(JSON.stringify(sampleMistakes))});
    localStorage.setItem('tercihatlas_view_mode', 'cards');
    localStorage.setItem('tercihatlas_theme_v2', 'light');
    sessionStorage.setItem('ta_glass_splash_played', '1');
  })()`);
  await cdp('Page.navigate', { url: `http://127.0.0.1:${port}/index.html?v=191` });
  await sleep(1700);
  await evalJs(`(() => {
    document.getElementById('taGlassSplash')?.remove();
    document.getElementById('welcomeModalOverlay')?.classList.remove('open');
    document.querySelectorAll('.toast').forEach(t => t.remove());
  })()`);
  await sleep(300);

  const tapTab = async (tabId) => {
    const rect = await evalJs(`(() => {
      const el = [...document.querySelectorAll('[data-lg-tab="' + ${JSON.stringify(tabId)} + '"]')].find(e => e.getBoundingClientRect().width > 0);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };
    })()`);
    if (!rect) return;
    await cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: rect.x, y: rect.y, button: 'left', clickCount: 1 });
    await sleep(40);
    await cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: rect.x, y: rect.y, button: 'left', clickCount: 1 });
    await sleep(550);
  };

  const rawShots = [];

  // 1. Home Preferences + Atlas
  rawShots.push((await cdp('Page.captureScreenshot', { format: 'png' })).data);

  // 2. Program Detail Drawer in OLED Dark Mode (shows 4-yr chart + ambient university glow!)
  await evalJs(`(() => {
    document.documentElement.setAttribute('data-theme', 'dark');
    const cards = [...document.querySelectorAll('.prog-card[data-code]')];
    const target = cards[0];
    target?.click();
  })()`);
  await sleep(750);
  rawShots.push((await cdp('Page.captureScreenshot', { format: 'png' })).data);
  await evalJs(`(() => {
    document.getElementById('closeDrawerBtn')?.click();
    document.documentElement.setAttribute('data-theme', 'light');
  })()`);
  await sleep(400);

  // 3. Turkey 81-Province Ranking Heatmap (Analiz -> Harita, tap Ankara with İstanbul Home arc!)
  await tapTab('analysis');
  await evalJs(`(() => {
    for (const p of document.querySelectorAll('[data-analysis-pillar]')) {
      p.click();
      const s = document.querySelector('[data-analysis-sub="map"]');
      if (s) { s.click(); return; }
    }
  })()`);
  await sleep(550);
  await evalJs(`(() => {
    document.querySelector('[data-trmap-city="ANKARA"]')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  })()`);
  await sleep(450);
  rawShots.push((await cdp('Page.captureScreenshot', { format: 'png' })).data);

  // 4. ÖSYM Fişi + AİS Kod Giriş Asistanı (v181/v182!)
  await tapTab('preferences');
  await sleep(350);
  await evalJs(`(() => {
    localStorage.removeItem('tercihatlas_ais_entered_v1');
    document.querySelector('[data-view="osym-slip"]')?.click();
  })()`);
  await sleep(450);
  await evalJs(`(() => {
    document.getElementById('osymSlipAisBtn')?.click();
  })()`);
  await sleep(500);
  rawShots.push((await cdp('Page.captureScreenshot', { format: 'png' })).data);
  await evalJs(`(() => document.getElementById('aisWizardCloseBtn')?.click())()`);
  await sleep(300);

  // 5. Çalışma Halkaları & Deneme Takibi (Analiz -> Deneme, v181/v182!)
  await tapTab('analysis');
  await evalJs(`(() => {
    for (const p of document.querySelectorAll('[data-analysis-pillar]')) {
      p.click();
      const s = document.querySelector('[data-analysis-sub="progression"]');
      if (s) { s.click(); return; }
    }
  })()`);
  await sleep(550);
  rawShots.push((await cdp('Page.captureScreenshot', { format: 'png' })).data);

  // 6. Compare Tab in OLED Dark Mode (Yan Yana Kıyasla — Boğaziçi vs Galatasaray!)
  await evalJs(`document.documentElement.setAttribute('data-theme', 'dark')`);
  await tapTab('compare');
  await sleep(450);
  await evalJs(`(() => document.getElementById('cmpPickFirstTwoBtn')?.click())()`);
  await sleep(600);
  rawShots.push((await cdp('Page.captureScreenshot', { format: 'png' })).data);
  await evalJs(`document.documentElement.setAttribute('data-theme', 'light')`);

  // 7. Akıllı Hata Defteri (Analiz -> Hatalar, seeded with 3 mistakes & root-cause analytics!)
  await evalJs(`window.__taHandleDeepLink?.('tercihatlas://open?tab=mistakes')`);
  await sleep(550);
  rawShots.push((await cdp('Page.captureScreenshot', { format: 'png' })).data);

  // 8. Canlı +Net Etkisi Simülatörü (Analiz -> Puan scrolled directly to #whatIfSimPanel with +10 preset active!)
  await evalJs(`window.__taHandleDeepLink?.('tercihatlas://open?tab=calculator')`);
  await sleep(500);
  await evalJs(`(() => {
    document.querySelector('[data-whatif-preset="both10"]')?.click();
    document.getElementById('whatIfSimPanel')?.scrollIntoView({ behavior: 'instant', block: 'start' });
  })()`);
  await sleep(450);
  rawShots.push((await cdp('Page.captureScreenshot', { format: 'png' })).data);

  return rawShots;
}

async function composeShowcase({ rawBase64, slide, outPath, canvasW, canvasH, isIpad }) {
  await cdp('Emulation.setDeviceMetricsOverride', { width: canvasW, height: canvasH, deviceScaleFactor: 1, mobile: false });
  const titleHtml = slide.title.replace(/\n/g, '<br/>');
  const isDark = !!slide.dark;
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: ${canvasW}px; height: ${canvasH}px; overflow: hidden;
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", sans-serif;
      background:
        radial-gradient(circle at 50% 8%, ${slide.accent}${isDark ? '33' : '1f'} 0%, transparent 50%),
        radial-gradient(ellipse at 50% 94%, rgba(15, 23, 42, ${isDark ? '0.45' : '0.06'}) 0%, transparent 55%),
        linear-gradient(180deg, ${slide.bgA} 0%, ${slide.bgB} 100%);
      display: flex; flex-direction: column; align-items: center;
      padding: ${isIpad ? '92px 96px 120px' : '116px 72px 140px'};
      color: ${isDark ? '#F5F5F7' : '#111827'};
      -webkit-font-smoothing: antialiased;
    }
    .badge {
      display: inline-flex; align-items: center; gap: 10px;
      padding: ${isIpad ? '12px 26px' : '11px 24px'};
      border-radius: 999px;
      background: ${isDark ? 'rgba(255, 255, 255, 0.1)' : '#ffffff'};
      color: ${isDark ? '#64B5FF' : slide.accent};
      font-size: ${isIpad ? '24px' : '22px'};
      font-weight: 750;
      letter-spacing: 0.06em;
      box-shadow: ${isDark ? '0 0 0 1px rgba(255, 255, 255, 0.14)' : '0 6px 24px rgba(15, 23, 42, 0.06), 0 0 0 1px rgba(15, 23, 42, 0.05)'};
      margin-bottom: ${isIpad ? '28px' : '28px'};
      flex-shrink: 0;
    }
    h1 {
      text-align: center;
      font-size: ${isIpad ? '88px' : '80px'};
      font-weight: 800;
      line-height: 1.06;
      letter-spacing: -0.035em;
      color: ${isDark ? '#FFFFFF' : '#0F172A'};
      margin-bottom: ${isIpad ? '22px' : '20px'};
      flex-shrink: 0;
    }
    p {
      text-align: center;
      max-width: ${isIpad ? '1440px' : '1060px'};
      font-size: ${isIpad ? '36px' : '33px'};
      font-weight: 500;
      line-height: 1.36;
      color: ${isDark ? 'rgba(235, 235, 245, 0.72)' : '#475569'};
      margin-bottom: ${isIpad ? '58px' : '62px'};
      flex-shrink: 0;
    }
    .device-stage {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .bezel {
      position: relative;
      width: ${isIpad ? '1478px' : '936px'};
      height: ${isIpad ? '1948px' : '1968px'};
      background: linear-gradient(145deg, ${isDark ? '#3A3A3E 0%, #1C1C1F 52%, #2C2C30 100%' : '#2C2C2E 0%, #161618 52%, #232326 100%'});
      border-radius: ${isIpad ? '66px' : '120px'};
      padding: ${isIpad ? '34px' : '26px'};
      box-shadow:
        0 54px 110px rgba(0, 0, 0, ${isDark ? '0.62' : '0.26'}),
        0 20px 44px rgba(0, 0, 0, ${isDark ? '0.4' : '0.14'}),
        0 0 0 3px rgba(255, 255, 255, ${isDark ? '0.26' : '0.55'}) inset,
        0 0 0 5px rgba(0, 0, 0, 0.55) inset;
      display: flex;
      flex-direction: column;
    }
    .ipad-cam {
      display: ${isIpad ? 'block' : 'none'};
      position: absolute;
      top: 12px; left: 50%; transform: translateX(-50%);
      width: 12px; height: 12px; border-radius: 50%;
      background: radial-gradient(circle at 35% 35%, #3B4968, #0A0C12 70%);
      box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.08);
    }
    .screen {
      position: relative;
      width: 100%; height: 100%;
      background: ${isDark ? '#000000' : '#F2F2F7'};
      border-radius: ${isIpad ? '36px' : '96px'};
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    .ios-statusbar {
      display: ${isIpad ? 'none' : 'flex'};
      align-items: center;
      justify-content: space-between;
      height: 112px;
      padding: 0 64px;
      background: ${isDark ? '#000000' : '#F2F2F7'};
      flex-shrink: 0;
      position: relative;
      z-index: 4;
    }
    .sb-time {
      font-size: 36px;
      font-weight: 700;
      letter-spacing: -0.02em;
      color: ${isDark ? '#FFFFFF' : '#111827'};
    }
    .island {
      position: absolute;
      top: 24px; left: 50%; transform: translateX(-50%);
      width: 242px; height: 64px; border-radius: 999px;
      background: #09090B;
      box-shadow: 0 0 0 1px rgba(255,255,255,0.08) inset;
    }
    .sb-icons {
      display: inline-flex;
      align-items: center;
      gap: 14px;
      color: ${isDark ? '#FFFFFF' : '#111827'};
    }
    .screen-body {
      position: relative;
      flex: 1;
      min-height: 0;
      width: 100%;
      overflow: hidden;
      background: ${isDark ? '#000000' : '#F2F2F7'};
    }
    .screen-body img {
      width: 100%; height: 100%; display: block;
      object-fit: cover; object-position: top center;
    }
    .home-indicator {
      position: absolute;
      left: 50%;
      bottom: ${isIpad ? '16px' : '22px'};
      transform: translateX(-50%);
      width: ${isIpad ? '360px' : '296px'};
      height: ${isIpad ? '10px' : '11px'};
      border-radius: 999px;
      background: ${isDark ? 'rgba(255, 255, 255, 0.36)' : 'rgba(15, 23, 42, 0.28)'};
      z-index: 6;
    }
  </style></head><body>
    <div class="badge">${slide.badge}</div>
    <h1>${titleHtml}</h1>
    <p>${slide.subtitle}</p>
    <div class="device-stage">
      <div class="bezel">
        <div class="ipad-cam"></div>
        <div class="screen">
          <div class="ios-statusbar">
            <span class="sb-time">9:41</span>
            <div class="island"></div>
            <div class="sb-icons">
              <svg width="38" height="26" viewBox="0 0 19 13" fill="currentColor"><rect x="0" y="9" width="3" height="4" rx="1"/><rect x="5" y="6.5" width="3" height="6.5" rx="1"/><rect x="10" y="3.5" width="3" height="9.5" rx="1"/><rect x="15" y="0.5" width="3" height="12.5" rx="1"/></svg>
              <svg width="34" height="26" viewBox="0 0 18 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M1.5 5.2C5.6 1.6 12.4 1.6 16.5 5.2"/><path d="M4.5 8.5C7 6.3 11 6.3 13.5 8.5"/><circle cx="9" cy="11.8" r="1.4" fill="currentColor" stroke="none"/></svg>
              <svg width="54" height="26" viewBox="0 0 28 14" fill="none"><rect x="1" y="1.5" width="22" height="11" rx="3.2" stroke="currentColor" stroke-width="1.8"/><rect x="3.5" y="4" width="17" height="6" rx="1.4" fill="currentColor"/><path d="M25.5 5v4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
            </div>
          </div>
          <div class="screen-body">
            <img src="data:image/png;base64,${rawBase64}" />
          </div>
          <div class="home-indicator"></div>
        </div>
      </div>
    </div>
  </body></html>`;

  await cdp('Page.setDocumentContent', {
    frameId: (await cdp('Page.getFrameTree')).frameTree.frame.id,
    html,
  });
  await sleep(220);
  const shot = await cdp('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: canvasW, height: canvasH, scale: 1 } });
  fs.writeFileSync(outPath, Buffer.from(shot.data, 'base64'));
}

console.log('Capturing 6 iPhone screens...');
const iphoneRaw = await captureAppViews({ width: 393, height: 802, scale: 3, mobile: true });
for (let i = 0; i < SLIDES.length; i += 1) {
  await composeShowcase({
    rawBase64: iphoneRaw[i],
    slide: SLIDES[i],
    outPath: path.join(OUT_IPHONE, SLIDES[i].file),
    canvasW: 1320,
    canvasH: 2868,
    isIpad: false,
  });
}

console.log('Capturing 6 iPad screens...');
const ipadRaw = await captureAppViews({ width: 1024, height: 1366, scale: 2, mobile: false });
for (let i = 0; i < SLIDES.length; i += 1) {
  await composeShowcase({
    rawBase64: ipadRaw[i],
    slide: SLIDES[i],
    outPath: path.join(OUT_IPAD, SLIDES[i].file),
    canvasW: 2064,
    canvasH: 2752,
    isIpad: true,
  });
}

console.log('DONE: 6 iPhone (1320x2868) + 6 iPad (2064x2752) showcase PNGs generated.');
chrome.kill();
server.close();
