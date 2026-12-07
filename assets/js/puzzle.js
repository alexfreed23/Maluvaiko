/* Сторінка «Пазл»: картинка ріжеться на квадратики, їх треба поміняти місцями */
(function () {
  'use strict';
  const MV = window.MV, h = MV.h;

  MV.pages.pazl = {
    nav: 'Пазл', color: 'tangerine',
    title: 'Збери пазл',
    lead: 'Картинка розсипалась на шматочки. Торкнись двох шматочків, щоб поміняти їх місцями, або перетягни один на інший.',
    mount(root) {
      const C = MV.cfg();
      const S = { url: '', cv: null, n: C.puzzle[0], order: [], sel: -1, moves: 0, done: false, down: -1 };
      const board = h('div', { class: 'puzzle', role: 'grid', 'aria-label': 'Пазл' });
      const peekImg = h('img', { class: 'peek', alt: 'Ціла картинка', hidden: true });
      const boardWrap = h('div', { class: 'puzzle-wrap' }, board, peekImg);
      const status = h('div', { class: 'status tabnum' }, '');
      const preview = h('img', { class: 'mini-preview', alt: 'Як має бути' });
      const picker = MV.picker({ page: 'pazl', onPick: load });
      this.onShow = () => picker.refresh();

      const levels = h('div', { class: 'seg four' });
      const NAMES = ['Легко', 'Середньо', 'Складно', 'Майстер'];
      C.puzzle.map((n, i) => [n, NAMES[i]]).forEach(([n, label]) => {
        const b = MV.btn(label, { onclick: () => { S.n = n; markLevel(); shuffle(); } });
        b.dataset.n = n; b.append(h('small', {}, `${n}×${n}`)); levels.append(b);
      });
      const markLevel = () => levels.querySelectorAll('.btn').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.n === S.n));

      const tools = h('aside', { class: 'tools' },
        MV.group('Як має бути', preview),
        MV.group('Шматочків', levels),
        MV.group('Готово?',
          h('div', { class: 'actions' },
            MV.btn('Підглянути', { icon: 'eye', onclick: peek }),
            MV.btn('Перемішати', { icon: 'shuffle', onclick: shuffle }),
            MV.btn('Друк для вирізання', { icon: 'print', cls: 'primary wide', onclick: printCut }))));

      root.append(h('div', { class: 'wrap' },
        MV.pageHead(this), picker.el,
        h('div', { class: 'workspace' },
          h('div', { class: 'panel stage' },
            h('div', { class: 'stage-head' }, h('h2', { class: 'step' }, h('span', { class: 'num' }, '2'), 'Збирай'), status),
            boardWrap),
          tools)));
      markLevel();

      async function load(src) {
        S.cv = await MV.sourceCanvas(src, 720, true);
        S.url = S.cv.toDataURL('image/jpeg', 0.92);
        preview.src = peekImg.src = S.url;
        shuffle();
      }
      function shuffled(N) {
        let o;
        do {
          o = [...Array(N).keys()];
          for (let i = N - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [o[i], o[j]] = [o[j], o[i]]; }
        } while (o.filter((p, i) => p === i).length > N / 3);
        return o;
      }
      function shuffle() {
        if (!S.url) return;
        S.order = shuffled(S.n * S.n);
        S.moves = 0; S.sel = -1; S.done = false;
        board.classList.remove('won');
        render();
      }
      function render() {
        const n = S.n;
        board.style.gridTemplateColumns = `repeat(${n}, 1fr)`;
        board.innerHTML = '';
        S.order.forEach((piece, pos) => {
          const t = h('div', { class: 'tile' + (pos === S.sel ? ' sel' : ''), role: 'gridcell', 'data-pos': pos, tabindex: 0, 'aria-label': `Шматочок ${piece + 1}` });
          t.style.backgroundImage = `url(${S.url})`;
          t.style.backgroundSize = `${n * 100}% ${n * 100}%`;
          t.style.backgroundPosition = `${((piece % n) / (n - 1)) * 100}% ${(Math.floor(piece / n) / (n - 1)) * 100}%`;
          t.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(pos); } });
          board.append(t);
        });
        const ok = S.order.filter((p, i) => p === i).length;
        status.textContent = S.done ? `Зібрано за ${S.moves} ходів!` : `На місці ${ok} з ${S.order.length} · ходів: ${S.moves}`;
      }
      function swap(a, b) {
        [S.order[a], S.order[b]] = [S.order[b], S.order[a]];
        S.moves++; S.sel = -1;
        render();
        if (S.order.every((p, i) => p === i)) {
          S.done = true; board.classList.add('won'); render();
          MV.reward();
        }
      }
      function tap(pos) {
        if (S.done) return;
        if (S.sel < 0) { S.sel = pos; render(); }
        else if (S.sel === pos) { S.sel = -1; render(); }
        else swap(S.sel, pos);
      }
      const tileAt = (e) => { const el = document.elementFromPoint(e.clientX, e.clientY); const t = el && el.closest('.tile'); return t && board.contains(t) ? +t.dataset.pos : -1; };
      board.addEventListener('pointerdown', (e) => {
        const p = tileAt(e); if (p < 0 || S.done) return;
        e.preventDefault(); S.down = p;
        board.children[p].classList.add('lift');
      });
      window.addEventListener('pointerup', (e) => {
        if (S.down < 0) return;
        const from = S.down; S.down = -1;
        const lifted = board.children[from]; if (lifted) lifted.classList.remove('lift');
        const to = tileAt(e);
        if (to < 0) return;
        if (to !== from) swap(from, to); else tap(from);
      });

      function peek() {
        if (!S.url) return;
        peekImg.hidden = false;
        setTimeout(() => (peekImg.hidden = true), 1800);
      }
      function printCut() {
        if (!S.cv) return;
        // друкуємо вже перемішані шматочки — лишається тільки вирізати й зібрати
        const size = S.cv.width, c = MV.canvas(size, size), x = c.getContext('2d'), n = S.n, s = size / n;
        const order = S.done ? shuffled(n * n) : S.order;
        order.forEach((piece, pos) => {
          x.drawImage(S.cv, (piece % n) * s, Math.floor(piece / n) * s, s, s, (pos % n) * s, Math.floor(pos / n) * s, s, s);
        });
        x.strokeStyle = '#2E2546'; x.lineWidth = 3; x.setLineDash([12, 9]);
        for (let k = 1; k < n; k++) { x.beginPath(); x.moveTo(k * s, 0); x.lineTo(k * s, size); x.moveTo(0, k * s); x.lineTo(size, k * s); x.stroke(); }
        x.setLineDash([]); x.lineWidth = 5; x.strokeRect(2.5, 2.5, size - 5, size - 5);
        MV.print({ title: 'Виріж і збери пазл', hint: 'Шматочки вже перемішані. Розріж аркуш по пунктиру й збери картинку..', images: [c.toDataURL('image/png')] });
      }

      picker.start();
    }
  };
})();
