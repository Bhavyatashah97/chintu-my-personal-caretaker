// Line and bar charts with a small box of the numbers under the finger, and a table of the same numbers.
import { h, icon, dateText } from './ui.js';

const NS = 'http://www.w3.org/2000/svg';
const s = (name, attrs, parent, text) => {
  const node = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  if (text !== undefined) node.textContent = text;
  parent?.append(node);
  return node;
};
// A smooth line through points, without going above or below them
const smooth = (points) => points.reduce((d, [x, y], i) => {
  if (!i) return `M${x.toFixed(1)} ${y.toFixed(1)}`;
  const [px, py] = points[i - 1];
  const mid = (px + x) / 2;
  return `${d}C${mid.toFixed(1)} ${py.toFixed(1)} ${mid.toFixed(1)} ${y.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
}, '');
// A small line without numbers, like the weight on the first screen
export function spark(values) {
  const [W, T] = [150, 52];
  const [lo, hi] = [Math.min(...values), Math.max(...values)];
  const points = values.map((v, i) => [5 + (i / (values.length - 1)) * (W - 12), hi === lo ? T / 2 : 7 + ((hi - v) / (hi - lo)) * (T - 16)]);
  const svg = s('svg', { viewBox: `0 0 ${W} ${T}`, class: 'spark', 'aria-hidden': 'true' });
  const d = smooth(points);
  s('path', { d: `${d}L${points.at(-1)[0]} ${T}L5 ${T}Z`, class: 'wash' }, svg);
  s('path', { d, class: 'line', pathLength: 1 }, svg);
  s('circle', { cx: points.at(-1)[0], cy: points.at(-1)[1], r: 4.5, class: 'dot' }, svg);
  return svg;
}

// The way of the weight: a few points with their weight above and their day below. Nothing else has to be read.
// points: [{ name, kg }]. `before` are the same days without the change that is tried.
export function wayChart(points, before) {
  const [W, T] = [320, 158];
  const all = [...points, ...(before || [])].map((p) => p.kg);
  const middle = (Math.max(...all) + Math.min(...all)) / 2;
  const half = Math.max(0.6, (Math.max(...all) - Math.min(...all)) / 2);
  const at = (list) => list.map((p, i) => [30 + (i / (list.length - 1)) * (W - 60), 82 - ((p.kg - middle) / half) * 40]);
  const spots = at(points);
  const svg = s('svg', { viewBox: `0 0 ${W} ${T}`, class: 'plot of-weight way-plot', role: 'img', 'aria-label': points.map((p) => `${p.name} ${p.kg.toFixed(1)} kg`).join(', ') });
  const fade = s('linearGradient', { id: 'way-fade', x1: 0, y1: 0, x2: 0, y2: 1 }, s('defs', {}, svg));
  s('stop', { offset: 0, class: 'fade-top' }, fade); s('stop', { offset: 1, class: 'fade-end' }, fade);
  const d = smooth(spots);
  s('path', { d: `${d}L${spots.at(-1)[0]} 136L${spots[0][0]} 136Z`, fill: 'url(#way-fade)' }, svg);
  if (before) s('path', { d: smooth(at(before)), class: 'mark', fill: 'none' }, svg);
  s('path', { d, class: 'line', pathLength: 1 }, svg);
  spots.forEach(([x, y], i) => {
    const last = i === points.length - 1;
    s('circle', { cx: x, cy: y, r: last ? 8 : 5.5, class: 'dot' }, svg);
    s('text', { x, y: y - (last ? 15 : 12), class: `way-kg ${last ? 'last' : ''}`, 'text-anchor': 'middle' }, svg, points[i].kg.toFixed(1));
    s('text', { x, y: 153, class: 'tick', 'text-anchor': 'middle' }, svg, points[i].name);
  });
  return svg;
}

const H = 210;
const PAD = { l: 44, r: 16, t: 20, b: 26 };

function ticks(lo, hi, count = 4) {
  const rough = (hi - lo) / count || 1;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((v) => v >= rough);
  const out = [];
  for (let v = Math.floor(lo / step) * step; v <= hi + step * 0.999; v += step) out.push(Math.round(v * 100) / 100);
  return out;
}

// days: list of dates. values: number or null for each day. mark: a dashed line with a name.
// `above` stands in the place of the title, and `below` under the chart.
export function chart({ title, days, values, kind = 'bar', unit, mark, series = 'food', format = (v) => v.toLocaleString('en-IN'), empty, above, below }) {
  const known = values.filter((v) => v !== null);
  const card = h('section', { class: 'card chart' });
  let table = false;
  const draw = () => {
    const text = table ? 'Show as chart' : 'Show as table';
    const toggle = h('button', { type: 'button', class: 'icon-btn', 'aria-label': text, title: text, onclick: () => { table = !table; draw(); } }, icon(table ? 'progress' : 'table'));
    card.replaceChildren(...[h('header', {}, above || h('h2', {}, title), known.length > 0 && toggle), known.length ? (table ? asTable() : plot()) : h('p', { class: 'muted empty' }, empty), below].flat().filter(Boolean));
  };
  const asTable = () => h('div', { class: 'table-wrap' }, h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, 'Day'), h('th', {}, unit))),
    h('tbody', {}, days.map((d, i) => values[i] !== null && h('tr', {}, h('td', {}, dateText(d)), h('td', {}, format(values[i])))).filter(Boolean).reverse())));

  const plot = () => {
    const W = innerWidth < 640 ? 340 : 560; // so the words stay readable on a phone
    const all = mark ? [...known, mark.value] : known;
    let lo = kind === 'bar' ? 0 : Math.min(...all);
    let hi = Math.max(...all);
    if (kind === 'line') { const room = Math.max(1, (hi - lo) * 0.15); lo -= room; hi += room; }
    const marks = ticks(lo, hi || 1);
    [lo, hi] = [marks[0], marks[marks.length - 1]];
    const slot = (W - PAD.l - PAD.r) / days.length;
    const x = (i) => PAD.l + slot * (i + 0.5);
    const y = (v) => H - PAD.b - ((v - lo) / (hi - lo)) * (H - PAD.t - PAD.b);
    const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: `plot of-${series}`, role: 'img', 'aria-label': `${title}. ${known.length} days logged. Latest ${format(known[known.length - 1])} ${unit}.` });
    for (const v of marks) {
      s('line', { x1: PAD.l, x2: W - PAD.r, y1: y(v), y2: y(v), class: v === lo ? 'axis' : 'grid' }, svg);
      s('text', { x: PAD.l - 8, y: y(v) + 4, class: 'tick', 'text-anchor': 'end' }, svg, v.toLocaleString('en-IN'));
    }
    const every = Math.ceil(days.length / (W < 400 ? 4 : 6));
    days.forEach((d, i) => { if ((days.length - 1 - i) % every === 0) s('text', { x: x(i), y: H - 7, class: 'tick', 'text-anchor': 'middle' }, svg, dateText(d)); });
    const shapes = days.map(() => null);
    if (kind === 'bar') {
      const w = Math.min(24, Math.max(2, slot - 2));
      values.forEach((v, i) => {
        if (!v) return;
        const top = y(v);
        const r = Math.min(6, w / 2, y(0) - top);
        shapes[i] = s('path', { d: `M${x(i) - w / 2} ${y(0)}V${top + r}q0 ${-r} ${r} ${-r}h${w - 2 * r}q${r} 0 ${r} ${r}V${y(0)}Z`, class: 'bar' }, svg);
      });
    }
    if (mark) {
      s('line', { x1: PAD.l, x2: W - PAD.r, y1: y(mark.value), y2: y(mark.value), class: 'mark' }, svg);
      s('text', { x: W - PAD.r, y: y(mark.value) - 6, class: 'mark-text', 'text-anchor': 'end' }, svg, `${mark.name} ${format(mark.value)}`);
    }
    if (kind === 'line') {
      const points = values.map((v, i) => (v === null ? null : [x(i), y(v)])).filter(Boolean);
      if (points.length > 1) {
        const line = smooth(points);
        const fade = s('linearGradient', { id: 'chart-fade', x1: 0, y1: 0, x2: 0, y2: 1 }, s('defs', {}, svg));
        s('stop', { offset: 0, class: 'fade-top' }, fade); s('stop', { offset: 1, class: 'fade-end' }, fade);
        s('path', { d: `${line}L${points[points.length - 1][0]} ${H - PAD.b}L${points[0][0]} ${H - PAD.b}Z`, fill: 'url(#chart-fade)' }, svg);
        s('path', { d: line, class: 'line', pathLength: 1 }, svg);
      }
      const last = points[points.length - 1];
      s('circle', { cx: last[0], cy: last[1], r: 6, class: 'dot' }, svg);
    }
    const hair = s('line', { y1: PAD.t, y2: H - PAD.b, class: 'hair', visibility: 'hidden' }, svg);
    const dot = s('circle', { r: 6, class: 'dot', visibility: 'hidden' }, svg);
    const tip = h('div', { class: 'tip', hidden: true });
    const wrap = h('div', { class: 'plot-wrap', tabindex: '0', role: 'group', 'aria-label': `${title}. Use left and right keys to read each day.` }, svg, tip);
    let at = -1;
    const show = (i) => {
      let best = -1;
      values.forEach((v, k) => { if (v !== null && (best < 0 || Math.abs(k - i) < Math.abs(best - i))) best = k; });
      if (best < 0) return;
      shapes[at]?.classList.remove('on');
      at = best;
      shapes[at]?.classList.add('on');
      if (kind === 'line') {
        for (const a of ['x1', 'x2']) hair.setAttribute(a, x(at));
        dot.setAttribute('cx', x(at)); dot.setAttribute('cy', y(values[at]));
        hair.setAttribute('visibility', 'visible'); dot.setAttribute('visibility', 'visible');
      }
      tip.replaceChildren(h('strong', {}, `${format(values[at])} ${unit}`), h('span', {}, dateText(days[at], { weekday: 'short', day: 'numeric', month: 'short' })), mark && h('span', {}, `${mark.name} ${format(mark.value)}`) || '');
      tip.hidden = false;
      const left = (x(at) / W) * 100;
      tip.style.left = `${Math.min(84, Math.max(16, left))}%`;
    };
    const hide = () => { tip.hidden = true; shapes[at]?.classList.remove('on'); hair.setAttribute('visibility', 'hidden'); dot.setAttribute('visibility', 'hidden'); };
    wrap.addEventListener('pointermove', (e) => { const box = svg.getBoundingClientRect(); show(Math.floor((((e.clientX - box.left) / box.width) * W - PAD.l) / slot)); });
    wrap.addEventListener('pointerleave', hide);
    wrap.addEventListener('blur', hide);
    wrap.addEventListener('focus', () => show(days.length - 1));
    wrap.addEventListener('keydown', (e) => {
      const way = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (!way) return;
      e.preventDefault();
      let next = at + way;
      while (next >= 0 && next < days.length && values[next] === null) next += way;
      if (next >= 0 && next < days.length) show(next);
    });
    return wrap;
  };
  draw();
  return card;
}
