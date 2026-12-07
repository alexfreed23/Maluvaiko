/* Сторінка «Розмальовка»: контур із будь-якої картинки + розфарбовування онлайн (заливка, пензлик, гумка) */
(function () {
  'use strict';
  const MV = window.MV, h = MV.h;
  const BIG = ['#FF4F5E', '#FF8A3D', '#FFC93C', '#2FC48D', '#3DB4FF', '#8B5CF6', '#FF4F8B', '#C47A45', '#7A4B2A', '#B6EB6E', '#2E2546', '#FFFFFF'];
  const FULL = ['#FF4F5E', '#FF8A3D', '#FFC93C', '#FFF07A', '#B6EB6E', '#2FC48D', '#138A63', '#7FD3FF',
    '#3DB4FF', '#2C5BD9', '#8B5CF6', '#D3A4FF', '#FF9CCB', '#FF4F8B', '#C47A45', '#7A4B2A',
    '#FFD9BD', '#A3ABBE', '#2E2546', '#FFFFFF'];
  const EXTRA = ['#9E2A2B', '#E07A5F', '#F2CC8F', '#81B29A', '#3D405B', '#6D597A', '#B56576', '#EAAC8B'];
  const paletteFor = (n) => (n <= 12 ? BIG : n <= 20 ? FULL : FULL.slice(0, 18).concat(EXTRA, FULL.slice(18)));
  const NAMES = { '#FFFFFF': 'білий', '#2E2546': 'чорний' };

  /* Чи це вже готовий малюнок (темні лінії на світлому папері)? */
  MV.isLineArt = function (cv) {
    const w = cv.width, hh = cv.height, d = MV.ctx(cv).getImageData(0, 0, w, hh).data;
    let light = 0, dark = 0, colorful = 0, n = 0;
    for (let j = 0; j < d.length; j += 4 * 7) {
      const r = d[j], g = d[j + 1], b = d[j + 2], l = 0.299 * r + 0.587 * g + 0.114 * b;
      n++;
      if (l > 195) light++; else if (l < 110) dark++;
      if (Math.max(r, g, b) - Math.min(r, g, b) > 60) colorful++;
    }
    return light / n > 0.6 && dark / n > 0.006 && dark / n < 0.3 && colorful / n < 0.12;
  };

  /* Готовий малюнок → лінії: поріг між папером і чорнилом, без сміття */
  function lineArtToWalls(cv, detail) {
    const w = cv.width, hh = cv.height, d = MV.ctx(cv).getImageData(0, 0, w, hh).data;
    let g = new Float32Array(w * hh);
    for (let i = 0, j = 0; i < g.length; i++, j += 4) g[i] = 0.299 * d[j] + 0.587 * d[j + 1] + 0.114 * d[j + 2];
    // місцевий фон (папір може бути нерівно освітлений)
    const bgl = MV.boxBlur(MV.boxBlur(g, w, hh, 12), w, hh, 12);
    g = MV.boxBlur(g, w, hh, 1);
    const k = 0.86 - detail * 0.012;
    let e = new Uint8Array(w * hh);
    for (let i = 0; i < e.length; i++) e[i] = g[i] < Math.min(bgl[i] * k, 200) ? 1 : 0;
    const { lab, sizes } = MV.label(e, w, hh);
    const minSize = 6 + Math.round((w * hh) / 40000);
    for (let i = 0; i < e.length; i++) if (e[i] && sizes[lab[i]] < minSize) e[i] = 0;
    return e;
  }

  /* k-means у Lab на вибірці пікселів */
  function labKmeans(L, A, B, K) {
    const n = L.length, step = Math.max(1, Math.floor(n / 6000)), S = [];
    for (let i = 0; i < n; i += step) S.push(i);
    const C = [[L[S[0]], A[S[0]], B[S[0]]]];
    const dist = (i, c) => (L[i] - c[0]) ** 2 + (A[i] - c[1]) ** 2 + (B[i] - c[2]) ** 2;
    while (C.length < K) { // k-means++ (детермінований: найдальша точка)
      let bi = -1, bd = -1;
      for (const i of S) { let m = Infinity; for (const c of C) m = Math.min(m, dist(i, c)); if (m > bd) { bd = m; bi = i; } }
      if (bd < 40) break;
      C.push([L[bi], A[bi], B[bi]]);
    }
    for (let it = 0; it < 10; it++) {
      const acc = C.map(() => [0, 0, 0, 0]);
      for (const i of S) {
        let bk = 0, bd = Infinity;
        for (let k = 0; k < C.length; k++) { const dd = dist(i, C[k]); if (dd < bd) { bd = dd; bk = k; } }
        const a = acc[bk]; a[0]++; a[1] += L[i]; a[2] += A[i]; a[3] += B[i];
      }
      acc.forEach((a, k) => { if (a[0]) C[k] = [a[1] / a[0], a[2] / a[0], a[3] / a[0]]; });
    }
    return C;
  }

  /* Фото чи кольорова картинка → плями кольору → межі плям (замкнені області для заливки) + різкі краї */
  function photoToWalls(cv, detail) {
    const w = cv.width, hh = cv.height, n = w * hh, d = MV.ctx(cv).getImageData(0, 0, w, hh).data;
    // згладжування кожного каналу — прибирає зерно й текстуру
    let R = new Float32Array(n), Gc = new Float32Array(n), Bc = new Float32Array(n);
    for (let i = 0, j = 0; i < n; i++, j += 4) { R[i] = d[j]; Gc[i] = d[j + 1]; Bc[i] = d[j + 2]; }
    const rad = detail >= 8 ? 1 : 2;
    R = MV.boxBlur(MV.boxBlur(R, w, hh, rad), w, hh, 1); Gc = MV.boxBlur(MV.boxBlur(Gc, w, hh, rad), w, hh, 1); Bc = MV.boxBlur(MV.boxBlur(Bc, w, hh, rad), w, hh, 1);
    const L = new Float32Array(n), A = new Float32Array(n), B = new Float32Array(n);
    for (let i = 0; i < n; i++) { const c = MV.rgb2lab(R[i], Gc[i], Bc[i]); L[i] = c[0]; A[i] = c[1] * 1.3; B[i] = c[2] * 1.3; }

    // 1) плями кольору
    const C = labKmeans(L, A, B, 3 + Math.round(detail * 0.9));
    let lab = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
      let bk = 0, bd = Infinity;
      for (let k = 0; k < C.length; k++) { const c = C[k], dd = (L[i] - c[0]) ** 2 + (A[i] - c[1]) ** 2 + (B[i] - c[2]) ** 2; if (dd < bd) { bd = dd; bk = k; } }
      lab[i] = bk;
    }
    // 2) мажоритарний фільтр 3×3 — рівні краї плям
    const cnt = new Uint8Array(C.length);
    for (let pass = 0; pass < 2; pass++) {
      const o = new Uint8Array(lab);
      for (let y = 1; y < hh - 1; y++) for (let x = 1; x < w - 1; x++) {
        const i = y * w + x; cnt.fill(0);
        let bk = lab[i], bc = 0;
        for (let dy = -w; dy <= w; dy += w) for (let dx = -1; dx <= 1; dx++) { const v = lab[i + dy + dx]; if (++cnt[v] > bc) { bc = cnt[v]; bk = v; } }
        if (bc >= 5) o[i] = bk;
      }
      lab = o;
    }
    // 3) дрібні плями зливаємо з сусідньою, щоб не було крихітних клітинок для заливки
    const minArea = Math.round(n * (0.00035 + (10 - detail) * 0.00032));
    const comp = new Int32Array(n), st = [], nb = new Map();
    for (let round = 0; round < 3; round++) {
      comp.fill(0);
      let id = 0, changed = 0;
      for (let s0 = 0; s0 < n; s0++) {
        if (comp[s0]) continue;
        id++; const v = lab[s0], px = [s0]; comp[s0] = id; st.push(s0); nb.clear();
        while (st.length) {
          const i = st.pop(), x = i % w;
          const ns = [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i >= w ? i - w : -1, i < n - w ? i + w : -1];
          for (const j of ns) {
            if (j < 0) continue;
            if (lab[j] === v) { if (!comp[j]) { comp[j] = id; st.push(j); px.push(j); } }
            else nb.set(lab[j], (nb.get(lab[j]) || 0) + 1);
          }
        }
        if (px.length < minArea && nb.size) {
          let bk = v, bc = -1;
          for (const [k, c] of nb) if (c > bc) { bc = c; bk = k; }
          for (const i of px) lab[i] = bk;
          changed++;
        }
      }
      if (!changed) break;
    }
    // 4) межі плям — лише там, де колір справді змінюється (на плавному градієнті фону межі не малюємо)
    let e = new Uint8Array(n);
    const th = (9.5 - detail * 0.55) ** 2;
    const dE = (a, b) => (L[a] - L[b]) ** 2 + (A[a] - A[b]) ** 2 + (B[a] - B[b]) ** 2;
    for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (x < w - 1 && lab[i] !== lab[i + 1] && dE(y * w + Math.max(0, x - 2), y * w + Math.min(w - 1, x + 3)) > th) e[i] = 1;
      else if (y < hh - 1 && lab[i] !== lab[i + w] && dE(Math.max(0, y - 2) * w + x, Math.min(hh - 1, y + 3) * w + x) > th) e[i] = 1;
    }
    { // обривки, що лишилися від градієнтів
      const { lab: bl, sizes } = MV.label(e, w, hh), minB = 14 + Math.round(n / 60000);
      for (let i = 0; i < n; i++) if (e[i] && sizes[bl[i]] < minB) e[i] = 0;
    }
    // 5) різкі краї всередині плям (очі, складки, візерунки) — Кенні по яскравості з гістерезисом
    if (detail >= 3) {
      const m = new Float32Array(n), q = new Uint8Array(n);
      let max = 1;
      for (let y = 1; y < hh - 1; y++) for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        const gx = -L[i - w - 1] - 2 * L[i - 1] - L[i + w - 1] + L[i - w + 1] + 2 * L[i + 1] + L[i + w + 1];
        const gy = -L[i - w - 1] - 2 * L[i - w] - L[i - w + 1] + L[i + w - 1] + 2 * L[i + w] + L[i + w + 1];
        const v = Math.hypot(gx, gy); m[i] = v; if (v > max) max = v;
        const a = ((Math.atan2(gy, gx) * 180) / Math.PI + 180) % 180;
        q[i] = a < 22.5 || a >= 157.5 ? 0 : a < 67.5 ? 1 : a < 112.5 ? 2 : 3;
      }
      const OFF = [1, w + 1, w, w - 1], nm = new Float32Array(n);
      for (let y = 1; y < hh - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x, o = OFF[q[i]]; if (m[i] >= m[i + o] && m[i] >= m[i - o]) nm[i] = m[i]; }
      const hist = new Uint32Array(1024);
      for (let i = 0; i < n; i++) if (nm[i] > 0) hist[Math.min(1023, ((nm[i] / max) * 1023) | 0)]++;
      const want = n * (0.0015 + (detail - 3) * 0.0011);
      let acc = 0, t = 1023;
      for (; t > 0; t--) { acc += hist[t]; if (acc >= want) break; }
      const hi = Math.max((t / 1023) * max, max * 0.08), lo = hi * 0.45;
      const k = new Uint8Array(n), stk = [];
      for (let i = 0; i < n; i++) if (nm[i] >= hi) { k[i] = 1; stk.push(i); }
      while (stk.length) { // гістерезис: продовжуємо сильні краї слабшими
        const i = stk.pop();
        for (const o of [-w - 1, -w, -w + 1, -1, 1, w - 1, w, w + 1]) { const j = i + o; if (j > 0 && j < n && !k[j] && nm[j] >= lo) { k[j] = 1; stk.push(j); } }
      }
      const { lab: cl, sizes } = MV.label(k, w, hh), minLen = 10 + Math.round(n / 30000);
      for (let i = 0; i < n; i++) if (k[i] && sizes[cl[i]] >= minLen) e[i] = 1;
    }
    // рамка не потрібна: прибираємо лінії по самому краю
    for (let x = 0; x < w; x++) { e[x] = 0; e[n - w + x] = 0; }
    for (let y = 0; y < hh; y++) { e[y * w] = 0; e[y * w + w - 1] = 0; }
    return e;
  }

  /* Фото або малюнок → чорні контури на білому. mode: auto | photo | lineart */
  MV.photoToLines = function (cv, detail, thick, mode = 'auto') {
    const w = cv.width, hh = cv.height;
    const art = mode === 'lineart' || (mode === 'auto' && MV.isLineArt(cv));
    let e = art ? lineArtToWalls(cv, detail) : photoToWalls(cv, detail);
    for (let k = art ? 1 : 0; k < thick; k++) e = MV.dilate(e, w, hh);
    const lum = new Uint8ClampedArray(w * hh);
    for (let i = 0; i < e.length; i++) lum[i] = e[i] ? 0 : 255;
    return { lum, art };
  };

  MV.pages.rozmalovka = {
    nav: 'Розмальовка', color: 'berry',
    title: 'Розмальовка з будь-якої картинки',
    lead: 'Малюнок або фото перетворюється на контури. Надрукуй розмальовку для олівців чи фарбуй тут: заливкою, пензликом або гумкою.',
    mount(root) {
      const C = MV.cfg(), PALETTE = paletteFor(C.palette);
      const S = { W: 0, H: 0, wall: null, tool: 'fill', color: '#FFC93C', size: C.col.brush, undo: [], photo: null, mode: 'auto', drawing: false, last: null, actions: 0, rewarded: false };
      const paint = h('canvas', { class: 'paint' });
      const lines = h('canvas', { class: 'lines' });
      const stack = h('div', { class: 'canvas-stack', 'aria-label': 'Полотно для розфарбовування' }, paint, lines);
      const picker = MV.picker({ page: 'rozmalovka', onPick: load });
      this.onShow = () => picker.refresh();

      /* інструменти */
      const toolBtns = {};
      const seg = h('div', { class: 'seg' });
      [['fill', 'Заливка', 'bucket'], ['brush', 'Пензлик', 'brush'], ['eraser', 'Гумка', 'eraser']].forEach(([id, label, icon]) => {
        const b = MV.btn(label, { icon, onclick: () => setTool(id) });
        toolBtns[id] = b; seg.append(b);
      });
      function setTool(t) {
        S.tool = t;
        for (const k in toolBtns) toolBtns[k].setAttribute('aria-pressed', k === t);
        stack.dataset.tool = t;
        sizeField.hidden = t === 'fill';
      }
      const sw = h('div', { class: 'swatches', role: 'radiogroup', 'aria-label': 'Кольори' });
      PALETTE.forEach((c) => {
        const b = h('button', { type: 'button', class: 'sw-btn', style: 'background:' + c, title: NAMES[c] || c, 'aria-label': 'Колір ' + (NAMES[c] || c), onclick: () => setColor(c, b) });
        b.dataset.c = c; sw.append(b);
      });
      const custom = h('input', { type: 'color', value: '#FFC93C', 'aria-label': 'Свій колір', class: 'color-input' });
      custom.addEventListener('input', () => setColor(custom.value.toUpperCase(), null));
      function setColor(c, btn) {
        S.color = c;
        sw.querySelectorAll('.sw-btn').forEach((b) => b.setAttribute('aria-pressed', b === btn || b.dataset.c === c));
        if (S.tool === 'eraser') setTool('fill');
      }
      const sizeField = MV.slider({ id: 'col-size', label: 'Товщина пензлика', min: 4, max: 60, value: S.size, oninput: (v) => (S.size = v) });

      const detail = MV.slider({ id: 'col-detail', label: 'Скільки деталей', min: 1, max: 10, value: C.col.detail, oninput: (v, fin) => fin && rebuildPhoto() });
      const thick = MV.slider({ id: 'col-thick', label: 'Товщина ліній', min: 1, max: 4, value: C.col.thick, oninput: (v, fin) => fin && rebuildPhoto() });
      const modeBtns = {};
      const modeSeg = h('div', { class: 'seg' });
      [['auto', 'Авто'], ['photo', 'Фото'], ['lineart', 'Малюнок']].forEach(([id, label]) => {
        const b = MV.btn(label, { onclick: () => { S.mode = id; markMode(); rebuildPhoto(); } });
        modeBtns[id] = b; modeSeg.append(b);
      });
      const modeNote = h('p', { class: 'muted small' }, '');
      function markMode() { for (const k in modeBtns) modeBtns[k].setAttribute('aria-pressed', k === S.mode); }
      const photoGroup = MV.group('Налаштування фото', h('div', { class: 'field' }, h('label', {}, 'Що це?')), modeSeg, detail, thick, modeNote);
      photoGroup.hidden = true;

      const undoBtn = MV.btn('Назад', { icon: 'undo', onclick: undo });
      const tools = h('aside', { class: 'tools' },
        MV.group('Чим малюємо', seg, sizeField),
        MV.group('Кольори', sw, h('label', { class: 'custom-color' }, custom, h('span', {}, 'Свій колір'))),
        photoGroup,
        MV.group('Готово?',
          h('div', { class: 'actions' },
            undoBtn,
            MV.btn('Очистити', { icon: 'trash', onclick: () => { pushUndo(); clearPaint(); } }),
            MV.btn('Готово!', { icon: 'check', cls: 'primary wide', onclick: done }),
            MV.btn('Друк розмальовки', { icon: 'print', cls: 'wide', onclick: printBlank }),
            MV.btn('Друк мого малюнка', { icon: 'print', onclick: printMine }),
            MV.btn('Зберегти', { icon: 'save', onclick: () => MV.download(compose(true), 'malyuvayko-rozmalovka.png') }))));

      root.append(h('div', { class: 'wrap' },
        MV.pageHead(this), picker.el,
        h('div', { class: 'workspace' },
          h('div', { class: 'panel stage' },
            h('div', { class: 'stage-head' }, h('h2', { class: 'step' }, h('span', { class: 'num' }, '2'), 'Розфарбовуй'),
              h('p', { class: 'muted' }, 'Обери колір і торкнись частини малюнка.')),
            h('div', { class: 'paper' }, stack)),
          tools)));
      setTool('fill'); markMode();
      setColor('#FFC93C', sw.querySelector('[data-c="#FFC93C"]'));

      /* --- завантаження --- */
      async function load(src) {
        if (src.kind === 'sample') {
          photoGroup.hidden = true; S.photo = null;
          const c = await MV.sampleCanvas(src.sample, 'line', 800);
          const d = MV.ctx(c).getImageData(0, 0, 800, 800).data;
          const lum = new Uint8ClampedArray(800 * 800);
          for (let i = 0, j = 0; i < lum.length; i++, j += 4) lum[i] = (d[j] + d[j + 1] + d[j + 2]) / 3;
          setLines(lum, 800, 800);
        } else {
          photoGroup.hidden = false;
          S.photo = MV.fit(src.image, 900);
          rebuildPhoto();
        }
      }
      function rebuildPhoto() {
        if (!S.photo) return;
        const r = MV.photoToLines(S.photo, +detail.input.value, +thick.input.value, S.mode);
        modeNote.textContent = r.art
          ? 'Схоже на готовий малюнок: беремо його лінії. Тонкі лінії — менше деталей, обриви — більше товщини.'
          : 'Картинка ділиться на плями кольору, їхні межі стають контурами. Менше деталей — більші й простіші частини.';
        setLines(r.lum, S.photo.width, S.photo.height);
      }
      function setLines(lum, W, H) {
        S.W = W; S.H = H;
        paint.width = lines.width = W; paint.height = lines.height = H;
        stack.style.maxWidth = `min(100%, calc(74vh * ${(W / H).toFixed(4)}))`;
        S.wall = new Uint8Array(W * H);
        const lc = MV.ctx(lines), img = lc.createImageData(W, H), d = img.data;
        for (let i = 0, j = 0; i < lum.length; i++, j += 4) {
          S.wall[i] = lum[i] < 170 ? 1 : 0;
          d[j] = 30; d[j + 1] = 27; d[j + 2] = 46;
          d[j + 3] = lum[i] > 235 ? 0 : 255 - lum[i];
        }
        lc.putImageData(img, 0, 0);
        S.undo = []; updateUndo(); S.actions = 0; S.rewarded = false;
        clearPaint();
      }
      function clearPaint() {
        const c = MV.ctx(paint); c.fillStyle = '#fff'; c.fillRect(0, 0, S.W, S.H);
      }

      /* --- скасування --- */
      function pushUndo() {
        S.undo.push(MV.ctx(paint).getImageData(0, 0, S.W, S.H));
        if (S.undo.length > 12) S.undo.shift();
        updateUndo();
      }
      function undo() {
        const u = S.undo.pop(); if (u) MV.ctx(paint).putImageData(u, 0, 0);
        updateUndo();
      }
      function updateUndo() { undoBtn.disabled = !S.undo.length; }

      /* --- заливка --- */
      function flood(x, y) {
        const { W, H, wall } = S;
        let idx = y * W + x;
        if (wall[idx]) {
          let best = -1, bd = 1e9;
          for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
            const xx = x + dx, yy = y + dy;
            if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
            const j = yy * W + xx, dd = dx * dx + dy * dy;
            if (!wall[j] && dd < bd) { bd = dd; best = j; }
          }
          if (best < 0) return false;
          idx = best;
        }
        const pc = MV.ctx(paint), img = pc.getImageData(0, 0, W, H), d = img.data;
        const [r, g, b] = MV.hexRGB(S.color);
        const seen = new Uint8Array(W * H), stack2 = [idx], region = [];
        seen[idx] = 1;
        while (stack2.length) {
          const i = stack2.pop(); region.push(i);
          const xx = i % W;
          if (xx > 0 && !seen[i - 1] && !wall[i - 1]) { seen[i - 1] = 1; stack2.push(i - 1); }
          if (xx < W - 1 && !seen[i + 1] && !wall[i + 1]) { seen[i + 1] = 1; stack2.push(i + 1); }
          if (i >= W && !seen[i - W] && !wall[i - W]) { seen[i - W] = 1; stack2.push(i - W); }
          if (i < W * (H - 1) && !seen[i + W] && !wall[i + W]) { seen[i + W] = 1; stack2.push(i + W); }
        }
        const set = (i) => { const j = i * 4; d[j] = r; d[j + 1] = g; d[j + 2] = b; d[j + 3] = 255; };
        region.forEach(set);
        // трохи заходимо під лінію, щоб не було білих облямівок
        let front = region;
        for (let k = 0; k < 3; k++) {
          const next = [];
          for (const i of front) {
            const xx = i % W;
            const nb = [xx > 0 ? i - 1 : -1, xx < W - 1 ? i + 1 : -1, i - W, i + W];
            for (const j of nb) if (j >= 0 && j < W * H && !seen[j] && wall[j]) { seen[j] = 1; set(j); next.push(j); }
          }
          front = next;
        }
        pc.putImageData(img, 0, 0);
        return true;
      }

      /* --- малювання --- */
      function pos(e) {
        const r = paint.getBoundingClientRect();
        return [((e.clientX - r.left) * S.W) / r.width, ((e.clientY - r.top) * S.H) / r.height];
      }
      function stroke(a, b) {
        const c = MV.ctx(paint);
        c.strokeStyle = S.tool === 'eraser' ? '#FFFFFF' : S.color;
        c.lineWidth = (S.size * S.W) / paint.getBoundingClientRect().width;
        c.lineCap = 'round'; c.lineJoin = 'round';
        c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0] + 0.01, b[1]); c.stroke();
      }
      stack.addEventListener('pointerdown', (e) => {
        if (!S.W) return;
        e.preventDefault();
        const p = pos(e);
        pushUndo(); S.actions++;
        if (S.tool === 'fill') {
          if (!flood(Math.max(0, Math.min(S.W - 1, p[0] | 0)), Math.max(0, Math.min(S.H - 1, p[1] | 0)))) { S.undo.pop(); updateUndo(); }
          return;
        }
        S.drawing = true; S.last = p;
        stack.setPointerCapture(e.pointerId);
        stroke(p, p);
      });
      stack.addEventListener('pointermove', (e) => {
        if (!S.drawing) return;
        const p = pos(e); stroke(S.last, p); S.last = p;
      });
      const end = () => { S.drawing = false; };
      stack.addEventListener('pointerup', end);
      stack.addEventListener('pointercancel', end);

      /* --- друк і збереження --- */
      function compose(withPaint) {
        const c = MV.canvas(S.W, S.H), x = c.getContext('2d');
        x.fillStyle = '#fff'; x.fillRect(0, 0, S.W, S.H);
        if (withPaint) x.drawImage(paint, 0, 0);
        x.drawImage(lines, 0, 0);
        return c;
      }
      function done() {
        if (S.actions < 3) { MV.toast('Розфарбуй ще трохи, а тоді натискай «Готово!»'); return; }
        if (S.rewarded) { MV.toast('Нагороду за цей малюнок уже отримано. Обери інший!'); return; }
        S.rewarded = true; MV.reward();
      }
      function printBlank() { MV.print({ title: 'Розфарбуй мене!', images: [compose(false).toDataURL('image/png')] }); }
      function printMine() { MV.print({ title: 'Мій малюнок', images: [compose(true).toDataURL('image/png')] }); }

      picker.start();
    }
  };
})();
