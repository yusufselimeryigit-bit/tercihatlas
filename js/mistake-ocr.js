/** Explicit, local Apple Vision OCR indexing; no image or text leaves device. */
let lastScope = null;
let query = '';
let generation = 0;
export function resetMistakeOcrUi(uid) {
  const next=uid||null;
  if(lastScope!==next){lastScope=next;query='';generation++;}
}
export function normalizeMistakeSearch(value) {
  return String(value??'').normalize('NFKD').replace(/\p{M}/gu,'').toLocaleLowerCase('tr-TR').replace(/ı/g,'i').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
}
export function matchesMistakeSearch(item, text, input) {
  const words=normalizeMistakeSearch(input).split(/\s+/).filter(Boolean);
  const corpus=normalizeMistakeSearch([item?.examType,item?.subject,item?.topic,item?.note,item?.reason,text].filter(Boolean).join(' '));
  return words.every(word=>corpus.includes(word));
}
function visionPlugin() {
  const cap=globalThis.window?.Capacitor;
  if(!cap?.isNativePlatform?.() || cap.getPlatform?.()!=='ios')return null;
  const plugin=cap.Plugins?.TercihAtlasQuestionOCR;
  return typeof plugin?.recognizeText==='function'?plugin:null;
}
export function canRecognizeMistakePhoto() {try{return Boolean(visionPlugin());}catch{return false;}}
export async function recognizeMistakePhoto(dataUrl) {
  const plugin=visionPlugin();
  if(!plugin)throw Error('Fotoğraftan metin okuma iPhone ve iPad uygulamasında kullanılabilir.');
  if(!/^data:image\/(?:jpeg|png|webp);base64,/i.test(dataUrl||'')||dataUrl.length>10_000_000)throw Error('Soru görseli okunamadı.');
  const result=await plugin.recognizeText({dataUrl});
  if(typeof result?.text!=='string')throw Error('Metin tanınamadı.');
  return result.text.slice(0,30000);
}
export function bindMistakeOcrSearch(root=document,{items,loadPhoto,loadOcr,saveOcr,isCurrentScope=()=>true}={}) {
  const shell=root?.querySelector?.('.en-shell');
  if(!shell||shell.querySelector('.en-ocr-search')||typeof items!=='function')return;
  const gen=generation;
  const toolbar=document.createElement('div');
  toolbar.className='en-ocr-search';
  toolbar.innerHTML='<div class="en-ocr-head"><div><strong>Soru ara</strong><small>Not, konu ve taranmış fotoğraf metninde ara.</small></div><button type="button" class="btn btn-sm btn-soft" data-en-ocr-index>Fotoğrafları tara</button></div><input class="input" type="search" data-en-ocr-query placeholder="Örn. üçgen, fotosentez" aria-label="Hata defterinde ara" autocomplete="off" /><p data-en-ocr-status role="status"></p>';
  const anchor=shell.querySelector('.en-filter-bar');
  if(anchor)anchor.after(toolbar);else shell.prepend(toolbar);
  const input=toolbar.querySelector('[data-en-ocr-query]'),indexBtn=toolbar.querySelector('[data-en-ocr-index]'),status=toolbar.querySelector('[data-en-ocr-status]');
  const message=document.createElement('p');message.className='en-ocr-empty';message.hidden=true;message.textContent='Bu filtrede aramana uygun soru bulunamadı.';
  toolbar.after(message);
  const cache=new Map(),loading=new Map();
  let serial=0,indexing=false,debounce;
  const valid=()=>shell.isConnected&&gen===generation&&isCurrentScope();
  const all=()=>Array.isArray(items())?items():[];
  const byId=()=>new Map(all().map(it=>[String(it.id),it]));
  const read=async id=>{
    if(cache.has(id))return cache.get(id);
    if(loading.has(id))return loading.get(id);
    const p=Promise.resolve().then(()=>loadOcr(id)).then(value=>{if(valid())cache.set(id,value);return value;}).finally(()=>loading.delete(id));
    loading.set(id,p);return p;
  };
  const apply=async()=>{
    const seq=++serial,rows=[...shell.querySelectorAll('[data-en-card-id]')],records=byId(),wanted=input.value.trim();
    if(!valid())return;
    if(!wanted){for(const row of rows)row.hidden=false;message.hidden=true;if(!indexing)status.textContent='Metinleri yalnız bu cihazda tara ve ara.';return;}
    if(!indexing)status.textContent='Aranıyor…';
    // Read stored local index only when user actually searches; no automatic OCR.
    let visible=0;
    for(const row of rows){
      const id=row.dataset.enCardId,item=records.get(id);
      let match=matchesMistakeSearch(item,'',wanted);
      if(!match&&item?.hasPhoto){
        try{const rec=await read(id);match=matchesMistakeSearch(item,rec?.text||'',wanted);}catch{}
      }
      if(!valid()||seq!==serial)return;
      row.hidden=!match;if(match)visible++;
    }
    if(!valid()||seq!==serial)return;
    message.hidden=visible>0||rows.length===0;
    if(!indexing)status.textContent=visible+' eşleşme · mevcut liste filtresi';
  };
  input.value=query;
  input.addEventListener('input',()=>{if(!valid())return;query=input.value;clearTimeout(debounce);++serial;debounce=setTimeout(()=>void apply(),110);});
  const native=canRecognizeMistakePhoto();
  indexBtn.hidden=!native;
  indexBtn.disabled=!all().some(it=>it.hasPhoto);
  indexBtn.onclick=async()=>{
    if(indexing||!valid())return;indexing=true;indexBtn.disabled=true;indexBtn.textContent='Taranıyor…';
    const photos=all().filter(it=>it.hasPhoto);
    let done=0,created=0,failed=0;
    for(const item of photos){
      if(!valid())return;
      const id=String(item.id);
      status.textContent=(done+1)+' / '+photos.length+' fotoğraf kontrol ediliyor…';
      try{
        let old=await read(id);
        if(!valid())return;
        if(!old){
          const photo=await loadPhoto(id);
          if(!valid())return;
          if(!photo){failed++;done++;continue;}
          const text=await recognizeMistakePhoto(photo);
          if(!valid())return;
          await saveOcr(id,text);
          if(!valid())return;
          cache.set(id,{version:1,text});created++;
        }
      }catch{failed++;}
      done++;
    }
    if(!valid())return;
    indexing=false;indexBtn.disabled=false;indexBtn.textContent='Fotoğrafları tara';
    await apply();
    if(valid())status.textContent=created+' yeni fotoğraf tarandı'+(failed?' · '+failed+' fotoğraf okunamadı':'')+'. Cihazda saklandı.';
  };
  void apply();
}
