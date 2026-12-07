/* Стартові малюнки Малювайка.
   art  — SVG-вміст у полі 400×400; елементи з class="bg" ховаються в контурному режимі, class="dark" лишається темним
   dots — контури для «З'єднай крапки»: перший — головний силует, решта — деталі (рядок = замкнений контур, {d, open:true} = відкрита лінія)
   lv   — для яких вікових рівнів показувати: 1 = 3–5, 2 = 6–12, 3 = 13–17, 4 = 18+ */
window.MV = window.MV || {};
(function () {
  'use strict';
  const INK = '#2E2546';
  const f = (n) => +(+n).toFixed(1);
  const polyD = (pts) => 'M' + pts.map((p) => f(p[0]) + ' ' + f(p[1])).join(' L') + ' Z';
  const lineD = (pts) => 'M' + pts.map((p) => f(p[0]) + ' ' + f(p[1])).join(' L');
  const E = (cx, cy, rx, ry = rx) => `M${cx - rx} ${cy} A${rx} ${ry} 0 1 0 ${cx + rx} ${cy} A${rx} ${ry} 0 1 0 ${cx - rx} ${cy} Z`;
  /* дзеркало по вертикальній осі x=200 (лише для шляхів з абсолютними парами x y) */
  const mirror = (d) => d.replace(/(-?\d+\.?\d*)[ ,]+(-?\d+\.?\d*)/g, (m, x, y) => `${f(400 - x)} ${y}`);
  const G = (w) => `<g stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round">`;
  const quad = (A, B, C, n) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * A[0] + 2 * t * u * B[0] + t * t * C[0], u * u * A[1] + 2 * t * u * B[1] + t * t * C[1]]; });
  const rot = (p, a, cx = 200, cy = 200) => [cx + p[0] * Math.cos(a) - p[1] * Math.sin(a), cy + p[0] * Math.sin(a) + p[1] * Math.cos(a)];
  const petal = (r0, r1, w, a) => { const m = (r0 + r1) / 2; return polyD(quad([r0, 0], [m, -w], [r1, 0], 10).concat(quad([r1, 0], [m, w], [r0, 0], 10).slice(1, -1)).map((p) => rot(p, a))); };

  /* ---------- Мандали (генеруються) ---------- */
  function mandala(o) {
    const { lobes: L, star: S, inner: I, c } = o, TAU = Math.PI * 2;
    const outer = [];
    for (let i = 0; i < 360; i++) { const a = (i / 360) * TAU; outer.push(rot([150 + 22 * Math.pow(Math.abs(Math.cos((L * a) / 2)), 0.7), 0], a)); }
    const outerD = polyD(outer);
    const starD = polyD(Array.from({ length: S * 2 }, (_, i) => rot([i % 2 ? 80 : 104, 0], (Math.PI * i) / S - Math.PI / 2)));
    let art = `<g class="bg"><rect width="400" height="400" fill="${c.bg}"/></g>${G(2.6)}<path d="${outerD}" fill="${c[0]}"/>`;
    for (let k = 0; k < L; k++) { const p = rot([162, 0], (TAU * k) / L); art += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="7" fill="${c[1]}"/>`; }
    for (let k = 0; k < L; k++) {
      const a = (TAU * k) / L + Math.PI / L, p = rot([116, 0], a), q = rot([142, 0], a);
      art += `<path d="${petal(108, 150, 13, a)}" fill="${c[2]}"/><path d="M${f(p[0])} ${f(p[1])} L${f(q[0])} ${f(q[1])}" fill="none"/>`;
    }
    art += `<path d="${starD}" fill="${c[3]}"/><circle cx="200" cy="200" r="76" fill="${c[4]}"/>`;
    for (let k = 0; k < S; k++) { const p = rot([68, 0], (TAU * k) / S); art += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="4.5" fill="${c[5]}"/>`; }
    const innerD = [];
    for (let k = 0; k < I; k++) { const d = petal(18, 62, 17, (TAU * k) / I); innerD.push(d); art += `<path d="${d}" fill="${c[6]}"/>`; }
    for (let k = 0; k < I; k++) art += `<path d="${petal(24, 48, 8, (TAU * k) / I + Math.PI / I)}" fill="${c[7]}"/>`;
    art += `<circle cx="200" cy="200" r="20" fill="${c[1]}"/><circle cx="200" cy="200" r="8" fill="${c[3]}"/></g>`;
    return { art, dots: [outerD, starD, ...innerD] };
  }

  /* ---------- Метелик ---------- */
  const BW = {
    up: 'M206 185 C230 110 300 60 350 80 C385 95 375 150 345 180 C315 205 260 205 206 200 Z',
    low: 'M206 205 C255 205 320 215 335 260 C345 300 310 340 270 335 C235 330 215 290 206 230 Z',
    upIn: 'M224 184 C248 132 290 104 328 108 C350 115 345 146 326 166 C302 186 262 190 224 192 Z',
    lowIn: 'M222 216 C262 216 304 232 314 264 C320 292 300 314 276 311 C250 307 233 280 222 236 Z'
  };
  const wing = (m) => {
    const d = (x) => (m ? mirror(x) : x), c = (x, y) => (m ? 400 - x : x);
    return `<path d="${d(BW.up)}" fill="#FF9F43"/><path d="${d(BW.upIn)}" fill="#FFD166"/>` +
      `<circle cx="${c(300)}" cy="135" r="12" fill="#EF476F"/><circle cx="${c(332)}" cy="128" r="7" fill="#118AB2"/><circle cx="${c(265)}" cy="166" r="9" fill="#06D6A0"/>` +
      `<path d="${d('M206 192 Q262 168 300 135')}" fill="none"/>` +
      `<path d="${d(BW.low)}" fill="#FF6B8B"/><path d="${d(BW.lowIn)}" fill="#FFC2D1"/>` +
      `<circle cx="${c(282)}" cy="272" r="15" fill="#118AB2"/><circle cx="${c(302)}" cy="246" r="7" fill="#FFD166"/><circle cx="${c(252)}" cy="296" r="7" fill="#06D6A0"/>` +
      `<path d="${d('M206 216 Q246 240 270 262')}" fill="none"/>`;
  };
  const butterflyArt = `<g class="bg"><rect width="400" height="400" fill="#EAF7E4"/><circle cx="50" cy="350" r="16" fill="#FFD6E0"/><circle cx="360" cy="40" r="12" fill="#FFF0B3"/><circle cx="40" cy="60" r="8" fill="#D3F1FF"/></g>${G(3.5)}
${wing(false)}${wing(true)}
<path d="M194 132 Q178 96 160 84" fill="none"/><path d="M206 132 Q222 96 240 84" fill="none"/>
<circle cx="160" cy="84" r="6" fill="#5B3A8E"/><circle cx="240" cy="84" r="6" fill="#5B3A8E"/>
<ellipse cx="200" cy="215" rx="11" ry="64" fill="#5B3A8E"/>
<path d="M190 182 H210 M189 200 H211 M189 218 H211 M189 236 H211 M191 254 H209" fill="none"/>
<circle cx="200" cy="145" r="15" fill="#5B3A8E"/><circle cx="194" cy="142" r="3.5" fill="#FFFFFF"/><circle cx="206" cy="142" r="3.5" fill="#FFFFFF"/>
</g>`;

  /* ---------- Сова ---------- */
  let scallops = '';
  for (let y = 252; y <= 326; y += 17) {
    const w = 70 * Math.sqrt(Math.max(0, 1 - ((y - 288) / 58) ** 2)) - 12, n = Math.max(1, Math.floor((2 * w) / 20));
    for (let k = 0; k < n; k++) { const x0 = 200 - n * 10 + k * 20; scallops += `M${x0} ${y} Q${x0 + 10} ${y + 11} ${x0 + 20} ${y} `; }
  }
  const owlArt = `<g class="bg"><rect width="400" height="400" fill="#24365E"/><circle cx="335" cy="68" r="34" fill="#FFF3B0"/><circle cx="60" cy="50" r="2.5" fill="#FFF3B0"/><circle cx="110" cy="28" r="2" fill="#FFF3B0"/><circle cx="380" cy="160" r="2" fill="#FFF3B0"/><circle cx="30" cy="200" r="2.5" fill="#FFF3B0"/></g>${G(3.5)}
<path d="M20 352 Q200 330 385 352 L385 372 Q200 350 20 372 Z" fill="#8A5A3B"/>
<ellipse cx="58" cy="338" rx="20" ry="9" fill="#5FB36B" transform="rotate(-20 58 338)"/><ellipse cx="350" cy="336" rx="20" ry="9" fill="#5FB36B" transform="rotate(20 350 336)"/>
<path d="M122 125 L104 52 L168 102 Z" fill="#8C6A4F"/><path d="M278 125 L296 52 L232 102 Z" fill="#8C6A4F"/>
<path d="M100 205 Q72 290 138 342 Q118 270 128 210 Z" fill="#6E4F38"/><path d="M300 205 Q328 290 262 342 Q282 270 272 210 Z" fill="#6E4F38"/>
<ellipse cx="200" cy="222" rx="104" ry="124" fill="#A47B5B"/>
<ellipse cx="200" cy="288" rx="70" ry="58" fill="#F1D8B5"/>
<path d="${scallops}" fill="none"/>
<circle cx="156" cy="176" r="48" fill="#E8C9A3"/><circle cx="244" cy="176" r="48" fill="#E8C9A3"/>
<path d="M112 136 Q156 112 196 142" fill="none"/><path d="M288 136 Q244 112 204 142" fill="none"/>
<circle cx="156" cy="178" r="31" fill="#FFFFFF"/><circle cx="244" cy="178" r="31" fill="#FFFFFF"/>
<circle cx="158" cy="180" r="19" fill="#FFB020"/><circle cx="242" cy="180" r="19" fill="#FFB020"/>
<circle class="dark" cx="160" cy="181" r="10" fill="${INK}"/><circle class="dark" cx="240" cy="181" r="10" fill="${INK}"/>
<path d="M186 208 L214 208 L200 238 Z" fill="#FFB020"/>
<ellipse cx="176" cy="342" rx="7" ry="10" fill="#FFB020"/><ellipse cx="191" cy="345" rx="7" ry="10" fill="#FFB020"/><ellipse cx="209" cy="345" rx="7" ry="10" fill="#FFB020"/><ellipse cx="224" cy="342" rx="7" ry="10" fill="#FFB020"/>
</g>`;

  /* ---------- Замок ---------- */
  const castleOutline = 'M100 70 L138 150 L130 150 L130 215 L136 215 L136 199 L150 199 L150 215 L165 215 L165 130 L157 130 L200 52 L243 130 L235 130 L235 215 L250 215 L250 199 L264 199 L264 215 L270 215 L270 150 L262 150 L300 70 L338 150 L330 150 L330 345 L70 345 L70 150 L62 150 Z';
  const castleArt = `<g class="bg"><rect width="400" height="400" fill="#CDEBFF"/><path d="M0 335 Q200 305 400 335 V400 H0 Z" fill="#9BD77A"/></g>${G(3.5)}
<path d="M24 92 Q22 74 40 76 Q48 60 66 68 Q82 62 86 80 Q100 84 94 98 Z" fill="#FFFFFF"/><path d="M318 118 Q316 102 332 104 Q340 90 356 98 Q370 92 374 108 Q386 112 380 124 Z" fill="#FFFFFF"/>
<path d="M100 70 V40 M200 52 V22 M300 70 V40" fill="none"/>
<path d="M100 40 L124 47 L100 54 Z" fill="#FF4F5E"/><path d="M200 22 L226 29 L200 36 Z" fill="#FFC93C"/><path d="M300 40 L324 47 L300 54 Z" fill="#3DB4FF"/>
<path d="M130 215 H270 V345 H130 Z" fill="#CFC8E6"/>
<path d="M136 199 H150 V215 H136 Z M250 199 H264 V215 H250 Z" fill="#CFC8E6"/>
<path d="M70 150 H130 V345 H70 Z" fill="#E2DCF2"/><path d="M270 150 H330 V345 H270 Z" fill="#E2DCF2"/>
<path d="M165 130 H235 V345 H165 Z" fill="#EEE9FA"/>
<path d="M62 150 L100 70 L138 150 Z" fill="#8B5CF6"/><path d="M157 130 L200 52 L243 130 Z" fill="#FF4F8B"/><path d="M262 150 L300 70 L338 150 Z" fill="#8B5CF6"/>
<path d="M100 70 L88 150 M100 70 L112 150 M200 52 L188 130 M200 52 L212 130 M300 70 L288 150 M300 70 L312 150" fill="none"/>
<path d="M190 170 V152 Q200 138 210 152 V170 Z" fill="#FFE07A"/>
<circle cx="200" cy="222" r="15" fill="#7FD3FF"/><path d="M185 222 H215 M200 207 V237" fill="none"/>
<path d="M92 205 V190 Q100 178 108 190 V205 Z" fill="#FFE07A"/><path d="M92 270 V255 Q100 243 108 255 V270 Z" fill="#7FD3FF"/>
<path d="M292 205 V190 Q300 178 308 190 V205 Z" fill="#FFE07A"/><path d="M292 270 V255 Q300 243 308 255 V270 Z" fill="#7FD3FF"/>
<path d="M178 345 V292 Q200 262 222 292 V345 Z" fill="#8A5A3B"/>
<path d="M189 279 V345 M200 272 V345 M211 279 V345 M178 306 H222 M178 326 H222" fill="none"/>
<path d="M140 240 H156 M146 258 H162 M140 300 H154 M244 240 H260 M240 272 H256 M246 304 H262 M78 170 H92 M110 228 H124 M78 300 H94 M108 322 H122 M278 228 H292 M308 170 H322 M306 300 H322 M276 322 H290" fill="none"/>
<circle cx="52" cy="342" r="17" fill="#2FC48D"/><circle cx="348" cy="342" r="17" fill="#2FC48D"/>
</g>`;

  /* ---------- Динозавр ---------- */
  const dinoBody = 'M25 255 Q110 215 150 175 Q205 135 265 170 Q300 185 318 200 Q345 190 365 200 Q385 215 370 232 Q345 245 315 235 Q300 250 285 262 L285 320 L258 320 L255 285 Q215 295 180 290 L178 322 L150 322 L150 285 Q100 280 25 255 Z';
  const plates = [[99, 215, 16], [127, 195, 22], [152, 175, 28], [178, 160, 32], [206, 154, 32], [235, 157, 28], [262, 168, 20]];
  const plateD = ([x, y, s]) => `M${f(x - 0.7 * s)} ${y + 6} Q${f(x - 0.6 * s)} ${f(y - 0.6 * s)} ${x} ${f(y - 1.3 * s)} Q${f(x + 0.6 * s)} ${f(y - 0.6 * s)} ${f(x + 0.7 * s)} ${y + 6}`;
  const dinoArt = `<g class="bg"><rect width="400" height="400" fill="#E3F6FF"/><path d="M0 318 Q200 300 400 318 V400 H0 Z" fill="#F2D49B"/><circle cx="345" cy="62" r="28" fill="#FFE07A"/></g>${G(3.5)}
<path d="M300 320 Q306 290 296 270 M300 320 Q316 294 330 284 M300 320 Q288 300 276 296" fill="none" stroke="#2FA65A"/>
<path d="M40 330 Q46 300 36 282 M40 330 Q56 306 68 300" fill="none" stroke="#2FA65A"/>
${plates.map((p) => `<path d="${plateD(p)} Z" fill="#FF8A3D"/>`).join('')}
<path d="M52 242 L38 222 L62 236 Z" fill="#FFC93C"/><path d="M70 236 L62 214 L82 230 Z" fill="#FFC93C"/>
<path d="M205 280 L205 318 L228 318 L228 284 Z" fill="#4FA37A"/><path d="M118 272 L120 312 L142 312 L140 278 Z" fill="#4FA37A"/>
<path d="${dinoBody}" fill="#6CCB8F"/>
<path d="M70 262 Q170 298 296 252" fill="none"/>
<circle cx="120" cy="236" r="9" fill="#4FA37A"/><circle cx="160" cy="218" r="12" fill="#4FA37A"/><circle cx="205" cy="200" r="10" fill="#4FA37A"/><circle cx="242" cy="212" r="8" fill="#4FA37A"/><circle cx="188" cy="248" r="7" fill="#4FA37A"/><circle cx="226" cy="246" r="6" fill="#4FA37A"/>
<circle class="dark" cx="342" cy="210" r="6" fill="${INK}"/><path d="M352 228 Q362 228 370 222" fill="none"/>
<path d="M150 312 H178 M258 312 H285" fill="none"/>
</g>`;

  const m1 = mandala({ lobes: 16, star: 12, inner: 8, c: Object.assign(['#8B5CF6', '#FFC93C', '#FF8FAB', '#3DB4FF', '#FFF3CF', '#FF4F8B', '#2FC48D', '#FF8A3D'], { bg: '#F3E9FF' }) });
  const m2 = mandala({ lobes: 12, star: 10, inner: 6, c: Object.assign(['#2F7F86', '#FFD166', '#7FD3C4', '#EF476F', '#FDF6E3', '#118AB2', '#F4A261', '#E9C46A'], { bg: '#E3F6F1' }) });

  MV.samples = [
    { id: 'cat', name: 'Котик', lv: [1, 2], tags: ['zviri'],
      art: `<g class="bg"><rect width="400" height="400" fill="#FFE3EC"/><circle cx="50" cy="60" r="14" fill="#FFC8DA"/><circle cx="352" cy="344" r="20" fill="#FFC8DA"/><circle cx="360" cy="70" r="9" fill="#FFC8DA"/><circle cx="40" cy="332" r="10" fill="#FFC8DA"/></g>
${G(5)}
<path d="M112 168 L124 52 L204 128 Z" fill="#FFA94D"/><path d="M288 168 L276 52 L196 128 Z" fill="#FFA94D"/>
<path d="M136 140 L142 86 L180 122 Z" fill="#FFC6D6"/><path d="M264 140 L258 86 L220 122 Z" fill="#FFC6D6"/>
<ellipse cx="200" cy="215" rx="120" ry="102" fill="#FFA94D"/>
<path d="M200 120 V150 M176 124 L182 150 M224 124 L218 150" fill="none"/>
<ellipse cx="155" cy="205" rx="22" ry="26" fill="#FFFFFF"/><ellipse cx="245" cy="205" rx="22" ry="26" fill="#FFFFFF"/>
<circle class="dark" cx="160" cy="210" r="11" fill="${INK}"/><circle class="dark" cx="240" cy="210" r="11" fill="${INK}"/>
<circle cx="122" cy="252" r="15" fill="#FF8FAB"/><circle cx="278" cy="252" r="15" fill="#FF8FAB"/>
<path d="M186 240 H214 L200 255 Z" fill="#FF5C8A"/>
<path d="M200 255 Q200 274 180 272 M200 255 Q200 274 220 272" fill="none"/>
<path d="M104 236 L54 226 M104 254 L52 262 M296 236 L346 226 M296 254 L348 262" fill="none"/>
<path d="M200 322 L156 300 L156 344 Z M200 322 L244 300 L244 344 Z" fill="#8B5CF6"/>
<circle cx="200" cy="322" r="11" fill="#8B5CF6"/>
</g>`,
      dots: ['M114 150 L124 52 L189 114 Q200 111 211 114 L276 52 L286 150 Q320 186 319 228 Q312 317 200 317 Q88 317 81 228 Q80 186 114 150 Z', E(155, 205, 22, 26), E(245, 205, 22, 26), 'M186 240 L214 240 L200 255 Z'] },
    { id: 'fish', name: 'Рибка', lv: [1, 2], tags: ['zviri'],
      art: `<g class="bg"><rect width="400" height="400" fill="#BDE8FF"/><path d="M0 335 Q100 305 200 335 T400 335 V400 H0 Z" fill="#F7D98B"/></g>
${G(5)}
<path d="M322 338 Q306 312 326 284" fill="none" stroke="#2FC48D" stroke-width="9"/><path d="M352 338 Q368 312 350 292" fill="none" stroke="#2FC48D" stroke-width="9"/>
<path d="M268 200 L348 138 Q334 200 348 262 Z" fill="#FFC23D"/>
<path d="M148 130 Q186 66 238 124 Z" fill="#FFC23D"/>
<path d="M80 200 Q170 80 285 200 Q170 320 80 200 Z" fill="#FF8A3D"/>
<path d="M195 146 Q207 200 195 254 L218 252 Q230 200 218 148 Z" fill="#FFE07A"/>
<path d="M240 166 Q250 200 240 234 L254 228 Q261 200 254 172 Z" fill="#FFE07A"/>
<path d="M150 214 Q182 226 170 254 Q146 244 150 214 Z" fill="#FFC23D"/>
<circle cx="128" cy="188" r="17" fill="#FFFFFF"/><circle class="dark" cx="124" cy="190" r="8" fill="${INK}"/>
<path d="M92 214 Q102 223 113 215" fill="none"/>
<circle cx="62" cy="150" r="10" fill="#EAF8FF"/><circle cx="46" cy="112" r="7" fill="#EAF8FF"/><circle cx="60" cy="80" r="5" fill="#EAF8FF"/>
<path d="M90 352 L100 330 L110 352 Z" fill="#FF7EB6"/>
</g>`,
      dots: ['M80 200 Q170 80 272 187 L348 138 Q334 200 348 262 L272 213 Q170 320 80 200 Z', { d: 'M150 132 Q186 66 236 124', open: true }, E(128, 188, 17), { d: 'M195 146 Q207 200 195 254', open: true }] },
    { id: 'rocket', name: 'Ракета', lv: [1, 3], tags: ['inshe'],
      art: `<g class="bg"><rect width="400" height="400" fill="#2B2F7A"/><circle cx="60" cy="70" r="3" fill="#FFE98A"/><circle cx="120" cy="30" r="2" fill="#FFE98A"/><circle cx="40" cy="190" r="2.5" fill="#FFE98A"/><circle cx="350" cy="200" r="3" fill="#FFE98A"/><circle cx="300" cy="360" r="2" fill="#FFE98A"/><circle cx="370" cy="290" r="2.5" fill="#FFE98A"/><circle cx="140" cy="370" r="2" fill="#FFE98A"/></g>
${G(5)}
<circle cx="322" cy="92" r="34" fill="#8B5CF6"/>
<ellipse cx="322" cy="92" rx="58" ry="13" fill="none" transform="rotate(-15 322 92)"/>
<path d="M72 300 L80 316 L97 318 L84 330 L88 347 L72 338 L56 347 L60 330 L47 318 L64 316 Z" fill="#FFC93C"/>
<path d="M168 262 Q200 372 232 262 Z" fill="#FFB020"/><path d="M183 262 Q200 328 217 262 Z" fill="#FFE45C"/>
<path d="M146 196 L98 292 L150 266 Z" fill="#FF4F6D"/><path d="M254 196 L302 292 L250 266 Z" fill="#FF4F6D"/>
<path d="M200 46 Q262 118 256 266 L144 266 Q138 118 200 46 Z" fill="#F4F6FF"/>
<path d="M200 46 Q221.7 71.2 235.1 105.7 Q200 94 164.9 105.7 Q178.3 71.2 200 46 Z" fill="#FF4F6D"/>
<circle cx="200" cy="168" r="30" fill="#5CC8FF"/>
<path d="M186 156 Q192 148 202 147" fill="none"/>
<path d="M192 222 H208 V290 H192 Z" fill="#FF4F6D"/>
</g>`,
      dots: ['M200 46 Q262 118 255 198 L302 292 L250 266 L232 266 Q200 372 168 266 L150 266 L98 292 L145 198 Q138 118 200 46 Z', E(200, 168, 30), { d: 'M164.9 105.7 Q200 94 235.1 105.7', open: true }, 'M72 300 L80 316 L97 318 L84 330 L88 347 L72 338 L56 347 L60 330 L47 318 L64 316 Z', E(322, 92, 34)] },
    { id: 'house', name: 'Будиночок', lv: [1, 2], tags: ['inshe'],
      art: `<g class="bg"><rect width="400" height="400" fill="#CFF1FF"/><path d="M0 322 Q200 300 400 322 V400 H0 Z" fill="#8EDB6E"/></g>
${G(5)}
<path d="M40 96 Q36 70 62 72 Q72 50 96 60 Q118 50 126 76 Q148 80 140 98 Z" fill="#FFFFFF"/>
<circle cx="330" cy="70" r="30" fill="#FFD23F"/>
<path d="M330 22 V30 M330 110 V118 M282 70 H290 M370 70 H378 M296 36 L302 42 M358 98 L364 104 M364 36 L358 42 M302 98 L296 104" fill="none"/>
<path d="M252 88 H284 V172 H252 Z" fill="#C2603F"/>
<path d="M100 190 H300 V335 H100 Z" fill="#FFE07A"/>
<path d="M78 198 L200 86 L322 198 Z" fill="#FF6B5B"/>
<circle cx="200" cy="152" r="17" fill="#7FD3FF"/>
<path d="M176 335 V268 Q200 242 224 268 V335 Z" fill="#8B5CF6"/>
<circle class="dark" cx="214" cy="300" r="4" fill="${INK}"/>
<rect x="118" y="214" width="44" height="44" rx="4" fill="#7FD3FF"/><rect x="238" y="214" width="44" height="44" rx="4" fill="#7FD3FF"/>
<path d="M140 214 V258 M118 236 H162 M260 214 V258 M238 236 H282" fill="none"/>
<path d="M50 342 V316 M350 344 V318" fill="none"/>
<circle cx="50" cy="306" r="11" fill="#FF7EB6"/><circle cx="350" cy="308" r="11" fill="#FFC93C"/>
</g>`,
      dots: ['M78 198 L200 86 L252 134 L252 88 L284 88 L284 163 L322 198 L300 198 L300 335 L100 335 L100 198 Z', { d: 'M176 335 L176 268 Q200 242 224 268 L224 335', open: true }, 'M118 214 L162 214 L162 258 L118 258 Z', 'M238 214 L282 214 L282 258 L238 258 Z', E(330, 70, 30)] },
    { id: 'butterfly', name: 'Метелик', lv: [1, 4], tags: ['zviri'], art: butterflyArt,
      dots: [BW.up, BW.low, mirror(BW.up), mirror(BW.low), E(200, 215, 11, 64), E(200, 145, 15), { d: 'M194 132 Q178 96 160 84', open: true }, { d: 'M206 132 Q222 96 240 84', open: true }] },
    { id: 'owl', name: 'Сова', lv: [1, 4], tags: ['zviri'], art: owlArt,
      dots: ['M122 125 L104 52 L168 102 Q200 95 232 102 L296 52 L278 125 Q306 165 304 222 Q300 346 200 346 Q100 346 96 222 Q94 165 122 125 Z',
        { d: 'M100 205 Q72 290 138 342', open: true }, { d: 'M300 205 Q328 290 262 342', open: true }, E(156, 178, 31), E(244, 178, 31), 'M186 208 L214 208 L200 238 Z', E(200, 288, 70, 58)] },
    { id: 'dino', name: 'Динозавр', lv: [1, 3], tags: ['zviri'], art: dinoArt,
      dots: [dinoBody, ...plates.map((p) => ({ d: plateD(p), open: true })), { d: 'M44 248 L38 222 L58 238', open: true }, { d: 'M66 239 L62 214 L80 232', open: true }] },
    { id: 'castle', name: 'Замок', lv: [2, 4], tags: ['inshe'], art: castleArt,
      dots: [castleOutline, { d: 'M178 345 L178 292 Q200 262 222 292 L222 345', open: true }, E(200, 222, 15), { d: 'M100 70 L100 40 L124 47 L100 54', open: true }, { d: 'M200 52 L200 22 L226 29 L200 36', open: true }, { d: 'M300 70 L300 40 L324 47 L300 54', open: true }, 'M190 170 L190 152 Q200 138 210 152 L210 170 Z'] },
    { id: 'mandala', name: 'Мандала', lv: [3, 4], tags: ['vizerunky'], art: m1.art, dots: m1.dots },
    { id: 'pattern', name: 'Візерунок', lv: [3, 4], tags: ['vizerunky'], art: m2.art, dots: m2.dots }
  ];
  MV.polyD = polyD; MV.lineD = lineD;
  MV.art = { INK, f, polyD, lineD, E, mirror, G, quad, rot, petal, mandala };
})();
