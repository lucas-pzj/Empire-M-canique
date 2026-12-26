'use strict';
// ===================== LES VOITURES : dessinées par le jeu, sales, propres, rouillées ou préparées =====================
const COL = {blanc: ['Blanc', '#f4f3ef'], gris: ['Gris', '#a3abb5'], noir: ['Noir', '#2a2c33'], rouge: ['Rouge', '#d3293a'], bleu: ['Bleu', '#2c62c9'], ciel: ['Bleu ciel', '#8cc4ec'], vert: ['Vert anglais', '#1f6148'], pomme: ['Vert pomme', '#86c440'], jaune: ['Jaune', '#f6c72e'], orange: ['Orange', '#ee7422'], beige: ['Beige', '#d9c7a4'], marron: ['Marron', '#7a4c2e'], bordeaux: ['Bordeaux', '#76213a'], violet: ['Violet', '#6b3fb0'], rose: ['Rose', '#ec6fa6'], turq: ['Turquoise', '#23a99f'], or: ['Doré', '#c79a34'], nuit: ['Bleu nuit', '#1d2d5c']};
const COLK = Object.keys(COL), hx = k => (COL[k] || COL.gris)[1], colN = k => (COL[k] || COL.gris)[0];
const lum = h => { const n = parseInt(h.slice(1), 16); return (0.3 * (n >> 16) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255)) / 255; };
const mixC = (h, k, to) => { const a = parseInt(h.slice(1), 16), b = parseInt((to || (k < 0 ? '#000000' : '#ffffff')).slice(1), 16), t = Math.abs(k), f = s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t); return '#' + ((1 << 24) + (f(16) << 16) + (f(8) << 8) + f(0)).toString(16).slice(1); };
const MOT = {uni: 'Unie', bandes: 'Bandes', flam: 'Flammes', damier: 'Damier', bicol: 'Deux tons', eclair: 'Éclair', leo: 'Léopard', degra: 'Dégradé'}, MOTK = Object.keys(MOT);

// b = caisse, w = vitres, x = roues, r = rayon, l = [phare y, feu y, avant x, arrière x], d = portes, t = [toit x1, x2, y]
const BOD = {
  cit: {b: 'M20 66Q17 50 24 42L40 37Q50 17 68 15H98Q116 15 130 37L156 43Q172 47 172 58V65Q172 69 168 69H24Q20 69 20 66Z', w: ['M45 37Q54 21 68 20H81V37Z', 'M86 37V20H98Q111 21 122 37Z'], x: [51, 143], r: 13, l: [50, 47, 171, 21], d: ['M83.500 20V64M83.500 64H124Q128 50 124 38'], t: [66, 100, 15]},
  com: {b: 'M15 66Q12 48 20 40L34 35Q46 16 66 14H104Q121 15 136 36L166 42Q183 46 183 57V65Q183 69 179 69H19Q15 69 15 66Z', w: ['M39 36Q50 20 66 19H77V36Z', 'M82 36V19H104Q116 20 128 36Z'], x: [47, 153], r: 13.5, l: [49, 45, 182, 16], d: ['M79.500 19V64M79.500 40H128Q132 52 128 64M52 38Q60 50 62 64'], t: [64, 106, 14]},
  ber: {b: 'M10 64Q8 48 16 42L44 37Q58 17 76 16H104Q120 17 138 37L174 42Q190 45 190 56V64Q190 68 186 68H14Q10 68 10 64Z', w: ['M52 37Q62 22 77 21H88V37Z', 'M93 37V21H104Q117 22 129 37Z'], x: [44, 157], r: 13.5, l: [48, 46, 189, 11], d: ['M90.500 21V63M90.500 40H130Q134 52 130 63M58 39Q66 50 67 63'], t: [74, 106, 16]},
  bre: {b: 'M16 66V34Q17 17 28 15H110Q122 16 132 36L164 40Q178 43 178 54V65Q178 69 174 69H20Q16 69 16 66Z', w: ['M23 36V24Q24 20 29 20H52V36Z', 'M57 36V20H84V36Z', 'M89 36V20H108Q117 21 124 36Z'], x: [48, 148], r: 13.5, l: [48, 42, 177, 17], d: ['M54.500 20V60M86.500 20V64M127 38V64'], t: [30, 108, 15]},
  suv: {b: 'M16 62Q13 40 22 32L32 28Q40 10 56 8H116Q128 9 140 30L170 35Q184 39 184 52V60Q184 64 180 64H20Q16 64 16 62Z', w: ['M38 30Q45 14 57 13H72V30Z', 'M77 30V13H94V30Z', 'M99 30V13H115Q124 14 132 30Z'], x: [48, 152], r: 16.5, l: [42, 38, 183, 17], d: ['M74.500 13V60M96.500 13V60M134 32V60'], t: [54, 116, 8]},
  utl: {b: 'M14 66V22Q14 9 26 8H108Q124 9 138 33L166 40Q180 44 180 55V65Q180 69 176 69H18Q14 69 14 66Z', w: ['M97 33V15H107Q118 16 128 33Z'], x: [46, 148], r: 13.5, l: [49, 34, 179, 15], d: ['M91 12V64M131 36V64M34 40H86'], t: [24, 108, 8]},
  cou: {b: 'M10 64Q8 50 18 44L52 38Q72 20 92 19H104Q122 20 142 39L176 45Q190 48 190 57V63Q190 67 186 67H14Q10 67 10 64Z', w: ['M62 38Q76 25 91 24H97V38Z', 'M102 38V24Q116 25 132 38Z'], x: [44, 156], r: 14, l: [51, 49, 189, 11], d: ['M99.500 24V62M99.500 41H134Q138 52 134 62'], t: [88, 106, 19]},
  sup: {b: 'M8 62Q6 48 18 43L56 36Q82 24 100 24Q122 26 146 42L180 50Q192 53 192 60V62Q192 66 188 66H12Q8 66 8 62Z', w: ['M76 36Q90 29 101 29Q117 31 134 42L98 41Z'], x: [44, 158], r: 14.5, l: [54, 47, 186, 9], d: ['M88 38Q84 52 92 62H132Q138 52 134 44M54 46L78 42V54Q66 56 54 46Z'], t: [90, 106, 24]},
  pon: {b: 'M22 66V42L44 36L56 17Q58 15 62 15H108Q112 15 114 17L130 37L162 41Q172 43 172 50V66Q172 69 168 69H26Q22 69 22 66Z', w: ['M50 36L60 20H82V36Z', 'M87 36V20H106L119 36Z'], x: [53, 143], r: 13, l: [49, 47, 171, 23], d: ['M84.500 20V64H124V38M22 52H172'], t: [60, 110, 15]},
  anc: {b: 'M14 62Q12 44 30 38L52 34Q66 13 90 12Q114 13 126 34L146 37Q166 37 176 48Q182 54 182 62Q182 67 176 67H20Q14 67 14 62Z', w: ['M59 34Q70 18 88 17V34Z', 'M93 34V17Q110 18 118 34Z'], x: [44, 154], r: 14.5, l: [46, 48, 172, 17], d: ['M90.500 17V62M90.500 37H121V62M26 62Q28 42 44 42T62 62M136 62Q138 42 154 42T174 62'], t: [80, 100, 12]}
};
function whlS(x, y, r, j, et) {
  const R = r * 0.66, S5 = (n, w, c) => [...Array(n)].map((_, i) => `<path d="M0 0V${-R}" stroke="${c}" stroke-width="${w}" transform="rotate(${i * 360 / n})"/>`).join('');
  const J = [`<circle r="${R}" fill="#8b929c"/><circle r="${R * 0.52}" fill="#6f7681"/>${[0, 72, 144, 216, 288].map(a => `<circle r="1.200" cy="${-R * 0.72}" fill="#40454e" transform="rotate(${a})"/>`).join('')}`, `<circle r="${R}" fill="#3a3f49"/>${S5(5, 3.2, '#dfe4ec')}<circle r="${R}" fill="none" stroke="#dfe4ec" stroke-width="1.500"/>`, `<circle r="${R}" fill="#4a505b"/>${S5(12, 1.2, '#e9edf3')}<circle r="${R}" fill="none" stroke="#e9edf3" stroke-width="1.600"/>`, `<circle r="${R}" fill="#e9edf3"/><circle r="${R * 0.72}" fill="none" stroke="#aab2bf" stroke-width="1"/><circle r="${R * 0.3}" fill="#aab2bf"/>`, `<circle r="${R}" fill="#aeb8c6"/>${S5(7, 3.4, '#ffffff')}<circle r="${R}" fill="none" stroke="#fff" stroke-width="2.200"/>`, `<circle r="${R * 0.86}" fill="#2a2d34"/>${S5(8, 2, '#8b929c')}<circle r="${R * 0.4}" fill="#565c67"/>`][j || 0];
  return `<g transform="translate(${x} ${y})"><circle r="${r}" fill="#1b1d22"/>${j === 5 ? `<circle r="${r}" fill="none" stroke="#1b1d22" stroke-width="3" stroke-dasharray="3 2.400"/>` : ''}${J}<circle r="1.800" fill="${et < 30 && !j ? '#7a4c2e' : '#c9ced8'}"/></g>`;
}
function motG(k, a, b, id) {
  if (k === 'bandes') return `<path d="M-5 50H205M-5 56H205" stroke="${b}" stroke-width="3.400"/>`;
  if (k === 'flam') return `<path d="M200 40Q160 44 146 40Q158 48 128 46Q146 53 104 51Q130 58 92 60Q140 64 200 66Z" fill="${b}"/><path d="M200 50Q166 51 152 49Q160 54 134 56Q160 60 200 62Z" fill="${mixC(b, 0.4)}"/>`;
  if (k === 'damier') return [...Array(26)].map((_, i) => [0, 1].map(r => (i + r) % 2 ? '' : `<rect x="${i * 8 - 4}" y="${47 + r * 7}" width="8" height="7" fill="${b}"/>`).join('')).join('');
  if (k === 'bicol') return `<rect x="-5" y="48" width="210" height="30" fill="${b}"/>`;
  if (k === 'eclair') return `<path d="M200 44L122 42 132 50 78 48 90 57 24 60 100 63 92 55 146 58 136 51 200 54Z" fill="${b}"/>`;
  if (k === 'leo') return [...Array(44)].map((_, i) => { const z = hsh('le' + i); return `<ellipse cx="${z % 200}" cy="${12 + (z >>> 9) % 56}" rx="${2.6 + z % 3}" ry="2.200" fill="none" stroke="${b}" stroke-width="1.700" stroke-dasharray="7 2" transform="rotate(${z % 90} ${z % 200} ${12 + (z >>> 9) % 56})"/>`; }).join('');
  if (k === 'degra') return `<linearGradient id="${id}g" x1="0" x2="1"><stop offset=".15" stop-color="${b}"/><stop offset=".85" stop-color="${b}" stop-opacity="0"/></linearGradient><rect x="-5" width="210" height="80" fill="url(#${id}g)"/>`;
  return '';
}
// la voiture entière, roues au sol en y = 82, dans un repère de 200 par 90
function carG(c, o) {
  o = o || {}; const M = MODL[c.m] || MODL.clio2, B = BOD[M.b], T = c.tu || {}, id = 'c' + (++UIDN), et = c.et == null ? 80 : c.et, a = hx(c.c1), b = hx(c.c2 || 'blanc'), z = hsh(c.id || c.m), wy = 82 - B.r, low = [0, 3.4, 7, -6][T.bas || 0], base = wy - 65 + low;
  const cab = T.li === 1 ? '#15181e' : '#a9d4e4', dk = mixC(a, -0.22); let s = '';
  if (!o.nosh) s += `<ellipse cx="100" cy="83" rx="92" ry="4.500" fill="${T.li === 2 ? '#7df0ff' : 'rgba(20,24,30,.2)'}"${T.li === 2 ? ' opacity=".85"' : ''}/>`;
  const arch = B.x.map(x => `<circle cx="${x}" cy="${wy - base}" r="${B.r + 2.6}" fill="#17191e"/>`).join('');
  s += `<g transform="translate(0 ${base})"><clipPath id="${id}"><path d="${B.b}"/></clipPath>`;
  if (T.ai === 2 || T.ai === 3) { const h = T.ai === 3 ? 16 : 9, x = M.b === 'ber' || M.b === 'cou' || M.b === 'sup' || M.b === 'anc' ? 14 : B.t[0] - 16, y = M.b === 'ber' || M.b === 'cou' || M.b === 'sup' || M.b === 'anc' ? 44 : B.t[2] + 5; s += `<path d="M${x + 12} ${y}V${y - h}M${x + 20} ${y}V${y - h}" stroke="#26282f" stroke-width="2.600"/><rect x="${x - 4}" y="${y - h - 4}" width="${T.ai === 3 ? 38 : 32}" height="5" rx="2" fill="${T.ai === 3 ? b : dk}"/>`; }
  if (T.ai === 1) s += `<path d="M${B.t[0] - 12} ${B.t[2] + 6}L${B.t[0] + 8} ${B.t[2] - 2}" stroke="${dk}" stroke-width="4" stroke-linecap="round"/>`;
  if (T.kit === 3) s += `<path d="M${B.t[0]} ${B.t[2] - 4}H${B.t[1]}M${B.t[0] + 6} ${B.t[2] - 4}V${B.t[2] + 2}M${B.t[1] - 6} ${B.t[2] - 4}V${B.t[2] + 2}" stroke="#26282f" stroke-width="2.600" stroke-linecap="round"/><rect x="${B.t[0] + 8}" y="${B.t[2] - 12}" width="18" height="8" rx="2" fill="#8a6a3a"/>`;
  if (T.li === 3) s += [0, 1, 2].map(i => `<circle cx="${B.t[1] - 2 - i * 8}" cy="${B.t[2] - 3}" r="3.400" fill="#fff3b8" stroke="#26282f" stroke-width="1.200"/>`).join('');
  s += `<path d="${B.b}" fill="${a}"/><g clip-path="url(#${id})">${motG(c.mo, a, b, id)}<rect x="0" y="58" width="200" height="14" fill="#000" opacity=".16"/><path d="M0 ${B.t[2] + 25}Q100 ${B.t[2] + 21} 200 ${B.t[2] + 33}" stroke="#fff" stroke-width="2" opacity=".28" fill="none"/>`;
  if (et < 55) for (let i = 0; i < Math.round((58 - et) / 7); i++) { const q = hsh(z + 'r' + i); s += `<ellipse cx="${22 + q % 156}" cy="${40 + (q >>> 8) % 26}" rx="${4 + (q >>> 4) % 7}" ry="${2 + (q >>> 6) % 3}" fill="${q % 3 ? '#8a5230' : '#6d4326'}" opacity=".85"/>`; }
  if (et < 34) s += `<path d="M${120 + z % 24} 44l7 8-5 5 9 6" stroke="rgba(0,0,0,.4)" stroke-width="1.800" fill="none"/><rect x="${60 + z % 40}" y="44" width="26" height="18" fill="${mixC(a, 0.5, '#8d939c')}"/>`;
  s += `${arch}</g>`;
  if (T.kit === 2) s += B.x.map(x => `<path d="M${x - B.r - 6} ${wy - base + 6}A${B.r + 5} ${B.r + 5} 0 0 1 ${x + B.r + 6} ${wy - base + 6}" stroke="${c.mo === 'uni' || !c.mo ? '#26282f' : b}" stroke-width="5" fill="none"/>`).join('');
  s += B.w.map(d => `<path d="${d}" fill="${cab}"/>`).join('') + (T.li === 1 ? '' : `<path d="M${B.t[1] - 6} ${B.t[2] + 6}l-9 15" stroke="#fff" stroke-width="3" opacity=".55"/>`) + B.d.map(d => `<path d="${d}" stroke="rgba(0,0,0,.24)" stroke-width="1.300" fill="none"/>`).join('') + (et < 24 ? `<path d="M${B.t[1] - 2} ${B.t[2] + 7}l5 5-2 4 5 4M${B.t[1] + 3} ${B.t[2] + 12}l5-1" stroke="#fff" stroke-width="1" fill="none"/>` : '');
  s += `<rect x="${B.l[2] - 11}" y="${B.l[0] - 3}" width="11" height="6.500" rx="3" fill="${et < 26 ? '#77704f' : '#fff6cf'}" stroke="rgba(0,0,0,.25)" stroke-width=".8"/><rect x="${B.l[3] - 1}" y="${B.l[1] - 3}" width="7" height="8" rx="2" fill="#d8283a"/><path d="M${B.t[0] + 34} 46h8" stroke="${T.li === 1 ? '#111' : 'rgba(0,0,0,.45)'}" stroke-width="2" stroke-linecap="round"/>`;
  if (T.kit === 1 || T.kit === 2) s += `<path d="M${B.x[0] + B.r + 4} 68.500H${B.x[1] - B.r - 4}" stroke="#1d1f25" stroke-width="4"/><path d="M${B.x[1] + B.r + 2} 68.500H${B.l[2] + 4}" stroke="#1d1f25" stroke-width="3.600" stroke-linecap="round"/>`;
  if (T.kit === 3) s += `<path d="M${B.l[2] + 1} 40V62Q${B.l[2] + 8} 62 ${B.l[2] + 6} 48V42Z" stroke="#26282f" stroke-width="2.600" fill="none"/>`;
  if (T.ec) s += `<rect x="${B.l[3] - 5}" y="64" width="${T.ec === 3 ? 14 : 10}" height="4" rx="2" fill="#c9ced8"/>${T.ec > 1 ? `<rect x="${B.l[3] - 5}" y="59.500" width="10" height="3.600" rx="1.800" fill="#c9ced8"/>` : ''}`;
  if (T.mo >= 2) s += `<rect x="${B.l[2] - 40}" y="${B.t[2] + 21}" width="16" height="5" rx="2" fill="#1d1f25"/>`;
  s += '</g>' + B.x.map(x => whlS(x, wy, B.r, T.ja, et)).join(''); if (et < 20) s += `<g fill="#cfd4da" opacity=".8"><circle cx="172" cy="14" r="6"/><circle cx="180" cy="6" r="4.500"/><circle cx="164" cy="5" r="4"/></g>`;
  return s;
}
function cpic(c, o) { o = o || {}; const bg = o.bg === 0 ? '' : `<rect x="-4" y="-14" width="208" height="112" fill="${o.bg || BGS[hsh('bg' + (c.id || c.m)) % BGS.length]}" opacity=".55"/><rect x="-4" y="82" width="208" height="20" fill="#000" opacity=".07"/>`; return `<svg class="gp ${o.c || ''}" viewBox="-4 -14 208 112" aria-hidden="true">${bg}${carG(c)}</svg>`; }
const carAt = (c, x, y, k, tap, flip) => { const g = `<g transform="translate(${x} ${y}) scale(${flip ? -k : k} ${k}) translate(-100 -82)">${carG(c)}</g>`; return tap ? `<g data-a="${tap[0]}" data-${tap[2] || 'k'}="${esc(tap[1])}" role="button" aria-label="${esc(cname(c))}">${g}</g>` : g; };

// ---------- Une voiture : son nom, son âge, sa cote ----------
const cname = c => MODL[c.m].m + ' ' + MODL[c.m].n, cfull = c => cname(c) + ', ' + c.y, kmT = k => nb(Math.round(k / 1000) * 1000) + ' km';
const etW = e => e >= 92 ? 'comme neuve' : e >= 76 ? 'très bon état' : e >= 58 ? 'bon état' : e >= 40 ? 'fatiguée' : e >= 22 ? 'très fatiguée' : 'épave';
function mkCar(m, o) { o = o || {}; const M = MODL[m], y = o.y || ri(M.y[0], Math.min(M.y[1], S ? S.y - 1 : 2026)), age = Math.max(1, (S ? S.y : 2027) - y), old = M.col && age > 20; return Object.assign({id: uid(), m, y, km: Math.round((old ? rnd(60, 210) : Math.min(rnd(165, 320), age * rnd(9, 19))) * 1000), et: ri(38, 78), c1: pick(COLK.slice(0, 14)), c2: 'blanc', mo: 'uni', tu: {}, t: S ? S.t : 0, pr: 0, dep: 0}, o); }
const kmF = c => { const M = MODL[c.m], age = Math.max(1, S.y - c.y), ty = M.col && age > 20 ? 130000 : age * 14000 + 8000; return clamp(1.28 - 0.28 * c.km / ty, 0.62, 1.24); };
const etF = e => 0.26 + 0.0088 * e + (e > 90 ? (e - 90) * 0.006 : 0);
const tuV = c => c.prep ? tuCost(c.tu) * 0.62 + (c.prep.sc - 48) / 50 * (MODL[c.m].v * 0.28 + 2600) * (0.55 + (S.brand ? S.brand.fame : 0) / 52) * (c.prep.cult ? 2 : 1) : 0, tuCost = t => sum(TUK, k => TUN[k][t[k] || 0][1]);
const carV = c => { const M = MODL[c.m], mid = (M.y[0] + M.y[1]) / 2, yr = M.col ? 1 : clamp(1 + (c.y - mid) / (M.y[1] - M.y[0] + 4) * 0.7, 0.6, 1.4); return rd2(Math.max(150, M.v * yr * kmF(c) * etF(c.et) * (M.col ? 1 + Math.max(0, c.et - 78) / 90 : 1) + tuV(c))); };
const carTx = c => `<div class="lotb">${cpic(c, {c: 'big1'})}<div><p class="lot1">${esc(cname(c))}</p><p class="mut sm">${c.y} · ${kmT(c.km)}</p><p class="sm">${cap1(etW(c.et))}${MODL[c.m].col ? '. <b class="good">Collection</b>' : ''}</p></div></div>`;
