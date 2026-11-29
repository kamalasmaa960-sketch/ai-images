/**
 * ai-images — مولّد صور بالذكاء الاصطناعي على Cloudflare Workers (مجاني)
 * تصميم وتطوير: أسماء كمال الحامدي — 01040621695
 * توليد الصور: FLUX.1-schnell على Workers AI (الخطة المجانية).
 * الترجمة: لو الوصف عربي بيترجم للإنجليزي الأول بموديل نص.
 * التخزين: مفيش أي تخزين على السيرفر. الصور بتعيش في المتصفح بس.
 */

const IMAGE_MODEL = '@cf/black-forest-labs/flux-1-schnell';
const TEXT_MODEL = '@cf/meta/llama-3.2-3b-instruct';
const DEFAULT_STEPS = 4;
const MAX_STEPS = 8;
const MAX_PROMPT = 900;

const PAGE = `<!doctype html>
<html lang="ar" dir="rtl" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#f6f5f2">
<meta name="description" content="مولّد صور بالذكاء الاصطناعي — تصميم وتطوير أسماء كمال الحامدي">
<title>مولّد الصور — أسماء كمال الحامدي</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='16' fill='%230d9488'/%3E%3Ccircle cx='24' cy='26' r='7' fill='white'/%3E%3Cpath d='M8 50 L26 32 L38 44 L46 36 L56 50 Z' fill='white'/%3E%3C/svg%3E">
<style>
  :root{
    --bg:#f6f5f2; --panel:#ffffff; --fg:#17181c; --muted:#6b7280; --line:#e7e5e0;
    --accent:#0d9488; --accent2:#14b8a6; --shadow:0 8px 24px rgba(15,23,42,.07);
  }
  html[data-theme="dark"]{
    --bg:#0e1116; --panel:#161b22; --fg:#e8eaed; --muted:#9aa4b2; --line:#262d37;
    --shadow:0 8px 24px rgba(0,0,0,.35);
  }
  *{box-sizing:border-box}
  html,body{height:100%}
  body{margin:0; background:var(--bg); color:var(--fg);
    font-family:"Segoe UI", Tahoma, "Noto Kufi Arabic", system-ui, sans-serif;
    display:flex; flex-direction:column; min-height:100vh}
  .top{display:flex; align-items:center; justify-content:space-between; gap:10px;
    padding:12px 16px; border-bottom:1px solid var(--line); background:var(--panel);
    position:sticky; top:0; z-index:5}
  .brand{display:flex; align-items:center; gap:8px; font-weight:700; font-size:15px}
  .dot{width:11px; height:11px; border-radius:50%; background:linear-gradient(135deg,var(--accent),var(--accent2))}
  .icon-btn{width:38px; height:38px; border-radius:10px; border:1px solid var(--line); background:transparent;
    color:var(--fg); display:grid; place-items:center; cursor:pointer}
  .icon-btn svg{width:19px; height:19px}
  .wrap{flex:1; width:100%; max-width:820px; margin:0 auto; padding:18px 16px 24px}
  .hero{text-align:center; margin:6px 0 16px}
  .hero h1{font-size:22px; margin:0 0 6px}
  .hero p{color:var(--muted); font-size:13.5px; margin:0; line-height:1.9}
  .composer{background:var(--panel); border:1px solid var(--line); border-radius:16px; box-shadow:var(--shadow); padding:12px}
  textarea{width:100%; min-height:86px; resize:vertical; border:0; outline:0; background:transparent; color:var(--fg);
    font-family:inherit; font-size:15px; line-height:1.9}
  textarea::placeholder{color:var(--muted)}
  .row{display:flex; align-items:center; gap:8px; margin-top:10px; flex-wrap:wrap}
  select{border:1px solid var(--line); background:var(--bg); color:var(--fg); border-radius:10px;
    padding:9px 10px; font-family:inherit; font-size:13px; cursor:pointer}
  .go{margin-inline-start:auto; border:0; border-radius:12px; padding:11px 26px; font-family:inherit; font-size:14.5px;
    font-weight:700; color:#fff; background:linear-gradient(135deg,var(--accent),var(--accent2)); cursor:pointer}
  .go:disabled{opacity:.55; cursor:default}
  .hint{color:var(--muted); font-size:11.5px; margin-top:8px; text-align:center}
  .tips{margin-top:12px; border:1px solid var(--line); border-radius:12px; background:var(--panel); padding:10px 14px; font-size:13px}
  .tips summary{cursor:pointer; font-weight:600; color:var(--accent)}
  .tips ul{margin:10px 0 4px; padding-inline-start:18px; line-height:2; color:var(--muted)}
  .result{margin-top:18px}
  .stage{display:none; background:var(--panel); border:1px solid var(--line); border-radius:16px;
    box-shadow:var(--shadow); padding:14px}
  .stage.show{display:block}
  .stage img{width:100%; max-width:560px; display:block; margin:0 auto; border-radius:12px}
  .stage .actions{display:flex; justify-content:center; gap:8px; margin-top:12px; flex-wrap:wrap}
  .btn{border:1px solid var(--line); background:var(--bg); color:var(--fg); border-radius:10px;
    padding:9px 18px; font-family:inherit; font-size:13.5px; cursor:pointer; text-decoration:none;
    display:inline-flex; align-items:center; gap:6px}
  .btn.primary{background:linear-gradient(135deg,var(--accent),var(--accent2)); color:#fff; border:0}
  .translated{color:var(--muted); font-size:12px; text-align:center; margin-top:10px; direction:ltr}
  .spinner{display:none; text-align:center; padding:34px 10px}
  .spinner.show{display:block}
  .ring{width:44px; height:44px; margin:0 auto 12px; border-radius:50%;
    border:4px solid var(--line); border-top-color:var(--accent); animation:spin 1s linear infinite}
  @keyframes spin{to{transform:rotate(360deg)}}
  .spinner p{color:var(--muted); font-size:13px; margin:0}
  .err{display:none; background:#fef2f2; color:#be123c; border:1px solid #fecdd3; border-radius:12px;
    padding:11px 14px; font-size:13.5px; margin-top:14px; line-height:1.8}
  html[data-theme="dark"] .err{background:#2a1216; border-color:#5b2530; color:#fda4af}
  .err.show{display:block}
  .hist-head{display:flex; align-items:center; justify-content:space-between; margin:22px 2px 10px}
  .hist-head h2{font-size:15px; margin:0}
  .hist-head .count{color:var(--muted); font-size:12px; font-weight:400}
  .clear{border:1px solid var(--line); background:transparent; color:var(--muted); border-radius:9px;
    padding:6px 12px; font-family:inherit; font-size:12px; cursor:pointer}
  .clear:hover{color:#e11d48; border-color:#e11d48}
  .grid{display:grid; grid-template-columns:repeat(auto-fill,minmax(140px,1fr)); gap:10px}
  .cell{position:relative; border-radius:12px; overflow:hidden; border:1px solid var(--line); background:var(--panel); cursor:pointer}
  .cell img{width:100%; aspect-ratio:1; object-fit:cover; display:block}
  .cell .dl{position:absolute; inset-inline-end:6px; bottom:6px; width:30px; height:30px; border-radius:8px;
    background:rgba(0,0,0,.55); display:grid; place-items:center; text-decoration:none}
  .cell .dl svg{width:15px; height:15px; stroke:#fff}
  .empty-hist{color:var(--muted); font-size:12.5px; text-align:center; padding:14px; border:1px dashed var(--line); border-radius:12px}
  .foot{max-width:820px; margin:18px auto 0; text-align:center; color:var(--muted); font-size:11.5px;
    line-height:2; padding:10px 12px 18px}
  .cred a{color:inherit; text-decoration:none; border-bottom:1px solid rgba(128,128,128,.45)}
  .cred b{color:var(--fg)}
</style>
</head>
<body>
<header class="top">
  <div class="brand"><span class="dot"></span><span>مولّد الصور</span></div>
  <button id="themeBtn" class="icon-btn" type="button" aria-label="الوضع الليلي">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>
  </button>
</header>

<main class="wrap">
  <div class="hero">
    <h1>اكتبي وصف، وخدي صورة</h1>
    <p>اكتبي وصف الصورة بالعربي أو بالإنجليزي، والذكاء الاصطناعي هيرسمها ليكي في ثواني. مجانًا ومن غير تسجيل.</p>
  </div>

  <div class="composer">
    <textarea id="prompt" maxlength="900" placeholder="مثال: قطة صغيرة قاعدة على كرسي خشبي، إضاءة ناعمة، أسلوب رسم رقمي"></textarea>
    <div class="row">
      <select id="style" aria-label="النمط">
        <option value="" selected>بدون نمط</option>
        <option value="photo">واقعي (صورة فوتوغرافية)</option>
        <option value="cartoon">كرتون</option>
        <option value="digital">رسم رقمي</option>
        <option value="logo">لوجو</option>
      </select>
      <select id="steps" aria-label="الجودة">
        <option value="4" selected>جودة عالية (الافتراضي)</option>
        <option value="2">أسرع (جودة أقل شوية)</option>
        <option value="8">أقصى جودة (أبطأ)</option>
      </select>
      <button id="go" class="go" type="button">ولّدي الصورة</button>
    </div>
  </div>
  <div class="hint" id="limitHint"></div>
  <details class="tips">
    <summary>إزاي تكتبي وصف يطلع صورة حلوة؟</summary>
    <ul>
      <li>قولي إيه اللي في الصورة بالظبط: مين/إيه، وفين، وبيعمل إيه.</li>
      <li>حددي الألوان والإضاءة: "إضاءة ناعمة"، "ألوان زاهية"، "وقت الغروب".</li>
      <li>حددي النمط من القايمة (واقعي/كرتون/رسم رقمي/لوجو) بدل ما تكتبيه.</li>
      <li>كل ما الوصف يكون أطول وأوضح، الصورة تطلع أقرب ليه.</li>
      <li>الموديل مش بيعرف يكتب نصوص جوه الصورة كويس، فمتعتمديش على كلام مكتوب في التصميم.</li>
    </ul>
  </details>

  <div class="result">
    <div id="spinner" class="spinner"><div class="ring"></div><p id="spinText">بنرسم الصورة… دي ممكن تاخد من 10 لـ 30 ثانية</p></div>
    <div id="stage" class="stage">
      <img id="out" alt="الصورة المتولدة">
      <div class="actions">
        <a id="dl" class="btn primary" download="ai-image.png">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3v13m0 0l-5-5m5 5l5-5M4 21h16"/></svg>
          تحميل الصورة
        </a>
      </div>
      <div class="translated" id="translated"></div>
    </div>
    <div id="err" class="err"></div>
  </div>

  <div class="hist-head">
    <h2>آخر الصور <span class="count" id="histCount"></span></h2>
    <button id="clearAll" class="clear" type="button">مسح الكل</button>
  </div>
  <div id="grid" class="grid"></div>
  <div id="emptyHist" class="empty-hist">آخر 12 صورة بتتحفظ على جهازك بس، ومفيش حاجة بتتخزن على السيرفر.</div>
</main>

<footer class="foot">
  الصور بتتولّد لحظيًا ومبتتخزنش عندنا. الجهاز بيحتفظ بآخر 12 صورة بس وتقدري تمسحيهم في أي وقت.
  <br><span class="cred">تصميم وتطوير <b>أسماء كمال الحامدي</b> · <a href="tel:01040621695" dir="ltr">01040621695</a> · <a href="https://wa.me/201040621695" target="_blank" rel="noopener">واتساب</a></span>
</footer>

<script>
(function(){
  'use strict';
  var $ = function(id){ return document.getElementById(id); };
  var el = {
    prompt: $('prompt'), steps: $('steps'), style: $('style'), go: $('go'),
    spinner: $('spinner'), stage: $('stage'), out: $('out'), dl: $('dl'),
    translated: $('translated'), err: $('err'), themeBtn: $('themeBtn'),
    grid: $('grid'), emptyHist: $('emptyHist'), clearAll: $('clearAll'),
    histCount: $('histCount'), limitHint: $('limitHint')
  };
  var MAX_HISTORY = 12;
  var busy = false;
  var db = null;

  /* ---------- theme ---------- */
  function applyTheme(t){
    document.documentElement.setAttribute('data-theme', t);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', t === 'dark' ? '#0e1116' : '#f6f5f2');
  }
  var theme = 'light';
  try { theme = localStorage.getItem('ai-images-theme') === 'dark' ? 'dark' : 'light'; } catch (e) {}
  applyTheme(theme);
  el.themeBtn.addEventListener('click', function(){
    theme = theme === 'dark' ? 'light' : 'dark';
    applyTheme(theme);
    try { localStorage.setItem('ai-images-theme', theme); } catch (e) {}
  });

  /* ---------- IndexedDB (آخر 12 صورة، على الجهاز بس) ---------- */
  function idbOpen(cb){
    if (!('indexedDB' in window)) return cb();
    var req = indexedDB.open('ai-images', 1);
    req.onupgradeneeded = function(e){ e.target.result.createObjectStore('imgs', { keyPath: 'id' }); };
    req.onsuccess = function(e){ db = e.target.result; cb(); };
    req.onerror = function(){ db = null; cb(); };
  }
  function idbPut(item, cb){
    if (!db) return cb && cb();
    var tx = db.transaction('imgs', 'readwrite');
    tx.objectStore('imgs').put(item);
    tx.oncomplete = function(){ cb && cb(); };
    tx.onerror = function(){ cb && cb(); };
  }
  function idbDel(id, cb){
    if (!db) return cb && cb();
    var tx = db.transaction('imgs', 'readwrite');
    tx.objectStore('imgs').delete(id);
    tx.oncomplete = function(){ cb && cb(); };
    tx.onerror = function(){ cb && cb(); };
  }
  function idbAll(cb){
    if (!db) return cb([]);
    var out = [];
    var tx = db.transaction('imgs', 'readonly');
    var cur = tx.objectStore('imgs').openCursor();
    cur.onsuccess = function(e){
      var c = e.target.result;
      if (c) { out.push(c.value); c.continue(); } else cb(out);
    };
    cur.onerror = function(){ cb(out); };
  }
  function idbClear(cb){
    if (!db) return cb && cb();
    var tx = db.transaction('imgs', 'readwrite');
    tx.objectStore('imgs').clear();
    tx.oncomplete = function(){ cb && cb(); };
    tx.onerror = function(){ cb && cb(); };
  }
  function trimHistory(cb){
    idbAll(function(items){
      items.sort(function(a, b){ return b.ts - a.ts; });
      var extra = items.slice(MAX_HISTORY);
      if (!extra.length) return cb();
      var left = extra.length;
      extra.forEach(function(it){
        idbDel(it.id, function(){ if (--left === 0) cb(); });
      });
    });
  }
  function refreshHistory(){
    idbAll(function(items){
      items.sort(function(a, b){ return b.ts - a.ts; });
      el.grid.textContent = '';
      el.emptyHist.style.display = items.length ? 'none' : 'block';
      el.histCount.textContent = items.length ? '(' + items.length + ')' : '';
      items.slice(0, MAX_HISTORY).forEach(function(it){
        var cell = document.createElement('div');
        cell.className = 'cell';
        var img = document.createElement('img');
        img.src = it.data; img.alt = it.prompt || 'صورة'; img.loading = 'lazy';
        var dl = document.createElement('a');
        dl.className = 'dl'; dl.href = it.data; dl.download = 'ai-image-' + it.id + '.png';
        dl.title = 'تحميل';
        dl.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round"><path d="M12 3v13m0 0l-5-5m5 5l5-5M4 21h16"/></svg>';
        cell.appendChild(img); cell.appendChild(dl);
        img.addEventListener('click', function(){
          el.out.src = it.data; el.dl.href = it.data;
          el.translated.textContent = '';
          el.stage.classList.add('show');
          el.stage.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });
        el.grid.appendChild(cell);
      });
    });
  }

  el.clearAll.addEventListener('click', function(){
    idbClear(refreshHistory);
  });

  /* ---------- helpers ---------- */
  function showErr(msg){
    el.err.textContent = msg;
    el.err.classList.add('show');
  }
  function hideErr(){ el.err.classList.remove('show'); }
  function setBusy(v){
    busy = v;
    el.go.disabled = v;
    el.go.textContent = v ? 'بنرسم…' : 'ولّدي الصورة';
    el.spinner.classList.toggle('show', v);
    if (v) { el.stage.classList.remove('show'); hideErr(); }
  }
  function blobToDataURL(blob, cb){
    var r = new FileReader();
    r.onload = function(){ cb(r.result); };
    r.onerror = function(){ cb(''); };
    r.readAsDataURL(blob);
  }

  /* ---------- generate ---------- */
  function generate(){
    var prompt = (el.prompt.value || '').trim();
    if (!prompt || busy) return;
    var sv = parseInt(el.steps.value, 10);
    var steps = (sv === 2 || sv === 4 || sv === 8) ? sv : 4;
    setBusy(true);

    var stages = [[0, 'بنجهّز الوصف…'], [3000, 'بنرسم الصورة…'], [15000, 'لسه شغالين… الموقع بيصحى من النوم، أول صورة بتاخد وقت أطول']];
    var stageTimers = stages.map(function(st){
      return setTimeout(function(){ if (busy) $('spinText').textContent = st[1]; }, st[0]);
    });
    function clearStages(){ stageTimers.forEach(clearTimeout); }

    var watchdog = setTimeout(function(){
      if (!busy) return;
      busy = false;
      clearStages();
      setBusy(false);
      showErr('التوليد اتأخر أكتر من دقيقة. جرّبي تاني.');
    }, 65000);

    fetch('/api/generate', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ prompt: prompt, steps: steps, style: el.style.value || '' })
    }).then(function(res){
      if (!res.ok) {
        return res.json().catch(function(){ return {}; }).then(function(j){
          throw new Error(j.message || 'حصلت مشكلة، جرّبي تاني.');
        });
      }
      var en = res.headers.get('x-prompt-en') || '';
      try { en = decodeURIComponent(en); } catch (e) {}
      return res.blob().then(function(blob){
        if (!blob || blob.size < 100) throw new Error('الصورة وصلت فاضية. جرّبي تاني.');
        return { blob: blob, en: en };
      });
    }).then(function(r){
      blobToDataURL(r.blob, function(data){
        clearTimeout(watchdog);
        clearStages();
        setBusy(false);
        if (!data) { showErr('حصلت مشكلة في عرض الصورة.'); return; }
        el.out.src = data;
        el.dl.href = data;
        el.dl.download = 'ai-image-' + Date.now() + '.png';
        el.translated.textContent = r.en && r.en !== prompt ? 'EN: ' + r.en : '';
        el.stage.classList.add('show');
        idbPut({ id: String(Date.now()), ts: Date.now(), data: data, prompt: prompt.slice(0, 120) }, function(){
          trimHistory(refreshHistory);
        });
      });
    }).catch(function(e){
      clearTimeout(watchdog);
      clearStages();
      setBusy(false);
      showErr(e && e.message ? e.message : 'حصلت مشكلة في الاتصال. جرّبي تاني.');
    });
  }

  el.go.addEventListener('click', generate);
  el.prompt.addEventListener('keydown', function(e){
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); generate(); }
  });

  /* ---------- boot ---------- */
  el.limitHint.textContent = 'الموقع مجاني بالكامل. لو رصيد اليوم خلص هيطلب منك ترجعي الساعة 2 بالليل.';
  idbOpen(refreshHistory);
})();
</script>
</body>
</html>`;

/* ---------- rate limit (best effort, per isolate) ---------- */
const RL = new Map();

const MIN_GAP_MS = 10000; // فاصل بسيط ضد السبام، مش بيأثر على الاستخدام العادي

function takeToken(ip) {
  const now = Date.now();
  const last = RL.get(ip) || 0;
  if (now - last < MIN_GAP_MS) {
    const secs = Math.max(1, Math.ceil((MIN_GAP_MS - (now - last)) / 1000));
    return { ok: false, retry: secs, message: 'استني ' + secs + ' ثانية وجرّبي تاني.' };
  }
  RL.set(ip, now);
  if (RL.size > 4000) RL.clear();
  return { ok: true };
}

/* ---------- helpers ---------- */
function json(obj, status, extraHeaders) {
  const headers = Object.assign({ 'content-type': 'application/json; charset=utf-8' }, extraHeaders || {});
  return new Response(JSON.stringify(obj), { status: status || 200, headers });
}

function isArabic(text) {
  return /[\u0600-\u06FF]/.test(text);
}

function textFrom(obj, depth) {
  if (obj == null || depth > 5) return '';
  if (typeof obj === 'string') return obj;
  if (Array.isArray(obj)) {
    let out = '';
    for (let i = 0; i < obj.length; i++) out += textFrom(obj[i], depth + 1);
    return out;
  }
  if (typeof obj !== 'object') return '';
  if (Array.isArray(obj.choices) && obj.choices.length) {
    const ch = obj.choices[0] || {};
    const t = textFrom(ch.message, depth + 1) || textFrom(ch.text, depth + 1);
    if (t) return t;
  }
  const keys = ['content', 'response', 'response_text', 'text', 'output_text', 'result'];
  for (let i = 0; i < keys.length; i++) {
    const v = obj[keys[i]];
    if (v != null) {
      const t = textFrom(v, depth + 1);
      if (t) return t;
    }
  }
  return '';
}

async function translateToEnglish(prompt, env) {
  const ask = 'Translate this text into English for an AI image generator. Keep EVERY detail exactly as written: same objects, same order, same colors, same numbers. Do not add anything and do not summarize or shorten. Output only the English text, one line.\n\n' + prompt;
  try {
    const res = await Promise.race([
      env.AI.run(TEXT_MODEL, {
        messages: [{ role: 'user', content: ask }],
        max_completion_tokens: 220,
        temperature: 0
      }),
      new Promise((_, rej) => setTimeout(() => rej(new Error('TRANSLATE_TIMEOUT')), Number(env.TRANSLATE_TIMEOUT_MS) || 5000))
    ]);
    const en = textFrom(res, 0).replace(/^["'`]+|["'`]+$/g, '').trim().split('\n')[0].trim();
    return en || prompt;
  } catch (e) {
    return prompt; // الترجمة اتأخرت أو فشلت: نكمل بالوصف الأصلي ومتعطلش المستخدمة
  }
}

const STYLE_SUFFIX = {
  photo: ', photorealistic, DSLR photo, natural lighting, high detail',
  cartoon: ', cute cartoon style, bold outlines, bright flat colors',
  digital: ', digital art, smooth shading, vivid colors, artstation style',
  logo: ', minimal flat vector logo, clean shapes, plain white background, no text'
};
const QUALITY_SUFFIX = ', bright, well lit, soft lighting, vivid colors, highly detailed, sharp focus';

function isQuotaError(e) {
  const s = String((e && (e.message || e)) || '');
  return /3036|429|quota|neuron|allocation/i.test(s);
}

function errCode(e) {
  const s = String((e && (e.message || e)) || '');
  if (e && e.code != null) return String(e.code);
  const m = s.match(/\b(\d{4})\b/);
  return m ? m[1] : '';
}

function friendly(e) {
  const s = String((e && (e.message || e.status || e)) || '');
  const code = errCode(e);
  const tail = code ? ' (كود ' + code + ')' : '';
  if (/3036|429|quota|neuron|allocation/i.test(s)) {
    return 'خلص الحد اليومي المجاني للموقع كله. بيرجع تلقائي الساعة 2 بالليل بتوقيت مصر. جرّبي بكرة.';
  }
  if (/content|moderation|safety|nsfw|filtered/i.test(s)) {
    return 'الوصف ده مرفوض من فلتر الأمان. جرّبي وصف تاني أهدى.';
  }
  return 'حصلت مشكلة مؤقتة في توليد الصورة' + tail + '. جرّبي تاني بعد شوية.';
}

async function imageBytes(out) {
  if (out && typeof out.getReader === 'function') {
    return await new Response(out).arrayBuffer();
  }
  if (out && typeof out.image === 'string') {
    const bin = atob(out.image);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes.buffer;
  }
  if (out instanceof ArrayBuffer) return out;
  if (ArrayBuffer.isView(out)) return out.buffer;
  throw new Error('EMPTY_IMAGE');
}

async function handleGenerate(request, env) {
  const t0 = Date.now();
  let body;
  try { body = await request.json(); } catch (e) { return json({ message: 'الطلب مش مظبوط.' }, 400); }

  const prompt = String((body && body.prompt) || '').trim().slice(0, MAX_PROMPT);
  if (!prompt) return json({ message: 'اكتبي وصف الصورة الأول.' }, 400);

  let steps = parseInt(body.steps, 10);
  if (!Number.isFinite(steps) || steps < 1) steps = DEFAULT_STEPS;
  if (steps > MAX_STEPS) steps = MAX_STEPS;
  const styleKey = typeof body.style === 'string' ? body.style : '';
  const styleSuffix = STYLE_SUFFIX[styleKey] || '';

  const ip = request.headers.get('CF-Connecting-IP') || 'anon';
  const lim = takeToken(ip);
  if (!lim.ok) return json({ message: lim.message }, 429, { 'retry-after': String(lim.retry) });

  let en = prompt;
  if (isArabic(prompt)) {
    en = await translateToEnglish(prompt, env);
  }

  let finalPrompt = en + styleSuffix + (steps >= 4 ? QUALITY_SUFFIX : '');
  finalPrompt = finalPrompt.slice(0, 2048);

  let out;
  try {
    out = await env.AI.run(IMAGE_MODEL, { prompt: finalPrompt, steps: steps });
  } catch (e) {
    if (isQuotaError(e)) return json({ message: friendly(e) }, 503);
    return json({ message: friendly(e) }, 502);
  }

  let bytes;
  try {
    bytes = await imageBytes(out);
  } catch (e) {
    return json({ message: 'الصورة رجعت فاضية من الموديل. جرّبي وصف تاني.' }, 502);
  }
  if (!bytes || bytes.byteLength < 100) {
    return json({ message: 'الصورة رجعت فاضية من الموديل. جرّبي وصف تاني.' }, 502);
  }

  return new Response(bytes, {
    headers: {
      'content-type': 'image/png',
      'cache-control': 'no-store',
      'x-prompt-en': encodeURIComponent(en).slice(0, 300),
      'x-ms': String(Date.now() - t0)
    }
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === 'GET' && (url.pathname === '/' || url.pathname === '/index.html')) {
      return new Response(PAGE, {
        headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }
      });
    }
    if (request.method === 'POST' && url.pathname === '/api/generate') {
      return handleGenerate(request, env);
    }
    if (url.pathname === '/robots.txt') {
      return new Response('User-agent: *\nAllow: /\n', { headers: { 'content-type': 'text/plain' } });
    }
    return new Response('Not found', { status: 404 });
  }
};
