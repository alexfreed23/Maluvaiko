/* Сторінка «Розфарбуй за номерами»: картинка → сітка клітинок з номерами кольорів */
(function () {
  'use strict';
  const MV = window.MV, h = MV.h;
  const CELL = 10;

  /* домінантний колір кожної клітинки (а не середній — так мультяшні кольори лишаються чистими) */
  function cellColors(cv, cols, rows) {
    const w = cv.width, hh = cv.height, d = MV.ctx(cv).getImageData(0, 0, w, hh).data, out = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x0 = Math.floor((c * w) / cols), x1 = Math.floor(((c + 1) * w) / cols);
      const y0 = Math.floor((r * hh) / rows), y1 = Math.floor(((r + 1) * hh) / rows);
      const map = new Map();
      for (let y = y0; y < y1; y += 2) for (let x = x0; x < x1; x += 2) {
        const j = (y * w + x) * 4, key = ((d[j] >> 4) << 8) | ((d[j + 1] >> 4) << 4) | (d[j + 2] >> 4);
        let e = map.get(key);
        if (!e) { e = [0, 0, 0, 0]; map.set(key, e); }
        e[0]++; e[1] += d[j]; e[2] += d[j + 1]; e[3] += d[j + 2];
      }
      let best = null;
      for (const e of map.values()) if (!best || e[0] > best[0]) best = e;
      out.push(best ? [best[1] / best[0], best[2] / best[0], best[3] / best[0]] : [255, 255, 255]);
    }
    return out;
  }
  const d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
  /* групування кольорів у Lab: схожі для ока відтінки — один номер, різні — різні номери */
  function kmeans(px, K) {
    const lab = px.map((p) => MV.rgb2lab(p[0], p[1], p[2]));
    const mean = [0, 1, 2].map((k) => lab.reduce((s, p) => s + p[k], 0) / lab.length);
    let first = 0;
    lab.forEach((p, i) => { if (d2(p, mean) < d2(lab[first], mean)) first = i; });
    const C = [lab[first].slice()];
    while (C.length < K) {
      let bi = 0, bd = -1;
      lab.forEach((p, i) => { let m = Infinity; for (const c of C) m = Math.min(m, d2(p, c)); if (m > bd) { bd = m; bi = i; } });
      if (bd < 36) break; // далі лише майже однакові кольори
      C.push(lab[bi].slice());
    }
    let labs = new Array(px.length).fill(0);
    for (let it = 0; it < 14; it++) {
      labs = lab.map((p) => { let bi = 0, bd = Infinity; C.forEach((c, k) => { const dd = d2(p, c); if (dd < bd) { bd = dd; bi = k; } }); return bi; });
      const acc = C.map(() => [0, 0, 0, 0]);
      lab.forEach((p, i) => { const a = acc[labs[i]]; a[0]++; a[1] += p[0]; a[2] += p[1]; a[3] += p[2]; });
      acc.forEach((a, k) => { if (a[0]) C[k] = [a[1] / a[0], a[2] / a[0], a[3] / a[0]]; });
    }
    // колір номера — середній RGB його клітинок (без зсуву через перетворення)
    const rgb = C.map(() => [0, 0, 0, 0]);
    px.forEach((p, i) => { const a = rgb[labs[i]]; a[0]++; a[1] += p[0]; a[2] += p[1]; a[3] += p[2]; });
    return { rgb: rgb.map((a) => (a[0] ? [a[1] / a[0], a[2] / a[0], a[3] / a[0]] : [255, 255, 255])), labels: labs };
  }
  /* одиночні клітинки, оточені іншим кольором, — «шум» складних картинок; вирівнюємо за сусідами */
  function despeckle(labels, cols, rows, passes) {
    let L = labels.slice();
    for (let p = 0; p < passes; p++) {
      const o = L.slice();
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const i = r * cols + c, v = L[i], nb = [];
        if (c > 0) nb.push(L[i - 1]); if (c < cols - 1) nb.push(L[i + 1]);
        if (r > 0) nb.push(L[i - cols]); if (r < rows - 1) nb.push(L[i + cols]);
        if (nb.includes(v)) continue;
        const cnt = {};
        let bk = v, bc = 0;
        for (const x of nb) { cnt[x] = (cnt[x] || 0) + 1; if (cnt[x] > bc) { bc = cnt[x]; bk = x; } }
        if (bc >= Math.min(3, nb.length)) o[i] = bk;
      }
      L = o;
    }
    return L;
  }
  /* палітра від світлого до темного, лише використані кольори */
  function finish(rgb, labels) {
    const used = rgb.map((_, k) => labels.includes(k));
    const keep = rgb.map((c, k) => ({ c, k })).filter((o) => used[o.k]);
    const lum = (c) => 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2];
    keep.sort((a, b) => lum(b.c) - lum(a.c));
    const remap = {}; keep.forEach((o, i) => (remap[o.k] = i));
    return { palette: keep.map((o) => MV.rgbHex(o.c)), labels: labels.map((l) => remap[l]) };
  }
  function quantize(cv, cols, rows, K, passes) {
    const { rgb, labels } = kmeans(cellColors(cv, cols, rows), K);
    return finish(rgb, passes ? despeckle(labels, cols, rows, passes) : labels);
  }
  const textOn = (hex) => { const [r, g, b] = MV.hexRGB(hex); return 0.299 * r + 0.587 * g + 0.114 * b > 150 ? '#2E2546' : '#FFFFFF'; };

  /* мініатюра для головної */
  MV.numbersPreview = async function (sample) {
    const cv = await MV.sampleCanvas(sample, 'color', 240), cols = 12;
    const { palette, labels } = quantize(cv, cols, cols, 6, 0);
    const out = MV.canvas(480, 480), x = out.getContext('2d'), s = 40;
    x.fillStyle = '#fff'; x.fillRect(0, 0, 480, 480);
    x.font = '800 18px Nunito, Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    labels.forEach((l, i) => {
      const c = i % cols, r = (i / cols) | 0;
      if (c + r < 13) { x.fillStyle = palette[l]; x.fillRect(c * s, r * s, s, s); }
      else { x.fillStyle = '#8B83A3'; x.fillText(l + 1, c * s + s / 2, r * s + s / 2 + 1); }
    });
    x.strokeStyle = 'rgba(46,37,70,.25)'; x.lineWidth = 1.5;
    for (let k = 0; k <= cols; k++) { x.beginPath(); x.moveTo(k * s, 0); x.lineTo(k * s, 480); x.moveTo(0, k * s); x.lineTo(480, k * s); x.stroke(); }
    return out;
  };

  MV.pages['za-nomeramy'] = {
    nav: 'За номерами', color: 'mint',
    title: 'Розфарбуй за номерами',
    lead: 'Малюнок ділиться на клітинки з цифрами. Обери колір із потрібним номером і зафарбуй усі такі клітинки — і з’явиться картинка.',
    mount(root) {
      const C = MV.cfg();
      const S = { cv: null, cols: C.cols[2], K: C.k[2], palette: [], ans: [], smooth: true, user: [], rows: 0, sel: 0, painting: false, done: false, cheated: false };
      const svg = MV.s('svg', { class: 'num-svg', role: 'img', 'aria-label': 'Сітка для розфарбовування за номерами' });
      const legend = h('div', { class: 'legend', role: 'radiogroup', 'aria-label': 'Кольори з номерами' });
      const bar = h('i'), progText = h('span', { class: 'tabnum' }, '');
      const picker = MV.picker({ page: 'za-nomeramy', onPick: load });
      this.onShow = () => picker.refresh();

      const colsField = MV.slider({ id: 'num-cols', label: 'Клітинок у рядку', min: C.cols[0], max: C.cols[1], value: S.cols, oninput: (v, fin) => { S.cols = v; if (fin) build(); } });
      const kField = MV.slider({ id: 'num-k', label: 'Кольорів', min: C.k[0], max: C.k[1], value: S.K, oninput: (v, fin) => { S.K = v; if (fin) build(); } });

      const tools = h('aside', { class: 'tools' },
        MV.group('Палітра', legend, h('p', { class: 'muted small' }, 'Обери колір і веди пальцем по клітинках з таким самим номером.')),
        MV.group('Складність', colsField, kField,
          MV.toggle({ id: 'num-smooth', label: 'Прибрати поодинокі клітинки', checked: true, onchange: (v) => { S.smooth = v; build(); } })),
        MV.group('Готово?',
          h('div', { class: 'actions' },
            MV.btn('Друк аркуша', { icon: 'print', cls: 'primary wide', onclick: printSheet }),
            MV.btn('Очистити', { icon: 'trash', onclick: () => { S.user = S.ans.map(() => -1); S.done = false; S.cheated = false; paintAll(); } }),
            MV.btn('Відповідь', { icon: 'eye', onclick: () => { S.cheated = true; S.user = S.ans.slice(); paintAll(); } }),
            MV.btn('Зберегти', { icon: 'save', cls: 'wide', onclick: save }))));

      root.append(h('div', { class: 'wrap' },
        MV.pageHead(this), picker.el,
        h('div', { class: 'workspace' },
          h('div', { class: 'panel stage' },
            h('div', { class: 'stage-head' }, h('h2', { class: 'step' }, h('span', { class: 'num' }, '2'), 'Фарбуй клітинки'),
              h('div', { class: 'prog' }, h('div', { class: 'progress' }, bar), progText)),
            h('div', { class: 'paper pad' }, svg)),
          tools)));

      async function load(src) {
        S.cv = await MV.sourceCanvas(src, 640, false);
        build();
      }
      function build() {
        if (!S.cv) return;
        const cols = S.cols, rows = Math.max(4, Math.round((cols * S.cv.height) / S.cv.width));
        S.rows = rows;
        const res = quantize(S.cv, cols, rows, S.K, S.smooth ? (MV.lv() <= 2 ? 2 : 1) : 0);
        S.palette = res.palette; S.ans = res.labels; S.user = S.ans.map(() => -1); S.done = false; S.cheated = false;
        if (S.sel >= S.palette.length) S.sel = 0;
        svg.innerHTML = '';
        svg.setAttribute('viewBox', `0 0 ${cols * CELL} ${rows * CELL}`);
        svg.style.maxWidth = `min(100%, calc(72vh * ${(cols / rows).toFixed(4)}))`;
        const fs = CELL * 0.52;
        S.ans.forEach((a, i) => {
          const x = (i % cols) * CELL, y = ((i / cols) | 0) * CELL;
          svg.append(MV.s('rect', { x, y, width: CELL, height: CELL, class: 'cell' }));
          const t = MV.s('text', { x: x + CELL / 2, y: y + CELL / 2 + 0.3, 'font-size': fs, class: 'cnum' });
          t.textContent = a + 1; svg.append(t);
        });
        renderLegend(); paintAll();
      }
      function renderLegend() {
        legend.innerHTML = '';
        S.palette.forEach((c, k) => {
          const b = h('button', { type: 'button', class: 'lg-btn', 'aria-pressed': k === S.sel, onclick: () => { S.sel = k; renderLegend(); } },
            h('span', { class: 'lg-sw', style: `background:${c};color:${textOn(c)}` }, String(k + 1)),
            h('span', { class: 'lg-left tabnum', 'data-k': k }, ''));
          legend.append(b);
        });
        updateCounts();
      }
      function paintCell(i) {
        const rect = svg.children[i * 2], text = svg.children[i * 2 + 1], u = S.user[i];
        if (u < 0) { rect.style.fill = ''; rect.style.fillOpacity = ''; text.style.display = ''; text.classList.remove('bad'); return; }
        rect.style.fill = S.palette[u];
        if (u === S.ans[i]) { rect.style.fillOpacity = '1'; text.style.display = 'none'; text.classList.remove('bad'); }
        else { rect.style.fillOpacity = '0.45'; text.style.display = ''; text.classList.add('bad'); }
      }
      function paintAll() { S.user.forEach((_, i) => paintCell(i)); updateCounts(); }
      function updateCounts() {
        let ok = 0; const left = S.palette.map(() => 0);
        S.ans.forEach((a, i) => { if (S.user[i] === a) ok++; else left[a]++; });
        legend.querySelectorAll('.lg-left').forEach((el) => { const k = +el.dataset.k; el.textContent = left[k] ? `ще ${left[k]}` : 'готово'; });
        const pct = S.ans.length ? Math.round((ok / S.ans.length) * 100) : 0;
        bar.style.width = pct + '%'; progText.textContent = pct + '%';
        if (ok === S.ans.length && S.ans.length && !S.done) {
          S.done = true;
          if (S.cheated) MV.toast('Відповідь показано. Очисти й спробуй сам!'); else MV.reward();
        }
      }
      function cellAt(e) {
        const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
        const p = pt.matrixTransform(svg.getScreenCTM().inverse());
        const c = Math.floor(p.x / CELL), r = Math.floor(p.y / CELL);
        return c >= 0 && r >= 0 && c < S.cols && r < S.rows ? r * S.cols + c : -1;
      }
      function hit(e) {
        const i = cellAt(e);
        if (i < 0 || S.user[i] === S.sel) return;
        S.user[i] = S.sel; paintCell(i); updateCounts();
      }
      svg.addEventListener('pointerdown', (e) => { e.preventDefault(); S.painting = true; svg.setPointerCapture(e.pointerId); hit(e); });
      svg.addEventListener('pointermove', (e) => { if (S.painting) hit(e); });
      svg.addEventListener('pointerup', () => (S.painting = false));
      svg.addEventListener('pointercancel', () => (S.painting = false));

      function sheetSVG() {
        const W = S.cols * CELL, H = S.rows * CELL, n = S.palette.length;
        const lgY = H + 8, r = 5.5, lgH = 22, step = Math.min(W / n, 34);
        let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 ${W + 4} ${H + lgH + 6}" width="${(W + 4) * 6}" height="${(H + lgH + 6) * 6}"><rect x="-2" y="-2" width="${W + 4}" height="${H + lgH + 6}" fill="#fff"/>`;
        S.ans.forEach((a, i) => {
          const x = (i % S.cols) * CELL, y = ((i / S.cols) | 0) * CELL;
          s += `<rect x="${x}" y="${y}" width="${CELL}" height="${CELL}" fill="#fff" stroke="#9C95B2" stroke-width=".35"/><text x="${x + 5}" y="${y + 5.4}" font-family="Nunito, Arial, sans-serif" font-weight="700" font-size="5" fill="#5B5376" text-anchor="middle" dominant-baseline="middle">${a + 1}</text>`;
        });
        S.palette.forEach((c, k) => {
          const cx = k * step + step / 2 + (W - step * n) / 2;
          s += `<circle cx="${cx}" cy="${lgY + 7}" r="${r}" fill="${c}" stroke="#2E2546" stroke-width=".6"/><text x="${cx}" y="${lgY + 7.4}" font-family="Nunito, Arial, sans-serif" font-weight="800" font-size="5.5" fill="${textOn(c)}" text-anchor="middle" dominant-baseline="middle">${k + 1}</text>`;
        });
        return { svg: s + '</svg>', w: (W + 4) * 6, h: (H + lgH + 6) * 6 };
      }
      function printSheet() {
        if (!S.ans.length) return;
        MV.print({ title: 'Розфарбуй за номерами', hint: 'Кожна цифра — це колір із кружечків унизу. Зафарбуй клітинки, і з’явиться картинка!', images: [MV.svgURL(sheetSVG().svg)] });
      }
      function save() {
        const s = 24, c = MV.canvas(S.cols * s, S.rows * s), x = c.getContext('2d');
        x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
        x.font = '700 12px Nunito, Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
        S.ans.forEach((a, i) => {
          const cx = (i % S.cols) * s, cy = ((i / S.cols) | 0) * s, u = S.user[i];
          if (u >= 0) { x.globalAlpha = u === a ? 1 : 0.4; x.fillStyle = S.palette[u]; x.fillRect(cx, cy, s, s); x.globalAlpha = 1; }
          if (u !== a) { x.fillStyle = '#5B5376'; x.fillText(a + 1, cx + s / 2, cy + s / 2 + 1); }
          x.strokeStyle = 'rgba(46,37,70,.2)'; x.strokeRect(cx + 0.5, cy + 0.5, s, s);
        });
        MV.download(c, 'malyuvayko-za-nomeramy.png');
      }

      picker.start();
    }
  };
})();
