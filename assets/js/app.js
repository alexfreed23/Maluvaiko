/* Головна сторінка + запуск */
(function () {
  'use strict';
  const MV = window.MV, h = MV.h;
  const sample = (id) => MV.samples.find((s) => s.id === id);

  const MASCOT = `<svg viewBox="0 0 340 320" class="mascot" role="img" aria-label="Олівчик Малювайко">
  <path d="M26 230 C40 170 92 196 84 236 S130 300 150 250" fill="none" stroke="#FF4F8B" stroke-width="11" stroke-linecap="round"/>
  <path d="M30 290 C80 262 118 300 170 276" fill="none" stroke="#3DB4FF" stroke-width="11" stroke-linecap="round"/>
  <path d="M286 36 l6 14 14 6 -14 6 -6 14 -6 -14 -14 -6 14 -6z" fill="#FFC93C" stroke="#2E2546" stroke-width="4" stroke-linejoin="round"/>
  <path d="M48 70 l4 9 9 4 -9 4 -4 9 -4 -9 -9 -4 9 -4z" fill="#2FC48D" stroke="#2E2546" stroke-width="4" stroke-linejoin="round"/>
  <circle cx="300" cy="250" r="10" fill="#8B5CF6" stroke="#2E2546" stroke-width="4"/>
  <g transform="rotate(35 210 150)">
    <path d="M162 222 L210 300 L258 222 Z" fill="#FFE0B5" stroke="#2E2546" stroke-width="6" stroke-linejoin="round"/>
    <path d="M196 278 L210 300 L224 278 Z" fill="#FF4F8B" stroke="#2E2546" stroke-width="5" stroke-linejoin="round"/>
    <rect x="160" y="34" width="100" height="194" rx="20" fill="#FFC93C" stroke="#2E2546" stroke-width="6"/>
    <rect x="160" y="34" width="100" height="44" rx="20" fill="#FF8FAB" stroke="#2E2546" stroke-width="6"/>
    <rect x="160" y="70" width="100" height="18" fill="#D9D4E8" stroke="#2E2546" stroke-width="6"/>
    <circle cx="190" cy="140" r="11" fill="#2E2546"/><circle cx="230" cy="140" r="11" fill="#2E2546"/>
    <circle cx="194" cy="136" r="3.5" fill="#fff"/><circle cx="234" cy="136" r="3.5" fill="#fff"/>
    <circle cx="178" cy="166" r="9" fill="#FF8FAB"/><circle cx="242" cy="166" r="9" fill="#FF8FAB"/>
    <path d="M192 166 Q210 186 228 166" fill="none" stroke="#2E2546" stroke-width="6" stroke-linecap="round"/>
  </g>
</svg>`;

  const THUMBS = {
    young: { rozmalovka: 'cat', krapky: 'house', 'za-nomeramy': 'house', pazl: 'fish', vidminnosti: 'cat' },
    old: { rozmalovka: 'mandala', krapky: 'castle', 'za-nomeramy': 'butterfly', pazl: 'owl', vidminnosti: 'owl' }
  };
  function cardArt(id) {
    const box = h('div', { class: 'art' });
    const pick = (THUMBS[MV.lv() >= 3 ? 'old' : 'young'])[id];
    if (id === 'rozmalovka') {
      const s = sample(pick);
      box.append(h('div', { class: 'split' }, h('img', { src: MV.sampleURL(s, 'color', 300), alt: '' }), h('img', { class: 'half', src: MV.sampleURL(s, 'line', 300), alt: '' })));
    } else if (id === 'krapky') {
      box.classList.add('white');
      box.append(MV.dotsPreview(sample(pick), MV.lv() >= 3 ? 30 : 16, MV.lv() >= 3 ? 14 : 9));
    } else if (id === 'za-nomeramy') {
      MV.numbersPreview(sample(pick)).then((c) => { c.className = 'num-thumb'; box.append(c); });
    } else if (id === 'pazl') {
      const url = MV.sampleURL(sample(pick), 'color', 300);
      const g = h('div', { class: 'mini-puzzle' });
      [0, 1, 2, 3, 7, 5, 6, 4, 8].forEach((p, i) => {
        const t = h('span', { class: i === 4 ? 'lift' : '' });
        t.style.backgroundImage = `url("${url}")`;
        t.style.backgroundPosition = `${(p % 3) * 50}% ${Math.floor(p / 3) * 50}%`;
        g.append(t);
      });
      box.append(g);
    } else if (id === 'vidminnosti') {
      const s = sample(pick);
      const old = pick === 'owl';
      const ring = `<svg viewBox="0 0 100 100" class="ring-thumb"><circle cx="${old ? 50 : 50}" cy="${old ? 56 : 80}" r="${old ? 10 : 16}" fill="none" stroke="#8B5CF6" stroke-width="5"/></svg>`;
      const altArt = old ? s.art.replace('d="M186 208 L214 208 L200 238 Z" fill="#FFB020"', 'd="M186 208 L214 208 L200 238 Z" fill="#FF4F8B"') : s.art.replace(/#8B5CF6/g, '#2FC48D');
      box.append(h('div', { class: 'mini-diff' },
        h('img', { src: MV.sampleURL(s, 'color', 200), alt: '' }),
        h('div', { class: 'rel' }, h('img', { src: MV.sampleURL({ art: altArt }, 'color', 200), alt: '' }), h('div', { html: ring }))));
    }
    return box;
  }

  const FEATURES = [
    ['rozmalovka', 'Розмальовка', 'Контури з будь-якого фото. Друкуй для олівців або фарбуй заливкою й пензликом.', 'berry'],
    ['krapky', "З'єднай крапки", 'Контури перетворюються на крапки з номерами — від 6 для малюків до 300 для дорослих.', 'sky'],
    ['za-nomeramy', 'За номерами', 'Клітинки з цифрами: кожна цифра — свій колір. Тренує лічбу й увагу.', 'mint'],
    ['pazl', 'Пазл', 'Від 2×2 до 8×8 шматочків. Збирай тут або друкуй уже перемішаний аркуш і вирізай.', 'tangerine'],
    ['vidminnosti', 'Знайди відмінності', 'Друга копія картинки з хитрими змінами — від 2 помітних до 12 ледь помітних.', 'grape']
  ];

  const HERO = {
    small: { eyebrow: 'Для малюків 3–5 років', lead: 'Великі кольорові картинки, прості крапки й пазли з кількох шматочків. Друкуй на папері або грай пальчиком на екрані.' },
    kids: { eyebrow: 'Для школярів 6–12 років', lead: 'Будь-яка картинка стає розмальовкою, грою з крапками, пазлом чи загадкою. Відкривай нові картинки в колекції за кожне виконане завдання.' },
    teen: { eyebrow: 'Для підлітків 13–17 років', lead: 'Складні контури на сотню крапок, мандали, дрібні пазли й хитрі відмінності. Завантаж своє фото — і зроби з нього челендж.' },
    adult: { eyebrow: 'Для дорослих — антистрес', lead: 'Спокійна творчість після дня: детальні мандали й візерунки, розмальовки за номерами з десятками відтінків, пазли до 8×8 і крапки до 300.' }
  };
  const AGE_DESC = {
    small: 'Великі деталі, 4–10 крапок, пазл 2×2',
    kids: 'Тварини й замки, до 90 крапок, пазл до 5×5',
    teen: 'Мандали й складні контури, до 200 крапок',
    adult: 'Візерунки-антистрес, до 300 крапок, пазл 8×8'
  };

  MV.pages.home = {
    nav: 'Головна', color: 'sun',
    mount(root) {
      const age = MV.age(), lv = MV.lv();
      const cols = ['berry', 'tangerine', 'sun', 'mint', 'sky', 'grape'];
      const word = 'Малювайко'.split('').map((ch, i) => h('span', { style: `--c:var(--${cols[i % 6]});--rot:${[-4, 3, -2, 4, -3, 2, -4, 3, -2][i]}deg` }, ch));
      const cards = h('div', { class: 'cards' });
      FEATURES.forEach(([id, title, text, c]) => {
        cards.append(h('a', { class: 'card', href: '#' + id, style: `--soft:var(--${c}-soft)` },
          cardArt(id),
          h('div', { class: 'body' }, h('h3', {}, title), h('p', {}, text), h('span', { class: 'go' }, 'Відкрити →'))));
      });
      cards.append(h('div', { class: 'card parents' },
        h('div', { class: 'body' },
          h('h3', {}, 'Для батьків'),
          h('p', {}, 'Друкуйте дитині: виберіть угорі «Для кого» 3–5 або 6–12 — і картинки, крапки й пазли стануть простішими. Кожен аркуш — на А4 або картинкою.'),
          h('p', {}, 'Фото обробляються прямо у браузері й нікуди не надсилаються. Реєстрація не потрібна, завантажені фото можна видалити одним кліком.'))));

      const heroArt = lv >= 3
        ? h('div', { class: 'hero-art plate' }, h('img', { src: MV.sampleURL(sample(lv >= 4 ? 'pattern' : 'mandala'), 'color', 520), alt: 'Мандала для розфарбовування' }))
        : h('div', { class: 'hero-art', html: MASCOT });

      const ageCards = h('div', { class: 'age-cards' });
      MV.AGES.forEach((a) => ageCards.append(h('button', { type: 'button', class: 'age-card', 'aria-pressed': a.id === age, onclick: () => MV.setAge(a.id) },
        h('span', { class: 'age-num' }, a.label), h('b', {}, a.name), h('span', {}, AGE_DESC[a.id]))));

      root.append(h('div', { class: 'wrap' },
        h('section', { class: 'hero' },
          h('div', { class: 'hero-text' },
            h('p', { class: 'eyebrow' }, HERO[age].eyebrow),
            h('h1', { class: 'logo-big', 'aria-label': 'Малювайко' }, word),
            h('p', { class: 'lead big' }, HERO[age].lead),
            h('div', { class: 'cta' },
              h('a', { class: 'btn primary lg', href: '#rozmalovka' }, lv >= 3 ? 'Розфарбувати' : 'Почати розмальовувати'),
              h('a', { class: 'btn lg', href: '#krapky' }, "З'єднати крапки"))),
          heroArt),
        h('h2', { class: 'section-title' }, 'Для кого граємо?'),
        ageCards,
        h('h2', { class: 'section-title' }, lv >= 3 ? 'Що можна зробити' : 'Що будемо робити?'),
        cards,
        h('section', { class: 'how' },
          h('h2', { class: 'section-title' }, 'Як це працює'),
          h('ol', { class: 'how-steps' },
            h('li', {}, h('b', {}, 'Обери малюнок'), h('span', {}, 'Візьми готовий або завантаж фото улюбленої іграшки, тваринки чи власний малюнок.')),
            h('li', {}, h('b', {}, 'Обери завдання'), h('span', {}, 'Розмальовка, крапки, клітинки з номерами, пазл чи відмінності.')),
            h('li', {}, h('b', {}, 'Друкуй або грай'), h('span', {}, 'Одна кнопка — і аркуш готовий для олівців. За кожне виконане завдання — нова картинка в колекції.'))))));
    }
  };

  MV.start();
})();
