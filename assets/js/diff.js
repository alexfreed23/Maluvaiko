/* Сторінка «Знайди відмінності»: друга копія картинки з автоматично зробленими змінами */
(function () {
  'use strict';
  const MV = window.MV, h = MV.h;
  const SIZE = 480;

  function rgb2hsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
    let hh = 0, s = 0;
    if (mx !== mn) {
      const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      hh = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; hh /= 6;
    }
    return [hh, s, l];
  }
  function hsl2rgb(hh, s, l) {
    if (!s) return [l * 255, l * 255, l * 255];
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
    const f = (t) => { if (t < 0) t += 1; if (t > 1) t -= 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 0.5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
    return [f(hh + 1 / 3) * 255, f(hh) * 255, f(hh - 1 / 3) * 255];
  }
  function shape(x, kind, cx, cy, r, color) {
    x.save(); x.translate(cx, cy);
    x.fillStyle = color; x.strokeStyle = '#2E2546'; x.lineWidth = 3; x.lineJoin = 'round';
    x.beginPath();
    if (kind === 'star') {
      for (let i = 0; i < 10; i++) { const a = (Math.PI / 5) * i - Math.PI / 2, rr = i % 2 ? r * 0.45 : r; x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
      x.closePath();
    } else if (kind === 'heart') {
      x.moveTo(0, r * 0.85);
      x.bezierCurveTo(-r * 1.3, -r * 0.1, -r * 0.6, -r * 1.05, 0, -r * 0.4);
      x.bezierCurveTo(r * 0.6, -r * 1.05, r * 1.3, -r * 0.1, 0, r * 0.85);
    } else if (kind === 'flower') {
      for (let i = 0; i < 5; i++) { const a = (Math.PI * 2 * i) / 5; x.moveTo(Math.cos(a) * r * 0.55 + r * 0.42, Math.sin(a) * r * 0.55); x.arc(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, r * 0.42, 0, Math.PI * 2); }
    } else { x.arc(0, 0, r * 0.75, 0, Math.PI * 2); }
    x.fill(); x.stroke();
    if (kind === 'flower') { x.beginPath(); x.fillStyle = '#FFC93C'; x.arc(0, 0, r * 0.3, 0, Math.PI * 2); x.fill(); x.stroke(); }
    x.restore();
  }

  /* створює змінену копію та список відмінностей {x,y,r} */
  function makeDiffs(base, N, R, subtle) {
    const alt = MV.canvas(SIZE, SIZE), ax = MV.ctx(alt);
    ax.drawImage(base, 0, 0);
    const img = ax.getImageData(0, 0, SIZE, SIZE), d = img.data;
    const lumAt = (x, y) => { const j = (y * SIZE + x) * 4; return 0.299 * d[j] + 0.587 * d[j + 1] + 0.114 * d[j + 2]; };
    const cands = [];
    for (let k = 0; k < 500; k++) {
      const x = (R + 8 + Math.random() * (SIZE - 2 * R - 16)) | 0, y = (R + 8 + Math.random() * (SIZE - 2 * R - 16)) | 0;
      let s = 0, s2 = 0, n = 0;
      for (let dy = -R; dy <= R; dy += 4) for (let dx = -R; dx <= R; dx += 4) { const v = lumAt(x + dx, y + dy); s += v; s2 += v * v; n++; }
      cands.push({ x, y, score: Math.sqrt(Math.max(0, s2 / n - (s / n) ** 2)) + Math.random() * 6 });
    }
    cands.sort((a, b) => b.score - a.score);
    const chosen = [];
    for (const minD of [3 * R, 2.4 * R, 1.8 * R]) {
      for (const c of cands) {
        if (chosen.length >= N) break;
        if (chosen.every((o) => Math.hypot(o.x - c.x, o.y - c.y) > minD)) chosen.push(c);
      }
      if (chosen.length >= N) break;
    }
    const diffs = [], shapes = [];
    const kinds = ['star', 'heart', 'flower', 'dot'];
    chosen.forEach((c, k) => {
      let done = false;
      if (k % 3 !== 2) done = recolor(c);
      if (!done) {
        const color = MV.kidColors[(Math.random() * 6) | 0];
        shapes.push([kinds[(Math.random() * kinds.length) | 0], c.x, c.y, R * (subtle ? 0.48 : 0.62), color]);
        diffs.push({ x: c.x, y: c.y, r: R });
      }
    });
    function recolor(c) {
      // шукаємо «пляму» одного кольору поруч із точкою
      for (let t = 0; t < 12; t++) {
        const sx = c.x + (((Math.random() - 0.5) * R) | 0), sy = c.y + (((Math.random() - 0.5) * R) | 0);
        const j0 = (sy * SIZE + sx) * 4, seed = [d[j0], d[j0 + 1], d[j0 + 2]];
        const [, , sl] = rgb2hsl(...seed);
        if (sl < 0.16 || sl > 0.96) continue;
        let clipped = 0;
        const lim = R * 2.4, seen = new Uint8Array(SIZE * SIZE), st = [sy * SIZE + sx], px = [];
        seen[st[0]] = 1;
        while (st.length) {
          const i = st.pop(), x = i % SIZE, y = (i - x) / SIZE;
          const j = i * 4;
          if (Math.abs(d[j] - seed[0]) + Math.abs(d[j + 1] - seed[1]) + Math.abs(d[j + 2] - seed[2]) > 60) continue;
          if (Math.hypot(x - sx, y - sy) > lim) { clipped++; continue; }
          px.push(i);
          for (const nb of [i - 1, i + 1, i - SIZE, i + SIZE]) if (nb >= 0 && nb < SIZE * SIZE && !seen[nb]) { seen[nb] = 1; st.push(nb); }
        }
        if (px.length < (subtle ? 60 : 120) || clipped > px.length * 0.02) continue;
        const [sh, ss] = rgb2hsl(...seed);
        const newH = ss < 0.18 ? Math.random() : (sh + (subtle ? 0.1 + Math.random() * 0.12 : 0.3 + Math.random() * 0.4)) % 1;
        let mx = 0, my = 0;
        for (const i of px) {
          const j = i * 4, [, s, l] = rgb2hsl(d[j], d[j + 1], d[j + 2]);
          const rgb = hsl2rgb(newH, ss < 0.18 ? 0.7 : Math.max(0.55, s), Math.min(0.72, Math.max(0.38, l)));
          d[j] = rgb[0]; d[j + 1] = rgb[1]; d[j + 2] = rgb[2];
          mx += i % SIZE; my += (i / SIZE) | 0;
        }
        mx /= px.length; my /= px.length;
        let far = 0; for (const i of px) far = Math.max(far, Math.hypot((i % SIZE) - mx, ((i / SIZE) | 0) - my));
        diffs.push({ x: mx, y: my, r: Math.max(20, Math.min(far + 6, R * 2.4)) });
        return true;
      }
      return false;
    }
    ax.putImageData(img, 0, 0);
    shapes.forEach((s) => shape(ax, ...s));
    return { alt, diffs };
  }

  MV.pages.vidminnosti = {
    nav: 'Відмінності', color: 'grape',
    title: 'Знайди відмінності',
    lead: 'Друга картинка трошки змінилась: десь інший колір, десь з’явилась зірочка чи сердечко. Торкнись місця, де бачиш різницю.',
    mount(root) {
      const C = MV.cfg();
      const S = { base: null, alt: null, diffs: [], found: new Set(), N: C.diff[2], cheated: false };
      const c1 = h('canvas', { width: SIZE, height: SIZE }), c2 = h('canvas', { width: SIZE, height: SIZE });
      const o1 = MV.s('svg', { viewBox: `0 0 ${SIZE} ${SIZE}` }), o2 = MV.s('svg', { viewBox: `0 0 ${SIZE} ${SIZE}` });
      const box1 = h('div', { class: 'diff-box', 'aria-label': 'Перша картинка' }, c1, o1);
      const box2 = h('div', { class: 'diff-box', 'aria-label': 'Друга картинка' }, c2, o2);
      const status = h('div', { class: 'status tabnum' }, '');
      const stars = h('div', { class: 'found-stars', 'aria-hidden': 'true' });
      const picker = MV.picker({ page: 'vidminnosti', onPick: load });
      this.onShow = () => picker.refresh();

      const nField = MV.slider({ id: 'diff-n', label: 'Скільки відмінностей', min: C.diff[0], max: C.diff[1], value: S.N, oninput: (v, fin) => { S.N = v; if (fin) generate(); } });
      const tools = h('aside', { class: 'tools' },
        MV.group('Гра', nField, stars),
        MV.group('Готово?',
          h('div', { class: 'actions' },
            MV.btn('Підказка', { icon: 'bulb', onclick: hint }),
            MV.btn('Нові відмінності', { icon: 'shuffle', onclick: generate }),
            MV.btn('Показати всі', { icon: 'eye', onclick: () => { S.cheated = true; S.diffs.forEach((_, i) => mark(i, true)); update(); } }),
            MV.btn('Друк', { icon: 'print', cls: 'primary', onclick: printPair }))));

      root.append(h('div', { class: 'wrap' },
        MV.pageHead(this), picker.el,
        h('div', { class: 'workspace' },
          h('div', { class: 'panel stage' },
            h('div', { class: 'stage-head' }, h('h2', { class: 'step' }, h('span', { class: 'num' }, '2'), 'Шукай різницю'), status),
            h('div', { class: 'diff-pair' }, box1, box2)),
          tools)));

      async function load(src) {
        S.base = await MV.sourceCanvas(src, SIZE, true);
        c1.getContext('2d').drawImage(S.base, 0, 0);
        generate();
      }
      function generate() {
        if (!S.base) return;
        const res = makeDiffs(S.base, S.N, C.diffR, C.subtle);
        S.alt = res.alt; S.diffs = res.diffs; S.found = new Set(); S.cheated = false;
        c2.getContext('2d').drawImage(S.alt, 0, 0);
        o1.innerHTML = ''; o2.innerHTML = '';
        update();
      }
      function update() {
        status.textContent = S.found.size === S.diffs.length ? `Усі ${S.diffs.length} знайдено!` : `Знайдено ${S.found.size} з ${S.diffs.length}`;
        stars.innerHTML = '';
        S.diffs.forEach((_, i) => stars.append(h('span', { class: S.found.has(i) ? 'on' : '' })));
      }
      function mark(i, reveal) {
        if (S.found.has(i)) return;
        S.found.add(i);
        const dd = S.diffs[i];
        for (const o of [o1, o2]) o.append(MV.s('circle', { cx: dd.x, cy: dd.y, r: dd.r, class: reveal ? 'ring shown' : 'ring' }));
      }
      function click(e, canvas) {
        if (!S.diffs.length) return;
        const r = canvas.getBoundingClientRect(), x = ((e.clientX - r.left) * SIZE) / r.width, y = ((e.clientY - r.top) * SIZE) / r.height;
        let bi = -1, bd = Infinity;
        S.diffs.forEach((dd, i) => { const q = Math.hypot(dd.x - x, dd.y - y); if (!S.found.has(i) && q < dd.r * 1.25 + 8 && q < bd) { bd = q; bi = i; } });
        if (bi >= 0) {
          mark(bi, false); update();
          if (S.found.size === S.diffs.length) { if (S.cheated) MV.toast('Усі знайдено!'); else MV.reward(); }
        } else if (![...S.found].some((i) => Math.hypot(S.diffs[i].x - x, S.diffs[i].y - y) < S.diffs[i].r)) {
          for (const o of [o1, o2]) {
            const m = MV.s('g', { class: 'miss', transform: `translate(${x} ${y})` });
            m.append(MV.s('path', { d: 'M-9 -9 L9 9 M9 -9 L-9 9' }));
            o.append(m); setTimeout(() => m.remove(), 700);
          }
        }
      }
      box1.addEventListener('click', (e) => click(e, c1));
      box2.addEventListener('click', (e) => click(e, c2));
      function hint() {
        const left = S.diffs.map((_, i) => i).filter((i) => !S.found.has(i));
        if (!left.length) return;
        const dd = S.diffs[left[(Math.random() * left.length) | 0]];
        const c = MV.s('circle', { cx: dd.x, cy: dd.y, r: dd.r * 1.8, class: 'hint-ring' });
        o2.append(c); setTimeout(() => c.remove(), 1600);
      }
      function printPair() {
        if (!S.alt) return;
        MV.print({ title: `Знайди ${S.diffs.length} відмінностей`, hint: 'Обведи олівцем усе, що відрізняється на другій картинці.', images: [S.base.toDataURL('image/png'), S.alt.toDataURL('image/png')] });
      }

      picker.start();
    }
  };
})();
