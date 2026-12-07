/* Додаткові малюнки: зимові свята (Новий рік, Різдво, Миколай), прості для малюків і складні візерунки для старших.
   Формат той самий, що в samples.js. */
(function () {
  'use strict';
  const MV = window.MV;
  const { INK, f, polyD, lineD, E, mirror, G, quad, rot, petal, mandala } = MV.art;
  const TAU = Math.PI * 2, deg = Math.PI / 180;
  /* зірка: n променів, зовнішній R і внутрішній r радіуси */
  const starPts = (cx, cy, R, r, n, a0 = -90) => Array.from({ length: n * 2 }, (_, i) => rot([i % 2 ? r : R, 0], a0 * deg + (Math.PI * i) / n, cx, cy));
  /* пелюстка/листок навколо довільного центру */
  const pet = (cx, cy, r0, r1, w, a) => { const m = (r0 + r1) / 2; return polyD(quad([r0, 0], [m, -w], [r1, 0], 10).concat(quad([r1, 0], [m, w], [r0, 0], 10).slice(1, -1)).map((p) => rot(p, a, cx, cy))); };
  const flakes = (pts, c = '#FFFFFF') => pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('');

  /* ---------- Ялинка ---------- */
  const treeStar = polyD(starPts(200, 56, 30, 13, 5));
  const treeOutline = 'M200 64 L258 140 L223.5 140 L290 225 L237.5 225 L322 315 L220 315 L220 350 L180 350 L180 315 L78 315 L162.5 225 L110 225 L176.5 140 L142 140 Z';
  const treeArt = `<g class="bg"><rect width="400" height="400" fill="#DDEFFF"/><path d="M0 340 Q200 318 400 340 V400 H0 Z" fill="#FFFFFF"/>${flakes([[40, 60, 5], [90, 120, 4], [340, 90, 6], [360, 200, 4], [40, 230, 5], [310, 40, 3]])}</g>${G(5)}
<path d="M180 312 H220 V350 H180 Z" fill="#8A5A3B"/>
<path d="M200 185 L322 315 L78 315 Z" fill="#2FA65A"/>
<path d="M200 110 L290 225 L110 225 Z" fill="#36B865"/>
<path d="M200 64 L258 140 L142 140 Z" fill="#45C774"/>
<path d="M134 202 Q200 232 266 196 M106 290 Q200 322 298 284" fill="none"/>
<circle cx="165" cy="260" r="11" fill="#FF4F5E"/><circle cx="242" cy="252" r="11" fill="#FFC93C"/><circle cx="148" cy="296" r="10" fill="#3DB4FF"/>
<circle cx="258" cy="298" r="10" fill="#8B5CF6"/><circle cx="182" cy="176" r="10" fill="#FF8A3D"/><circle cx="226" cy="186" r="9" fill="#3DB4FF"/><circle cx="200" cy="118" r="8" fill="#FF4F8B"/>
<path d="${treeStar}" fill="#FFC93C"/>
<path d="M88 318 H140 V358 H88 Z" fill="#FF4F8B"/><path d="M114 318 V358 M88 336 H140" fill="none"/>
<path d="M262 326 H310 V358 H262 Z" fill="#3DB4FF"/><path d="M286 326 V358" fill="none"/>
</g>`;

  /* ---------- Сніговик ---------- */
  const snowOutline = 'M179.1 154.1 A40 40 0 1 1 220.9 154.1 A55 55 0 0 1 238.6 244.2 A72 72 0 1 1 161.4 244.2 A55 55 0 0 1 179.1 154.1 Z';
  const snowmanArt = `<g class="bg"><rect width="400" height="400" fill="#CFE8FF"/><path d="M0 352 Q200 330 400 352 V400 H0 Z" fill="#FFFFFF"/>${flakes([[50, 60, 6], [110, 40, 4], [330, 70, 5], [360, 160, 7], [40, 190, 4], [300, 30, 3], [70, 290, 5]])}</g>${G(5)}
<path d="M148 200 L96 160 M112 172 L92 178 M252 200 L304 158 M288 170 L308 174" fill="none"/>
<circle cx="200" cy="305" r="72" fill="#FFFFFF"/>
<circle cx="200" cy="205" r="55" fill="#FFFFFF"/>
<circle cx="200" cy="120" r="40" fill="#FFFFFF"/>
<path d="M170 92 L174 46 H226 L230 92 Z" fill="#3B3360"/><path d="M172 74 H228 V88 H172 Z" fill="#FF4F5E"/><path d="M150 90 H250 V102 H150 Z" fill="#3B3360"/>
<circle class="dark" cx="185" cy="116" r="5" fill="${INK}"/><circle class="dark" cx="215" cy="116" r="5" fill="${INK}"/>
<path d="M200 126 L244 136 L200 140 Z" fill="#FF8A3D"/>
<path d="M182 146 Q200 158 218 146" fill="none"/>
<path d="M156 160 Q200 182 244 160 L248 178 Q200 200 152 178 Z" fill="#FF4F8B"/>
<path d="M216 182 L230 232 L252 226 L240 176 Z" fill="#FF4F8B"/>
<circle class="dark" cx="200" cy="205" r="6" fill="${INK}"/><circle class="dark" cx="200" cy="230" r="6" fill="${INK}"/><circle class="dark" cx="200" cy="290" r="7" fill="${INK}"/>
</g>`;

  /* ---------- Подарунок ---------- */
  const bowL = 'M200 148 C170 96 116 108 138 140 C150 156 180 154 200 148 Z';
  const giftArt = `<g class="bg"><rect width="400" height="400" fill="#FFE9F0"/>${flakes([[50, 70, 8], [350, 60, 6], [40, 330, 7], [360, 330, 9], [320, 130, 5], [80, 180, 5]], '#FFC8DA')}</g>${G(5)}
<path d="M90 196 H310 V350 H90 Z" fill="#FF4F8B"/>
<path d="M74 150 H326 V196 H74 Z" fill="#FF7BA8"/>
<path d="M180 196 H220 V350 H180 Z" fill="#FFC93C"/><path d="M176 150 H224 V196 H176 Z" fill="#FFC93C"/>
<circle cx="128" cy="236" r="10" fill="#FFFFFF"/><circle cx="270" cy="236" r="10" fill="#FFFFFF"/><circle cx="140" cy="306" r="10" fill="#FFFFFF"/><circle cx="262" cy="310" r="10" fill="#FFFFFF"/>
<path d="${bowL}" fill="#FFC93C"/><path d="${mirror(bowL)}" fill="#FFC93C"/>
<ellipse cx="200" cy="146" rx="15" ry="13" fill="#FF8A3D"/>
</g>`;

  /* ---------- Рукавичка (за казкою) ---------- */
  const mittenOutline = 'M138 352 V296 H150 V250 Q96 236 92 188 Q90 158 116 160 Q136 164 150 196 V170 Q150 70 220 70 Q290 70 290 170 V296 H302 V352 Z';
  const mittenArt = `<g class="bg"><rect width="400" height="400" fill="#DDF1FF"/><path d="M0 356 Q200 336 400 356 V400 H0 Z" fill="#FFFFFF"/>${flakes([[50, 60, 6], [340, 60, 5], [360, 220, 6], [50, 300, 5], [320, 140, 3]])}</g>${G(5)}
<path d="M158 252 Q96 236 92 188 Q90 158 116 160 Q136 164 158 198 Z" fill="#FF4F5E"/>
<path d="M150 300 V170 Q150 70 220 70 Q290 70 290 170 V300 Z" fill="#FF4F5E"/>
<path d="M150 200 H290 V232 H150 Z" fill="#FFC93C"/>
<path d="${lineD([[150, 224], [164, 208], [178, 224], [192, 208], [206, 224], [220, 208], [234, 224], [248, 208], [262, 224], [276, 208], [290, 224]])}" fill="none"/>
<circle cx="220" cy="136" r="22" fill="#FFE07A"/><path d="M220 114 V158 M198 136 H242" fill="none"/>
<path d="M198 298 V264 Q220 240 242 264 V298 Z" fill="#8A5A3B"/><circle class="dark" cx="234" cy="280" r="3.5" fill="${INK}"/>
<path d="M138 296 H302 V352 H138 Z" fill="#FFFFFF"/>
<path d="M160 300 V348 M182 300 V348 M204 300 V348 M226 300 V348 M248 300 V348 M270 300 V348" fill="none"/>
</g>`;

  /* ---------- Дзвіночок ---------- */
  const bellBody = 'M200 70 Q140 72 132 160 Q126 250 90 286 H310 Q274 250 268 160 Q260 72 200 70 Z';
  const leafL = 'M200 86 Q170 50 126 66 Q148 74 144 94 Q170 84 200 86 Z';
  const bellArt = `<g class="bg"><rect width="400" height="400" fill="#FFF6D6"/>${flakes([[50, 60, 7], [350, 70, 6], [60, 340, 6], [340, 340, 8], [40, 200, 4], [360, 210, 4]], '#FFE59A')}</g>${G(5)}
<circle cx="200" cy="56" r="15" fill="none"/>
<path d="${bellBody}" fill="#FFC93C"/>
<path d="M80 286 H320 Q326 312 300 312 H100 Q74 312 80 286 Z" fill="#FFB020"/>
<circle cx="200" cy="330" r="20" fill="#FF8A3D"/>
<path d="M162 126 Q150 180 148 236" fill="none"/>
<path d="M138 210 Q200 230 262 210" fill="none"/>
<path d="${leafL}" fill="#2FA65A"/><path d="${mirror(leafL)}" fill="#2FA65A"/>
<circle cx="190" cy="84" r="10" fill="#FF4F5E"/><circle cx="210" cy="84" r="10" fill="#FF4F5E"/><circle cx="200" cy="70" r="10" fill="#FF4F5E"/>
</g>`;

  /* ---------- Пряничок ---------- */
  const gingerBody = 'M172 154 Q120 150 86 172 Q66 190 84 208 Q100 222 150 206 L146 262 Q118 300 110 330 Q108 352 132 352 Q150 350 166 318 L200 280 L234 318 Q250 350 268 352 Q292 352 290 330 Q282 300 254 262 L250 206 Q300 222 316 208 Q334 190 314 172 Q280 150 228 154';
  const gingerArt = `<g class="bg"><rect width="400" height="400" fill="#FFF1E0"/>${flakes([[50, 50, 7], [350, 60, 5], [40, 260, 5], [360, 270, 7], [330, 150, 4]], '#FFD9B0')}</g>${G(5)}
<path d="${gingerBody} Z" fill="#C9854A"/>
<circle cx="200" cy="110" r="52" fill="#C9854A"/>
<path d="M98 178 Q108 190 98 204 M302 178 Q292 190 302 204 M120 332 Q136 344 154 330 M280 332 Q264 344 246 330 M162 78 Q200 58 238 78" fill="none" stroke="#FFFFFF" stroke-width="4"/>
<circle class="dark" cx="182" cy="102" r="7" fill="${INK}"/><circle class="dark" cx="218" cy="102" r="7" fill="${INK}"/>
<circle cx="166" cy="126" r="8" fill="#FF8FAB"/><circle cx="234" cy="126" r="8" fill="#FF8FAB"/>
<path d="M180 126 Q200 146 220 126" fill="none"/>
<path d="M200 168 L176 156 L176 182 Z M200 168 L224 156 L224 182 Z" fill="#FF4F8B"/><circle cx="200" cy="168" r="7" fill="#FF4F8B"/>
<circle cx="200" cy="202" r="9" fill="#FF4F5E"/><circle cx="200" cy="230" r="9" fill="#2FC48D"/><circle cx="200" cy="258" r="9" fill="#3DB4FF"/>
</g>`;

  /* ---------- Ялинкова кулька ---------- */
  const ballBand = 'M81.6 180 Q200 214 318.4 180 A125 125 0 0 1 317.7 262 Q200 296 82.3 262 A125 125 0 0 1 81.6 180 Z';
  const ballStars = [[140, 234], [200, 244], [260, 234]].map(([x, y]) => polyD(starPts(x, y, 17, 7.5, 5)));
  const baubleArt = `<g class="bg"><rect width="400" height="400" fill="#E8E2FF"/>${flakes([[50, 60, 4], [350, 50, 5], [40, 330, 5], [360, 320, 4], [330, 150, 3], [70, 170, 3]])}</g>${G(5)}
<path d="M200 0 V50" fill="none"/><circle cx="200" cy="60" r="11" fill="none"/>
<circle cx="200" cy="220" r="125" fill="#FF4F5E"/>
<path d="${ballBand}" fill="#FFC93C"/>
${ballStars.map((d) => `<path d="${d}" fill="#FFFFFF"/>`).join('')}
<path d="M178 70 H222 V98 H178 Z" fill="#FFC93C"/><path d="M190 70 V98 M210 70 V98" fill="none"/>
<path d="M118 150 Q134 120 170 110" fill="none"/>
<circle cx="150" cy="312" r="9" fill="#FFFFFF"/><circle cx="200" cy="322" r="9" fill="#FFFFFF"/><circle cx="250" cy="312" r="9" fill="#FFFFFF"/>
</g>`;

  /* ---------- Сонечко ---------- */
  const sunRays = Array.from({ length: 12 }, (_, i) => { const a = (TAU * i) / 12; return polyD([rot([100, 0], a - 0.17), rot([158, 0], a), rot([100, 0], a + 0.17)]); });
  const sunOutline = polyD(Array.from({ length: 24 }, (_, i) => rot([i % 2 ? 100 : 158, 0], (TAU * i) / 24)));
  const sunArt = `<g class="bg"><rect width="400" height="400" fill="#DDF4FF"/></g>${G(5)}
${sunRays.map((d, i) => `<path d="${d}" fill="${i % 2 ? '#FFB020' : '#FF8A3D'}"/>`).join('')}
<circle cx="200" cy="200" r="90" fill="#FFC93C"/>
<circle class="dark" cx="170" cy="186" r="9" fill="${INK}"/><circle class="dark" cx="230" cy="186" r="9" fill="${INK}"/>
<circle cx="150" cy="220" r="13" fill="#FF8FAB"/><circle cx="250" cy="220" r="13" fill="#FF8FAB"/>
<path d="M168 226 Q200 258 232 226" fill="none"/>
</g>`;

  /* ---------- Олень ---------- */
  const antlerL = 'M178 126 L152 88 L120 80 Q104 78 106 68 Q110 58 124 62 L146 70 L134 42 Q130 28 140 26 Q152 26 154 38 L162 66 L172 48 Q178 38 187 44 Q193 52 186 62 L174 84 L194 118 Z';
  const earL = 'M154 152 Q104 128 82 150 Q102 178 156 174 Z';
  const earInL = 'M146 157 Q112 146 100 153 Q116 167 148 167 Z';
  const deerHead = 'M200 112 Q262 112 268 176 Q272 230 244 270 Q226 300 200 300 Q174 300 156 270 Q128 230 132 176 Q138 112 200 112 Z';
  const deerArt = `<g class="bg"><rect width="400" height="400" fill="#DCEBFF"/>${flakes([[40, 60, 5], [70, 210, 4], [350, 220, 5], [330, 330, 6], [60, 330, 5], [360, 120, 3]])}</g>${G(3.5)}
<path d="${antlerL}" fill="#B07A4A"/><path d="${mirror(antlerL)}" fill="#B07A4A"/>
<path d="${earL}" fill="#A0663A"/><path d="${mirror(earL)}" fill="#A0663A"/>
<path d="${earInL}" fill="#FFC6A8"/><path d="${mirror(earInL)}" fill="#FFC6A8"/>
<path d="M222 326 L238 372 L260 364 L244 318 Z" fill="#2FC48D"/>
<path d="${deerHead}" fill="#C47A45"/>
<path d="M200 128 Q214 150 200 172 Q186 150 200 128 Z" fill="#E8B48A"/>
<ellipse cx="200" cy="262" rx="46" ry="36" fill="#F2D2B0"/>
<ellipse cx="172" cy="190" rx="14" ry="16" fill="#FFFFFF"/><ellipse cx="228" cy="190" rx="14" ry="16" fill="#FFFFFF"/>
<circle class="dark" cx="175" cy="193" r="8" fill="${INK}"/><circle class="dark" cx="225" cy="193" r="8" fill="${INK}"/>
<circle cx="148" cy="228" r="10" fill="#FF8FAB"/><circle cx="252" cy="228" r="10" fill="#FF8FAB"/>
<ellipse cx="200" cy="244" rx="22" ry="16" fill="#FF4F5E"/>
<path d="M186 280 Q200 292 214 280" fill="none"/>
<path d="M146 292 Q200 320 254 292 L260 318 Q200 348 140 318 Z" fill="#2FC48D"/>
<path d="M168 306 L164 330 M200 314 V340 M232 306 L236 330" fill="none"/>
</g>`;

  /* ---------- Святий Миколай ---------- */
  const mitre = 'M140 158 Q138 82 200 36 Q262 82 260 158 Z';
  const beard = 'M128 196 Q124 290 200 318 Q276 290 272 196 Q250 232 200 234 Q150 232 128 196 Z';
  const nicholasArt = `<g class="bg"><rect width="400" height="400" fill="#E6F0FF"/>${flakes([[40, 50, 4], [90, 110, 3], [350, 60, 5], [40, 220, 4], [360, 250, 3]], '#FFE98A')}</g>${G(3.5)}
<path d="M312 128 H324 V372 H312 Z" fill="#FFB020"/>
<path d="M318 128 Q318 80 288 80 Q258 82 260 106 Q262 124 282 122" fill="none"/>
<path d="M60 400 Q72 302 150 280 H250 Q328 302 340 400 Z" fill="#FF4F5E"/>
<path d="M150 282 L178 400 H222 L250 282 Q200 302 150 282 Z" fill="#FFFFFF"/>
<path d="M200 336 V366 M188 348 H212" fill="none"/>
<path d="M146 150 H254 V200 Q254 238 200 240 Q146 238 146 200 Z" fill="#FFD9BD"/>
<path d="${beard}" fill="#FFFFFF"/>
<path d="M150 252 Q176 266 186 296 M250 252 Q224 266 214 296" fill="none"/>
<path d="M200 226 Q180 210 160 222 Q172 238 200 232 Q228 238 240 222 Q220 210 200 226 Z" fill="#FFFFFF"/>
<ellipse cx="200" cy="210" rx="11" ry="9" fill="#FFB3A0"/>
<circle class="dark" cx="178" cy="188" r="5" fill="${INK}"/><circle class="dark" cx="222" cy="188" r="5" fill="${INK}"/>
<path d="M164 174 Q178 164 192 174 M208 174 Q222 164 236 174" fill="none"/>
<path d="${mitre}" fill="#FF4F5E"/>
<path d="M140 136 H260 V158 H140 Z" fill="#FFC93C"/>
<path d="M193 66 H207 V82 H222 V96 H207 V122 H193 V96 H178 V82 H193 Z" fill="#FFC93C"/>
<circle cx="160" cy="147" r="4" fill="#3DB4FF"/><circle cx="200" cy="147" r="4" fill="#2FC48D"/><circle cx="240" cy="147" r="4" fill="#3DB4FF"/>
</g>`;

  /* ---------- Сніжинка (генерується) ---------- */
  let flakeArt = `<g class="bg"><rect width="400" height="400" fill="#E3F1FF"/></g>${G(2.6)}`;
  const flakeDots = [];
  const R6 = (pts, a) => polyD(pts.map((p) => rot(p, a)));
  for (let k = 0; k < 6; k++) { const a = (TAU * k) / 6 - Math.PI / 2 + Math.PI / 6; flakeArt += `<path d="${petal(40, 92, 20, a)}" fill="#CDB8FF"/><circle cx="${f(rot([118, 0], a)[0])}" cy="${f(rot([118, 0], a)[1])}" r="8" fill="#8B5CF6"/>`; }
  for (let k = 0; k < 6; k++) {
    const a = (TAU * k) / 6 - Math.PI / 2;
    flakeArt += `<path d="${R6([[30, -7], [156, -7], [156, 7], [30, 7]], a)}" fill="#7FD3FF"/>`;
    for (const [r, len] of [[78, 40], [122, 30]]) for (const s of [-1, 1]) {
      const b = s * 60 * deg, dx = Math.cos(b), dy = Math.sin(b), nx = -dy * 5, ny = dx * 5;
      flakeArt += `<path d="${R6([[r - nx, -ny], [r + dx * len - nx, dy * len - ny], [r + dx * len + nx, dy * len + ny], [r + nx, ny]], a)}" fill="#B9E6FF"/>`;
    }
    flakeArt += `<path d="${R6([[88, 0], [100, -12], [112, 0], [100, 12]], a)}" fill="#FFFFFF"/>`;
    flakeArt += `<path d="${R6([[150, 0], [172, -15], [196, 0], [172, 15]], a)}" fill="#3DB4FF"/>`;
    flakeDots.push(R6([[30, -7], [150, -7], [172, -15], [196, 0], [172, 15], [150, 7], [30, 7]], a));
  }
  const hex = polyD(Array.from({ length: 6 }, (_, i) => rot([36, 0], (TAU * i) / 6 - Math.PI / 2)));
  flakeArt += `<path d="${hex}" fill="#3DB4FF"/><circle cx="200" cy="200" r="15" fill="#FFFFFF"/></g>`;

  /* ---------- Різдвяний вінок ---------- */
  let wreathArt = `<g class="bg"><rect width="400" height="400" fill="#FFF4E6"/></g>${G(2.6)}
<path d="${E(200, 196, 150)} ${E(200, 196, 94)}" fill="#2F8F5B" fill-rule="evenodd"/>`;
  for (let i = 0; i < 16; i++) { const a = (TAU * i) / 16; wreathArt += `<path d="${pet(200, 196, 94, 154, 21, a)}" fill="#2FA65A"/>`; }
  for (let i = 0; i < 16; i++) { const a = (TAU * (i + 0.5)) / 16; wreathArt += `<path d="${pet(200, 196, 104, 146, 15, a)}" fill="#5FC56B"/>`; }
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (TAU * i) / 8 + Math.PI / 8; if (Math.abs(a - Math.PI / 2) < 0.5) continue;
    for (const [dx, dy] of [[-6, -4], [6, -4], [0, 6]]) { const p = rot([124, 0], a, 200, 196); wreathArt += `<circle cx="${f(p[0] + dx)}" cy="${f(p[1] + dy)}" r="7" fill="#FF4F5E"/>`; }
  }
  const wBowL = 'M200 338 C170 296 116 304 126 338 C132 362 170 358 200 338 Z';
  const wTailL = 'M194 346 L168 396 L184 392 L192 400 L204 352 Z';
  wreathArt += `<path d="${wTailL}" fill="#E0314A"/><path d="${mirror(wTailL)}" fill="#E0314A"/>
<path d="${wBowL}" fill="#FF4F5E"/><path d="${mirror(wBowL)}" fill="#FF4F5E"/><ellipse cx="200" cy="340" rx="15" ry="13" fill="#E0314A"/>
<circle cx="200" cy="52" r="11" fill="#FFC93C"/><path d="${polyD(starPts(200, 52, 24, 10, 5))}" fill="#FFC93C"/></g>`;

  /* ---------- Сніжна мандала ---------- */
  const m3 = mandala({ lobes: 18, star: 6, inner: 6, c: Object.assign(['#2C5BD9', '#FFE07A', '#9FD8FF', '#8B5CF6', '#EAF6FF', '#FF4F8B', '#7FD3FF', '#FFC93C'], { bg: '#E6F0FF' }) });

  /* ---------- Зимова хатинка ---------- */
  const picket = (x) => `M${x} 340 V302 L${x + 7} 292 L${x + 14} 302 V340 Z`;
  const fenceL = [24, 44, 64, 84].map(picket).join(' '), fenceR = [302, 322, 342, 362].map(picket).join(' ');
  const houseOutline = 'M80 206 L200 100 L250 144.2 L250 92 L280 92 L280 170.7 L320 206 L290 206 L290 334 L110 334 L110 206 Z';
  const winterHouseArt = `<g class="bg"><rect width="400" height="400" fill="#2B3A78"/><circle cx="335" cy="64" r="28" fill="#FFF3B0"/>${flakes([[40, 40, 2.5], [120, 30, 2], [70, 110, 2], [380, 150, 2.5], [20, 200, 2], [230, 30, 2]], '#FFF3B0')}<path d="M0 322 Q200 300 400 322 V400 H0 Z" fill="#F4F8FF"/></g>${G(3.5)}
<path d="M265 80 Q250 62 268 48 Q286 34 270 18" fill="none"/>
<path d="M250 92 H280 V172 H250 Z" fill="#C2603F"/><path d="M246 84 H284 V96 H246 Z" fill="#FFFFFF"/>
<path d="M110 200 H290 V334 H110 Z" fill="#FFF3CF"/>
<path d="M80 206 L200 100 L320 206 Z" fill="#E0A65A"/>
<path d="M120 172 L200 100 L280 172 Q268 182 256 172 Q242 186 228 172 Q214 184 200 172 Q186 184 172 172 Q158 186 144 172 Q132 182 120 172 Z" fill="#FFFFFF"/>
<path d="M104 200 L126 186 M134 200 L150 188 M266 200 L250 188 M296 200 L274 186" fill="none"/>
<path d="M110 216 H290" fill="none"/>
<path d="M132 230 H186 V280 H132 Z" fill="#FFD34D"/><path d="M159 230 V280 M132 255 H186" fill="none"/>
<path d="M126 280 Q159 270 192 280 V288 H126 Z" fill="#FFFFFF"/>
<path d="M224 334 V250 Q248 232 272 250 V334 Z" fill="#8A5A3B"/><circle class="dark" cx="262" cy="292" r="4" fill="${INK}"/>
<path d="M18 334 Q200 318 382 334" fill="none"/>
<path d="${fenceL}" fill="#C47A45"/><path d="${fenceR}" fill="#C47A45"/>
<path d="M20 312 H100 M20 326 H100 M300 312 H378 M300 326 H378" fill="none"/>
<circle cx="150" cy="200" r="5" fill="#FF4F5E"/><circle cx="175" cy="196" r="5" fill="#FFC93C"/><circle cx="200" cy="194" r="5" fill="#2FC48D"/><circle cx="225" cy="196" r="5" fill="#3DB4FF"/><circle cx="250" cy="200" r="5" fill="#FF4F8B"/>
</g>`;

  /* ---------- Петриківка ---------- */
  const fanC = [200, 186], fanN = 7, fanA0 = -164 * deg, fanA1 = -16 * deg;
  const fanAng = (i) => fanA0 + ((fanA1 - fanA0) * i) / (fanN - 1);
  const petrLeaves = [[145, 132, 32, '#2A9D8F'], [35, 132, 32, '#2A9D8F'], [112, 100, 20, '#43B5A0'], [68, 100, 20, '#43B5A0']].map(([a, len, w, c]) => [pet(200, 222, 18, len, w, a * deg), c]);
  let petrArt = `<g class="bg"><rect width="400" height="400" fill="#FFF8E7"/></g>${G(2.6)}
<path d="M200 386 Q194 320 200 230" fill="none"/>
<path d="M199 352 Q170 334 136 340 M201 352 Q230 334 264 340" fill="none"/>
<path d="M58 120 Q40 96 60 82 Q80 76 80 96 M342 120 Q360 96 340 82 Q320 76 320 96 M70 200 Q48 190 52 170 M330 200 Q352 190 348 170" fill="none"/>`;
  for (const [d, c] of petrLeaves) petrArt += `<path d="${d}" fill="${c}"/>`;
  for (const [cx, cy] of [[124, 344], [276, 344]]) for (const [dx, dy] of [[0, 0], [-15, 7], [15, 7], [-8, 21], [8, 21], [0, -13]]) petrArt += `<circle cx="${cx + dx}" cy="${cy + dy}" r="8.5" fill="#D62828"/>`;
  for (let i = 0; i < 11; i++) { const a = fanA0 - 0.06 + ((fanA1 - fanA0 + 0.12) * i) / 10; petrArt += `<path d="${pet(fanC[0], fanC[1], 140, 166, 6.5, a)}" fill="#E76F51"/>`; }
  for (let i = 0; i < fanN; i++) petrArt += `<path d="${pet(fanC[0], fanC[1], 26, 130, 30, fanAng(i))}" fill="${i % 2 ? '#F4A261' : '#E63946'}"/>`;
  for (let i = 0; i < fanN; i++) petrArt += `<path d="${pet(fanC[0], fanC[1], 30, 84, 13, fanAng(i))}" fill="#FFC93C"/>`;
  petrArt += `<circle cx="200" cy="186" r="34" fill="#E63946"/><circle cx="200" cy="186" r="18" fill="#FFC93C"/>`;
  for (let k = 0; k < 8; k++) { const p = rot([26, 0], (TAU * k) / 8, 200, 186); petrArt += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="3" fill="#FFF3CF"/>`; }
  petrArt += '</g>';
  const fanOutline = [rot([44, 0], fanA0 - 0.25, ...fanC)];
  for (let i = 0; i < fanN; i++) { fanOutline.push(rot([130, 0], fanAng(i), ...fanC)); if (i < fanN - 1) fanOutline.push(rot([66, 0], (fanAng(i) + fanAng(i + 1)) / 2, ...fanC)); }
  fanOutline.push(rot([44, 0], fanA1 + 0.25, ...fanC), [200, 222]);

  /* ---------- Вишиванка: восьмипелюсткова «ружа» ---------- */
  const ruzha = (cx, cy, R, r) => {
    let out = '';
    for (let i = 0; i < 8; i++) {
      const a = (TAU * i) / 8 - Math.PI / 2;
      out += `<path d="${polyD([[cx, cy], rot([r, 0], a - 22.5 * deg, cx, cy), rot([R, 0], a, cx, cy), rot([r, 0], a + 22.5 * deg, cx, cy)])}" fill="${i % 2 ? '#2E2546' : '#D62828'}"/>`;
      out += `<path d="${polyD([rot([r * 0.95, 0], a, cx, cy), rot([(R + r) / 2, 0], a - 6 * deg, cx, cy), rot([R * 0.86, 0], a, cx, cy), rot([(R + r) / 2, 0], a + 6 * deg, cx, cy)])}" fill="#FFC93C"/>`;
    }
    return out + `<path d="${polyD(Array.from({ length: 4 }, (_, i) => rot([r * 0.5, 0], (TAU * i) / 4, cx, cy)))}" fill="#FFC93C"/>`;
  };
  const ruzhaOutline = (cx, cy, R, r) => polyD(Array.from({ length: 16 }, (_, i) => rot([i % 2 ? r : R, 0], (Math.PI * i) / 8 - Math.PI / 2, cx, cy)));
  const rhomb = (cx, cy, s) => polyD([[cx, cy - s], [cx + s, cy], [cx, cy + s], [cx - s, cy]]);
  let vyshArt = `<g class="bg"><rect width="400" height="400" fill="#FBF6EE"/></g>${G(2.4)}
<path d="M22 22 H378 V378 H22 Z" fill="#FFFFFF"/>`;
  // кайма з трикутників
  for (let i = 0; i < 14; i++) {
    const x = 30 + i * 24.3, c = i % 2 ? '#2E2546' : '#D62828';
    vyshArt += `<path d="M${f(x)} 30 L${f(x + 24.3)} 30 L${f(x + 12.15)} 52 Z" fill="${c}"/><path d="M${f(x)} 370 L${f(x + 24.3)} 370 L${f(x + 12.15)} 348 Z" fill="${c}"/>`;
    vyshArt += `<path d="M30 ${f(x)} L30 ${f(x + 24.3)} L52 ${f(x + 12.15)} Z" fill="${c}"/><path d="M370 ${f(x)} L370 ${f(x + 24.3)} L348 ${f(x + 12.15)} Z" fill="${c}"/>`;
  }
  vyshArt += ruzha(200, 200, 112, 46);
  for (const [cx, cy] of [[100, 100], [300, 100], [100, 300], [300, 300]]) vyshArt += ruzha(cx, cy, 40, 17);
  for (const [cx, cy] of [[200, 70], [200, 330], [70, 200], [330, 200]]) vyshArt += `<path d="${rhomb(cx, cy, 15)}" fill="#D62828"/><path d="${rhomb(cx, cy, 6)}" fill="#FFC93C"/>`;
  vyshArt += '</g>';

  /* ---------- Кулька-візерунок ---------- */
  const BC = [200, 228], BR = 148, hw = (y) => Math.sqrt(Math.max(0, BR * BR - (y - BC[1]) ** 2));
  const band = (yA, yB, b) => `M${f(200 - hw(yA))} ${yA} Q200 ${yA + b} ${f(200 + hw(yA))} ${yA} A${BR} ${BR} 0 0 1 ${f(200 + hw(yB))} ${yB} Q200 ${yB + b} ${f(200 - hw(yB))} ${yB} A${BR} ${BR} 0 0 1 ${f(200 - hw(yA))} ${yA} Z`;
  const off = (x, y, b) => b * (1 - ((x - 200) / hw(y)) ** 2) / 2;
  const bandA = band(140, 180, 16), bandB = band(252, 292, 16);
  let ballArt = `<g class="bg"><rect width="400" height="400" fill="#EFE9FF"/>${flakes([[40, 50, 4], [360, 60, 5], [30, 300, 4], [370, 340, 3]], '#CDB8FF')}</g>${G(2.4)}
<path d="M200 0 V34" fill="none"/><circle cx="200" cy="44" r="11" fill="none"/>
<circle cx="${BC[0]}" cy="${BC[1]}" r="${BR}" fill="#8B5CF6"/>
<path d="${bandA}" fill="#FFC93C"/><path d="${bandB}" fill="#7FD3FF"/>`;
  for (let x = 92; x <= 308; x += 27) ballArt += `<path d="${rhomb(x, f(160 + off(x, 160, 16) * 2), 11)}" fill="#FF4F5E"/>`;
  for (let x = 86; x <= 314; x += 28.5) ballArt += `<circle cx="${f(x)}" cy="${f(272 + off(x, 272, 16) * 2)}" r="8.5" fill="#FFFFFF"/>`;
  for (const x of [112, 156, 200, 244, 288]) {
    for (let k = 0; k < 5; k++) ballArt += `<path d="${pet(x, 222, 5, 21, 8, (TAU * k) / 5 - Math.PI / 2)}" fill="#FF8FAB"/>`;
    ballArt += `<circle cx="${x}" cy="222" r="5.5" fill="#FFC93C"/>`;
  }
  for (const x of [134, 167, 200, 233, 266]) ballArt += `<path d="${pet(x, 96, 4, 34, 9, Math.PI / 2)}" fill="#FF4F8B"/>`;
  for (let x = 130; x <= 270; x += 20) { const y1 = BC[1] + Math.sqrt(BR * BR - (x - 200) ** 2) - 14; ballArt += `<path d="M${x} ${f(304 + off(x, 292, 16) * 2)} V${f(y1)}" fill="none"/>`; }
  ballArt += `<path d="M172 52 H228 V82 H172 Z" fill="#FFC93C"/><path d="M186 52 V82 M200 52 V82 M214 52 V82" fill="none"/>
<path d="M92 170 Q100 140 122 118" fill="none"/></g>`;

  MV.samples.push(
    { id: 'tree', name: 'Ялинка', lv: [1, 4], tags: ['zyma'], art: treeArt,
      dots: [treeOutline, treeStar, E(165, 260, 11), E(242, 252, 11), E(182, 176, 10)] },
    { id: 'snowman', name: 'Сніговик', lv: [1, 2], tags: ['zyma'], art: snowmanArt,
      dots: [snowOutline, 'M170 92 L174 46 L226 46 L230 92 Z', 'M156 160 Q200 182 244 160 L248 178 Q200 200 152 178 Z', 'M200 126 L244 136 L200 140 Z'] },
    { id: 'gift', name: 'Подарунок', lv: [1, 2], tags: ['zyma'], art: giftArt,
      dots: ['M74 150 L326 150 L326 196 L310 196 L310 350 L90 350 L90 196 L74 196 Z', bowL, mirror(bowL), { d: 'M180 196 L180 350', open: true }, { d: 'M220 196 L220 350', open: true }] },
    { id: 'mitten', name: 'Рукавичка', lv: [1, 2], tags: ['zyma', 'inshe'], art: mittenArt,
      dots: [mittenOutline, E(220, 136, 22), { d: 'M198 298 L198 264 Q220 240 242 264 L242 298', open: true }] },
    { id: 'bell', name: 'Дзвіночок', lv: [1, 2], tags: ['zyma'], art: bellArt,
      dots: ['M200 70 Q140 72 132 160 Q126 250 90 286 L80 286 Q74 312 100 312 L300 312 Q326 312 320 286 L310 286 Q274 250 268 160 Q260 72 200 70 Z', E(200, 330, 20), leafL, mirror(leafL)] },
    { id: 'gingerbread', name: 'Пряничок', lv: [1, 3], tags: ['zyma'], art: gingerArt,
      dots: [gingerBody + ' A52 52 0 1 0 172 154 Z', { d: 'M180 126 Q200 146 220 126', open: true }, 'M200 168 L176 156 L176 182 Z', 'M200 168 L224 156 L224 182 Z'] },
    { id: 'bauble', name: 'Кулька', lv: [1, 3], tags: ['zyma'], art: baubleArt,
      dots: ['M178 70 L222 70 L222 97.1 A125 125 0 1 1 178 97.1 Z', ballBand, ...ballStars] },
    { id: 'sun', name: 'Сонечко', lv: [1, 1], tags: ['inshe'], art: sunArt,
      dots: [sunOutline, E(200, 200, 90)] },
    { id: 'deer', name: 'Олень', lv: [2, 4], tags: ['zyma', 'zviri'], art: deerArt,
      dots: [deerHead, antlerL, mirror(antlerL), earL, mirror(earL), E(200, 262, 46, 36), E(200, 244, 22, 16), E(172, 190, 14, 16), E(228, 190, 14, 16)] },
    { id: 'nicholas', name: 'Святий Миколай', lv: [2, 4], tags: ['zyma'], art: nicholasArt,
      dots: [mitre, beard, 'M146 158 L146 200 Q146 238 200 240 Q254 238 254 200 L254 158', 'M193 66 L207 66 L207 82 L222 82 L222 96 L207 96 L207 122 L193 122 L193 96 L178 96 L178 82 L193 82 Z', { d: 'M60 400 Q72 302 150 280 L250 280 Q328 302 340 400', open: true }] },
    { id: 'snowflake', name: 'Сніжинка', lv: [3, 4], tags: ['zyma', 'vizerunky'], art: flakeArt,
      dots: [hex, ...flakeDots] },
    { id: 'wreath', name: 'Різдвяний вінок', lv: [3, 4], tags: ['zyma'], art: wreathArt,
      dots: [E(200, 196, 152), E(200, 196, 94), wBowL, mirror(wBowL), polyD(starPts(200, 52, 24, 10, 5))] },
    { id: 'snowmandala', name: 'Сніжна мандала', lv: [3, 4], tags: ['zyma', 'vizerunky'], art: m3.art, dots: m3.dots },
    { id: 'winterhouse', name: 'Зимова хатинка', lv: [2, 4], tags: ['zyma'], art: winterHouseArt,
      dots: [houseOutline, 'M132 230 L186 230 L186 280 L132 280 Z', { d: 'M224 334 L224 250 Q248 232 272 250 L272 334', open: true }, { d: 'M265 80 Q250 62 268 48 Q286 34 270 18', open: true }] },
    { id: 'petrykivka', name: 'Петриківка', lv: [3, 4], tags: ['vizerunky'], art: petrArt,
      dots: [polyD(fanOutline), E(200, 186, 34), ...petrLeaves.map((l) => l[0])] },
    { id: 'vyshyvanka', name: 'Вишиванка', lv: [3, 4], tags: ['vizerunky'], art: vyshArt,
      dots: [ruzhaOutline(200, 200, 112, 46), ...[[100, 100], [300, 100], [100, 300], [300, 300]].map(([x, y]) => ruzhaOutline(x, y, 40, 17)), rhomb(200, 70, 15), rhomb(200, 330, 15), rhomb(70, 200, 15), rhomb(330, 200, 15)] },
    { id: 'decorball', name: 'Кулька-візерунок', lv: [3, 4], tags: ['zyma', 'vizerunky'], art: ballArt,
      dots: ['M172 52 L228 52 L228 82.7 A148 148 0 1 1 172 82.7 Z', bandA, bandB] }
  );
})();
