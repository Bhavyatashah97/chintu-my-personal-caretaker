// Light, dark and season looks. Season mode follows the calendar, or a look the person picks.

const rep = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const g = (x, y, s, inner, turn = 0) => `<g transform="translate(${x} ${y}) scale(${s}) rotate(${turn})">${inner}</g>`;

// Small drawings, each around 0,0
const D = {
  diya: '<path d="M0-46C9-34 11-26 0-16C-11-26-9-34 0-46Z" fill="#ffd45e"/><path d="M0-36C5-29 5-24 0-19C-5-24-5-29 0-36Z" fill="#fff6d0"/><path d="M-34-12Q0 4 34-12Q26 16 0 16Q-26 16-34-12Z" fill="#c8542b"/><path d="M-34-12Q0 4 34-12Q0-4-34-12Z" fill="#8f3416"/><path d="M-20 4h40" stroke="#ffd45e" stroke-width="3" stroke-dasharray="1 7" stroke-linecap="round"/>',
  marigold: '<circle r="13" fill="#f28a1c"/><circle r="9" fill="#ffae2e"/><circle r="4.5" fill="#e06d10"/>',
  marigoldY: '<circle r="13" fill="#f5b81f"/><circle r="9" fill="#ffd75a"/><circle r="4.5" fill="#d99205"/>',
  kite: '<path d="M0-40L28 0L0 40L-28 0Z" fill="var(--k1)"/><path d="M0-40L28 0H-28Z" fill="var(--k2)"/><path d="M0-40V40M-28 0H28" stroke="#fff" stroke-width="2" opacity=".8"/><path d="M0 40q12 16-2 30t4 30" stroke="#fff" stroke-width="2.5" fill="none"/>',
  leaf: '<path d="M0-22C16-10 14 12 0 22C-14 12-16-10 0-22Z" fill="var(--k1)"/><path d="M0-18V26" stroke="#0003" stroke-width="2"/>',
  flake: `<g stroke="#fff" stroke-width="3" stroke-linecap="round">${rep(3, (i) => `<path transform="rotate(${i * 60})" d="M0-20V20M-6-14L0-8L6-14M-6 14L0 8L6 14"/>`)}</g>`,
  star: '<path d="M0-20L5.5-6.5L20-6L8.5 3L12.5 17L0 9L-12.5 17L-8.5 3L-20-6L-5.5-6.5Z" fill="#ffd45e"/>',
  drop: '<path d="M0-12C6-3 8 2 8 5A8 8 0 0 1-8 5C-8 2-6-3 0-12Z" fill="#cfe9ff"/>',
  feather: '<path d="M0 60V0" stroke="#2f7a4f" stroke-width="3"/><ellipse cy="-14" rx="22" ry="32" fill="#1d9a6c"/><ellipse cy="-10" rx="15" ry="21" fill="#f0b323"/><ellipse cy="-7" rx="10" ry="14" fill="#1677c8"/><ellipse cy="-4" rx="5.5" ry="8" fill="#1b2a6b"/>',
  modak: '<path d="M0-34C6-22 30-10 30 8Q30 24 0 24Q-30 24-30 8C-30-10-6-22 0-34Z" fill="#fff3dc"/><path d="M0-34C-3-14-12 0-15 22M0-34C3-14 12 0 15 22M0-34V24" stroke="#e8cfa0" stroke-width="2.5" fill="none"/>',
  rakhi: `<path d="M-120 0Q-60 16 0 0T120 0" stroke="#e23b57" stroke-width="5" fill="none"/>${rep(12, (i) => `<ellipse transform="rotate(${i * 30}) translate(0-24)" rx="7" ry="13" fill="${i % 2 ? '#ffc93c' : '#e23b57'}"/>`)}<circle r="17" fill="#fff"/><circle r="12" fill="#0f9d8a"/><circle r="5" fill="#ffc93c"/>`,
  moon: '<path d="M20-52A56 56 0 1 0 48 26A44 44 0 1 1 20-52Z" fill="#ffe9a8"/>',
  lantern: '<path d="M0-70V-34" stroke="#ffe9a8" stroke-width="2"/><path d="M-12-34H12L20-14L12 26H-12L-20-14Z" fill="#e8a83c"/><path d="M-6-28H6L10-12L6 20H-6L-10-12Z" fill="#fff0b8"/><path d="M-12 26H12L6 36H-6Z" fill="#b97a1e"/>',
  tree: '<path d="M0-92L30-44H16L44-4H24L54 40H-54L-24-4H-44L-16-44H-30Z" fill="#0c4a31"/><path d="M0-92L30-44Q20-52 12-44Q4-54-4-44Q-12-54-18-44Q-24-50-30-44ZM16-44L44-4Q34-12 26-4H24ZM-16-44L-44-4Q-34-12-26-4H-24Z" fill="#eaf6f0"/><rect x="-8" y="40" width="16" height="20" fill="#7a4a2a"/><circle cx="-12" cy="-26" r="6" fill="#e8413c"/><circle cx="16" cy="4" r="6" fill="#ffc93c"/><circle cx="-22" cy="22" r="6" fill="#ffc93c"/><circle cx="24" cy="26" r="6" fill="#e8413c"/>',
  pot: '<path d="M-26-26H26L20-14Q44 0 34 26Q26 44 0 44Q-26 44-34 26Q-44 0-20-14Z" fill="#b5502a"/><path d="M-30-30Q-15-46 0-34Q15-46 30-30Q15-22 0-26Q-15-22-30-30Z" fill="#fff"/><path d="M-32 12H32" stroke="#ffd45e" stroke-width="5" stroke-dasharray="2 9" stroke-linecap="round"/>',
  cane: '<path d="M0 60V-60M0 30H5M0 0H5M0-30H5" stroke="#6b9a3c" stroke-width="9"/><path d="M0-60Q-30-70-44-40M0-60Q30-76 48-42M0-60Q6-90 24-92" stroke="#3f7d2c" stroke-width="5" fill="none"/>',
  wheat: `<path d="M0 60V-30" stroke="#c98a1a" stroke-width="3.5"/>${rep(5, (i) => `<ellipse cx="-8" cy="${-28 + i * 13}" rx="5" ry="10" transform="rotate(-28 -8 ${-28 + i * 13})" fill="#ffc93c"/><ellipse cx="8" cy="${-28 + i * 13}" rx="5" ry="10" transform="rotate(28 8 ${-28 + i * 13})" fill="#f2ae1c"/>`)}<ellipse cy="-42" rx="5" ry="11" fill="#ffc93c"/>`,
  dandiya: '<g stroke-width="9" stroke-linecap="round"><path d="M-40 40L40-40" stroke="#ffc93c"/><path d="M40 40L-40-40" stroke="#17b0a0"/></g><g stroke="#e2255e" stroke-width="9" stroke-dasharray="5 14"><path d="M-40 40L40-40M40 40L-40-40"/></g><circle cx="40" cy="-40" r="7" fill="#fff"/><circle cx="-40" cy="-40" r="7" fill="#fff"/>',
  dhak: '<ellipse cx="-34" rx="14" ry="30" fill="#fff3dc"/><path d="M-34-30H34V30H-34A14 30 0 0 0-34-30Z" fill="#c22e3d"/><ellipse cx="34" rx="14" ry="30" fill="#fff3dc"/><path d="M-22-29L-8 29L6-29L20 29" stroke="#ffc93c" stroke-width="3" fill="none"/>',
  boat: '<path d="M-150 0Q-60 34 60 30Q130 26 168-34Q120 6 40 8Q-60 10-150 0Z" fill="#6b3a1e"/><path d="M168-34Q176-60 160-66" stroke="#6b3a1e" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M-120 6Q-30 22 60 18Q110 14 140-6" stroke="#ffc93c" stroke-width="3" fill="none"/>',
  mango: '<path d="M4-26Q30-24 28 6Q24 32-4 28Q-30 22-26-2Q-20-24 4-26Z" fill="#ffb52e"/><path d="M4-26Q28-24 27 4Q14-14-8-20Q-2-26 4-26Z" fill="#f2703a"/><path d="M4-26Q8-42 28-42Q22-26 4-26Z" fill="#3f8f3a"/>',
  umbrella: '<path d="M-54 0A54 54 0 0 1 54 0Q41-12 27 0Q13-12 0 0Q-13-12-27 0Q-41-12-54 0Z" fill="#ffc93c"/><path d="M-27 0Q-22-44 0-54Q22-44 27 0Q13-12 0 0Q-13-12-27 0Z" fill="#f2703a"/><path d="M0-6V50Q0 62 12 60" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>',
  blossom: `${rep(5, (i) => `<ellipse transform="rotate(${i * 72}) translate(0-12)" rx="8" ry="12" fill="#ffc2d6"/>`)}<circle r="6" fill="#ffd45e"/>`,
  flute: '<rect x="-90" y="-7" width="180" height="14" rx="7" fill="#e0a642"/><g fill="#7a4a1c"><circle cx="-40" r="3.5"/><circle cx="-18" r="3.5"/><circle cx="4" r="3.5"/><circle cx="26" r="3.5"/><circle cx="48" r="3.5"/></g><path d="M80 7q8 22-2 40" stroke="#e23b57" stroke-width="3" fill="none"/>',
  matka: '<path d="M-20-30H20L16-20Q42-4 34 22Q26 40 0 40Q-26 40-34 22Q-42-4-16-20Z" fill="#b5652f"/><path d="M-22-34Q0-50 22-34Q0-26-22-34Z" fill="#fff"/><path d="M-32 8Q0 22 32 8" stroke="#ffe0a0" stroke-width="4" fill="none"/>',
  cloud: '<path d="M-60 20Q-78 18-74 2Q-70-14-50-12Q-42-36-14-32Q6-48 28-30Q56-34 58-8Q80-6 74 12Q70 20 56 20Z" fill="#fff" opacity=".85"/>',
  sun: `<circle r="40" fill="#ffd45e"/><g stroke="#ffd45e" stroke-width="7" stroke-linecap="round">${rep(12, (i) => `<path transform="rotate(${i * 30})" d="M0-54V-68"/>`)}</g>`,
  splash: '<path d="M0-40C14-44 18-24 32-26C48-26 40-6 50 4C58 18 36 20 30 32C22 48 6 34-6 42C-22 50-26 32-38 26C-56 18-40 4-46-8C-50-26-30-22-22-32C-14-42-8-38 0-40Z" fill="var(--k1)"/><circle cx="58" cy="-24" r="7" fill="var(--k1)"/><circle cx="-60" cy="26" r="6" fill="var(--k1)"/>',
};
const tint = (k1, k2, inner) => `<g style="--k1:${k1};--k2:${k2}">${inner}</g>`;
const garland = () => rep(33, (i) => g(i * 25, 2 + Math.abs(Math.sin((i * Math.PI) / 8)) * 20, 0.85, D[i % 2 ? 'marigold' : 'marigoldY']));
const hills = (c1, c2) => `<path d="M0 260V190Q140 130 300 186T620 172T800 196V260Z" fill="${c1}"/><path d="M0 260V222Q200 176 420 222T800 214V260Z" fill="${c2}"/>`;

// Each look has a back drawing across the whole width and side drawings that stay in the corners, clear of the text.
export const LOOKS = {
  spring: { name: 'Spring', group: 'Seasons', brand: '#a83369', bg: '#fdf3f6', soft: '#fbdde8', hero: ['#c2447f', '#e98aa8'], fall: 'blossom', back: () => hills('#d9668f', '#b8447a'), side: () => g(90, 120, 1.4, D.blossom) + g(170, 70, 1, D.blossom, 20) + g(690, 90, 1.5, D.blossom, 10) + g(620, 150, 0.9, D.blossom) + g(750, 160, 1.1, D.blossom, 30) },
  summer: { name: 'Summer', group: 'Seasons', brand: '#a8420b', bg: '#fff7e8', soft: '#ffe6bd', hero: ['#bf4d08', '#f9a72b'], fall: '', back: () => hills('#e67a17', '#cf5c0c'), side: () => g(700, 122, 0.8, D.sun) + g(90, 180, 1.3, D.mango) + g(150, 205, 1, D.mango, -14) + g(640, 205, 1.2, D.mango, 10) },
  rainy: { name: 'Rainy', group: 'Seasons', brand: '#17648f', bg: '#eef6fa', soft: '#d3e8f3', hero: ['#174f74', '#3a93b8'], fall: 'drop', back: () => hills('#2f7f6c', '#1f6656'), side: () => g(110, 92, 1.1, D.cloud) + g(690, 100, 1.3, D.cloud) + g(110, 180, 1.1, D.umbrella, -8) + g(700, 190, 0.8, D.umbrella, 10) },
  autumn: { name: 'Autumn', group: 'Seasons', brand: '#a3431a', bg: '#fbf4ec', soft: '#f6dfc8', hero: ['#97401b', '#d98336'], fall: 'leaf', fallTint: '#f2a03a', back: () => hills('#b5622a', '#8a4018'), side: () => tint('#f2b24a', '', g(80, 190, 1.4, D.leaf, 40) + g(720, 200, 1.5, D.leaf, -30)) + tint('#d9482e', '', g(140, 214, 1.2, D.leaf, -50) + g(660, 216, 1.2, D.leaf, 70)) },
  winter: { name: 'Winter', group: 'Seasons', brand: '#355f9e', bg: '#f1f6fb', soft: '#dbe7f5', hero: ['#2d5590', '#7fa8d6'], fall: 'flake', back: () => hills('#a9c6e6', '#e6f0fa'), side: () => g(80, 90, 1.1, D.flake) + g(700, 80, 1.4, D.flake, 14) + g(160, 40, 0.7, D.flake) + g(620, 140, 0.8, D.flake) },
  diwali: { name: 'Diwali', group: 'Festivals', dark: true, brand: '#ffb52e', bg: '#1a0f2b', soft: '#3a2257', hero: ['#2a1146', '#7a2350'], fall: 'spark', garland: true, side: () => g(66, 216, 1.3, D.diya) + g(158, 228, 0.9, D.diya) + g(734, 216, 1.3, D.diya) + g(642, 228, 0.9, D.diya) },
  holi: { name: 'Holi', group: 'Festivals', brand: '#b3127f', bg: '#fdf4fb', soft: '#f9d8ee', hero: ['#7b2fc9', '#ee3b83'], fall: 'dots', side: () => tint('#ffc93c', '', g(90, 170, 1.5, D.splash)) + tint('#19c2b0', '', g(200, 230, 1, D.splash, 40)) + tint('#3d8bfd', '', g(700, 180, 1.6, D.splash, 80)) + tint('#8fdc3c', '', g(600, 236, 1, D.splash)) + tint('#ff7a2f', '', g(740, 96, 0.7, D.splash, 20)) },
  navratri: { name: 'Navratri and Durga Puja', group: 'Festivals', brand: '#b01838', bg: '#fff4f0', soft: '#fdd9d3', hero: ['#a3122f', '#e8582a'], fall: 'petal', garland: true, side: () => g(96, 180, 1.2, D.dandiya) + g(700, 190, 1.2, D.dhak) },
  ganesh: { name: 'Ganesh Chaturthi', group: 'Festivals', brand: '#a84007', bg: '#fff6ea', soft: '#ffe1bd', hero: ['#c43d12', '#f39a1f'], fall: 'petal', garland: true, side: () => g(90, 210, 1.2, D.modak) + g(160, 220, 0.9, D.modak) + g(700, 210, 1.2, D.modak) + g(636, 222, 0.85, D.modak) },
  rakhi: { name: 'Raksha Bandhan', group: 'Festivals', brand: '#b81f47', bg: '#fff3f3', soft: '#fdd6db', hero: ['#a21d49', '#ea6a5a'], fall: 'petal', side: () => g(120, 190, 1.25, D.rakhi, -8) + g(690, 200, 1.15, D.rakhi, 8) },
  janmashtami: { name: 'Janmashtami', group: 'Festivals', dark: true, brand: '#ffc648', bg: '#0c1836', soft: '#1d3162', hero: ['#10235a', '#1f6d86'], fall: 'petal', side: () => g(100, 160, 1.3, D.feather, -20) + g(170, 226, 0.9, D.flute, -8) + g(690, 200, 1.3, D.matka) + g(630, 90, 0.7, D.star) + g(740, 60, 0.5, D.star) },
  eid: { name: 'Eid', group: 'Festivals', dark: true, brand: '#e9c46a', bg: '#07241f', soft: '#124239', hero: ['#063b32', '#147a62'], fall: 'spark', back: () => `<path d="M0 260V214H60Q60 184 90 176Q120 184 120 214H240V196Q246 184 252 196V214H560V196Q566 184 572 196V214H680Q680 180 716 170Q752 180 752 214H800V260Z" fill="#042a23"/>`, side: () => g(690, 100, 1, D.moon, -10) + g(740, 100, 0.8, D.star) + g(80, 130, 1.1, D.lantern) + g(160, 104, 0.9, D.lantern) },
  christmas: { name: 'Christmas', group: 'Festivals', brand: '#b3202c', bg: '#f6f8f4', soft: '#f8dada', hero: ['#14563c', '#2f8a5c'], fall: 'flake', back: () => `<path d="M0 260V206Q200 170 400 208T800 200V260Z" fill="#dfeee8"/>`, side: () => g(86, 178, 1.05, D.tree) + g(156, 196, 0.75, D.tree) + g(714, 178, 1.05, D.tree) + g(644, 196, 0.75, D.tree) + g(86, 80, 0.7, D.star) + g(714, 80, 0.7, D.star) },
  pongal: { name: 'Pongal and Makar Sankranti', group: 'Festivals', brand: '#a8440e', bg: '#fff8ea', soft: '#ffe5b8', hero: ['#1a72a5', '#7cc3e0'], fall: '', back: () => `<path d="M0 260V212Q200 190 400 214T800 206V260Z" fill="#d9a441"/>`, side: () => g(70, 170, 1.05, D.cane) + g(140, 200, 1.05, D.pot) + tint('#e23b57', '#ffc93c', g(690, 70, 0.9, D.kite, 20)) + tint('#7b2fc9', '#19c2b0', g(610, 130, 0.7, D.kite, -14)) + tint('#ff7a2f', '#fff3dc', g(230, 60, 0.6, D.kite, 12)) },
  onam: { name: 'Onam', group: 'Festivals', brand: '#8a5a00', bg: '#fdf9ec', soft: '#f7e8b8', hero: ['#186a45', '#d9a521'], fall: 'petal', back: () => `<path d="M0 240q40-14 80 0t80 0t80 0t80 0t80 0t80 0t80 0t80 0t80 0t80 0V260H0Z" fill="#1c7fa8"/>`, side: () => g(680, 206, 0.75, D.boat) + g(110, 214, 1, `<g transform="scale(1 .42)"><circle r="92" fill="#e8413c"/><circle r="76" fill="#fff"/><circle r="62" fill="#ffc93c"/><circle r="46" fill="#7b2fc9"/><circle r="30" fill="#ff7a2f"/><circle r="14" fill="#ffd45e"/></g>`) },
  baisakhi: { name: 'Baisakhi', group: 'Festivals', brand: '#955a00', bg: '#fffaea', soft: '#fcebb6', hero: ['#9c5c00', '#e0a51f'], fall: '', side: () => rep(9, (i) => g(20 + i * 26, 216 - (i % 3) * 10, 1.1, D.wheat, (i % 5) * 4 - 8)) + rep(9, (i) => g(572 + i * 26, 216 - (i % 3) * 10, 1.1, D.wheat, 8 - (i % 5) * 4)) },
  republic: { name: 'Republic Day', group: 'National days', brand: '#0d6b3a', bg: '#fbfaf6', soft: '#dff0e4', hero: ['#0f3f7a', '#2f74b8'], fall: 'tri', back: () => ribbons(196) },
  independence: { name: 'Independence Day', group: 'National days', brand: '#a84705', bg: '#fffaf4', soft: '#ffe6cf', hero: ['#1b4f8f', '#5fa3d6'], fall: 'tri', back: () => ribbons(206), side: () => tint('#ff9933', '#ff9933', g(690, 80, 0.8, D.kite, 18)) + tint('#138808', '#138808', g(100, 80, 0.8, D.kite, -18)) + tint('#ffffff', '#ffffff', g(170, 130, 0.55, D.kite, 10)) },
};
function ribbons(y) {
  const wave = (dy, c) => `<path d="M0 ${y + dy}Q200 ${y + dy - 44} 400 ${y + dy}T800 ${y + dy}V${y + dy + 17}Q600 ${y + dy + 61} 400 ${y + dy + 17}T0 ${y + dy + 17}Z" fill="${c}"/>`;
  return `<g class="ribbon">${wave(0, '#ff9933')}${wave(17, '#ffffff')}${wave(34, '#138808')}</g>`;
}

// First and last day of each look. Moon-based dates are from published calendars and can move by a day.
const FIXED = [
  ['republic', '01-24', '01-26'], ['independence', '08-13', '08-15'], ['pongal', '01-13', '01-16'], ['baisakhi', '04-12', '04-15'], ['christmas', '12-20', '12-26'],
];
const MOVING = {
  2027: [['eid', '03-08', '03-11'], ['holi', '03-20', '03-23'], ['eid', '05-15', '05-18'], ['rakhi', '08-16', '08-18'], ['janmashtami', '08-23', '08-26'], ['onam', '09-10', '09-13'], ['ganesh', '09-03', '09-14'], ['navratri', '09-30', '10-10'], ['diwali', '10-25', '10-31']],
  2028: [['eid', '02-25', '02-28'], ['holi', '03-08', '03-12'], ['eid', '05-04', '05-07'], ['rakhi', '08-03', '08-06'], ['janmashtami', '08-11', '08-14'], ['onam', '08-30', '09-02'], ['ganesh', '08-22', '09-02'], ['navratri', '09-19', '09-28'], ['diwali', '10-13', '10-19']],
  2029: [['eid', '02-13', '02-16'], ['holi', '02-27', '03-02'], ['eid', '04-23', '04-26'], ['rakhi', '08-22', '08-24'], ['janmashtami', '08-31', '09-02'], ['onam', '08-19', '08-21'], ['ganesh', '09-10', '09-21'], ['navratri', '10-08', '10-17'], ['diwali', '11-01', '11-07']],
};
const WISH = { diwali: 'Happy Diwali', holi: 'Happy Holi', navratri: 'Happy Navratri', ganesh: 'Happy Ganesh Chaturthi', rakhi: 'Happy Raksha Bandhan', janmashtami: 'Happy Janmashtami', eid: 'Eid Mubarak', christmas: 'Merry Christmas', pongal: 'Happy Makar Sankranti', onam: 'Happy Onam', baisakhi: 'Happy Baisakhi', republic: 'Happy Republic Day', independence: 'Happy Independence Day' };
export const wishFor = (day) => WISH[lookFor(day)] || '';
const MONTHS = ['winter', 'spring', 'spring', 'summer', 'summer', 'summer', 'rainy', 'rainy', 'rainy', 'autumn', 'autumn', 'winter'];

export function lookFor(day) {
  const [year, rest] = [day.slice(0, 4), day.slice(5)];
  const hit = [...FIXED, ...(MOVING[year] || [])].find(([, from, to]) => rest >= from && rest <= to);
  return hit ? hit[0] : MONTHS[Number(day.slice(5, 7)) - 1];
}

const KEY = 'inshapedaily-look';
const OLD_KEY = 'sehat-look'; // the app's first name
export const choice = () => { try { return { mode: 'light', season: 'auto', ...JSON.parse(localStorage.getItem(KEY) || localStorage.getItem(OLD_KEY)) }; } catch { return { mode: 'light', season: 'auto' }; } };
export const activeLook = (day) => { const c = choice(); return c.mode === 'season' ? (LOOKS[c.season] ? c.season : lookFor(day)) : c.mode; };

export function setLook(next, day) {
  try { localStorage.setItem(KEY, JSON.stringify({ ...choice(), ...next })); } catch { /* private window */ }
  apply(day);
}

export function apply(day) {
  const id = activeLook(day);
  const look = LOOKS[id];
  const root = document.documentElement;
  root.dataset.look = look ? (look.dark ? 'dark' : 'light') : id;
  root.dataset.season = look ? id : '';
  for (const name of ['brand', 'bg-look', 'soft-look', 'hero1', 'hero2', 'on-brand']) root.style.removeProperty(`--${name}`);
  if (look) {
    const set = { brand: look.brand, 'bg-look': look.bg, 'soft-look': look.soft, hero1: look.hero[0], hero2: look.hero[1], 'on-brand': look.dark ? '#1c1408' : '#ffffff' };
    for (const [name, value] of Object.entries(set)) root.style.setProperty(`--${name}`, value);
  }
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', getComputedStyle(root).getPropertyValue('--bg').trim());
}

const FALL = {
  flake: ['fall', D.flake, 0.5], drop: ['rain', D.drop, 0.6], blossom: ['fall', D.blossom, 0.5], petal: ['fall', '<ellipse rx="7" ry="12" fill="#ffb02e"/>', 0.8], leaf: ['fall', D.leaf, 0.7],
  spark: ['twinkle', '<path d="M0-12L2.5-2.5L12 0L2.5 2.5L0 12L-2.5 2.5L-12 0L-2.5-2.5Z" fill="#ffe9a8"/>', 0.8], dots: ['fall', '<circle r="8" fill="var(--c)"/>', 0.8], tri: ['fall', '<rect x="-5" y="-9" width="10" height="18" rx="2" fill="var(--c)"/>', 0.7],
};
const COLOURS = { dots: ['#ffc93c', '#19c2b0', '#3d8bfd', '#8fdc3c', '#ff7a2f'], tri: ['#ff9933', '#ffffff', '#138808'] };

// The picture behind the top of the Today screen. All of it is drawn here, nothing comes from the person's data.
export function scene(id) {
  const look = LOOKS[id];
  const holder = document.createElement('div');
  holder.className = 'scene';
  holder.setAttribute('aria-hidden', 'true');
  if (!look) return holder;
  let html = `<svg class="scene-art" viewBox="0 0 800 260" preserveAspectRatio="xMidYMax slice">${look.back?.() || ''}</svg>`;
  if (look.garland) html += `<svg class="scene-top" viewBox="0 0 800 36" preserveAspectRatio="xMidYMin slice">${garland()}</svg>`;
  if (look.side) html += `<svg class="scene-side left" viewBox="0 0 260 260">${look.side()}</svg><svg class="scene-side right" viewBox="540 0 260 260">${look.side()}</svg>`;
  if (look.fall) {
    const [move, art, size] = FALL[look.fall];
    const colours = COLOURS[look.fall] || [look.fallTint || ''];
    html += rep(12, (i) => `<svg class="bit ${move}" viewBox="-24 -24 48 48" style="left:${(i * 61) % 100}%;top:${move === 'twinkle' ? (i * 37) % 80 : -12}%;width:${Math.round(34 * size * (0.7 + ((i * 7) % 5) / 8))}px;animation-delay:-${(i * 1.7) % 9}s;animation-duration:${(move === 'rain' ? 1.6 : move === 'twinkle' ? 2.6 : 8) + (i % 4) * (move === 'rain' ? 0.2 : 1)}s;--k1:${colours[0]};--c:${colours[i % colours.length]}">${art}</svg>`);
  }
  holder.innerHTML = html;
  return holder;
}

export const preview = (id) => { const look = LOOKS[id]; return `<svg viewBox="0 0 800 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="p-${id}" x2="0" y2="1"><stop stop-color="${look.hero[0]}"/><stop offset="1" stop-color="${look.hero[1]}"/></linearGradient></defs><rect width="800" height="260" fill="url(#p-${id})"/>${look.back?.() || ''}${look.garland ? garland() : ''}${look.side ? `<svg x="150" width="250" height="260" viewBox="0 0 260 260">${look.side()}</svg><svg x="400" width="250" height="260" viewBox="540 0 260 260">${look.side()}</svg>` : ''}</svg>`; };
