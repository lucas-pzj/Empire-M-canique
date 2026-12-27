'use strict';
// ===================== CŒUR : OUTILS, ÉTAT, ARGENT, SAUVEGARDES =====================
let S = null;          // la partie en cours
let SLOT = 1;          // emplacement de sauvegarde actif
let Q = [];            // file des fenêtres (événements, menus)
let NOTES = [];        // messages courts à afficher
let VIEW = 'start';    // écran affiché : start ou game

const rnd = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(rnd(a, b + 1));
const chance = p => Math.random() < p;
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
const avg = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0;
const sum = (a, f) => a.reduce((s, x) => s + (f ? f(x) : x), 0);
const uid = () => Math.random().toString(36).slice(2, 9);
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function gauss() { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c])); }
function hsh(s) { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0; return h; }
// hasard rejouable : la même graine donne toujours le même son, le même visage, la même pochette
function rng(seed) { let a = hsh(seed) || 1; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

const NF0 = new Intl.NumberFormat('fr-FR', {maximumFractionDigits: 0});
const NF1 = new Intl.NumberFormat('fr-FR', {maximumFractionDigits: 1});
const NF2 = new Intl.NumberFormat('fr-FR', {maximumFractionDigits: 2});
function fmt(n) {
  n = +n || 0; const a = Math.abs(n), s = n <= -0.5 ? '−' : '';
  if (a >= 1e9) return s + NF2.format(a / 1e9) + ' Md€';
  if (a >= 1e6) return s + NF2.format(a / 1e6) + ' M€';
  return s + NF0.format(Math.round(a)) + ' €';
}
const sfmt = n => (n >= 0.5 ? '+' : '') + fmt(n);
const nb = n => NF0.format(Math.round(n || 0));
// grands nombres : 12 400, 340 k, 2,4 M
function big(n) { n = +n || 0; const a = Math.abs(n); if (a >= 1e9) return NF2.format(n / 1e9) + ' Md'; if (a >= 1e6) return NF1.format(n / 1e6) + ' M'; if (a >= 1e5) return NF0.format(n / 1e3) + ' k'; return NF0.format(Math.round(n)); }
const cap1 = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : '';
// « de Lyon », « d’Olympe », « du Comptable », « des Zéro », « aux Zéro »
const de = s => /^Les /.test(s) ? 'des ' + s.slice(4) : /^Le /.test(s) ? 'du ' + s.slice(3) : /^[aeiouhéèêâîïôûAEIOUHÉÈÊÂÎÏÔÛ]/.test(s) ? 'd’' + s : 'de ' + s;
const aL = s => /^Les /.test(s) ? 'aux ' + s.slice(4) : /^Le /.test(s) ? 'au ' + s.slice(3) : 'à ' + s;
const aLb = s => aL(esc(s)).replace(/^(aux|au|à) (.*)$/, '$1 <b>$2</b>'), deB = s => de(esc(s)).replace(/^(des |du |de |d’)(.*)$/, '$1<b>$2</b>');
const plur = (n, a, b) => (n >= 1000 ? nb(n) : n) + ' ' + (n > 1 ? b || a + 's' : a);
// accords : {il|elle} selon la personne, {il|elle|ils} pour un duo
const DUO1 = {Il: 'L’un des deux', il: 'l’un des deux', lui: 'eux', Lui: 'Eux', le: 'les', son: 'leur', sa: 'leur', ses: 'leurs', Son: 'Leur', Sa: 'Leur', Ses: 'Leurs'};
const gx = (p, s) => String(s).replace(/\{([^{}|]*)\|([^{}|]*)(?:\|([^{}|]*))?\}/g, (m, a, b, c) => p && p.duo ? (c != null ? c : DUO1[a] || a) : p && p.g === 'f' ? b : a);
const me = s => gx({g: S ? S.g : 'h'}, s);

function dateStr() { return cap1(MOIS[S.m]) + ' ' + S.y; }
function note(t) { if (t) NOTES.push(t); }
function logm(t) { S.log.unshift({d: dateStr(), t}); if (S.log.length > 140) S.log.pop(); }
function ach(k) { if (!S || S.ach[k]) return; const a = ACH.find(x => x[0] === k); if (!a) return; S.ach[k] = S.t + 1; note('Succès : ' + a[1]); logm('Succès : ' + a[1]); }
function pushModal(m) { if (m) Q.push(m); }
const stat = (k, n) => { S.stat[k] = (S.stat[k] || 0) + (n == null ? 1 : n); return S.stat[k]; };
const since = k => S.t - (S.seen[k] == null ? -99 : S.seen[k]);

// ---------- L'argent ----------
const poor = a => S.cash >= a ? false : 'Il te manque ' + fmt(a - S.cash);
function pay(a, k) { a = Math.round(a); S.cash -= a; k = k || 'perso'; S.mon[k] = (S.mon[k] || 0) - a; }
function earn(a, k) { a = Math.round(a); S.cash += a; if (k) S.mon[k] = (S.mon[k] || 0) + a; return a; }
function spend(a, k) { a = Math.round(a); S.cash -= a; if (k) S.mon[k] = (S.mon[k] || 0) - a; return a; }
// un prix qui suit la taille de ce que tu as construit
const inf2 = a => Math.round(a * (1 + S.hype / 90 + [0, 0.1, 0.5, 1.4, 4, 11, 26][topShop() + 1] + Math.log10(Math.max(1, S.fans / 3000)) * 0.4) / 10) * 10;
const rd2 = v => { const r = v > 200000 ? 10000 : v > 20000 ? 1000 : v > 2000 ? 100 : v > 200 ? 10 : 5; return Math.round(v / r) * r; };

// ---------- Effets : applique et renvoie un petit résumé lisible ----------
const FXN = {hype: 'hype', resp: 'réputation', happy: 'moral', stress: 'stress', health: 'santé', meca: 'mécanique', vente: 'tchatche', gestion: 'gestion', reseau: 'réseau'}, SKP = ['meca', 'vente', 'gestion', 'reseau'];
// plus une jauge est haute, plus elle est dure à monter ; un stress déjà bas ne descend plus beaucoup
const softG = (k, b, v) => k === 'hype' && v > 0 ? v * Math.max(0.22, 1 - b / 125) : k === 'resp' && v > 0 ? v * Math.max(0.08, 0.8 - b / 112) : k === 'happy' && v > 0 ? v * Math.max(0.16, 1 - Math.max(0, b - 38) / 72) : k === 'stress' && v < 0 ? v * clamp(b / 52, 0.3, 1) : SKP.includes(k) && v > 0 ? v * Math.max(0.25, 1 - b / 125) : v;
function fx(o) {
  const c = []; if (!o) return '';
  if (o.cash) { S.cash += Math.round(o.cash); S.mon.div = (S.mon.div || 0) + Math.round(o.cash); c.push(sfmt(o.cash)); }
  for (const k in FXN) if (o[k]) { const T = SKP.includes(k) ? S.sk : S, b = T[k]; T[k] = clamp(T[k] + softG(k, b, o[k])); const d = Math.round(T[k] - b); if (d) c.push(FXN[k] + ' ' + (d > 0 ? '+' : '−') + Math.abs(d)); }
  if (o.fame && S.brand) { const b = S.brand.fame; S.brand.fame = clamp(b + (o.fame > 0 ? o.fame * Math.max(0.2, 1 - b / 120) : o.fame)); const d = Math.round(S.brand.fame - b); if (d) c.push('ta prépa ' + (d > 0 ? '+' : '−') + Math.abs(d)); }
  if (o.vit) { for (const s of S.shops) s.vit = clamp(s.vit + o.vit); if (S.shops.length) c.push('accueil ' + (o.vit > 0 ? '+' : '−') + Math.abs(Math.round(o.vit))); }
  if (o.louche) { const b = S.louche; S.louche = clamp(S.louche + o.louche * (o.louche > 0 ? (1 - roleK('admin') * 0.25) * df().lo : 1)); if (o.louche > 0) S.flags.sale = S.t; const d = Math.round(S.louche - b); if (d) c.push('soupçons ' + (d > 0 ? '+' : '−') + Math.abs(d)); }
  if (o.fans) { const d = fansUp(o.fans); if (Math.abs(d) >= 1) c.push((d > 0 ? '+' : '−') + big(Math.abs(d)) + ' abonnés'); }
  return c.length ? ' (' + c.map(x => x.replace(/ /g, '\u00a0')).join(', ') + ')' : '';
}
// tes abonnés : au début ça double vite, ensuite ça se mérite
function fansUp(n) { const b = S.fans; S.fans = Math.round(clamp(S.fans + (n > 0 ? n * clamp(1 - Math.log10(Math.max(100, S.fans)) / 8.4, 0.12, 1) : n), 20, 9e7)); if (S.fans >= 1e4) ach('k10'); if (S.fans >= 1e5) ach('k100'); if (S.fans >= 1e6) ach('m1'); return S.fans - b; }
const ok = (t, o) => me(t) + fx(o);
const chipT = x => String(x || '').replace(/^\s*\(|\)\s*$/g, '').replace(/\)\s*\(/g, ' · ');
// ce qui arrive à quelqu'un, et ce qu'il en retient
function touch(p, o, mem, v) {
  if (!p) return ''; const c = [];
  for (const k of ['rel', 'mood', 'fat', 'ven', 'sty']) if (o && o[k]) { let d = o[k]; if (k === 'rel' && d < 0 && p.tr === 'jaloux') d *= 1.4; if (k === 'rel' && d > 0 && (S.met === 'herit' || S.met === 'reven')) d *= 0.62 * Math.max(0.12, 1 - byRel(p) / 104); if ((k === 'ven' || k === 'sty') && d > 0) d *= Math.max(0.2, 1 - (p[k] || 0) / 115); const b = p[k] || 0; p[k] = clamp(b + d); const r = Math.round(p[k] - b); if (r) c.push({rel: 'lien', mood: 'humeur', fat: 'fatigue', ven: 'mécanique', sty: 'flair'}[k] + ' ' + (r > 0 ? '+' : '−') + Math.abs(r)); }
  if (mem) recall(p, mem, (v || 0) * (S.met === 'herit' && v > 0 ? 0.42 : 1));
  return c.length ? ' (' + esc(nm(p)).replace(/ /g, '\u00a0') + ' : ' + c.map(x => x.replace(/ /g, '\u00a0')).join(', ') + ')' : '';
}
// un souvenir qui revient ne s'empile pas : il se rafraîchit, un peu plus fort
function recall(p, x, v) { if (!p.mem) p.mem = []; if (p.tr === 'jaloux' && v < 0) v *= 1.4; const o = p.mem.findIndex(m => m.x === x); if (o >= 0) { const m = p.mem.splice(o, 1)[0]; m.v = Math.round(clamp(m.v * Math.max(0.25, 1 - (S.t - m.t) / 40) * 0.6 + v, -45, 45)); m.t = S.t; m.n = (m.n || 1) + 1; p.mem.unshift(m); return; } p.mem.unshift({t: S.t, x, v: Math.round(v)}); if (p.mem.length > 9) { let i = p.mem.length - 1, w = i; for (; i > 0; i--) if (Math.abs(p.mem[i].v) < Math.abs(p.mem[w].v)) w = i; p.mem.splice(w, 1); } }
const memSum = p => sum(p.mem || [], m => m.v * Math.max(0.25, 1 - (S.t - m.t) / 40));
const mkDebt = (a, r, m, who) => { const q = r / 12; S.debt = {a, r, pay: Math.round(a * q / (1 - Math.pow(1 + q, -m))), who}; };

// ---------- Nouvelle partie ----------
function baseState(o) {
  S = {v: VERSION, gid: Math.random().toString(36).slice(2, 10) + Date.now().toString(36), name: o.name || 'Lucas', sur: o.sur || 'Royer', g: o.g || 'h', look: o.look || 0, start: o.start, city: o.city || 'romans', nm: o.nm || 'Garage Royer',
    y: START_YEAR, m: 0, t: 0, age: 20, cash: 400, debt: null, fans: 110, hype: 3, resp: 8, happy: 64, stress: 16, health: 88, louche: 0, sk: {meca: 18, vente: 18, gestion: 14, reseau: 8}, wk: 4, used: {},
    job: null, shops: [], parc: [], mk: [], dos: [], dseen: [], pol: 0, prt: 1, occ: 0, acc: {}, brand: null, tr: null, crew: [], pros: [], out: [], riv: null, plot: null, rch: [], loc: [],
    links: {}, deal: {}, spons: [], sms: [], feed: [], log: [], ach: {}, flags: {}, seen: {}, stat: {}, mon: {}, last: null, hist: {cash: [], fans: [], ca: []}, goal: {}, news: null, trd: null,
    fam: {mum: {rel: 70}, bro: {n: '', g: 'h', age: 15, rel: 62}}, love: null, kids: [], house: 0, car: 0, over: false, savedAt: 0, tab: 'home', diff: o.diff == null ? 1 : +o.diff};
  S.fam.bro.g = chance(0.5) ? 'h' : 'f'; S.fam.bro.n = pick(S.fam.bro.g === 'h' ? NAMS.h : NAMS.f); newTrend(); return S;
}
function newGame(o) {
  baseState(o);
  if (o.start === 'a') { S.age = 18; S.cash = 520; S.sk.meca = 24; S.job = {b: o.ens || 'norauto', g: 0, perf: 42, t0: 0, w: 0}; S.pros = [mkProspect({lvl: 0, star: 1})]; logm('Un bleu trop grand, et ton prénom cousu dessus. Il manque une lettre. Bienvenue chez ' + ENS[S.job.b].n + ', ' + aV(S.city) + '.'); }
  else if (o.start === 'n') { S.age = 22; S.cash = 740; S.sk.meca = 34; S.sk.reseau = 16; logm('Un box, une ampoule, une caisse à outils héritée d’un oncle. Toute la cité a déjà ton numéro ' + aV(S.city) + '.'); }
  else if (o.start === 'h') { S.age = 27; S.cash = 3200; S.resp = 22; S.sk.gestion = 22; S.sk.meca = 26; S.fam.mum.rel = 56; logm('Ton père t’a laissé les clés du garage, une dette, Gégé, et une voiture grise que personne n’est jamais venu rechercher.'); }
  else { S.age = 23; S.cash = 2600; S.sk.vente = 34; S.sk.meca = 22; S.parc.push(mkCar(pick(['twingo', 'clio2', 'p206', 'punto', 'saxo']), {et: ri(40, 52), t: 0, pr: 700, px: 1.1})); logm('Une première voiture garée devant chez ta mère, un aspirateur, et une annonce avec trois fautes. Les affaires commencent.'); }
  if (o.start === 'a') { S.pros = []; initApp(); } if (o.start === 'n') initNoir(); if (o.start === 'h') initHerit(); if (o.start === 'r') initReven(); S.wk = wkM(); S.cashStart = S.cash; mkMonth(); locMonth(); dosMonth(); S.news = {d: dateStr(), t: pick(NEWS0)}; S.hist.cash.push(Math.round(S.cash)); S.hist.fans.push(S.fans); firstSms(); feedStart(); return S;
}

// ---------- Trois niveaux, à changer quand on veut ----------
// cl clients, ct loyers, rv force du rival, lo soupçons, vo vols, rx prix des enseignes, gl clients perdus quand tout le monde te copie
const DIF = [
  {n: 'Tranquille', d: 'Des clients patients, des loyers doux, un rival qui cale', cl: 1.16, ct: 0.86, rv: 0.6, lo: 0.7, vo: 0.6, rx: 0.8, gl: 0},
  {n: 'Normal', d: 'La vraie vie, avec de l’huile dessus', cl: 1, ct: 1, rv: 1, lo: 1, vo: 1, rx: 1, gl: 0.12},
  {n: 'Sans pitié', d: 'Les loyers grimpent, les contrôleurs lisent tout, et plus tu es grand, plus on te copie', cl: 0.9, ct: 1.16, rv: 1.5, lo: 1.35, vo: 1.7, rx: 1.4, gl: 0.3}
];
const df = () => DIF[S && S.diff != null ? S.diff : 1], topK = () => df().cl * (1 - df().gl * clamp(Math.log10(Math.max(1, avg((S.hist.ca || []).slice(-4)) / 1.5e6)) / 2, 0, 1)), rOf = x => Math.round(x.r * df().ct / 10) * 10, rchP = r => Math.round(r.p * df().rx / 1e5) * 1e5;

// ---------- Compatibilité des sauvegardes ----------
function ensure(o) {
  if (!o || typeof o !== 'object' || !o.name || !Array.isArray(o.parc) || !Array.isArray(o.shops) || !o.fam || !o.sk || o.sk.meca == null) return null;
  const d = {mk: [], dos: [], dseen: [], loc: [], acc: {}, links: {}, deal: {}, goal: {}, sms: [], feed: [], log: [], ach: {}, flags: {}, seen: {}, stat: {}, mon: {}, used: {}, hist: {cash: [], fans: [], ca: []}, crew: [], pros: [], out: [], rch: [], kids: [], spons: []};
  for (const k in d) { if (o[k] == null) o[k] = d[k]; else if (typeof d[k] === 'object' && !Array.isArray(d[k])) o[k] = Object.assign({}, d[k], o[k]); }
  if (o.wk == null) o.wk = 4; if (o.diff == null) o.diff = 1; if (o.occ == null) o.occ = 0; if (o.prt == null) o.prt = 1; if (o.louche == null) o.louche = 0; if (o.pol == null) o.pol = 0; if (!o.nm) o.nm = 'Garage'; if (!o.gid) o.gid = 'p' + hsh(o.name + o.sur + o.start);
  if (!o.tr) { const s = S; S = o; newTrend(); S = s; } if (o.met == null && o.start === 'r' && !o.job && !o.shops.length && !o.crew.length && !o.brand || o.met === 'reven' && !o.rv) { const s = S; S = o; o.tab = 'home'; initReven(); S = s; } if (o.met == null && o.start === 'h' && !o.job && o.shops.length === 1 && o.shops[0].k === 1 && o.crew.length < 2 && !o.brand || o.met === 'herit' && !o.hr) { const s = S; S = o; const d = o.debt ? Math.max(14000, o.debt.a) : 14000; o.debt = null; o.shops = []; o.crew = []; o.tab = 'home'; initHerit(); o.hr.det = d; S = s; } if (o.met == null && o.start === 'n' && !o.job && o.shops.length === 1 && !o.shops[0].k && !o.parc.length && !o.crew.length && !o.brand || o.met === 'noir' && !o.nr) { const s = S; S = o; o.shops = []; o.tab = 'home'; initNoir(); S = s; } if (o.met == null && o.start === 'a' && o.job && !o.shops.length && !o.parc.length && !o.crew.length && !o.brand || o.met === 'app' && !o.col) { const s = S; S = o; if (o.job) { o.gk = null; initApp(); o.tab = 'home'; } S = s; } return o;
}

// ---------- Sauvegardes (navigateur + compte) ----------
const SKEY = n => 'empire-mecanique-slot-' + n, SLOTKEY = 'empire-mecanique-slot';
// En ligne : une copie par emplacement, jamais écrite tant qu'on n'a pas réussi à lire ce qui s'y trouve déjà.
const CLOUD = {db: null, id: null, state: 'off', timer: null, tslot: 0, saves: {}, ok: {}, busy: {}, next: {}, last: {}, wiped: {}, s0: 0};
try { SLOT = Math.min(NSLOT, Math.max(1, +localStorage.getItem(SLOTKEY) || 1)); } catch (e) {}
function statusOf(o) { if (o.met === 'herit' && o.hr) return o.nm + ', héritage'; if (o.met === 'reven' && o.rv) return EMP[o.rv.pl].n + ', ' + plur(o.rv.st.length, 'voiture');  if (o.met === 'noir' && o.nr) { const s = S; S = o; let r = 'Mécano au black'; try { r = nrT(); } catch (e) {} S = s; return r; } const E = o.job && ENS[o.job.b], T = o.shops.length ? Math.max(...o.shops.map(s => s.k)) : -1; return o.shops.length > 1 ? o.nm + ', ' + plur(o.shops.length, 'adresse') : o.shops.length ? o.nm + ', ' + SH[T].s.toLowerCase() : E ? E.g[o.job.g].split('|')[o.g === 'f' && E.g[o.job.g].includes('|') ? 1 : 0] + ' chez ' + E.n : 'Achat-revente, ' + plur(o.parc.length, 'voiture'); }
function summary(o) { if (!o) return null; return {name: o.name + ' ' + o.sur, age: o.age, date: cap1(MOIS[o.m]) + ' ' + o.y, cash: o.cash, st: statusOf(o), savedAt: o.savedAt || 0, over: !!o.over}; }
function localRead(n) { try { const t = localStorage.getItem(SKEY(n)); return t ? ensure(JSON.parse(t)) : null; } catch (e) { return null; } }
function readSlot(n) { const a = localRead(n), b = CLOUD.saves[n] || null; if (a && b) return (b.savedAt || 0) > (a.savedAt || 0) ? b : a; return a || b; }
let SAVKO = 0;   // sauvegardes refusées d'affilée : on prévient, puis on le redit de temps en temps
function save() {
  if (!S) return; S.savedAt = Date.now(); const json = JSON.stringify(S);
  try { localStorage.setItem(SKEY(SLOT), json); localStorage.setItem(SLOTKEY, String(SLOT)); SAVKO = 0; } catch (e) { if (!CLOUD.ok[SLOT] && SAVKO++ % 8 === 0) toast('Mémoire du navigateur pleine ou bloquée : va dans « Moi » et copie un code de sauvegarde'); }
  CLOUD.saves[SLOT] = null;
  if (CLOUD.ok[SLOT]) { CLOUD.wiped[SLOT] = null; clearTimeout(CLOUD.timer); const slot = CLOUD.tslot = SLOT; CLOUD.timer = setTimeout(() => { CLOUD.tslot = 0; cloudWrite(slot, json); }, 1200); }
}
const cdoc = n => CLOUD.db.doc('data/users/' + CLOUD.id + '/slot' + n);
const cdel = n => { CLOUD.last[n] = null; try { cdoc(n).delete().catch(() => {}); } catch (e) {} };
// une seule écriture à la fois par emplacement ; la dernière version demandée passe ensuite
function cloudWrite(n, json, again) {
  if (!CLOUD.db || !CLOUD.ok[n] || CLOUD.last[n] === json) return;
  if (CLOUD.busy[n]) { CLOUD.next[n] = json; return; }
  CLOUD.busy[n] = 1;
  pack(json).then(b => cdoc(n).set(b)).then(() => { CLOUD.last[n] = json; CLOUD.state = 'on'; }, e => {
    CLOUD.state = 'err'; if (!again && !CLOUD.next[n] && !(e && /invalid|quota/.test(e.code))) setTimeout(() => { if (!CLOUD.busy[n] && !CLOUD.next[n] && !CLOUD.wiped[n]) cloudWrite(n, json, 1); }, 2500 + Math.random() * 2500);
  }).then(() => { CLOUD.busy[n] = 0; const x = CLOUD.next[n]; CLOUD.next[n] = null; if (x === 'DEL') cdel(n); else if (x) cloudWrite(n, x); });
}
function wipeSlot(n) {
  const o = readSlot(n); try { localStorage.removeItem(SKEY(n)); } catch (e) {}
  CLOUD.saves[n] = null; CLOUD.next[n] = null; if (o) CLOUD.wiped[n] = o.gid; if (CLOUD.tslot === n) clearTimeout(CLOUD.timer);
  if (CLOUD.ok[n]) { if (CLOUD.busy[n]) CLOUD.next[n] = 'DEL'; else cdel(n); }
}
// compressé quand le navigateur sait faire : une longue partie prend trois fois moins de place
async function pack(json) {
  const t = Date.now(); if (typeof CompressionStream === 'undefined' || typeof DecompressionStream === 'undefined') return {json, t};
  try {
    const b = new Uint8Array(await new Response(new Blob([json]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()); let x = '';
    for (let i = 0; i < b.length; i += 8192) x += String.fromCharCode.apply(null, b.subarray(i, i + 8192));
    return {z: btoa(x), t};
  } catch (e) { return {json, t}; }
}
async function unpack(d) {
  if (d.json) return ensure(JSON.parse(d.json));
  const x = atob(d.z), b = new Uint8Array(x.length); for (let i = 0; i < x.length; i++) b[i] = x.charCodeAt(i);
  return ensure(JSON.parse(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text()));
}
const enc64 = o => btoa(unescape(encodeURIComponent(JSON.stringify(o))));
function dec64(c) { try { return JSON.parse(decodeURIComponent(escape(atob(String(c).replace(/\s+/g, ''))))); } catch (e) { return null; } }
const exportCode = () => enc64(S), importCode = c => ensure(dec64(c));
