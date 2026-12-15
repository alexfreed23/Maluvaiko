/* Головна сторінка + запуск */
(function () {
  'use strict';
  const MV = window.MV, h = MV.h;
  const sample = (id) => MV.samples.find((s) => s.id === id);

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
    ['krapky', "З'єднай крапки", 'Контури перетворюються на крапки з номерами — від 6 до 300, як захочеш.', 'sky'],
    ['za-nomeramy', 'За номерами', 'Клітинки з цифрами: кожна цифра — свій колір. Заспокоює й тренує увагу.', 'mint'],
    ['pazl', 'Пазл', 'Від 2×2 до 8×8 шматочків. Збирай тут або друкуй уже перемішаний аркуш і вирізай.', 'tangerine'],
    ['vidminnosti', 'Знайди відмінності', 'Друга копія картинки з хитрими змінами — від 2 помітних до 12 ледь помітних.', 'grape']
  ];

  const HERO = {
    eyebrow: 'Розмальовки-антистрес і творчі головоломки',
    lead: 'Спокійна творчість після дня: мандали й візерунки, розмальовки за номерами, пазли й крапки. Будь-яке фото стає аркушем — розфарбуй на екрані або надрукуй.'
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
      const age = MV.age();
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
          h('h3', {}, 'Друк і приватність'),
          h('p', {}, 'Кожен аркуш — на А4 або картинкою: для себе, для заняття чи для дітей. Потрібно простіше — виберіть угорі складність «Легко» чи «Середньо».'),
          h('p', {}, 'Фото обробляються прямо у браузері й нікуди не надсилаються. Реєстрація не потрібна, завантажені фото можна видалити одним кліком.'))));

      const heroArt = h('div', { class: 'hero-art plate' }, h('img', { src: MV.sampleURL(sample('pattern'), 'color', 520), alt: 'Візерунок для розфарбовування' }));

      const ageCards = h('div', { class: 'age-cards' });
      MV.AGES.forEach((a) => ageCards.append(h('button', { type: 'button', class: 'age-card', 'aria-pressed': a.id === age, onclick: () => MV.setAge(a.id) },
        h('span', { class: 'age-num' }, a.label), h('b', {}, a.name), h('span', {}, AGE_DESC[a.id]))));

      root.append(h('div', { class: 'wrap' },
        h('section', { class: 'hero' },
          h('div', { class: 'hero-text' },
            h('p', { class: 'eyebrow' }, HERO.eyebrow),
            h('h1', { class: 'logo-big', 'aria-label': 'Малювайко' }, word),
            h('p', { class: 'lead big' }, HERO.lead),
            h('div', { class: 'cta' },
              h('a', { class: 'btn primary lg', href: '#rozmalovka' }, 'Розфарбувати'),
              h('a', { class: 'btn lg', href: '#krapky' }, "З'єднати крапки"))),
          heroArt),
        h('h2', { class: 'section-title' }, 'Складність'),
        ageCards,
        h('h2', { class: 'section-title' }, 'Що можна зробити'),
        cards,
        h('section', { class: 'how' },
          h('h2', { class: 'section-title' }, 'Як це працює'),
          h('ol', { class: 'how-steps' },
            h('li', {}, h('b', {}, 'Обери малюнок'), h('span', {}, 'Візьми готовий або завантаж своє фото чи малюнок.')),
            h('li', {}, h('b', {}, 'Обери завдання'), h('span', {}, 'Розмальовка, крапки, клітинки з номерами, пазл чи відмінності.')),
            h('li', {}, h('b', {}, 'Друкуй або грай'), h('span', {}, 'Одна кнопка — і аркуш готовий для олівців. За кожне виконане завдання — нова картинка в колекції.'))))));
    }
  };

  MV.start();
})();
