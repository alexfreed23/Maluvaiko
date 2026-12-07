/* Сторінка «З'єднай крапки»: контури картинки → пронумеровані крапки (одна або кілька ліній). Друк або гра онлайн. */
(function () {
  'use strict';
  const MV = window.MV, h = MV.h;
  const LINE_COLORS = ['#FF4F8B', '#FF8A3D', '#E8A900', '#2FC48D', '#3DB4FF', '#8B5CF6'];
  const DIRS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  const dirIndex = (dx, dy) => DIRS.findIndex((d) => d[0] === dx && d[1] === dy);
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

  function area(p) {
    let a = 0;
    for (let i = 0; i < p.length; i++) { const u = p[i], v = p[(i + 1) % p.length]; a += u[0] * v[1] - v[0] * u[1]; }
    return a / 2;
  }
  const orient = (p) => (area(p) < 0 ? p.reverse() : p); // за годинниковою стрілкою на екрані
  function polyLen(p, closed) {
    let L = 0;
    for (let i = 1; i < p.length; i++) L += dist(p[i - 1], p[i]);
    return closed ? L + dist(p[p.length - 1], p[0]) : L;
  }

  let hiddenSvg = null;
  function pathPoly(d, scale, closed) {
    if (!hiddenSvg) {
      hiddenSvg = MV.s('svg', { width: 0, height: 0, 'aria-hidden': 'true', style: 'position:absolute;left:-9999px' });
      document.body.append(hiddenSvg);
    }
    const p = MV.s('path', { d });
    hiddenSvg.append(p);
    const L = p.getTotalLength(), n = Math.max(40, Math.round(L * 1.2)), pts = [];
    const last = closed ? n - 1 : n;
    for (let i = 0; i <= last; i++) { const q = p.getPointAtLength((L * i) / n); pts.push([q.x * scale, q.y * scale]); }
    p.remove();
    return closed ? orient(pts) : pts;
  }

  /* фото → маски предметів: фон «заливається» від країв кадру з допуском (працює і з нерівним фоном),
     дірки в предметі закриваються, дрібниці відкидаються. Повертає маски від найбільшої. */
  function silhouettes(cv, sens) {
    const w = cv.width, hh = cv.height, n = w * hh, d = MV.ctx(cv).getImageData(0, 0, w, hh).data;
    let R = new Float32Array(n), G = new Float32Array(n), B = new Float32Array(n);
    for (let i = 0, j = 0; i < n; i++, j += 4) { R[i] = d[j]; G[i] = d[j + 1]; B[i] = d[j + 2]; }
    R = MV.boxBlur(R, w, hh, 2); G = MV.boxBlur(G, w, hh, 2); B = MV.boxBlur(B, w, hh, 2);
    const L = new Float32Array(n), A = new Float32Array(n), Bb = new Float32Array(n);
    for (let i = 0; i < n; i++) { const c = MV.rgb2lab(R[i], G[i], B[i]); L[i] = c[0]; A[i] = c[1]; Bb[i] = c[2]; }
    const step = 1.6 + sens * 0.55;          // крок між сусідніми пікселями фону (плавний градієнт — так, різкий край — ні)
    const far = 10 + sens * 4.2;             // наскільки фон може відрізнятися від кольорів краю кадру
    const seeds = [];
    for (let x = 0; x < w; x += 3) seeds.push(x, n - w + x);
    for (let y = 0; y < hh; y += 3) seeds.push(y * w, y * w + w - 1);
    // кольори краю; рідкісні (предмет, що торкається краю кадру) не вважаємо фоном
    const refMap = new Map(), keyOf = (i) => `${Math.round(L[i] / 6)},${Math.round(A[i] / 6)},${Math.round(Bb[i] / 6)}`;
    for (const i of seeds) { const k = keyOf(i), e = refMap.get(k); if (e) e.n++; else refMap.set(k, { n: 1, c: [L[i], A[i], Bb[i]] }); }
    const minN = Math.max(2, seeds.length * 0.015);
    const ref = [...refMap.values()].filter((e) => e.n >= minN).map((e) => e.c);
    const near = (i) => { for (const c of ref) if ((L[i] - c[0]) ** 2 + (A[i] - c[1]) ** 2 + (Bb[i] - c[2]) ** 2 < far * far) return true; return false; };
    const bg = new Uint8Array(n), st = [];
    for (const i of seeds) if (!bg[i] && near(i)) { bg[i] = 1; st.push(i); }
    while (st.length) {
      const i = st.pop(), x = i % w;
      for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) {
        if (j < 0 || j >= n || bg[j]) continue;
        const dd = (L[i] - L[j]) ** 2 + (A[i] - A[j]) ** 2 + (Bb[i] - Bb[j]) ** 2;
        if (dd < step * step && near(j)) { bg[j] = 1; st.push(j); }
      }
    }
    let m = new Uint8Array(n);
    for (let i = 0; i < n; i++) m[i] = bg[i] ? 0 : 1;
    for (let k = 0; k < 2; k++) m = MV.erode(m, w, hh);   // відкриття: відрізаємо тонкі «містки»
    for (let k = 0; k < 2; k++) m = MV.dilate(m, w, hh);
    for (let k = 0; k < 3; k++) m = MV.dilate(m, w, hh);  // закриття: зшиваємо розриви
    for (let k = 0; k < 3; k++) m = MV.erode(m, w, hh);
    // закриваємо дірки: усе, що не з'єднане з краєм кадру, — частина предмета
    const out = new Uint8Array(n);
    for (let i = 0; i < n; i++) out[i] = m[i] ? 0 : 1;
    const { lab: hl, sizes: hs } = MV.label(out, w, hh), edge = new Set();
    for (let x = 0; x < w; x++) { edge.add(hl[x]); edge.add(hl[n - w + x]); }
    for (let y = 0; y < hh; y++) { edge.add(hl[y * w]); edge.add(hl[y * w + w - 1]); }
    for (let i = 0; i < n; i++) if (!m[i] && !edge.has(hl[i])) m[i] = 1;
    void hs;
    const { lab, sizes } = MV.label(m, w, hh);
    const ids = [];
    for (let i = 1; i < sizes.length; i++) if (sizes[i] >= n * 0.01) ids.push(i);
    ids.sort((a, b) => sizes[b] - sizes[a]);
    // предмет, що займає майже весь кадр, означає «фон не знайдено»
    if (!ids.length || sizes[ids[0]] > n * 0.92) return [];
    return ids.slice(0, 4).filter((id) => sizes[id] >= sizes[ids[0]] * 0.12).map((id) => {
      const one = new Uint8Array(n);
      for (let i = 0; i < n; i++) if (lab[i] === id) one[i] = 1;
      return one;
    });
  }
  /* обхід зовнішнього контуру (Moore neighbour tracing) */
  function trace(m, w, hh) {
    let s = -1;
    for (let i = 0; i < m.length; i++) if (m[i]) { s = i; break; }
    if (s < 0) return [];
    const at = (x, y) => x >= 0 && y >= 0 && x < w && y < hh && m[y * w + x] === 1;
    const sx = s % w, sy = (s - sx) / w;
    let cx = sx, cy = sy, b = 4;
    const out = [[sx, sy]];
    for (let step = 0; step < w * hh; step++) {
      let found = -1;
      for (let k = 1; k <= 8; k++) { const dd = (b + k) % 8; if (at(cx + DIRS[dd][0], cy + DIRS[dd][1])) { found = dd; break; } }
      if (found < 0) break;
      const prev = (found + 7) % 8, bx = cx + DIRS[prev][0], by = cy + DIRS[prev][1];
      cx += DIRS[found][0]; cy += DIRS[found][1];
      b = dirIndex(bx - cx, by - cy);
      if (cx === sx && cy === sy) break;
      out.push([cx, cy]);
    }
    return out;
  }
  function smooth(p, r) {
    const n = p.length, o = [];
    for (let i = 0; i < n; i++) {
      let x = 0, y = 0;
      for (let k = -r; k <= r; k++) { const q = p[(i + k + n) % n]; x += q[0]; y += q[1]; }
      o.push([x / (2 * r + 1), y / (2 * r + 1)]);
    }
    return o;
  }
  function segDist(p, a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy;
    if (!L) return dist(p, a);
    const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L));
    return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
  }

  /* вибір N крапок на одній лінії: спершу кути (RDP), потім рівномірно доповнюємо довгі проміжки */
  function pickPoints(poly, N, minGap, closed) {
    let P = poly;
    const n = P.length;
    if (closed) {
      let s = 0;
      for (let i = 1; i < n; i++) { const dy = P[i][1] - P[s][1]; if (dy < -0.5 || (Math.abs(dy) <= 0.5 && P[i][0] < P[s][0])) s = i; }
      P = P.slice(s).concat(P.slice(0, s));
    }
    const end = closed ? n : n - 1; // індекс «кінця» (для замкненої — повернення до 0)
    const at = (i) => P[i % n];
    const cum = new Float64Array(end + 1);
    for (let i = 1; i <= end; i++) cum[i] = cum[i - 1] + dist(at(i - 1), at(i));
    let mid = end;
    if (closed) { let far = 0; for (let i = 1; i < n; i++) { const dd = dist(P[0], P[i]); if (dd > far) { far = dd; mid = i; } } }
    function rdp(eps) {
      const keep = new Uint8Array(end + 1); keep[0] = 1; keep[mid] = 1; if (!closed) keep[end] = 1;
      const st = closed ? [[0, mid], [mid, end]] : [[0, end]];
      while (st.length) {
        const [a, b] = st.pop(), A = at(a), B = at(b);
        let md = -1, mi = -1;
        for (let i = a + 1; i < b; i++) { const dd = segDist(P[i], A, B); if (dd > md) { md = dd; mi = i; } }
        if (md > eps) { keep[mi] = 1; st.push([a, mi], [mi, b]); }
      }
      const idx = [];
      for (let i = 0; i < (closed ? n : end + 1); i++) if (keep[i]) idx.push(i);
      return idx;
    }
    const K = Math.max(closed ? 3 : 2, Math.min(N, Math.round(N * 0.5)));
    let lo = 0.2, hi = Math.max(60, cum[end]), idx = rdp(hi);
    for (let it = 0; it < 22; it++) {
      const m = (lo + hi) / 2, r = rdp(m);
      if (r.length > K) lo = m; else { hi = m; idx = r; }
    }
    const tail = closed ? cum[end] : Infinity;
    const filtered = [idx[0]];
    for (let j = 1; j < idx.length; j++) {
      const ok = cum[idx[j]] - cum[filtered[filtered.length - 1]] >= minGap && tail - cum[idx[j]] >= minGap;
      if (ok || (!closed && idx[j] === end)) filtered.push(idx[j]);
    }
    idx = filtered;
    while (idx.length < N) {
      let gi = -1, gl = 0;
      const span = closed ? idx.length : idx.length - 1;
      for (let j = 0; j < span; j++) {
        const a = idx[j], b = j + 1 < idx.length ? idx[j + 1] : end, L = cum[b] - cum[a];
        if (L > gl) { gl = L; gi = j; }
      }
      if (gi < 0) break;
      const a = idx[gi], b = gi + 1 < idx.length ? idx[gi + 1] : end, target = cum[a] + gl / 2;
      let l2 = a, h2 = b;
      while (h2 - l2 > 1) { const m = (l2 + h2) >> 1; if (cum[m] < target) l2 = m; else h2 = m; }
      const ins = cum[h2] - target < target - cum[l2] ? h2 : l2;
      if (ins <= a || ins >= b) break;
      idx.splice(gi + 1, 0, ins);
    }
    return idx.map((i) => at(i));
  }

  /* кілька контурів → один пронумерований список крапок */
  function buildPoints(contours, N, minGap) {
    const lens = contours.map((c) => polyLen(c.poly, !c.open));
    const total = lens.reduce((a, b) => a + b, 0);
    const pts = [], segs = [];
    contours.forEach((c, i) => {
      const want = Math.max(c.open ? 3 : 4, Math.round((N * lens[i]) / total));
      const p = pickPoints(c.poly, want, Math.min(minGap, lens[i] / (want + 1)), !c.open);
      if (p.length < 2) return;
      segs.push({ start: pts.length, end: pts.length + p.length - 1, closed: !c.open });
      p.forEach((q) => pts.push(q));
    });
    return { pts, segs };
  }

  /* розміщення номерів так, щоб не налазили на крапки */
  function layout(pts, segs, W, H) {
    const n = pts.length, base = Math.max(W, H) / 600;
    let L = 0;
    segs.forEach((s) => { for (let i = s.start + 1; i <= s.end; i++) L += dist(pts[i - 1], pts[i]); });
    const spacing = L / Math.max(1, n);
    const fs = Math.max(7.5 * base, Math.min(15 * base, spacing * 0.55));
    const r = Math.max(2.2 * base, Math.min(4.4 * base, spacing * 0.13));
    const off = fs * 0.9;
    const labels = [];
    const rot = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
    const segOf = new Array(n);
    segs.forEach((s) => { for (let i = s.start; i <= s.end; i++) segOf[i] = s; });
    for (let i = 0; i < n; i++) {
      const s = segOf[i], p = pts[i];
      let ai = i - 1, bi = i + 1;
      if (ai < s.start) ai = s.closed ? s.end : i;
      if (bi > s.end) bi = s.closed ? s.start : i;
      const a = pts[ai], b = pts[bi];
      let tx = b[0] - a[0], ty = b[1] - a[1];
      const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
      const nx = ty, ny = -tx;
      const cands = [[nx, ny], rot(nx, ny, 0.7), rot(nx, ny, -0.7), rot(nx, ny, 1.35), rot(nx, ny, -1.35), [-nx, -ny], rot(nx, ny, 2.3), rot(nx, ny, -2.3)];
      let best = null, bs = -Infinity;
      cands.forEach(([ux, uy], ci) => {
        const lx = p[0] + ux * off, ly = p[1] + uy * off;
        let md = 1e9;
        for (let j = 0; j < n; j++) if (j !== i) { const dx = pts[j][0] - lx, dy = pts[j][1] - ly; if (Math.abs(dx) < md && Math.abs(dy) < md) md = Math.min(md, Math.hypot(dx, dy)); }
        for (const Lb of labels) { const dd = Math.hypot(Lb.x - lx, Lb.y - ly) * 0.8; if (dd < md) md = dd; }
        const score = Math.min(md, fs * 1.3) - ci * 0.02;
        if (score > bs) { bs = score; best = [lx, ly]; }
      });
      labels.push({ x: best[0], y: best[1] });
    }
    return { labels, fs, r, base, segOf };
  }

  function buildSheetSVG(st, opts) {
    const { pts, segs, W, H } = st, { labels, fs, r, base } = layout(pts, segs, W, H);
    const starts = new Set(segs.map((s) => s.start));
    const pad = 34 * base, vb = [-pad, -pad, W + 2 * pad, H + 2 * pad], k = 1800 / Math.max(vb[2], vb[3]);
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(' ')}" width="${Math.round(vb[2] * k)}" height="${Math.round(vb[3] * k)}"><rect x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}" fill="#fff"/>`;
    if (opts.outline) s += `<path d="${st.polyD}" fill="none" stroke="#C9C3DB" stroke-width="${2 * base}" stroke-dasharray="${6 * base} ${7 * base}"/>`;
    pts.forEach((p, i) => {
      const st0 = starts.has(i);
      s += `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${(st0 ? r * 1.6 : r).toFixed(2)}" fill="${st0 ? '#FF4F8B' : '#2E2546'}"/>`;
      s += `<text x="${labels[i].x.toFixed(1)}" y="${labels[i].y.toFixed(1)}" font-family="Nunito, Arial, sans-serif" font-weight="${st0 ? 900 : 700}" font-size="${fs.toFixed(1)}" fill="#2E2546" text-anchor="middle" dominant-baseline="central">${i + 1}</text>`;
    });
    return { svg: s + '</svg>', w: Math.round(vb[2] * k), h: Math.round(vb[3] * k) };
  }

  const contoursOf = (sample, scale, firstOnly) => {
    const items = sample.dots.map((x) => (typeof x === 'string' ? { d: x } : x));
    return (firstOnly ? items.slice(0, 1) : items).map((it) => ({ poly: pathPoly(it.d, scale, !it.open), open: !!it.open }));
  };

  /* мініатюра для головної сторінки */
  MV.dotsPreview = function (sample, N, connected) {
    const { pts, segs } = buildPoints(contoursOf(sample, 1, true), N, 14);
    const { labels } = layout(pts, segs, 400, 400);
    const svg = MV.s('svg', { viewBox: '30 50 340 320', class: 'dots-thumb', 'aria-hidden': 'true' });
    svg.append(MV.s('polyline', { points: pts.slice(0, connected).map((p) => p.join(',')).join(' '), fill: 'none', stroke: '#3DB4FF', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
    pts.forEach((p, i) => {
      svg.append(MV.s('circle', { cx: p[0], cy: p[1], r: i === 0 ? 9 : 7, fill: i === 0 ? '#FF4F8B' : '#2E2546' }));
      const L = labels[i], t = MV.s('text', { x: p[0] + (L.x - p[0]) * 1.6, y: p[1] + (L.y - p[1]) * 1.6, 'font-size': 22, class: 'dlabel' });
      t.textContent = i + 1; svg.append(t);
    });
    return svg;
  };

  MV.pages.krapky = {
    nav: 'Крапки', color: 'sky',
    title: "З'єднай крапки",
    lead: 'Контури малюнка стають крапками з номерами. Рожева крапка — початок нової лінії. Друкуй аркуш для олівця або веди лінію від 1 до останньої прямо тут.',
    mount(root) {
      const C = MV.cfg(), firstOnly = MV.lv() <= 1;
      const S = { pts: [], segs: [], W: 600, H: 600, N: C.dots[2], sens: 5, next: 0, done: false, hint: MV.lv() <= 2, outline: MV.lv() <= 1, contours: null, polyD: '', reveal: '', name: '', src: null, drawing: false };
      const svg = MV.s('svg', { class: 'dots-svg', role: 'img', 'aria-label': 'Гра з крапками' });
      const status = h('div', { class: 'status tabnum' }, '');
      const picker = MV.picker({ page: 'krapky', onPick: load });
      this.onShow = () => picker.refresh();

      const nField = MV.slider({ id: 'dots-n', label: 'Кількість крапок', min: C.dots[0], max: C.dots[1], value: S.N, oninput: (v, fin) => { S.N = v; if (fin) regen(); } });
      const sensField = MV.slider({ id: 'dots-sens', label: 'Чутливість до фону', min: 1, max: 10, value: S.sens, oninput: (v, fin) => { S.sens = v; if (fin) loadPhoto(); } });
      const photoGroup = MV.group('Налаштування фото', sensField,
        h('p', { class: 'muted small' }, 'Предмет на однотонному фоні дає найкращий контур.'));
      photoGroup.hidden = true;

      const tools = h('aside', { class: 'tools' },
        MV.group('Аркуш', nField,
          MV.toggle({ id: 'dots-hint', label: 'Підсвічувати наступну крапку', checked: S.hint, onchange: (v) => { S.hint = v; updateRing(); } }),
          MV.toggle({ id: 'dots-outline', label: 'Пунктир-підказка', checked: S.outline, onchange: (v) => { S.outline = v; render(); } }),
          firstOnly ? null : h('p', { class: 'muted small' }, 'На складних малюнках кілька ліній. Кожна починається з рожевої крапки.')),
        photoGroup,
        MV.group('Готово?',
          h('div', { class: 'actions' },
            MV.btn('Друк аркуша', { icon: 'print', cls: 'primary wide', onclick: printSheet }),
            MV.btn('Почати знову', { icon: 'refresh', onclick: render }),
            MV.btn('Зберегти', { icon: 'save', onclick: saveSheet }))));

      root.append(h('div', { class: 'wrap' },
        MV.pageHead(this), picker.el,
        h('div', { class: 'workspace' },
          h('div', { class: 'panel stage' },
            h('div', { class: 'stage-head' }, h('h2', { class: 'step' }, h('span', { class: 'num' }, '2'), 'Веди від крапки до крапки'), status),
            h('div', { class: 'paper' }, svg)),
          tools)));

      async function load(src) {
        S.src = src; S.name = src.kind === 'sample' ? src.sample.name : '';
        if (src.kind === 'sample') {
          photoGroup.hidden = true;
          S.W = S.H = 600;
          S.contours = contoursOf(src.sample, 1.5, firstOnly);
          S.reveal = MV.sampleURL(src.sample, 'color', 600);
          regen();
        } else {
          photoGroup.hidden = false;
          loadPhoto();
        }
      }
      function loadPhoto() {
        if (!S.src || S.src.kind !== 'photo') return;
        const cv = MV.fit(S.src.image, 600);
        S.W = cv.width; S.H = cv.height;
        S.reveal = cv.toDataURL('image/jpeg', 0.9);
        const masks = silhouettes(cv, S.sens).slice(0, firstOnly ? 1 : MV.lv() >= 3 ? 4 : 2);
        const contours = [];
        for (const m of masks) {
          const raw = trace(m, cv.width, cv.height);
          if (raw.length < 40) continue;
          contours.push({ poly: orient(smooth(raw, Math.max(3, Math.round(raw.length / 260)))), open: false });
        }
        if (!contours.length) {
          S.contours = null; S.pts = []; svg.innerHTML = '';
          status.textContent = 'Не бачу предмета. Зміни чутливість або візьми картинку, де предмет на простому фоні.';
          return;
        }
        S.contours = contours;
        regen();
      }
      function regen() {
        if (!S.contours) return;
        const base = Math.max(S.W, S.H) / 600;
        const r = buildPoints(S.contours, S.N, (S.N > 120 ? 6 : 12) * base);
        S.pts = r.pts; S.segs = r.segs;
        S.polyD = S.contours.map((c) => (c.open ? MV.lineD : MV.polyD)(c.poly.filter((_, i) => i % 3 === 0 || i === c.poly.length - 1))).join(' ');
        render();
      }

      let gLines, ring, dotEls = [], LT = null;
      function render() {
        S.next = 0; S.done = false;
        svg.innerHTML = '';
        if (!S.pts.length) return;
        LT = layout(S.pts, S.segs, S.W, S.H);
        const { labels, fs, r, base } = LT, pad = 34 * base;
        const starts = new Set(S.segs.map((s) => s.start));
        svg.setAttribute('viewBox', `${-pad} ${-pad} ${S.W + 2 * pad} ${S.H + 2 * pad}`);
        svg.style.maxWidth = `min(100%, calc(76vh * ${((S.W + 2 * pad) / (S.H + 2 * pad)).toFixed(4)}))`;
        svg.append(MV.s('image', { href: S.reveal, x: 0, y: 0, width: S.W, height: S.H, class: 'reveal', opacity: 0, preserveAspectRatio: 'none' }));
        if (S.outline) svg.append(MV.s('path', { d: S.polyD, fill: 'none', stroke: '#C9C3DB', 'stroke-width': 2 * base, 'stroke-dasharray': `${6 * base} ${7 * base}` }));
        gLines = MV.s('g', { 'stroke-linecap': 'round', fill: 'none' });
        svg.append(gLines);
        ring = MV.s('circle', { r: Math.max(r * 3.2, 9 * base), fill: 'none', stroke: '#FF4F8B', 'stroke-width': 2.5 * base, class: 'next-ring' });
        svg.append(ring);
        const g = MV.s('g', { class: 'dots' });
        dotEls = S.pts.map((p, i) => {
          const st = starts.has(i);
          const c = MV.s('circle', { cx: p[0], cy: p[1], r: st ? r * 1.6 : r, class: 'dot' + (st ? ' first' : '') });
          const t = MV.s('text', { x: labels[i].x, y: labels[i].y, 'font-size': fs, class: 'dlabel' + (st ? ' start' : '') });
          t.textContent = i + 1;
          g.append(c, t);
          return c;
        });
        svg.append(g);
        updateRing(); updateStatus();
      }
      function updateRing() {
        if (!ring) return;
        const show = S.hint && !S.done && S.pts.length;
        ring.style.display = show ? '' : 'none';
        if (show) { const p = S.pts[S.next]; ring.setAttribute('cx', p[0]); ring.setAttribute('cy', p[1]); }
      }
      function updateStatus() {
        if (!S.pts.length) return;
        const n = S.pts.length;
        if (S.done) status.textContent = 'Готово!';
        else if (S.next === 0) status.textContent = `Почни з рожевої крапки 1 · усього ${n}`;
        else status.textContent = (S.segs.some((s) => s.start === S.next) ? 'Нова лінія! ' : '') + `Далі ${S.next + 1} з ${n}`;
      }
      function addLine(a, b, k) {
        gLines.append(MV.s('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: LINE_COLORS[k % LINE_COLORS.length], 'stroke-width': Math.max(2 * LT.base, LT.r * 0.9) }));
      }
      function connect(k) {
        const seg = LT.segOf[k];
        if (k > seg.start) addLine(S.pts[k - 1], S.pts[k], k);
        dotEls[k].classList.add('hit');
        if (k === seg.end && seg.closed) addLine(S.pts[k], S.pts[seg.start], seg.start);
        S.next++;
        if (S.next === S.pts.length) finish();
        updateRing(); updateStatus();
      }
      function finish() {
        S.done = true;
        const s0 = S.segs[0];
        if (s0.closed) svg.insertBefore(MV.s('polygon', { points: S.pts.slice(s0.start, s0.end + 1).map((p) => p.join(',')).join(' '), fill: '#3DB4FF', opacity: 0.18 }), gLines);
        const img = svg.querySelector('.reveal');
        setTimeout(() => img.setAttribute('opacity', 1), 400);
        MV.reward();
      }

      /* гра: тап або ведення пальцем через крапки */
      function toSvg(e) {
        const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
        return pt.matrixTransform(svg.getScreenCTM().inverse());
      }
      function nearest(e) {
        const p = toSvg(e), vb = svg.viewBox.baseVal, k = vb.width / svg.getBoundingClientRect().width;
        let bi = -1, bd = 20 * k;
        S.pts.forEach((q, i) => { const dd = Math.hypot(q[0] - p.x, q[1] - p.y); if (dd < bd) { bd = dd; bi = i; } });
        // якщо поруч наступна крапка — перевага їй
        if (bi !== S.next && S.next < S.pts.length) { const q = S.pts[S.next]; if (Math.hypot(q[0] - p.x, q[1] - p.y) < 20 * k) bi = S.next; }
        return bi;
      }
      function tryHit(e, tap) {
        if (S.done || !S.pts.length) return;
        const k = nearest(e);
        if (k < 0) return;
        if (k === S.next) connect(k);
        else if (tap && k > S.next) {
          const el = dotEls[k]; el.classList.remove('wrong'); void el.getBBox(); el.classList.add('wrong');
          MV.toast(`Спершу знайди крапку ${S.next + 1}`);
        }
      }
      svg.addEventListener('pointerdown', (e) => { e.preventDefault(); S.drawing = true; svg.setPointerCapture(e.pointerId); tryHit(e, true); });
      svg.addEventListener('pointermove', (e) => { if (S.drawing) tryHit(e, false); });
      svg.addEventListener('pointerup', () => (S.drawing = false));
      svg.addEventListener('pointercancel', () => (S.drawing = false));

      function sheet() { return buildSheetSVG({ pts: S.pts, segs: S.segs, W: S.W, H: S.H, polyD: S.polyD }, { outline: S.outline }); }
      function printSheet() {
        if (!S.pts.length) return;
        const multi = S.segs.length > 1;
        MV.print({ title: "З'єднай крапки!", hint: `Веди лінію від 1 до ${S.pts.length}.` + (multi ? ' Рожева крапка — початок нової лінії: відірви олівець і почни звідти. Замкнені фігури повертай до їхньої рожевої крапки.' : ' Наприкінці повернись до 1.'), images: [MV.svgURL(sheet().svg)] });
      }
      async function saveSheet() {
        if (!S.pts.length) return;
        const s = sheet(); MV.download(await MV.svgToCanvas(s.svg, s.w, s.h), 'malyuvayko-krapky.png');
      }

      picker.start();
    }
  };
})();
