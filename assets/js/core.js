/* Малювайко — спільне ядро: DOM-хелпери, картинки, вибір малюнка, друк, збереження, конфеті, маршрутизація */
(function () {
  'use strict';
  const MV = (window.MV = window.MV || {});
  MV.pages = MV.pages || {};
  MV.userImages = [];
  MV.kidColors = ['#FF4F8B', '#FF8A3D', '#FFC93C', '#2FC48D', '#3DB4FF', '#8B5CF6'];
  MV.svgNS = 'http://www.w3.org/2000/svg';

  /* ---------- Вікові режими ---------- */
  MV.AGES = [
    { id: 'adult', label: '18+', name: 'Дорослі', lv: 4 },
    { id: 'teen', label: '13–17', name: 'Підлітки', lv: 3 },
    { id: 'kids', label: '6–12', name: 'Дитині 6–12', lv: 2 },
    { id: 'small', label: '3–5', name: 'Малюку 3–5', lv: 1 }
  ];
  /* [мін, макс, за замовчуванням] */
  MV.CFG = {
    small: { line: 6, dots: [6, 24, 10], cols: [6, 14, 9], k: [2, 5, 4], puzzle: [2, 3], diff: [2, 4, 3], diffR: 34, subtle: false,
      col: { detail: 3, thick: 3, brush: 30 }, palette: 12, winter: { rozmalovka: 'snowman', krapky: 'tree', 'za-nomeramy': 'gift', pazl: 'bauble', vidminnosti: 'mitten' }, initial: { rozmalovka: 'cat', krapky: 'house', 'za-nomeramy': 'fish', pazl: 'fish', vidminnosti: 'house' } },
    kids: { line: 4.5, dots: [15, 90, 40], cols: [10, 30, 18], k: [3, 8, 6], puzzle: [3, 4, 5], diff: [3, 7, 5], diffR: 26, subtle: false,
      col: { detail: 5, thick: 2, brush: 18 }, palette: 20, winter: { rozmalovka: 'deer', krapky: 'bell', 'za-nomeramy': 'gingerbread', pazl: 'winterhouse', vidminnosti: 'nicholas' }, initial: { rozmalovka: 'owl', krapky: 'dino', 'za-nomeramy': 'house', pazl: 'castle', vidminnosti: 'butterfly' } },
    teen: { line: 2.8, dots: [40, 200, 110], cols: [18, 48, 32], k: [5, 12, 9], puzzle: [4, 5, 6], diff: [5, 10, 7], diffR: 22, subtle: true,
      col: { detail: 6, thick: 1, brush: 12 }, palette: 28, winter: { rozmalovka: 'snowflake', krapky: 'deer', 'za-nomeramy': 'bauble', pazl: 'winterhouse', vidminnosti: 'wreath' }, initial: { rozmalovka: 'mandala', krapky: 'castle', 'za-nomeramy': 'butterfly', pazl: 'owl', vidminnosti: 'castle' } },
    adult: { line: 2.2, dots: [60, 300, 170], cols: [24, 64, 44], k: [6, 16, 12], puzzle: [5, 6, 7, 8], diff: [6, 12, 9], diffR: 18, subtle: true,
      col: { detail: 7, thick: 1, brush: 8 }, palette: 28, winter: { rozmalovka: 'decorball', krapky: 'snowflake', 'za-nomeramy': 'wreath', pazl: 'winterhouse', vidminnosti: 'decorball' }, initial: { rozmalovka: 'pattern', krapky: 'owl', 'za-nomeramy': 'mandala', pazl: 'mandala', vidminnosti: 'owl' } }
  };
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  };
  MV.store = store;
  let AGE = store.get('mv-age', 'adult');
  if (!MV.CFG[AGE]) AGE = 'adult';
  MV.age = () => AGE;
  MV.cfg = () => MV.CFG[AGE];
  MV.lv = () => MV.AGES.find((a) => a.id === AGE).lv;
  MV.samplesForAge = () => MV.samples.filter((s) => s.lv[0] <= MV.lv() && MV.lv() <= s.lv[1]);
  MV.praise = () => ({ small: 'Ура! Ти молодець!', kids: 'Чудово! Завдання виконано!', teen: 'Готово. Круто вийшло!', adult: 'Готово. Гарна робота.' })[AGE];

  /* ---------- DOM ---------- */
  MV.h = function (tag, props, ...kids) {
    const el = document.createElement(tag);
    if (props) for (const k in props) {
      const v = props[k];
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k === 'style') el.style.cssText = v;
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const c of kids.flat()) {
      if (c == null || c === false) continue;
      el.append(c.nodeType ? c : document.createTextNode(c));
    }
    return el;
  };
  MV.s = function (tag, attrs) {
    const e = document.createElementNS(MV.svgNS, tag);
    if (attrs) for (const k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  };

  const ICONS = {
    bucket: '<path d="M4 11l7-7 8 8-7 7z"/><path d="M4 11h15"/><path d="M20 15c0 2 1.5 2.8 1.5 4.3a1.5 1.5 0 0 1-3 0c0-1.5 1.5-2.3 1.5-4.3z"/>',
    brush: '<path d="M14 4l6 6-8 8-6-6z" /><path d="M6 12c-2 1-3 3-3 5 0 1.5-1 2.5-1 3 3 0 6-1 7-3"/>',
    eraser: '<path d="M15 3l6 6-10 10H6l-3-3z"/><path d="M10 21h11"/><path d="M8 10l6 6"/>',
    undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
    print: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>',
    save: '<path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M4 21h16"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>',
    shuffle: '<path d="M16 3h5v5"/><path d="M4 20L21 3"/><path d="M21 16v5h-5"/><path d="M15 15l6 6"/><path d="M4 4l5 5"/>',
    check: '<path d="M5 12l5 5L20 7"/>',
    trash: '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/>',
    wand: '<path d="M4 20L16 8"/><path d="M15 3v3M19 7h3M18 3l-2 2M20 11l-1.5-1.5"/>'
  };
  MV.icon = function (name) {
    const span = document.createElement('span');
    span.className = 'ico';
    span.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
    return span;
  };
  MV.btn = function (label, o = {}) {
    return MV.h('button', { type: 'button', class: 'btn ' + (o.cls || ''), title: o.title, id: o.id, onclick: o.onclick, 'aria-pressed': o.pressed },
      o.icon ? MV.icon(o.icon) : null, label ? MV.h('span', {}, label) : null);
  };
  MV.slider = function ({ id, label, min, max, step = 1, value, oninput, fmt = (v) => v }) {
    const out = MV.h('output', { for: id }, String(fmt(value)));
    const inp = MV.h('input', { type: 'range', id, min, max, step, value });
    inp.addEventListener('input', () => { out.textContent = fmt(+inp.value); oninput && oninput(+inp.value, false); });
    inp.addEventListener('change', () => { oninput && oninput(+inp.value, true); });
    const el = MV.h('div', { class: 'field' }, MV.h('label', { for: id }, MV.h('span', {}, label), out), inp);
    el.input = inp;
    return el;
  };
  MV.toggle = function ({ id, label, checked, onchange }) {
    const inp = MV.h('input', { type: 'checkbox', id, class: 'sw-input' });
    inp.checked = !!checked;
    inp.addEventListener('change', () => onchange(inp.checked));
    return MV.h('label', { class: 'switch', for: id }, inp, MV.h('span', { class: 'sw', 'aria-hidden': 'true' }), MV.h('span', {}, label));
  };
  MV.group = (title, ...kids) => MV.h('section', { class: 'panel tools-group' }, title ? MV.h('h3', {}, title) : null, ...kids);
  MV.pageHead = (p) => MV.h('header', { class: 'page-head' },
    MV.h('h1', {}, p.title), MV.h('p', { class: 'lead' }, p.lead));

  /* ---------- Картинки ---------- */
  MV.svgURL = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  const lineStyle = () => `<style>.bg{display:none}*{fill:#fff;stroke:#1E1B2E;stroke-width:${MV.cfg().line}px}[fill=none]{fill:none}.dark{fill:#1E1B2E}</style>`;
  MV.sampleSVG = (s, mode = 'color', size = 400) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="${size}" height="${size}">${mode === 'line' ? lineStyle() : ''}${s.art}</svg>`;
  MV.sampleURL = (s, mode, size) => MV.svgURL(MV.sampleSVG(s, mode, size));
  MV.loadImage = (src) => new Promise((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = () => rej(new Error('image'));
    i.src = src;
  });
  MV.canvas = (w, h) => {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
    return c;
  };
  MV.ctx = (c) => c.getContext('2d', { willReadFrequently: true });
  MV.sampleCanvas = async (s, mode, size) => {
    const img = await MV.loadImage(MV.sampleURL(s, mode, size));
    const c = MV.canvas(size, size), x = MV.ctx(c);
    x.fillStyle = '#fff'; x.fillRect(0, 0, size, size);
    x.drawImage(img, 0, 0, size, size);
    return c;
  };
  const dims = (src) => [src.naturalWidth || src.width, src.naturalHeight || src.height];
  /* вписати в квадрат max×max, зберігши пропорції */
  MV.fit = (src, max) => {
    const [w, h] = dims(src); const k = max / Math.max(w, h);
    const c = MV.canvas(w * k, h * k), x = MV.ctx(c);
    x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
    x.imageSmoothingQuality = 'high';
    x.drawImage(src, 0, 0, c.width, c.height);
    return c;
  };
  /* квадратна обрізка по центру */
  MV.square = (src, size) => {
    const [w, h] = dims(src); const m = Math.min(w, h);
    const c = MV.canvas(size, size), x = MV.ctx(c);
    x.fillStyle = '#fff'; x.fillRect(0, 0, size, size);
    x.imageSmoothingQuality = 'high';
    x.drawImage(src, (w - m) / 2, (h - m) / 2, m, m, 0, 0, size, size);
    return c;
  };
  MV.sourceCanvas = async (src, size, square) =>
    src.kind === 'sample' ? MV.sampleCanvas(src.sample, 'color', size) : (square ? MV.square(src.image, size) : MV.fit(src.image, size));
  MV.fileToImage = (file) => MV.loadImage(URL.createObjectURL(file));
  MV.hexRGB = (hex) => { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  MV.rgbHex = (c) => '#' + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');

  /* ---------- Бінарні маски ---------- */
  MV.dilate = (m, w, h) => {
    const o = new Uint8Array(m.length);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (m[i]) { o[i] = 1; continue; }
      let v = 0;
      for (let dy = -1; dy <= 1 && !v; dy++) {
        const yy = y + dy; if (yy < 0 || yy >= h) continue;
        for (let dx = -1; dx <= 1; dx++) { const xx = x + dx; if (xx >= 0 && xx < w && m[yy * w + xx]) { v = 1; break; } }
      }
      o[i] = v;
    }
    return o;
  };
  MV.erode = (m, w, h) => {
    const o = new Uint8Array(m.length);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (!m[i]) continue;
      let v = 1;
      for (let dy = -1; dy <= 1 && v; dy++) {
        const yy = y + dy; if (yy < 0 || yy >= h) continue;
        for (let dx = -1; dx <= 1; dx++) { const xx = x + dx; if (xx >= 0 && xx < w && !m[yy * w + xx]) { v = 0; break; } }
      }
      o[i] = v;
    }
    return o;
  };
  /* sRGB → CIE Lab (відстань у Lab близька до того, як різницю кольорів бачить око) */
  const lin = new Float32Array(256);
  for (let i = 0; i < 256; i++) { const c = i / 255; lin[i] = c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
  const fl = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  MV.rgb2lab = (r, g, b) => {
    const R = lin[r | 0], G = lin[g | 0], B = lin[b | 0];
    const x = fl((0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047), y = fl(0.2126 * R + 0.7152 * G + 0.0722 * B), z = fl((0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883);
    return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
  };
  /* швидке розмиття (box blur) одного каналу */
  MV.boxBlur = (src, w, hh, r) => {
    const tmp = new Float32Array(w * hh), out = new Float32Array(w * hh), d = 2 * r + 1;
    for (let y = 0; y < hh; y++) {
      const row = y * w; let acc = 0;
      for (let x = -r; x <= r; x++) acc += src[row + Math.min(w - 1, Math.max(0, x))];
      for (let x = 0; x < w; x++) { tmp[row + x] = acc / d; acc += src[row + Math.min(w - 1, x + r + 1)] - src[row + Math.max(0, x - r)]; }
    }
    for (let x = 0; x < w; x++) {
      let acc = 0;
      for (let y = -r; y <= r; y++) acc += tmp[Math.min(hh - 1, Math.max(0, y)) * w + x];
      for (let y = 0; y < hh; y++) { out[y * w + x] = acc / d; acc += tmp[Math.min(hh - 1, y + r + 1) * w + x] - tmp[Math.max(0, y - r) * w + x]; }
    }
    return out;
  };
  MV.label = (m, w, h) => {
    const lab = new Int32Array(m.length), sizes = [0], st = [];
    let id = 0;
    for (let s = 0; s < m.length; s++) {
      if (!m[s] || lab[s]) continue;
      id++; let cnt = 0; lab[s] = id; st.push(s);
      while (st.length) {
        const i = st.pop(); cnt++;
        const x = i % w, y = (i - x) / w;
        for (let dy = -1; dy <= 1; dy++) {
          const yy = y + dy; if (yy < 0 || yy >= h) continue;
          for (let dx = -1; dx <= 1; dx++) {
            const xx = x + dx; if (xx < 0 || xx >= w) continue;
            const j = yy * w + xx;
            if (m[j] && !lab[j]) { lab[j] = id; st.push(j); }
          }
        }
      }
      sizes.push(cnt);
    }
    return { lab, sizes };
  };

  /* ---------- Збереження й друк ---------- */
  MV.download = (canvas, name) => {
    canvas.toBlob((b) => {
      if (!b) return MV.toast('Не вдалося зберегти картинку.');
      const a = MV.h('a', { href: URL.createObjectURL(b), download: name });
      document.body.append(a); a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    }, 'image/png');
  };
  MV.svgToCanvas = async (svgStr, w, h) => {
    const img = await MV.loadImage(MV.svgURL(svgStr));
    const c = MV.canvas(w, h), x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(img, 0, 0, w, h);
    return c;
  };
  MV.print = ({ title, hint, images }) => {
    const area = document.getElementById('print-area');
    area.innerHTML = '';
    area.append(
      MV.h('div', { class: 'p-head' }, MV.h('span', { class: 'p-logo' }, 'Малювайко'), MV.h('span', {}, "Ім'я: ______________________")),
      title ? MV.h('h1', {}, title) : null,
      hint ? MV.h('p', { class: 'p-hint' }, hint) : null
    );
    const box = MV.h('div', { class: 'p-imgs' + (images.length > 1 ? ' two' : '') });
    images.forEach((src) => box.append(MV.h('img', { src, alt: '' })));
    area.append(box);
    const imgs = [...area.querySelectorAll('img')];
    Promise.all(imgs.map((i) => (i.decode ? i.decode().catch(() => {}) : null))).then(() => {
      try { window.print(); } catch (e) { MV.toast('Друк тут недоступний. Збережи картинку й надрукуй її.'); }
    });
  };

  /* ---------- Повідомлення й свято ---------- */
  let toastTimer;
  MV.toast = (msg) => {
    const t = document.getElementById('toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 3200);
  };
  MV.confetti = () => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const c = MV.h('canvas', { class: 'confetti', 'aria-hidden': 'true' });
    document.body.append(c);
    const W = (c.width = innerWidth), H = (c.height = innerHeight), x = c.getContext('2d');
    const parts = Array.from({ length: 150 }, () => ({
      x: W / 2 + (Math.random() - 0.5) * W * 0.4, y: H * 0.4,
      vx: (Math.random() - 0.5) * 16, vy: -Math.random() * 15 - 5,
      s: 7 + Math.random() * 8, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3,
      c: MV.kidColors[(Math.random() * 6) | 0], sq: Math.random() < 0.55
    }));
    const t0 = performance.now();
    (function frame(t) {
      x.clearRect(0, 0, W, H);
      for (const p of parts) {
        p.vy += 0.38; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c;
        if (p.sq) x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); else { x.beginPath(); x.arc(0, 0, p.s / 2.4, 0, 7); x.fill(); }
        x.restore();
      }
      if (t - t0 < 2800) requestAnimationFrame(frame); else c.remove();
    })(t0);
  };

  /* ---------- Завантажені фото: IndexedDB (сотні МБ), а не localStorage (~5 МБ). Їх можна видалити ---------- */
  const MAX_PHOTOS = 12;
  const idb = (() => {
    let dbp = null;
    const open = () => dbp || (dbp = new Promise((res, rej) => {
      if (!window.indexedDB) { rej(new Error('no idb')); return; }
      const r = indexedDB.open('malyuvayko', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('photos', { keyPath: 'id' });
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    }));
    const tx = (mode, fn) => open().then((db) => new Promise((res, rej) => {
      const t = db.transaction('photos', mode), st = t.objectStore('photos'), out = fn(st);
      t.oncomplete = () => res(out && out.result); t.onerror = t.onabort = () => rej(t.error);
    }));
    return { all: () => tx('readonly', (st) => st.getAll()), put: (v) => tx('readwrite', (st) => st.put(v)), del: (id) => tx('readwrite', (st) => st.delete(id)) };
  })();
  const plain = ({ id, name, blob, data, thumb, t }) => ({ id, name, blob, data, thumb, t });
  const pickers = new Set();
  MV.photosReady = (async () => {
    try {
      // перенесення фото, збережених старою версією сайту
      const old = store.get('mv-photos', []).filter((u) => u && u.id && u.data);
      for (let i = 0; i < old.length; i++) await idb.put({ ...old[i], t: Date.now() - i });
      if (old.length) localStorage.removeItem('mv-photos');
      const all = (await idb.all()) || [];
      all.sort((a, b) => (b.t || 0) - (a.t || 0));
      MV.userImages = all.filter((u) => u && u.id && (u.blob || u.data));
      MV.photoDB = true;
    } catch (e) {
      MV.photoDB = false;
      MV.userImages = store.get('mv-photos', []).filter((u) => u && u.id && u.data);
    }
    pickers.forEach((p) => p.refresh());
  })();
  async function savePhoto(u) {
    if (MV.photoDB) {
      try { await idb.put(plain(u)); return; } catch (e) { /* нижче — повідомлення */ }
    } else if (store.set('mv-photos', MV.userImages.filter((x) => x.data).map(plain))) return;
    MV.toast('Браузер не дав місця для фото: воно буде доступне до перезавантаження сторінки.');
  }
  async function deletePhoto(u) {
    if (MV.photoDB) { try { await idb.del(u.id); } catch (e) { /* немає — то й добре */ } }
    else store.set('mv-photos', MV.userImages.filter((x) => x.data).map(plain));
  }
  MV.photoImage = async (u) => u.image || (u.image = await MV.loadImage(u.data || (u.url || (u.url = URL.createObjectURL(u.blob)))));

  /* ---------- Теми малюнків ---------- */
  MV.TAGS = [
    { id: 'zyma', name: 'Новий рік і Різдво' },
    { id: 'zviri', name: 'Тварини' },
    { id: 'vizerunky', name: 'Візерунки' },
    { id: 'inshe', name: 'Казки й інше' }
  ];
  /* у грудні–січні зимові малюнки показуємо першими */
  MV.winter = () => { const m = new Date().getMonth(); return m === 11 || m === 0; };
  MV.orderedSamples = () => {
    const l = MV.samplesForAge();
    return MV.winter() ? l.filter((s) => (s.tags || []).includes('zyma')).concat(l.filter((s) => !(s.tags || []).includes('zyma'))) : l;
  };

  /* ---------- Вибір малюнка (спільний для всіх сторінок) ---------- */
  let pickerSeq = 0;
  MV.picker = function ({ onPick, page }) {
    const id = 'upl' + ++pickerSeq;
    const input = MV.h('input', { type: 'file', accept: 'image/*', id, class: 'sr-only' });
    const list = MV.h('div', { class: 'thumbs', role: 'list' });
    const chips = MV.h('div', { class: 'chips', role: 'group', 'aria-label': 'Теми малюнків' });
    let tag = '';
    const up = MV.h('label', { class: 'thumb upload', for: id },
      MV.h('span', { class: 'plus' }, MV.icon('plus')), MV.h('span', {}, 'Своє фото'));
    const el = MV.h('section', { class: 'picker panel' },
      MV.h('div', { class: 'picker-head' },
        MV.h('h2', { class: 'step' }, MV.h('span', { class: 'num' }, '1'), 'Обери малюнок'),
        MV.h('p', { class: 'muted' }, 'або завантаж своє фото чи малюнок. Можна просто перетягнути файл сюди.')),
      chips, list, input);
    let active = null;
    const thumb = (tid, src, name, fn, del) => MV.h('div', { class: 'thumb-wrap', role: 'listitem' },
      MV.h('button', { type: 'button', class: 'thumb', 'data-id': tid, onclick: fn }, MV.h('img', { src, alt: '' }), MV.h('span', {}, name)),
      del ? MV.h('button', { type: 'button', class: 'thumb-del', title: 'Видалити фото', 'aria-label': 'Видалити фото «' + name + '»', onclick: del }, '×') : null);
    function mark() {
      list.querySelectorAll('.thumb[data-id]').forEach((b) => {
        const on = b.dataset.id === active;
        b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
      });
    }
    function renderChips() {
      chips.innerHTML = '';
      const all = MV.samplesForAge();
      const opts = [['', 'Усі', all.length]].concat(MV.TAGS.map((t) => [t.id, t.name, all.filter((s) => (s.tags || []).includes(t.id)).length]).filter((o) => o[2]));
      if (MV.userImages.length) opts.push(['moi', 'Мої фото', MV.userImages.length]);
      if (!opts.some((o) => o[0] === tag)) tag = '';
      opts.forEach(([id, name, n]) => chips.append(MV.h('button', { type: 'button', class: 'chip', 'aria-pressed': id === tag, onclick: () => { tag = id; render(); } },
        name, MV.h('span', { class: 'n' }, String(n)))));
    }
    function render() {
      renderChips();
      list.innerHTML = '';
      const shown = tag === 'moi' ? [] : MV.orderedSamples().filter((s) => !tag || (s.tags || []).includes(tag));
      for (const s of shown) list.append(thumb(s.id, MV.sampleURL(s, 'color', 120), s.name,
        () => pick({ kind: 'sample', sample: s, id: s.id, name: s.name })));
      if (!tag || tag === 'moi') MV.userImages.forEach((u, i) => list.append(thumb(u.id, u.thumb, u.name || 'Моє фото ' + (MV.userImages.length - i),
        () => pickPhoto(u), () => removePhoto(u))));
      list.append(up);
      mark();
    }
    async function pickPhoto(u) {
      try { const image = await MV.photoImage(u); pick({ kind: 'photo', image, id: u.id, name: u.name }); }
      catch (e) { MV.toast('Не вдалося відкрити це фото.'); }
    }
    function removePhoto(u) {
      MV.userImages = MV.userImages.filter((x) => x.id !== u.id);
      deletePhoto(u);
      if (u.url) URL.revokeObjectURL(u.url);
      pickers.forEach((p) => p.refresh());
      MV.toast('Фото видалено');
      if (active === u.id) start();
    }
    function pick(src) { active = src.id; mark(); onPick(src); }
    async function addFile(file) {
      if (!file || !/^image\//.test(file.type)) { MV.toast('Це не картинка. Обери файл JPG, PNG або WEBP.'); return; }
      try {
        const raw = await MV.fileToImage(file);
        const fitted = MV.fit(raw, 1400);
        const n = MV.userImages.length + 1;
        const u = { id: 'u' + Date.now(), name: 'Моє фото ' + n, t: Date.now(), thumb: MV.square(raw, 140).toDataURL('image/jpeg', 0.8) };
        if (MV.photoDB) {
          u.blob = await new Promise((res) => fitted.toBlob(res, 'image/jpeg', 0.88));
          u.url = URL.createObjectURL(u.blob);
          u.image = await MV.loadImage(u.url);
        } else {
          u.data = MV.fit(raw, 1000).toDataURL('image/jpeg', 0.82);
          u.image = await MV.loadImage(u.data);
        }
        MV.userImages.unshift(u);
        while (MV.userImages.length > MAX_PHOTOS) { const gone = MV.userImages.pop(); deletePhoto(gone); }
        await savePhoto(u);
        tag = '';
        pickers.forEach((p) => p.refresh());
        pick({ kind: 'photo', image: u.image, id: u.id, name: u.name });
      } catch (e) { MV.toast('Не вдалося відкрити файл. Спробуй іншу картинку.'); }
    }
    function start() {
      const list2 = MV.samplesForAge();
      const C = MV.cfg(), want = (MV.winter() && C.winter && C.winter[page]) || C.initial[page];
      const s = list2.find((x) => x.id === want) || list2[0];
      pick({ kind: 'sample', sample: s, id: s.id, name: s.name });
    }
    input.addEventListener('change', () => { addFile(input.files[0]); input.value = ''; });
    el.addEventListener('dragover', (e) => { e.preventDefault(); el.classList.add('drop'); });
    el.addEventListener('dragleave', () => el.classList.remove('drop'));
    el.addEventListener('drop', (e) => { e.preventDefault(); el.classList.remove('drop'); addFile(e.dataTransfer.files[0]); });
    render();
    const api = { el, refresh: render, start };
    pickers.add(api);
    return api;
  };

  /* ---------- Маршрутизація: кожна гра — окрема сторінка #адреса ---------- */
  MV.start = function () {
    const app = document.getElementById('app');
    let sections = {};
    document.body.dataset.age = AGE;
    const ageBtns = document.querySelectorAll('[data-age-set]');
    const markAge = () => ageBtns.forEach((b) => b.setAttribute('aria-pressed', b.dataset.ageSet === AGE));
    ageBtns.forEach((b) => b.addEventListener('click', () => MV.setAge(b.dataset.ageSet)));
    markAge();
    MV.setAge = (id) => {
      if (!MV.CFG[id] || id === AGE) return;
      AGE = id; store.set('mv-age', id);
      document.body.dataset.age = id;
      markAge();
      app.innerHTML = ''; sections = {};
      show();
      const a = MV.AGES.find((x) => x.id === id);
      MV.toast(`Режим «${a.name}» (${a.label}): нові малюнки й складність`);
    };
    if (MV.updateBadge) MV.updateBadge();
    function show() {
      let id = decodeURIComponent(location.hash.slice(1));
      if (!MV.pages[id]) id = 'home';
      const page = MV.pages[id];
      if (!sections[id]) {
        const sec = MV.h('section', { class: 'page', id: 'page-' + id });
        app.append(sec); sections[id] = sec;
        page.mount(sec);
      }
      for (const k in sections) sections[k].hidden = k !== id;
      document.body.dataset.accent = page.color || 'sun';
      document.querySelectorAll('.nav a').forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + id));
      if (page.onShow) page.onShow();
      document.title = id === 'home' ? 'Малювайко' : page.nav + ' · Малювайко';
      window.scrollTo(0, 0);
    }
    window.addEventListener('hashchange', show);
    show();
  };
})();
