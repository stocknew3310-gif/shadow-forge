/* =====================================================
   SOUND EFFECTS TOGGLE SYSTEM
===================================================== */
let soundEffectsEnabled = true;
try {
  const savedSound = localStorage.getItem('sf_sound');
  if (savedSound === '0') soundEffectsEnabled = false;
} catch(e) {}

function updateSoundToggleUI() {
  const icon = document.getElementById('soundToggleIcon');
  const state = document.getElementById('soundToggleState');
  if (!icon || !state) return;
  if (soundEffectsEnabled) {
    icon.className = 'fa-solid fa-volume-high';
    state.textContent = 'ON';
    state.classList.remove('off');
  } else {
    icon.className = 'fa-solid fa-volume-xmark';
    state.textContent = 'OFF';
    state.classList.add('off');
  }
}
updateSoundToggleUI();

function toggleSoundEffects() {
  soundEffectsEnabled = !soundEffectsEnabled;
  try { localStorage.setItem('sf_sound', soundEffectsEnabled ? '1' : '0'); } catch(e) {}
  updateSoundToggleUI();
  if (soundEffectsEnabled) {
    playHeavyClickSound();
    showToast('Sound Effects ON 🔉', 'success', 1600);
  } else {
    showToast('Sound Effects OFF 🔇', 'info', 1600);
  }
}

/* =====================================================
   SOUND ENGINE
===================================================== */
let audioCtx = null;
function initAudio() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();
}
function playHeavyClickSound() {
  if (!soundEffectsEnabled) return;
  try {
    initAudio();
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(45, now + 0.08);
    gain.gain.setValueAtTime(0.55, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain); gain.connect(audioCtx.destination);
    osc.start(now); osc.stop(now + 0.1);

    const osc2 = audioCtx.createOscillator(), gain2 = audioCtx.createGain();
    osc2.type = 'square';
    osc2.frequency.setValueAtTime(1200, now);
    osc2.frequency.exponentialRampToValueAtTime(300, now + 0.03);
    gain2.gain.setValueAtTime(0.18, now);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
    osc2.connect(gain2); gain2.connect(audioCtx.destination);
    osc2.start(now); osc2.stop(now + 0.05);
  } catch (e) {}
}
function playSuccessChime() {
  if (!soundEffectsEnabled) return;
  try {
    initAudio();
    const now = audioCtx.currentTime;
    [523, 659, 784].forEach((freq, i) => {
      const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.08);
      gain.gain.setValueAtTime(0.12, now + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.18);
      osc.connect(gain); gain.connect(audioCtx.destination);
      osc.start(now + i * 0.08); osc.stop(now + i * 0.08 + 0.2);
    });
  } catch (e) {}
}
function playHackBeep() {
  if (!soundEffectsEnabled) return;
  try {
    initAudio();
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(880, now);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain); gain.connect(audioCtx.destination);
    osc.start(now); osc.stop(now + 0.07);
  } catch (e) {}
}

document.addEventListener('pointerdown', e => {
  if (e.target.closest('button, .menu-option, .tool-card, .tool-full-card, .nav-item, .card-close-btn, .form-btn, .admin-tab, .small-btn, .tool-viewer-close, .cat-tab, .quick-chip, .sheet-item, .fav-star, i, input, textarea')) {
    playHeavyClickSound();
  }
});

/* =====================================================
   GLITCH EFFECT ON LOGO
===================================================== */
const sfLogo = document.getElementById('sfLogo');
if (sfLogo) {
  sfLogo.addEventListener('click', () => {
    sfLogo.classList.remove('glitching');
    void sfLogo.offsetWidth;
    sfLogo.classList.add('glitching');
    playHackBeep();
    setTimeout(() => sfLogo.classList.remove('glitching'), 700);
  });
  sfLogo.addEventListener('mouseenter', () => {
    sfLogo.classList.remove('glitching');
    void sfLogo.offsetWidth;
    sfLogo.classList.add('glitching');
    setTimeout(() => sfLogo.classList.remove('glitching'), 700);
  });
}

/* =====================================================
   FAKE ENCRYPTION LOADING SCREEN
===================================================== */
(function runEncryptLoader() {
  const loader = document.getElementById('encryptLoader');
  const bar = document.getElementById('encryptBar');
  const status = document.getElementById('encryptStatus');
  const hex = document.getElementById('encryptHex');
  if (!loader) return;

  const steps = [
    'Initializing secure connection...',
    'Handshaking with ShadowForge node...',
    'Decrypting security keys...',
    'Verifying session integrity...',
    'Loading encrypted toolkit...',
    'Access granted ✓'
  ];
  let stepIdx = 0;
  const totalDuration = 2200;
  const stepDuration = totalDuration / steps.length;
  let progress = 0;

  function randomHex(len) {
    let s = '';
    const chars = '0123456789ABCDEF';
    for (let i = 0; i < len; i++) s += chars[Math.floor(Math.random() * 16)];
    return s;
  }
  function updateHex() {
    let out = '';
    for (let i = 0; i < 6; i++) out += randomHex(24) + ' ';
    hex.textContent = out;
  }
  updateHex();
  const hexInterval = setInterval(updateHex, 180);

  const stepInterval = setInterval(() => {
    if (stepIdx < steps.length) {
      status.textContent = steps[stepIdx];
      stepIdx++;
    }
  }, stepDuration);

  const barInterval = setInterval(() => {
    progress += 4 + Math.random() * 6;
    if (progress >= 100) progress = 100;
    bar.style.width = progress + '%';
    if (progress >= 100) {
      clearInterval(barInterval);
      clearInterval(stepInterval);
      clearInterval(hexInterval);
      status.textContent = 'Access granted ✓';
      status.style.color = '#22c55e';
      setTimeout(() => {
        loader.classList.add('hidden');
        setTimeout(() => loader.remove(), 600);
      }, 350);
    }
  }, 90);
})();

/* =====================================================
   FAKE HACKING PROGRESS OVERLAY
===================================================== */
let hackProgressActive = false;
function showHackProgress(toolName, callback) {
  const overlay = document.getElementById('hackProgressOverlay');
  const title = document.getElementById('hackProgressTitle');
  const lines = document.getElementById('hackProgressLines');
  const bar = document.getElementById('hackProgressBar');
  const percent = document.getElementById('hackProgressPercent');
  if (!overlay) { callback(); return; }

  hackProgressActive = true;
  lines.innerHTML = '';
  bar.style.width = '0%';
  percent.textContent = '0%';
  title.textContent = 'ACCESSING: ' + (toolName || 'TOOL').toUpperCase();
  overlay.classList.add('open');

  const fakeLines = [
    { t: '> Initializing secure breach...', c: '' },
    { t: '> Bypassing firewall...', c: '' },
    { t: '> Firewall bypassed ✓', c: 'ok' },
    { t: '> Injecting payload...', c: '' },
    { t: '> Decrypting secure tunnel...', c: '' },
    { t: '> Tunnel established ✓', c: 'ok' },
    { t: '> Fetching tool data...', c: '' },
    { t: '> Access granted ✓', c: 'ok' }
  ];

  let lineIdx = 0;
  let progress = 0;

  const lineTimer = setInterval(() => {
    if (lineIdx < fakeLines.length) {
      const d = document.createElement('div');
      d.textContent = fakeLines[lineIdx].t;
      if (fakeLines[lineIdx].c) d.className = fakeLines[lineIdx].c;
      lines.appendChild(d);
      if (lineIdx % 2 === 0) playHackBeep();
      lineIdx++;
    }
  }, 180);

  const barTimer = setInterval(() => {
    progress += 8 + Math.random() * 10;
    if (progress >= 100) progress = 100;
    bar.style.width = progress + '%';
    percent.textContent = Math.floor(progress) + '%';
    if (progress >= 100) {
      clearInterval(barTimer);
      clearInterval(lineTimer);
      playSuccessChime();
      setTimeout(() => {
        overlay.classList.remove('open');
        hackProgressActive = false;
        callback();
      }, 450);
    }
  }, 130);
}

/* =====================================================
   TOAST
===================================================== */
function showToast(msg, type='info', ms=2400) {
  const c = document.getElementById('toastContainer');
  const t = document.createElement('div');
  t.className = 'toast ' + type;
  const icon = type === 'success' ? 'fa-circle-check' : type === 'error' ? 'fa-circle-xmark' : type === 'warn' ? 'fa-triangle-exclamation' : 'fa-circle-info';
  t.innerHTML = `<i class="fa-solid ${icon}"></i><span>${msg}</span>`;
  c.appendChild(t);
  setTimeout(() => { t.style.opacity = '0'; t.style.transform = 'translateY(-10px)'; setTimeout(() => t.remove(), 250); }, ms);
}

/* =====================================================
   THEME SYSTEM
===================================================== */
let currentTheme = 0;
let autoTheme = false;
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');

function applyAutoTheme() {
  if (!autoTheme) return;
  currentTheme = prefersDark.matches ? 1 : 0;
  document.body.setAttribute('data-theme', currentTheme);
}
try {
  const savedTheme = localStorage.getItem('sf_theme');
  const savedAuto = localStorage.getItem('sf_auto_theme');
  if (savedTheme !== null) { currentTheme = parseInt(savedTheme); document.body.setAttribute('data-theme', currentTheme); }
  if (savedAuto === '1') { autoTheme = true; applyAutoTheme(); }
} catch(e) {}
prefersDark.addEventListener && prefersDark.addEventListener('change', applyAutoTheme);

document.getElementById('themeToggleBtn').addEventListener('click', () => {
  autoTheme = false; localStorage.setItem('sf_auto_theme', '0');
  currentTheme = (currentTheme + 1) % 5;
  document.body.setAttribute('data-theme', currentTheme);
  localStorage.setItem('sf_theme', currentTheme);
  showToast('Theme changed', 'success', 1400);
});
let themeHoldTimer = null;
const themeBtn = document.getElementById('themeToggleBtn');
themeBtn.addEventListener('touchstart', () => {
  themeHoldTimer = setTimeout(() => {
    autoTheme = true; localStorage.setItem('sf_auto_theme', '1');
    applyAutoTheme(); showToast('Auto theme mode ON', 'success', 1500);
  }, 700);
}, { passive: true });
themeBtn.addEventListener('touchend', () => clearTimeout(themeHoldTimer));
themeBtn.addEventListener('mousedown', () => {
  themeHoldTimer = setTimeout(() => {
    autoTheme = true; localStorage.setItem('sf_auto_theme', '1');
    applyAutoTheme(); showToast('Auto theme mode ON', 'success', 1500);
  }, 700);
});
themeBtn.addEventListener('mouseup', () => clearTimeout(themeHoldTimer));
themeBtn.addEventListener('mouseleave', () => clearTimeout(themeHoldTimer));

/* =====================================================
   SIDE MENU
===================================================== */
const sideMenu = document.getElementById('sideMenu');
const menuOverlay = document.getElementById('menuOverlay');
document.getElementById('openMenuBtn').addEventListener('click', () => {
  sideMenu.classList.add('open'); menuOverlay.classList.add('open');
});
function closeSideMenu() {
  sideMenu.classList.remove('open'); menuOverlay.classList.remove('open');
}
document.getElementById('closeMenuBtn').addEventListener('click', closeSideMenu);
menuOverlay.addEventListener('click', closeSideMenu);

function switchTab(tab) {
  document.querySelectorAll('.page-section').forEach(p => p.classList.remove('active'));
  document.getElementById('page-' + tab).classList.add('active');
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById('nav-' + tab).classList.add('active');
}

function openMenuForm(type) {
  closeSideMenu();
  const modal = document.getElementById('menuFormModal');
  const overlay = document.getElementById('menuFormOverlay');
  const content = document.getElementById('menuFormContent');

  if (type === 'status') {
    content.innerHTML = `
      <div class="card-close-btn" onclick="closeMenuForm()"><i class="fa-solid fa-xmark"></i></div>
      <h3>System Status</h3><span class="sub-tag">LIVE INFRASTRUCTURE</span>
      <div class="status-row"><span>NODE 01 - ONLINE<br><small style="font-weight:400;color:var(--text-muted);">Kali Linux Auth</small></span><span class="op-badge">OPERATIONAL</span></div>
      <div class="status-row"><span>Cloud DB</span><span class="op-badge">OPERATIONAL</span></div>
      <div class="status-row" style="margin-bottom:0;"><span>Tools Hosting</span><span class="op-badge">OPERATIONAL</span></div>
    `;
  } else if (type === 'contact') {
    content.innerHTML = `
      <div class="card-close-btn" onclick="closeMenuForm()"><i class="fa-solid fa-xmark"></i></div>
      <h3>Contact Admin</h3><span class="sub-tag">WHATSAPP SUPPORT</span>
      <p style="font-size:12.5px;color:var(--text-sub);text-align:center;margin-bottom:14px;">Directly connect with ShadowForge Admin on WhatsApp for support, feedback or queries.</p>
      <a href="https://wa.me/923000000000" target="_blank" style="text-decoration:none;">
        <button class="form-btn" style="background:linear-gradient(135deg,#16a34a,#15803d);">
          <i class="fa-brands fa-whatsapp"></i> Chat on WhatsApp
        </button>
      </a>
    `;
  } else if (type === 'admin') {
    switchTab('admin'); closeMenuForm(); return;
  }
  overlay.classList.add('open'); modal.style.display = 'flex';
}
function closeMenuForm() {
  document.getElementById('menuFormOverlay').classList.remove('open');
  document.getElementById('menuFormModal').style.display = 'none';
}

/* =====================================================
   DEV STUDIO
===================================================== */
function openDevStudio() { closeSideMenu(); document.getElementById('devStudio').classList.add('open'); }
function closeDevStudio() { document.getElementById('devStudio').classList.remove('open'); }
function runLivePreview() {
  const html = document.getElementById('codeHTML').value;
  const css = document.getElementById('codeCSS').value;
  const js = document.getElementById('codeJS').value;
  const frame = document.getElementById('previewFrame');
  const doc = frame.contentDocument || frame.contentWindow.document;
  doc.open();
  doc.write(`<!DOCTYPE html><html><head><style>${css}</style></head><body>${html.replace(/<!DOCTYPE html>|<html>|<\/html>|<head>|<\/head>|<body>|<\/body>/gi, '')}<script>${js}<\/script></body></html>`);
  doc.close();
  document.getElementById('livePreviewOverlay').classList.add('open');
}
function closeLivePreview() { document.getElementById('livePreviewOverlay').classList.remove('open'); }

/* =====================================================
   SYSTEM INFO
===================================================== */
function updateLiveUsers() {
  const el = document.getElementById('liveUserCount');
  if (el) el.innerText = Math.floor(Math.random() * 4500) + 300;
}
updateLiveUsers(); setInterval(updateLiveUsers, 16000);

function updateDeviceInfo() {
  const deviceEl = document.getElementById('deviceModel');
  if (!deviceEl) return;
  let device = navigator.userAgent;
  const match = device.match(/Android\s[\d.]+;\s([^;)]+)/);
  if (match && match[1]) device = match[1].trim();
  deviceEl.innerText = device.slice(0, 42);
}
updateDeviceInfo();

function updateBattery() {
  const batEl = document.getElementById('batteryLevel');
  if (!batEl) return;
  if (navigator.getBattery) {
    navigator.getBattery().then(battery => {
      const setBat = () => batEl.innerText = Math.round(battery.level * 100) + '%';
      setBat();
      battery.addEventListener('levelchange', setBat);
    });
  } else batEl.innerText = '46%';
}
updateBattery();

function getUserDevice() {
  const ua = navigator.userAgent;
  const m = ua.match(/Android\s[\d.]+;\s([^;)]+)/);
  return m && m[1] ? m[1].trim() : ua.slice(0, 50);
}
async function getUserIP() {
  try { const res = await fetch('https://api.ipify.org?format=json'); const data = await res.json(); return data.ip; }
  catch (e) { return 'unknown'; }
}

/* =====================================================
   MID 3D CARD
===================================================== */
const cardData = {
  Security: { icon:'fa-shield-halved', title:'Security Ops', tag:'KALI LINUX · PARROT OS', desc:'ShadowForge Security Division is built on advanced offensive-security principles used by elite red teams globally.' },
  Developer: { icon:'fa-code', title:'Developer Tools', tag:'AHSAN × NOVA', desc:'Ahsan and Nova are the core architects of ShadowForge. Active since 2015, they are full-stack developers and elite hackers.' },
  Utilities: { icon:'fa-sliders', title:'Utility Arsenal', tag:'12 BUILT-IN TOOLS', desc:'Essential daily-driver tools. Go to the Tools Tab to access them.' },
  More: { icon:'fa-cloud', title:'More Tools', tag:'LIVE CLOUD SYNC', desc:'This section is directly synced with our secure encrypted cloud database.' }
};
function showMidCard(key) {
  const d = cardData[key]; if (!d) return;
  document.querySelectorAll('.tool-card').forEach(c => c.classList.remove('active-card'));
  const ac = document.getElementById('card-' + key); if (ac) ac.classList.add('active-card');
  document.getElementById('midCardIcon').innerHTML = `<i class="fa-solid ${d.icon}"></i>`;
  document.getElementById('midCardTitle').innerText = d.title;
  document.getElementById('midCardTag').innerText = d.tag;
  document.getElementById('midCardDesc').innerText = d.desc;
  const container = document.getElementById('mid3DContainer');
  container.style.display = 'block';
  const card = container.querySelector('.info-3d-card');
  card.style.animation = 'none'; card.offsetHeight;
  card.style.animation = 'pop3D 0.32s cubic-bezier(0.22,1,0.36,1)';
}
function closeMidCard() {
  document.getElementById('mid3DContainer').style.display = 'none';
  document.querySelectorAll('.tool-card').forEach(c => c.classList.remove('active-card'));
}

/* =====================================================
   FAVORITES / RECENT
===================================================== */
function getRecent() { try { return JSON.parse(localStorage.getItem('sf_recent') || '[]'); } catch(e) { return []; } }
function saveRecent(id) {
  let r = getRecent(); r = r.filter(x => x !== id); r.unshift(id); r = r.slice(0, 20);
  localStorage.setItem('sf_recent', JSON.stringify(r));
}
function getFavs() { try { return JSON.parse(localStorage.getItem('sf_favs') || '[]'); } catch(e) { return []; } }
function isFav(id) { return getFavs().includes(id); }
function toggleFav(id) {
  let f = getFavs();
  if (f.includes(id)) { f = f.filter(x => x !== id); showToast('Removed from favorites', 'info', 1500); }
  else { f.push(id); showToast('Added to favorites ⭐', 'success', 1500); }
  localStorage.setItem('sf_favs', JSON.stringify(f));
  renderToolsTab(); renderHomeSearch(); updateQuickRow();
}
function updateQuickRow() {
  const row = document.getElementById('quickRow');
  if (!row) return;
  if (getRecent().length > 0 || getFavs().length > 0) row.style.display = 'flex';
  else row.style.display = 'none';
}

function openQuickSheet(type) {
  const ids = type === 'recent' ? getRecent() : getFavs();
  const tools = ids.map(id => allTools.find(t => t.id === id)).filter(Boolean);
  const overlay = document.getElementById('actionSheetOverlay');
  const sheet = document.getElementById('actionSheet');
  const title = document.getElementById('sheetTitle');
  const items = document.getElementById('sheetItems');
  title.textContent = type === 'recent' ? '🕒 Recent Tools' : '⭐ Favorite Tools';
  if (tools.length === 0) {
    items.innerHTML = `<div style="text-align:center;padding:20px;color:var(--text-muted);font-size:12.5px;">No tools yet</div>`;
  } else {
    items.innerHTML = tools.map(t => `
      <div class="sheet-item" onclick="closeActionSheet();handleToolClick(allTools.find(x=>x.id==='${t.id}'))">
        <i class="fa-solid fa-toolbox"></i><span>${t.name || 'Unnamed'}</span>
      </div>`).join('');
  }
  overlay.classList.add('open'); sheet.classList.add('open');
}
function closeActionSheet() {
  document.getElementById('actionSheetOverlay').classList.remove('open');
  document.getElementById('actionSheet').classList.remove('open');
}

/* =====================================================
   TOOL TARGET EXTRACTION
===================================================== */
function extractToolTarget(tool) {
  if (!tool) return '';
  const candidateKeys = [
    'link','url','toolLink','toollink','src','iframe','code','html',
    'path','file','app','apk','href','target','web','webLink','endpoint',
    'data','content','value','tool_url','toolUrl','tool_link','site','page'
  ];
  for (const k of candidateKeys) {
    const v = tool[k];
    if (typeof v === 'string' && v.trim() !== '') return v.trim();
  }
  for (const key of Object.keys(tool)) {
    const v = tool[key];
    if (typeof v === 'string' && v.trim().length > 4) {
      const s = v.trim();
      if (/^https?:\/\//i.test(s) || /^www\./i.test(s) || /<\w+[\s>]/i.test(s) || /\.(html?|php|js)(\?|$)/i.test(s)) return s;
    }
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      for (const k2 of Object.keys(v)) {
        const v2 = v[k2];
        if (typeof v2 === 'string' && v2.trim().length > 4) {
          const s = v2.trim();
          if (/^https?:\/\//i.test(s) || /^www\./i.test(s) || /<\w+[\s>]/i.test(s)) return s;
        }
      }
    }
  }
  return '';
}
function isHtmlContent(str) { return /<\s*(!doctype|html|head|body|div|script|style|iframe|h1|p|button|form|svg|canvas)/i.test(str); }

/* =====================================================
   TOOLS DATA & RENDERING
===================================================== */
let allTools = [];
let toolsLoaded = false;
let currentCategory = 'All';
let toolsSearchQuery = '';
let homeSearchQuery = '';

function renderCategoryTabs() {
  const box = document.getElementById('catTabs');
  if (!box) return;
  const cats = new Set();
  allTools.forEach(t => { if (t.category) cats.add(t.category); });
  const catArr = ['All', ...Array.from(cats)];
  if (currentCategory !== 'All' && !catArr.includes(currentCategory)) currentCategory = 'All';
  box.innerHTML = catArr.map(c => `<div class="cat-tab ${c===currentCategory?'active':''}" onclick="setCategory('${c.replace(/'/g,"\\'")}')">${c}</div>`).join('');
}
function setCategory(cat) {
  currentCategory = cat;
  renderCategoryTabs();
  renderToolsTab();
}

function filterTools(list, query, category) {
  let r = list;
  if (category && category !== 'All') r = r.filter(t => (t.category || 'More') === category);
  if (query && query.trim()) {
    const q = query.trim().toLowerCase();
    r = r.filter(t =>
      (t.name && t.name.toLowerCase().includes(q)) ||
      (t.description && t.description.toLowerCase().includes(q)) ||
      (t.category && t.category.toLowerCase().includes(q))
    );
  }
  return r;
}

function renderSkeleton(gridId, count=6) {
  const grid = document.getElementById(gridId);
  if (!grid) return;
  grid.innerHTML = Array.from({length:count}).map(() => `
    <div class="skeleton-card">
      <div style="display:flex;gap:10px;align-items:center;">
        <div class="skeleton-img"></div>
        <div style="flex:1;">
          <div class="skeleton-line" style="width:80%;margin-bottom:6px;"></div>
          <div class="skeleton-line" style="width:45%;"></div>
        </div>
      </div>
      <div class="skeleton-line" style="width:95%;"></div>
      <div class="skeleton-line" style="width:70%;"></div>
    </div>
  `).join('');
}

function buildToolCard(tool) {
  const card = document.createElement('div');
  card.className = 'tool-full-card' + (tool.locked ? ' locked' : '');
  card.dataset.toolId = tool.id;

  const imgHtml = tool.image
    ? `<img src="${tool.image}" alt="${tool.name}" onerror="this.style.display='none';this.parentNode.innerHTML='<i class=\\'fa-solid fa-toolbox\\'></i>';" />`
    : `<i class="fa-solid fa-toolbox"></i>`;

  const favOn = isFav(tool.id);

  card.innerHTML = `
    ${tool.locked ? '<span class="vip-badge">VIP</span>' : ''}
    <div class="fav-star ${favOn?'on':''}" data-fav="${tool.id}"><i class="fa-${favOn?'solid':'regular'} fa-star"></i></div>
    <div class="tool-full-top">
      <div class="tool-full-img">${imgHtml}</div>
      <div style="min-width:0;flex:1;">
        <div class="tool-full-title">${tool.name || 'Unnamed'}</div>
        <span class="tool-full-cat">${tool.category || 'General'}</span>
      </div>
    </div>
    <div class="tool-full-desc">${tool.description || 'No description available.'}</div>
    ${tool.locked ? `<div class="lock-overlay"><i class="fa-solid fa-lock"></i></div>` : ''}
  `;

  card.querySelector('.fav-star').addEventListener('click', e => {
    e.stopPropagation();
    toggleFav(tool.id);
  });

  let pressTimer = null;
  let longPressed = false;

  const startPress = (e) => {
    longPressed = false;
    card.classList.add('pressing');
    const rect = card.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const ripple = document.createElement('span');
    ripple.className = 'ripple';
    const size = Math.max(rect.width, rect.height) * 1.2;
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = (clientX - rect.left - size/2) + 'px';
    ripple.style.top = (clientY - rect.top - size/2) + 'px';
    card.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);

    pressTimer = setTimeout(() => {
      longPressed = true;
      card.classList.remove('pressing');
      openToolActionSheet(tool);
    }, 600);
  };
  const endPress = () => {
    card.classList.remove('pressing');
    if (pressTimer) { clearTimeout(pressTimer); pressTimer = null; }
  };

  card.addEventListener('pointerdown', startPress);
  card.addEventListener('pointerup', endPress);
  card.addEventListener('pointercancel', endPress);
  card.addEventListener('pointerleave', endPress);

  card.addEventListener('click', (e) => {
    if (longPressed) { longPressed = false; return; }
    if (e.target.closest('.fav-star')) return;
    handleToolClick(tool);
  });

  return card;
}

function openToolActionSheet(tool) {
  const overlay = document.getElementById('actionSheetOverlay');
  const sheet = document.getElementById('actionSheet');
  const title = document.getElementById('sheetTitle');
  const items = document.getElementById('sheetItems');
  const fav = isFav(tool.id);
  title.textContent = tool.name || 'Tool';
  items.innerHTML = `
    <div class="sheet-item" onclick="shareTool('${tool.id}')"><i class="fa-solid fa-share-nodes"></i><span>Share Tool</span></div>
    <div class="sheet-item" onclick="copyToolLink('${tool.id}')"><i class="fa-solid fa-copy"></i><span>Copy Link</span></div>
    <div class="sheet-item" onclick="toggleFav('${tool.id}');closeActionSheet();"><i class="fa-${fav?'solid':'regular'} fa-star"></i><span>${fav?'Remove Favorite':'Add to Favorites'}</span></div>
    <div class="sheet-item danger" onclick="closeActionSheet()"><i class="fa-solid fa-xmark"></i><span>Cancel</span></div>
  `;
  overlay.classList.add('open'); sheet.classList.add('open');
}

async function shareTool(id) {
  const tool = allTools.find(t => t.id === id); if (!tool) return;
  const target = extractToolTarget(tool);
  const shareData = { title: tool.name || 'ShadowForge Tool', text: `${tool.name || 'Tool'} — via ShadowForge`, url: target || window.location.href };
  closeActionSheet();
  try {
    if (navigator.share) {
      await navigator.share(shareData);
      showToast('Shared successfully', 'success', 1500);
    } else {
      await navigator.clipboard.writeText(shareData.url);
      showToast('Link copied to clipboard', 'success', 1800);
    }
  } catch(e) {
    if (e.name !== 'AbortError') {
      try { await navigator.clipboard.writeText(shareData.url); showToast('Link copied', 'success', 1500); }
      catch(e2) { showToast('Unable to share', 'error', 1800); }
    }
  }
}
async function copyToolLink(id) {
  const tool = allTools.find(t => t.id === id); if (!tool) return;
  const target = extractToolTarget(tool);
  closeActionSheet();
  try {
    await navigator.clipboard.writeText(target || window.location.href);
    showToast('Link copied!', 'success', 1500);
  } catch(e) {
    const ta = document.createElement('textarea');
    ta.value = target || window.location.href; document.body.appendChild(ta);
    ta.select(); document.execCommand('copy'); ta.remove();
    showToast('Link copied!', 'success', 1500);
  }
}

function renderToolsTab() {
  const allGrid = document.getElementById('allToolsGrid');
  if (!allGrid) return;

  if (!toolsLoaded) { renderSkeleton('allToolsGrid', 6); return; }

  const filtered = filterTools(allTools, toolsSearchQuery, currentCategory);

  if (filtered.length === 0) {
    allGrid.innerHTML = `<div class="inner-box" style="grid-column:1/-1;"><i class="fa-solid fa-cubes-stacked"></i><h3>${toolsSearchQuery ? 'No Results' : 'No Tools Added Yet'}</h3><p>${toolsSearchQuery ? 'Try a different search term.' : 'Abhi Tools tab mein koi tool add nahi kiya gaya hai.'}</p></div>`;
    return;
  }

  allGrid.innerHTML = '';
  filtered.forEach(tool => allGrid.appendChild(buildToolCard(tool)));
}

function renderHomeSearch() {
  const resultsBox = document.getElementById('homeSearchResults');
  const grid = document.getElementById('homeSearchGrid');
  const countEl = document.getElementById('homeSearchCount');
  const q = homeSearchQuery.trim();
  const mainGrid = document.querySelector('#page-home .tools-grid');
  const sectionTitle = document.querySelector('#page-home .section-title');
  const heroWrap = document.querySelector('.hero-banner-wrapper');

  if (!q) {
    resultsBox.style.display = 'none';
    mainGrid.style.display = 'grid';
    sectionTitle.style.display = 'flex';
    heroWrap.style.display = 'block';
    return;
  }

  resultsBox.style.display = 'block';
  mainGrid.style.display = 'none';
  sectionTitle.style.display = 'none';
  heroWrap.style.display = 'none';

  const filtered = filterTools(allTools, q, 'All');
  countEl.textContent = `${filtered.length} found`;
  grid.innerHTML = '';
  if (filtered.length === 0) {
    grid.innerHTML = `<div class="inner-box" style="grid-column:1/-1;"><i class="fa-solid fa-magnifying-glass"></i><h3>No Results</h3><p>Try another keyword.</p></div>`;
  } else {
    filtered.forEach(tool => grid.appendChild(buildToolCard(tool)));
  }
}

/* =====================================================
   TOOL CLICK HANDLER
===================================================== */
async function handleToolClick(tool) {
  if (!tool) return;
  if (tool.locked) { openVIPPopup(); showToast('VIP Locked Tool 🔒', 'warn', 2000); return; }
  saveRecent(tool.id);
  updateQuickRow();
  await logToolUsage(tool);

  const target = extractToolTarget(tool);
  if (!target) {
    const keys = Object.keys(tool).filter(k => k !== 'id').join(', ');
    openMenuForm('debug');
    const content = document.getElementById('menuFormContent');
    content.innerHTML = `
      <div class="card-close-btn" onclick="closeMenuForm()"><i class="fa-solid fa-xmark"></i></div>
      <h3 style="color:#f59e0b;">⚠️ Link Missing</h3>
      <span class="sub-tag">DEBUG INFO</span>
      <p style="font-size:12.5px;color:var(--text-sub);text-align:center;margin-bottom:10px;">
        <strong>${tool.name || 'Tool'}</strong> ka Firestore document mein koi valid link/code nahi mila.
      </p>
      <div style="background:var(--bg-card);border:1px dashed var(--border-soft);border-radius:10px;padding:10px;font-size:11px;color:var(--text-sub);word-break:break-word;">
        <strong>Available fields:</strong> ${keys || 'none'}<br><br>
        <strong>Raw data:</strong><br>${JSON.stringify(tool, null, 2).slice(0, 600)}
      </div>
    `;
    showToast('Tool link missing', 'error', 2000);
    return;
  }

  showHackProgress(tool.name || 'Tool', () => {
    openToolViewer(tool, target);
  });
}

function openToolViewer(tool, target) {
  const overlay = document.getElementById('toolViewerOverlay');
  const frame = document.getElementById('toolViewerFrame');
  const titleEl = document.getElementById('toolViewerTitle');
  const loader = document.getElementById('viewerLoader');

  titleEl.textContent = tool.name || 'Tool';
  loader.classList.remove('hidden');

  frame.removeAttribute('srcdoc');
  frame.src = 'about:blank';

  setTimeout(() => {
    if (isHtmlContent(target)) {
      frame.srcdoc = target;
    } else {
      let url = target;
      if (/^www\./i.test(url)) url = 'https://' + url;
      frame.src = url;
    }
  }, 80);

  frame.onload = () => { setTimeout(() => loader.classList.add('hidden'), 350); };
  setTimeout(() => loader.classList.add('hidden'), 5000);

  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeToolViewer() {
  const overlay = document.getElementById('toolViewerOverlay');
  const frame = document.getElementById('toolViewerFrame');
  overlay.classList.remove('open');
  frame.removeAttribute('srcdoc');
  frame.src = 'about:blank';
  document.body.style.overflow = '';
}

function openVIPPopup() {
  const modal = document.getElementById('menuFormModal');
  const overlay = document.getElementById('menuFormOverlay');
  const content = document.getElementById('menuFormContent');
  content.innerHTML = `
    <div class="card-close-btn" onclick="closeMenuForm()"><i class="fa-solid fa-xmark"></i></div>
    <h3 style="color:#f59e0b;">🔒 VIP LOCKED TOOL</h3>
    <span class="sub-tag">PREMIUM ACCESS ONLY</span>
    <p style="font-size:13px;color:var(--text-sub);text-align:center;margin-bottom:16px;">This tool is locked for VIP members only. Contact Admin on WhatsApp to unlock VIP access.</p>
    <a href="https://wa.me/923000000000" target="_blank" style="text-decoration:none;">
      <button class="form-btn" style="background:linear-gradient(135deg,#f59e0b,#d97706);">
        <i class="fa-brands fa-whatsapp"></i> Contact Admin on WhatsApp
      </button>
    </a>
  `;
  overlay.classList.add('open'); modal.style.display = 'flex';
}

async function logToolUsage(tool) {
  try {
    await db.collection('toolUsage').add({
      toolId: tool.id || 'unknown',
      toolName: tool.name || 'Unknown',
      time: firebase.firestore.FieldValue.serverTimestamp()
    });
  } catch (e) {}
}

/* =====================================================
   FIRESTORE TOOLS LISTENER
===================================================== */
db.collection('tools').onSnapshot(snap => {
  allTools = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  toolsLoaded = true;
  renderCategoryTabs();
  renderToolsTab();
  renderHomeSearch();
  updateQuickRow();
}, err => {
  toolsLoaded = true;
  showToast('Failed to load tools', 'error', 2400);
  renderToolsTab();
});

renderSkeleton('allToolsGrid', 6);

/* =====================================================
   SEARCH
===================================================== */
const toolsSearchBox = document.getElementById('toolsSearchBox');
const toolsSearchClear = document.getElementById('toolsSearchClear');
toolsSearchBox.addEventListener('input', e => {
  toolsSearchQuery = e.target.value;
  toolsSearchClear.style.display = toolsSearchQuery ? 'block' : 'none';
  renderToolsTab();
});
toolsSearchClear.addEventListener('click', () => {
  toolsSearchBox.value = ''; toolsSearchQuery = '';
  toolsSearchClear.style.display = 'none';
  renderToolsTab();
});

const homeSearchBox = document.getElementById('homeSearchBox');
const homeSearchClear = document.getElementById('homeSearchClear');
homeSearchBox.addEventListener('input', e => {
  homeSearchQuery = e.target.value;
  homeSearchClear.style.display = homeSearchQuery ? 'block' : 'none';
  renderHomeSearch();
});
homeSearchClear.addEventListener('click', () => {
  homeSearchBox.value = ''; homeSearchQuery = '';
  homeSearchClear.style.display = 'none';
  renderHomeSearch();
});

/* =====================================================
   PULL TO REFRESH
===================================================== */
const ptrIndicator = document.getElementById('ptrIndicator');
let ptrStartY = 0, ptrPulling = false, ptrDistance = 0;
const PTR_THRESHOLD = 70;

document.addEventListener('touchstart', e => {
  if (window.scrollY === 0) {
    ptrStartY = e.touches[0].clientY;
    ptrPulling = true;
  } else { ptrPulling = false; }
}, { passive: true });

document.addEventListener('touchmove', e => {
  if (!ptrPulling) return;
  ptrDistance = e.touches[0].clientY - ptrStartY;
  if (ptrDistance > 10) {
    ptrIndicator.classList.add('visible');
    const y = Math.min(ptrDistance * 0.5, 60);
    ptrIndicator.style.transform = `translate(-50%, ${y - 50}px)`;
  }
}, { passive: true });

document.addEventListener('touchend', async () => {
  if (!ptrPulling) return;
  ptrPulling = false;
  ptrIndicator.style.transform = '';
  if (ptrDistance > PTR_THRESHOLD) {
    ptrIndicator.classList.add('spin');
    try {
      const snap = await db.collection('tools').get();
      allTools = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      renderCategoryTabs(); renderToolsTab(); renderHomeSearch(); updateQuickRow();
      showToast('Tools refreshed ✓', 'success', 1600);
    } catch(e) { showToast('Refresh failed', 'error', 1800); }
    setTimeout(() => { ptrIndicator.classList.remove('spin'); ptrIndicator.classList.remove('visible'); }, 400);
  } else {
    ptrIndicator.classList.remove('visible');
  }
  ptrDistance = 0;
});

/* =====================================================
   VISITOR LOG
===================================================== */
async function logVisitor() {
  try {
    const ip = await getUserIP();
    await db.collection('visitorLogs').add({
      ip, device: getUserDevice(), time: firebase.firestore.FieldValue.serverTimestamp()
    });
  } catch (e) {}
}
logVisitor();

/* =====================================================
   ADMIN
===================================================== */
let currentAdmin = null;
auth.onAuthStateChanged(async user => {
  if (user) {
    const d = await db.collection('admins').doc(user.uid).get();
    if (d.exists && d.data().active === true) {
      currentAdmin = user;
      document.getElementById('adminLoginBox').style.display = 'none';
      document.getElementById('adminDashboard').style.display = 'block';
      showAdminTab('add');
    } else {
      currentAdmin = null;
      document.getElementById('adminLoginBox').style.display = 'block';
      document.getElementById('adminDashboard').style.display = 'none';
    }
  } else {
    currentAdmin = null;
    document.getElementById('adminLoginBox').style.display = 'block';
    document.getElementById('adminDashboard').style.display = 'none';
  }
});

async function adminLogin() {
  const email = document.getElementById('adminEmail').value.trim();
  const pass = document.getElementById('adminPassword').value.trim();
  if (!email || !pass) return showToast('Enter email and password', 'warn', 2000);
  try {
    const cred = await auth.signInWithEmailAndPassword(email, pass);
    const d = await db.collection('admins').doc(cred.user.uid).get();
    if (!d.exists || d.data().active !== true) {
      await auth.signOut();
      showToast('You are not an active admin.', 'error', 2400);
    } else {
      showToast('Welcome Admin ✓', 'success', 1600);
    }
  } catch (err) { showToast('Login failed: ' + err.message, 'error', 2600); }
}
async function adminLogout() { await auth.signOut(); currentAdmin = null; showToast('Logged out', 'info', 1400); }

function showAdminTab(tab, el) {
  document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
  if (el) el.classList.add('active');
  else {
    const tabs = Array.from(document.querySelectorAll('.admin-tab'));
    const match = tabs.find(t => (t.getAttribute('onclick') || '').includes("'" + tab + "'"));
    if (match) match.classList.add('active');
    else if (tabs[0]) tabs[0].classList.add('active');
  }
  const content = document.getElementById('adminTabContent');

  if (tab === 'add') {
    content.innerHTML = `
      <div class="admin-content"><h4>➕ Add New Tool</h4>
        <input class="form-input" id="toolName" placeholder="Tool Name" />
        <input class="form-input" id="toolImg" placeholder="Tool Image URL" />
        <input class="form-input" id="toolDesc" placeholder="Tool Description" />
        <input class="form-input" id="toolCat" placeholder="Category (Security / Developer / Utilities / More)" />
        <input class="form-input" id="toolLink" placeholder="Web Tool Link URL or HTML Code" />
        <button class="form-btn" onclick="publishTool()">Publish Tool</button>
      </div>`;
  } else if (tab === 'edit') {
    content.innerHTML = `<div class="admin-content"><h4>✏️ Edit Tools</h4><div id="editToolsList"></div></div>`;
    renderEditList();
  } else if (tab === 'lock') {
    content.innerHTML = `<div class="admin-content"><h4>🔒 Lock / Unlock Tools</h4><div id="lockToolsList"></div></div>`;
    renderLockList();
  } else if (tab === 'delete') {
    content.innerHTML = `<div class="admin-content"><h4>🗑️ Delete Tools</h4><div id="deleteToolsList"></div></div>`;
    renderDeleteList();
  } else if (tab === 'banip') {
    content.innerHTML = `<div class="admin-content"><h4>🚫 Banned IPs</h4><div id="bannedList"></div></div>`;
    renderBannedList();
  } else if (tab === 'liveuser') {
    content.innerHTML = `<div class="admin-content"><h4>👥 Live Users</h4><div id="liveUserList"></div></div>`;
    renderLiveUsers();
  } else if (tab === 'analytics') {
    content.innerHTML = `<div class="admin-content"><h4>📊 Analytics</h4><div id="analyticsBox"></div></div>`;
    renderAnalytics();
  } else if (tab === 'maintenance') {
    content.innerHTML = `
      <div class="admin-content"><h4>🛠️ Maintenance Mode</h4>
        <textarea class="form-input" id="maintenanceMsg" rows="4">Backend servers and tools are being upgraded for better performance and security. Please check back shortly.</textarea>
        <button class="form-btn" style="background:#f59e0b; margin-bottom:8px;" onclick="enableMaintenance()">Enable Maintenance</button>
        <button class="form-btn" style="background:#16a34a;" onclick="disableMaintenance()">Disable Maintenance</button>
      </div>`;
  } else if (tab === 'announce') {
    content.innerHTML = `
      <div class="admin-content"><h4>📢 Send Announcement</h4>
        <input class="form-input" id="annTitle" placeholder="Title (e.g. New Tool Added!)" />
        <textarea class="form-input" id="annBody" rows="4" placeholder="Write announcement message..."></textarea>
        <button class="form-btn" onclick="publishAnnouncement()">Send to All Users</button>
      </div>
      <div class="admin-content"><h4>🗂️ Sent Announcements</h4><div id="annList"></div></div>`;
    renderAnnouncementList();
  }
}

async function publishTool() {
  const name = document.getElementById('toolName').value.trim();
  const img = document.getElementById('toolImg').value.trim();
  const desc = document.getElementById('toolDesc').value.trim();
  const cat = document.getElementById('toolCat').value.trim();
  const link = document.getElementById('toolLink').value.trim();
  if (!name || !link) return showToast('Name and Link/Code required', 'warn', 2000);
  try {
    await db.collection('tools').add({
      name, image: img, description: desc, category: cat || 'More',
      link, locked: false, createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });
    showToast('Tool Published! 🎉', 'success', 2000);
    ['toolName','toolImg','toolDesc','toolCat','toolLink'].forEach(id => document.getElementById(id).value = '');
  } catch (e) { showToast('Error: ' + e.message, 'error', 2200); }
}

function renderEditList() {
  const box = document.getElementById('editToolsList'); if (!box) return;
  box.innerHTML = allTools.map(t => `<div class="admin-list-item"><span>${t.name}</span><button class="small-btn" onclick="editToolPrompt('${t.id}')">Edit</button></div>`).join('') || '<p style="font-size:12px;">No tools found</p>';
}
async function editToolPrompt(id) {
  const t = allTools.find(x => x.id === id); if (!t) return;
  const newName = prompt('Tool Name:', t.name || '');
  const newImg = prompt('Image URL:', t.image || '');
  const newDesc = prompt('Description:', t.description || '');
  const newCat = prompt('Category:', t.category || '');
  const curTarget = extractToolTarget(t);
  const newLink = prompt('Link/Code:', curTarget || '');
  if (newName === null) return;
  await db.collection('tools').doc(id).update({ name: newName, image: newImg, description: newDesc, category: newCat, link: newLink });
  showToast('Tool updated ✓', 'success', 1800);
}

function renderLockList() {
  const box = document.getElementById('lockToolsList'); if (!box) return;
  box.innerHTML = allTools.map(t => `<div class="admin-list-item"><span>${t.name} ${t.locked ? '🔒' : ''}</span><button class="small-btn ${t.locked ? 'warn' : ''}" onclick="toggleLock('${t.id}', ${!!t.locked})">${t.locked ? 'Unlock' : 'Lock'}</button></div>`).join('') || '<p style="font-size:12px;">No tools found</p>';
}
async function toggleLock(id, cur) { await db.collection('tools').doc(id).update({ locked: !cur }); showToast(cur ? 'Unlocked' : 'Locked 🔒', 'success', 1400); }

function renderDeleteList() {
  const box = document.getElementById('deleteToolsList'); if (!box) return;
  box.innerHTML = allTools.map(t => `<div class="admin-list-item"><span>${t.name}</span><button class="small-btn danger" onclick="deleteTool('${t.id}')">Delete</button></div>`).join('') || '<p style="font-size:12px;">No tools found</p>';
}
async function deleteTool(id) { if (!confirm('Delete this tool?')) return; await db.collection('tools').doc(id).delete(); showToast('Tool deleted', 'info', 1500); }

function renderBannedList() {
  const box = document.getElementById('bannedList'); if (!box) return;
  db.collection('ipBlocks').onSnapshot(snap => {
    box.innerHTML = snap.docs.map(d => {
      const data = d.data();
      return `<div class="admin-list-item"><span>${data.ip || d.id} — ${data.device || 'Unknown Device'}</span><button class="small-btn warn" onclick="unbanIP('${d.id}')">Unban</button></div>`;
    }).join('') || '<p style="font-size:12px;">No banned IPs</p>';
  });
}
async function unbanIP(id) { await db.collection('ipBlocks').doc(id).delete(); showToast('Unbanned', 'info', 1400); }

function renderLiveUsers() {
  const box = document.getElementById('liveUserList'); if (!box) return;
  db.collection('visitorLogs').orderBy('time', 'desc').limit(50).onSnapshot(snap => {
    box.innerHTML = snap.docs.map(d => {
      const data = d.data();
      const time = data.time ? data.time.toDate().toLocaleTimeString() : '';
      return `<div class="admin-list-item"><span>${data.ip || 'IP'} — ${data.device || 'Device'} <small>${time}</small></span><button class="small-btn danger" onclick="banIP('${data.ip || ''}', '${data.device || ''}')">Ban</button></div>`;
    }).join('') || '<p style="font-size:12px;">No visitors yet</p>';
  });
}
async function banIP(ip, device) {
  if (!ip) return showToast('No IP', 'warn', 1600);
  await db.collection('ipBlocks').doc(ip.replace(/\./g, '_')).set({ ip, device, bannedAt: firebase.firestore.FieldValue.serverTimestamp() });
  showToast('IP banned!', 'success', 1600);
}

async function renderAnalytics() {
  const box = document.getElementById('analyticsBox'); if (!box) return;
  const toolsSnap = await db.collection('tools').get();
  const visitorSnap = await db.collection('visitorLogs').orderBy('time', 'desc').limit(20).get();
  const usageSnap = await db.collection('toolUsage').orderBy('time', 'desc').limit(100).get();

  const visitorRows = visitorSnap.docs.map(d => {
    const data = d.data();
    return `<div class="admin-list-item"><span>${data.ip || ''} — ${data.device || ''}</span></div>`;
  }).join('');

  const usageCount = {};
  usageSnap.docs.forEach(d => {
    const name = d.data().toolName || 'Unknown';
    usageCount[name] = (usageCount[name] || 0) + 1;
  });
  const usageRows = Object.entries(usageCount).map(([name, count]) => `<div class="admin-list-item"><span>${name}</span><strong>${count}x</strong></div>`).join('');

  box.innerHTML = `
    <div class="status-row"><span>Total Tools</span><strong>${toolsSnap.size}</strong></div>
    <h5 style="margin:10px 0 6px;font-size:13px;">Visitor Logs</h5>
    ${visitorRows || '<p style="font-size:12px;">No visitors</p>'}
    <h5 style="margin:12px 0 6px;font-size:13px;">Tools Open Logged</h5>
    ${usageRows || '<p style="font-size:12px;">No tool usage yet</p>'}
  `;
}

async function enableMaintenance() {
  const msg = document.getElementById('maintenanceMsg').value.trim() || 'System maintenance in progress.';
  await db.collection('siteConfig').doc('main').set({ maintenance: true, message: msg, updatedAt: firebase.firestore.FieldValue.serverTimestamp() }, { merge: true });
  showToast('Maintenance Enabled', 'success', 1600);
}
async function disableMaintenance() {
  await db.collection('siteConfig').doc('main').set({ maintenance: false }, { merge: true });
  showToast('Maintenance Disabled', 'success', 1600);
}

db.collection('siteConfig').doc('main').onSnapshot(doc => {
  if (doc.exists) {
    const data = doc.data();
    const bypass = new URLSearchParams(window.location.search).get('admin') === '1';
    if (data.maintenance === true && !bypass) {
      document.getElementById('maintenanceScreen').classList.add('open');
      if (data.message) document.getElementById('maintenanceMsg').innerText = data.message;
    } else {
      document.getElementById('maintenanceScreen').classList.remove('open');
    }
  }
});

(async () => {
  const ip = await getUserIP();
  const docId = ip.replace(/\./g, '_');
  db.collection('ipBlocks').doc(docId).onSnapshot(doc => {
    if (doc.exists) {
      document.body.innerHTML = `
        <div style="min-height:100vh;display:flex;align-items:center;justify-content:center;text-align:center;padding:20px;background:#0b1220;color:#f87171;font-family:sans-serif;">
          <div><h1>🚫 ACCESS BLOCKED</h1><p>Your IP (${ip}) has been banned by ShadowForge Admin.</p></div>
        </div>`;
    }
  });
})();

/* =====================================================
   NOTIFICATION SYSTEM
===================================================== */
const NOTIF_READ_KEY = 'sf_notif_read';
const NOTIF_SEEN_KEY = 'sf_notif_seen';

function getReadIds() {
  try { return JSON.parse(localStorage.getItem(NOTIF_READ_KEY) || '[]'); } catch(e) { return []; }
}
function saveReadIds(ids) {
  try { localStorage.setItem(NOTIF_READ_KEY, JSON.stringify(ids)); } catch(e) {}
}
function getSeenTime() {
  try { return parseInt(localStorage.getItem(NOTIF_SEEN_KEY) || '0'); } catch(e) { return 0; }
}
function saveSeenTime(ts) {
  try { localStorage.setItem(NOTIF_SEEN_KEY, String(ts)); } catch(e) {}
}

let currentAnnouncements = [];

db.collection('announcements').orderBy('createdAt', 'desc').limit(50).onSnapshot(snap => {
  currentAnnouncements = snap.docs.map(d => {
    const data = d.data();
    let ts = 0;
    if (data.createdAt && data.createdAt.toDate) ts = data.createdAt.toDate().getTime();
    else if (typeof data.createdAt === 'number') ts = data.createdAt;
    return { id: d.id, ...data, _ts: ts };
  });
  renderNotifList();
  updateNotifBadge();
  showNewAnnouncementToast();
}, err => {
  console.warn('Announcements listener error:', err.message);
});

function updateNotifBadge() {
  const badge = document.getElementById('notifBadge');
  if (!badge) return;
  const readIds = getReadIds();
  const unread = currentAnnouncements.filter(a => !readIds.includes(a.id)).length;
  if (unread > 0) {
    badge.classList.add('show');
    badge.textContent = unread > 9 ? '9+' : unread;
  } else {
    badge.classList.remove('show');
  }
}

function renderNotifList() {
  const list = document.getElementById('notifList');
  if (!list) return;
  const readIds = getReadIds();
  if (currentAnnouncements.length === 0) {
    list.innerHTML = `<div class="notif-empty"><i class="fa-regular fa-bell-slash"></i>No notifications yet</div>`;
    return;
  }
  list.innerHTML = currentAnnouncements.map(a => {
    const isUnread = !readIds.includes(a.id);
    const timeStr = a._ts ? new Date(a._ts).toLocaleString() : '';
    return `
      <div class="notif-item ${isUnread ? 'unread' : ''}" data-notif-id="${a.id}">
        <div class="notif-item-title">${a.title || 'Announcement'}</div>
        <div class="notif-item-body">${a.body || ''}</div>
        <div class="notif-item-time"><i class="fa-regular fa-clock"></i> ${timeStr}</div>
      </div>
    `;
  }).join('');
}

function showNewAnnouncementToast() {
  if (!currentAnnouncements.length) return;
  const newest = currentAnnouncements[0];
  const seenTime = getSeenTime();
  if (newest._ts > seenTime) {
    saveSeenTime(newest._ts);
    showAnnouncementToast(newest.title || 'Announcement', newest.body || '');
  }
}

function showAnnouncementToast(title, body) {
  const existing = document.querySelector('.notif-toast');
  if (existing) existing.remove();

  const t = document.createElement('div');
  t.className = 'notif-toast';
  t.innerHTML = `
    <i class="fa-solid fa-bullhorn"></i>
    <div style="flex:1;min-width:0;">
      <div class="nt-title">${title}</div>
      <div class="nt-body">${body}</div>
    </div>
    <button class="nt-close" onclick="this.parentElement.remove()"><i class="fa-solid fa-xmark"></i></button>
  `;
  document.body.appendChild(t);
  setTimeout(() => { if (t.parentElement) t.remove(); }, 6000);
  try { playHeavyClickSound(); } catch(e) {}
}

function openNotifPanel() {
  document.getElementById('notifPanel').classList.add('open');
  document.getElementById('notifOverlay').classList.add('open');
  const ids = currentAnnouncements.map(a => a.id);
  saveReadIds(ids);
  setTimeout(() => {
    renderNotifList();
    updateNotifBadge();
  }, 250);
}
function closeNotifPanel() {
  document.getElementById('notifPanel').classList.remove('open');
  document.getElementById('notifOverlay').classList.remove('open');
}

document.getElementById('notifBellBtn').addEventListener('click', openNotifPanel);

async function publishAnnouncement() {
  const title = document.getElementById('annTitle').value.trim();
  const body = document.getElementById('annBody').value.trim();
  if (!title || !body) return showToast('Title and message required', 'warn', 2000);
  try {
    await db.collection('announcements').add({
      title, body,
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });
    showToast('Announcement sent 📢', 'success', 2000);
    document.getElementById('annTitle').value = '';
    document.getElementById('annBody').value = '';
  } catch (e) {
    showToast('Error: ' + e.message, 'error', 2200);
  }
}

function renderAnnouncementList() {
  const box = document.getElementById('annList');
  if (!box) return;
  db.collection('announcements').orderBy('createdAt', 'desc').limit(20).onSnapshot(snap => {
    if (snap.empty) {
      box.innerHTML = '<p style="font-size:12px;">No announcements sent yet.</p>';
      return;
    }
    box.innerHTML = snap.docs.map(d => {
      const data = d.data();
      const ts = data.createdAt && data.createdAt.toDate ? data.createdAt.toDate().toLocaleString() : '';
      return `
        <div class="admin-notif-item">
          <div style="flex:1;min-width:0;">
            <strong>${data.title || 'Announcement'}</strong>
            <div style="font-size:11.5px;color:var(--text-muted);margin-top:2px;">${data.body || ''}</div>
            <div style="font-size:10px;color:var(--text-muted);margin-top:4px;">${ts}</div>
          </div>
          <button class="small-btn danger" onclick="deleteAnnouncement('${d.id}')">Del</button>
        </div>
      `;
    }).join('');
  });
}

async function deleteAnnouncement(id) {
  if (!confirm('Delete this announcement?')) return;
  await db.collection('announcements').doc(id).delete();
  showToast('Announcement deleted', 'info', 1500);
}