/* Колекція нагородних картинок: після кожної виконаної вправи відкривається нова */
(function () {
  'use strict';
  const MV = (window.MV = window.MV || {});
  const INK = '#2E2546';
  const wrap = (bg, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><circle cx="100" cy="100" r="95" fill="#FFFFFF" stroke="${INK}" stroke-width="4"/><circle cx="100" cy="100" r="86" fill="${bg}"/><g stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;
  let seeds = '';
  for (let y = -18; y <= 18; y += 6) for (let x = -18; x <= 18; x += 6) if (x * x + y * y < 330) seeds += `<circle cx="${100 + x + (y % 12 ? 3 : 0)}" cy="${84 + y}" r="1.8" fill="#3E2614" stroke="none"/>`;
  let petals = '';
  for (let i = 0; i < 14; i++) petals += `<ellipse cx="100" cy="46" rx="10" ry="22" fill="#FFC93C" transform="rotate(${((i * 360) / 14).toFixed(1)} 100 84)"/>`;

  MV.REWARDS = [
    { id: 'rainbow', name: 'Веселка', svg: wrap('#DDF1FF', `
<path d="M30 132 A70 70 0 0 1 170 132" fill="none" stroke="#FF4F5E" stroke-width="13" stroke-linecap="butt"/>
<path d="M44 132 A56 56 0 0 1 156 132" fill="none" stroke="#FF8A3D" stroke-width="13" stroke-linecap="butt"/>
<path d="M58 132 A42 42 0 0 1 142 132" fill="none" stroke="#FFC93C" stroke-width="13" stroke-linecap="butt"/>
<path d="M72 132 A28 28 0 0 1 128 132" fill="none" stroke="#2FC48D" stroke-width="13" stroke-linecap="butt"/>
<path d="M16 142 Q16 122 36 124 Q44 108 62 116 Q78 112 78 132 Q86 142 74 148 H24 Q16 148 16 142 Z" fill="#FFFFFF"/>
<path d="M184 142 Q184 122 164 124 Q156 108 138 116 Q122 112 122 132 Q114 142 126 148 H176 Q184 148 184 142 Z" fill="#FFFFFF"/>`) },
    { id: 'icecream', name: 'Морозиво', svg: wrap('#FFE1EC', `
<path d="M70 105 L100 176 L130 105 Z" fill="#F2B66D"/><path d="M77 120 H123 M85 140 H115 M93 160 H107" fill="none"/>
<circle cx="80" cy="94" r="22" fill="#FF8FAB"/><circle cx="120" cy="94" r="22" fill="#7FD3FF"/><circle cx="100" cy="70" r="24" fill="#FFE07A"/>
<path d="M100 46 Q104 32 116 28" fill="none"/><circle cx="100" cy="44" r="8" fill="#FF4F5E"/>`) },
    { id: 'whale', name: 'Кит', svg: wrap('#CDEBFF', `
<path d="M30 168 Q50 158 70 168 T110 168 T150 168 T190 168" fill="none" stroke="#3DB4FF"/>
<path d="M40 115 Q45 70 100 70 Q150 70 160 105 Q175 95 182 78 Q186 100 172 112 Q178 128 165 135 Q150 150 100 150 Q45 150 40 115 Z" fill="#3DB4FF"/>
<path d="M52 128 Q100 152 152 130 Q124 142 100 142 Q72 142 52 128 Z" fill="#DDF1FF"/>
<circle cx="70" cy="104" r="5" fill="${INK}"/><path d="M48 120 Q60 127 72 121" fill="none"/>
<path d="M96 66 Q90 44 74 38 M96 66 Q102 42 118 36 M96 66 V40" fill="none" stroke="#7FD3FF"/>`) },
    { id: 'balloon', name: 'Повітряна куля', svg: wrap('#FFF3CF', `
<path d="M24 70 Q24 56 38 58 Q44 46 58 52 Q70 48 70 62 Q78 66 72 74 H30 Q24 74 24 70 Z" fill="#FFFFFF"/>
<path d="M100 28 C142 28 162 60 156 90 C150 116 120 130 112 140 L88 140 C80 130 50 116 44 90 C38 60 58 28 100 28 Z" fill="#FF4F8B"/>
<path d="M100 28 C84 58 84 110 92 140 L108 140 C116 110 116 58 100 28 Z" fill="#FFC93C"/>
<path d="M88 140 L90 152 M112 140 L110 152" fill="none"/><path d="M86 152 H114 L110 172 H90 Z" fill="#C47A45"/>`) },
    { id: 'cactus', name: 'Кактус', svg: wrap('#D8F6EA', `
<path d="M86 132 V72 Q86 54 100 54 Q114 54 114 72 V132 Z" fill="#2FC48D"/>
<path d="M86 106 H70 Q62 106 62 96 V82 Q62 74 69 74 Q76 74 76 82 V92 H86 Z" fill="#2FC48D"/>
<path d="M114 96 H128 Q136 96 136 86 V72 Q136 64 129 64 Q122 64 122 72 V82 H114 Z" fill="#2FC48D"/>
<circle cx="94" cy="88" r="3" fill="${INK}" stroke="none"/><circle cx="106" cy="88" r="3" fill="${INK}" stroke="none"/><path d="M94 98 Q100 104 106 98" fill="none" stroke-width="3"/>
<circle cx="92" cy="50" r="7" fill="#FF8FAB"/><circle cx="108" cy="50" r="7" fill="#FF8FAB"/><circle cx="100" cy="42" r="7" fill="#FF8FAB"/><circle cx="100" cy="50" r="5" fill="#FFC93C"/>
<path d="M62 132 H138 V146 H62 Z" fill="#FF8A3D"/><path d="M68 146 H132 L124 178 H76 Z" fill="#FF8A3D"/>`) },
    { id: 'crown', name: 'Корона', svg: wrap('#ECE3FF', `
<path d="M45 140 L50 70 L78 102 L100 56 L122 102 L150 70 L155 140 Z" fill="#FFC93C"/>
<path d="M45 140 H155 V160 H45 Z" fill="#FF8A3D"/>
<circle cx="70" cy="150" r="6" fill="#FF4F5E"/><circle cx="100" cy="150" r="6" fill="#3DB4FF"/><circle cx="130" cy="150" r="6" fill="#2FC48D"/>
<circle cx="50" cy="68" r="7" fill="#FF4F8B"/><circle cx="100" cy="52" r="8" fill="#FF4F8B"/><circle cx="150" cy="68" r="7" fill="#FF4F8B"/>
<path d="M100 92 L106 112 L100 126 L94 112 Z" fill="#7FD3FF"/>`) },
    { id: 'cupcake', name: 'Тістечко', svg: wrap('#FFE6D3', `
<path d="M62 116 H138 L128 172 H72 Z" fill="#FF8FAB"/><path d="M82 116 L86 172 M100 116 V172 M118 116 L114 172" fill="none"/>
<path d="M56 118 Q50 100 66 96 Q62 76 82 76 Q86 58 100 62 Q114 58 118 76 Q138 76 134 96 Q150 100 144 118 Z" fill="#FFF3CF"/>
<path d="M78 92 L84 96 M110 84 L116 82 M96 104 L100 98 M122 104 L128 106 M70 108 L76 106" fill="none" stroke="#8B5CF6" stroke-width="5"/>
<path d="M100 52 Q102 40 112 36" fill="none"/><circle cx="100" cy="54" r="10" fill="#FF4F5E"/>`) },
    { id: 'planet', name: 'Планета', svg: wrap('#2B2F7A', `
<circle cx="40" cy="70" r="3" fill="#FFE98A" stroke="none"/><circle cx="160" cy="50" r="3" fill="#FFE98A" stroke="none"/><circle cx="150" cy="160" r="2.5" fill="#FFE98A" stroke="none"/><circle cx="56" cy="150" r="2" fill="#FFE98A" stroke="none"/>
<circle cx="100" cy="100" r="42" fill="#FF8A3D"/>
<path d="M62 86 Q100 96 138 86 M60 110 Q100 120 140 110" fill="none" stroke="#FFC93C" stroke-width="5"/>
<ellipse cx="100" cy="100" rx="74" ry="17" fill="none" stroke="#FFE07A" stroke-width="8" transform="rotate(-18 100 100)"/>`) },
    { id: 'fox', name: 'Лисичка', svg: wrap('#FFE6D3', `
<path d="M52 72 L60 26 L96 58 Z" fill="#FF8A3D"/><path d="M148 72 L140 26 L104 58 Z" fill="#FF8A3D"/>
<path d="M62 60 L65 40 L82 56 Z" fill="#FFE0EC"/><path d="M138 60 L135 40 L118 56 Z" fill="#FFE0EC"/>
<path d="M40 86 Q46 56 100 56 Q154 56 160 86 Q160 122 100 166 Q40 122 40 86 Z" fill="#FF8A3D"/>
<path d="M46 100 Q72 110 100 166 Q60 136 46 100 Z" fill="#FFFFFF"/><path d="M154 100 Q128 110 100 166 Q140 136 154 100 Z" fill="#FFFFFF"/>
<ellipse cx="78" cy="96" rx="6" ry="8" fill="${INK}"/><ellipse cx="122" cy="96" rx="6" ry="8" fill="${INK}"/>
<circle cx="100" cy="150" r="8" fill="${INK}"/>`) },
    { id: 'penguin', name: 'Пінгвін', svg: wrap('#DDF1FF', `
<ellipse cx="84" cy="172" rx="13" ry="7" fill="#FF8A3D"/><ellipse cx="116" cy="172" rx="13" ry="7" fill="#FF8A3D"/>
<path d="M56 110 Q44 132 58 146" fill="none" stroke-width="10"/><path d="M144 110 Q156 132 142 146" fill="none" stroke-width="10"/>
<ellipse cx="100" cy="110" rx="46" ry="62" fill="#3B3360"/>
<ellipse cx="100" cy="122" rx="32" ry="46" fill="#FFFFFF"/>
<circle cx="86" cy="82" r="9" fill="#FFFFFF"/><circle cx="114" cy="82" r="9" fill="#FFFFFF"/>
<circle cx="88" cy="83" r="4" fill="${INK}" stroke="none"/><circle cx="112" cy="83" r="4" fill="${INK}" stroke="none"/>
<path d="M92 94 L108 94 L100 106 Z" fill="#FF8A3D"/>
<circle cx="76" cy="104" r="6" fill="#FF8FAB" stroke="none"/><circle cx="124" cy="104" r="6" fill="#FF8FAB" stroke="none"/>`) },
    { id: 'medal', name: 'Медаль', svg: wrap('#FFF3CF', `
<path d="M72 22 L94 22 L112 90 L90 90 Z" fill="#3DB4FF"/><path d="M128 22 L106 22 L88 90 L110 90 Z" fill="#FF4F8B"/>
<circle cx="100" cy="124" r="44" fill="#FFC93C"/><circle cx="100" cy="124" r="33" fill="#FFE07A"/>
<path d="M100 98 L107 116 L126 116 L111 128 L117 147 L100 135 L83 147 L89 128 L74 116 L93 116 Z" fill="#FF8A3D"/>`) },
    { id: 'sunflower', name: 'Соняшник', svg: wrap('#DDF1FF', `
<path d="M100 120 V186" fill="none" stroke="#2FA65A" stroke-width="8"/>
<path d="M100 160 Q126 136 148 148 Q128 172 100 160 Z" fill="#5FC56B"/><path d="M100 172 Q74 150 54 162 Q74 184 100 172 Z" fill="#5FC56B"/>
${petals}<circle cx="100" cy="84" r="26" fill="#7A4B2A"/>${seeds}`) }
  ];

  /* збережена колекція */
  MV.stickers = () => { try { return JSON.parse(localStorage.getItem('mv-stickers') || '[]'); } catch (e) { return []; } };
  const saveStickers = (a) => { try { localStorage.setItem('mv-stickers', JSON.stringify(a)); } catch (e) { /* тільки до перезавантаження */ } MV._mem = a; };
  MV.updateBadge = () => {
    const n = (MV._mem || MV.stickers()).length;
    document.querySelectorAll('[data-sticker-count]').forEach((el) => { el.textContent = n; el.hidden = !n; });
  };

  /* показати нагороду після виконаної вправи */
  MV.reward = function () {
    const got = MV._mem || MV.stickers();
    const left = MV.REWARDS.filter((r) => !got.includes(r.id));
    const r = left.length ? left[(Math.random() * left.length) | 0] : MV.REWARDS[(Math.random() * MV.REWARDS.length) | 0];
    const isNew = left.length > 0;
    if (isNew) { got.push(r.id); saveStickers(got); }
    MV.updateBadge();
    MV.confetti();
    setTimeout(() => openModal(r, isNew, got.length), 650);
  };

  function openModal(r, isNew, count) {
    const h = MV.h;
    const prev = document.activeElement;
    const close = () => { back.remove(); document.removeEventListener('keydown', onKey); if (prev && prev.focus) prev.focus(); };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    const goBtn = h('a', { class: 'btn', href: '#kolektsiya', onclick: close }, 'Моя колекція');
    const okBtn = MV.btn('Грати далі', { cls: 'primary', onclick: close });
    const total = MV.REWARDS.length;
    const back = h('div', { class: 'modal-back', onclick: (e) => { if (e.target === back) close(); } },
      h('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'mv-reward-title' },
        h('div', { class: 'reward-art', html: r.svg }),
        h('p', { class: 'eyebrow' }, MV.praise()),
        h('h2', { id: 'mv-reward-title' }, isNew ? `Нова картинка: ${r.name}` : 'Усю колекцію зібрано!'),
        h('p', { class: 'muted' }, isNew ? `У колекції ${count} з ${total}. Виконуй завдання далі, щоб відкрити всі.` : `Усі ${total} картинок уже твої. Можна почати збирати знову в колекції.`),
        h('div', { class: 'modal-actions' }, goBtn, okBtn)));
    document.body.append(back);
    document.addEventListener('keydown', onKey);
    okBtn.focus();
  }

  /* сторінка колекції */
  MV.pages.kolektsiya = {
    nav: 'Колекція', color: 'sun',
    title: 'Моя колекція',
    lead: 'Тут живуть картинки, які ти відкриваєш за виконані завдання: розфарбовану сторінку, з’єднані крапки, зібраний пазл чи знайдені відмінності.',
    mount(root) {
      const h = MV.h;
      const grid = h('div', { class: 'album' });
      const count = h('div', { class: 'status tabnum' });
      const resetZone = h('div', { class: 'reset-zone' });
      const page = this;
      function render() {
        const got = MV._mem || MV.stickers();
        count.textContent = `Зібрано ${got.length} з ${MV.REWARDS.length}`;
        grid.innerHTML = '';
        MV.REWARDS.forEach((r) => {
          const own = got.includes(r.id);
          grid.append(h('figure', { class: 'sticker' + (own ? '' : ' locked') },
            h('div', { class: 'sticker-art', html: r.svg }),
            h('figcaption', {}, own ? r.name : '???')));
        });
        resetZone.innerHTML = '';
        if (got.length) resetZone.append(MV.btn('Почати колекцію заново', { icon: 'refresh', onclick: askReset }));
      }
      function askReset() {
        resetZone.innerHTML = '';
        resetZone.append(h('span', {}, 'Усі картинки сховаються знову. Точно?'),
          MV.btn('Так, почати заново', { cls: 'primary', onclick: () => { saveStickers([]); MV.updateBadge(); render(); } }),
          MV.btn('Ні', { onclick: render }));
      }
      page.onShow = render;
      root.append(h('div', { class: 'wrap' }, MV.pageHead(page),
        h('section', { class: 'panel album-panel' }, h('div', { class: 'stage-head' }, h('h2', { class: 'step' }, 'Картинки'), count), grid, resetZone)));
      render();
    }
  };
})();
