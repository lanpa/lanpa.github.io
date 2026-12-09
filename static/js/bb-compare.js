/* Interactive charts for the BB16S vs BB18 post.
   Markup comes from layouts/shortcodes/bbc.html; data from /js/bb-compare-data.js (window.BBC_DATA).
   Each chart starts only if its <figure class="bbc-figure" data-bbc="..."> is on the page. */
(function () {
  'use strict';
  const D = window.BBC_DATA;
  if (!D) return;

  const LANG = (document.documentElement.lang || 'en').toLowerCase().startsWith('zh') ? 'zh' : 'en';
  const STR = {
    en: {
      speedLabel: 'Speed, km/h',
      cadLabel: 'Cadence, rpm',
      cadence: 'Cadence',
      speedAria: 'Speed of both units with cadence below. Use arrow keys to read values.',
      altLabel: 'Altitude, m',
      stravaMap: 'Strava map',
      altAria: 'Altitude recorded by both units over the ride. Use arrow keys to read values.',
      altNote1: ['BB16S: +49 m in the first minute on flat road,', 'then −42 m in 45 s while I was climbing'],
      altNote2: ['BB16S: 22 m bump', 'on the flat finish'],
      cdfLabel: 'Share of descent points, %',
      cdfAria: 'Share of descent points within a given distance of the climb track, per unit. Use arrow keys to read values.',
      within: v => 'Within ' + v + ' m',
      dumbAria: 'Distance over the same road, climbing and descending: BB16S 1,608 m up and 1,727 m down; BB18 1,735 m up and 1,734 m down.',
      climbingCap: 'Climbing',
      descendingCap: 'Descending',
      sharedRoad: 'over the shared road',
      upDown: (u, d) => u + ' up · ' + d + ' down',
      climbing: 'climbing',
      descending: 'descending',
      flatFinish: 'flat finish',
      layerUp: u => u + ' climbing',
      layerDown: u => u + ' descending and finish',
      start: 'Start 13:03',
      top: 'Top 13:20',
      finish: 'Finish 13:35',
      mapAria: 'GPS tracks drawn in metres from the start point, north up.',
    },
    zh: {
      speedLabel: '速度 km/h',
      cadLabel: '踏頻 rpm',
      cadence: '踏頻',
      speedAria: '兩台碼表的速度，下方為踏頻。可用左右方向鍵讀取數值。',
      altLabel: '海拔 m',
      stravaMap: 'Strava 地圖',
      altAria: '兩台碼表整趟記錄的海拔。可用左右方向鍵讀取數值。',
      altNote1: ['BB16S：平路第一分鐘就 +49 m，', '爬坡途中又在 45 秒內 −42 m'],
      altNote2: ['BB16S：22 m 的突起', '在終點前的平路'],
      cdfLabel: '下坡點的比例 %',
      cdfAria: '各台碼表的下坡點落在上坡軌跡某距離內的比例。可用左右方向鍵讀取數值。',
      within: v => v + ' m 以內',
      dumbAria: '同一段路上下坡量到的距離：BB16S 上坡 1,608 m、下坡 1,727 m；BB18 上坡 1,735 m、下坡 1,734 m。',
      climbingCap: '上坡',
      descendingCap: '下坡',
      sharedRoad: '同一段路',
      upDown: (u, d) => '上坡 ' + u + ' · 下坡 ' + d,
      climbing: '上坡',
      descending: '下坡',
      flatFinish: '終點平路',
      layerUp: u => u + ' 上坡',
      layerDown: u => u + ' 下坡與終點段',
      start: '起點 13:03',
      top: '最高點 13:20',
      finish: '終點 13:35',
      mapAria: '以起點為原點、單位為公尺的 GPS 軌跡，上方為北。',
    },
  }[LANG];

  const T0 = 13 * 3600 + 3 * 60 + 14;              // BB16S start, local clock seconds
  const STOPS = [[1025, 1085], [1203, 1260], [1292, 1306], [1381, 1425], [1581, 1607]];
  const C1 = 'var(--bbc-s1)', C2 = 'var(--bbc-s2)', C0 = 'var(--bbc-s0)';
  const NS = 'http://www.w3.org/2000/svg';
  const fmtN = (v, d = 0) => v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    if (attrs) for (const k in attrs) {
      if (k === 'style') Object.assign(e.style, attrs.style);
      else if (k === 'text') e.textContent = attrs.text;
      else e.setAttribute(k, attrs[k]);
    }
    if (parent) parent.appendChild(e);
    return e;
  }
  function hel(tag, cls, text, parent) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }
  function clock(t, sec) {
    const s = Math.round(T0 + t);
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = s % 60;
    return h + ':' + String(m).padStart(2, '0') + (sec ? ':' + String(ss).padStart(2, '0') : '');
  }
  function niceTicks(lo, hi, n) {
    const step0 = (hi - lo) / n, mag = Math.pow(10, Math.floor(Math.log10(step0))), err = step0 / mag;
    const step = (err >= 7.5 ? 10 : err >= 3.5 ? 5 : err >= 1.5 ? 2 : 1) * mag;
    const out = [];
    for (let v = Math.ceil(lo / step - 1e-9) * step; v <= hi + 1e-9; v += step) out.push(+v.toFixed(6));
    return out;
  }
  function prep(data) {   // [[x,y]|null] -> lookup arrays
    const xs = [], ys = [];
    for (const p of data) if (p) { xs.push(p[0]); ys.push(p[1]); }
    return { xs, ys };
  }
  function nearest(s, x, tol) {
    const { xs, ys } = s; let lo = 0, hi = xs.length - 1;
    if (hi < 0) return null;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (xs[mid] <= x) lo = mid; else hi = mid; }
    const i = Math.abs(xs[lo] - x) <= Math.abs(xs[hi] - x) ? lo : hi;
    return Math.abs(xs[i] - x) <= tol ? [xs[i], ys[i]] : null;
  }
  function interp(s, x) {
    const { xs, ys } = s;
    if (!xs.length || x < xs[0]) return null;
    if (x >= xs[xs.length - 1]) return [x, ys[ys.length - 1]];
    let lo = 0, hi = xs.length - 1;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (xs[mid] <= x) lo = mid; else hi = mid; }
    const f = xs[hi] === xs[lo] ? 1 : (x - xs[lo]) / (xs[hi] - xs[lo]);
    return [x, ys[lo] + f * (ys[hi] - ys[lo])];
  }
  function figures(name) { return document.querySelectorAll('.bbc-figure[data-bbc="' + name + '"]'); }
  function pressGroup(buttons, active) { buttons.forEach(b => b.setAttribute('aria-pressed', String(b === active))); }

  /* ---------- line chart (shared x across stacked panels, crosshair tooltip) ---------- */
  function lineChart(host, opts) {
    const state = { x: opts.x.slice(), hover: null };
    for (const p of opts.panels) for (const s of p.series) s._l = prep(s.data);
    const tip = hel('div', 'bbc-tip', null, host); tip.hidden = true;
    let geo = null, svg = null, cross = null;

    function render() {
      host.querySelectorAll('svg').forEach(n => n.remove());
      const W = Math.max(280, host.clientWidth);
      const m = { l: 44, r: 14, t: 6, b: 26 };
      const gap = 14, ptop = 20;
      const H = m.t + opts.panels.reduce((a, p) => a + p.h + ptop, 0) + gap * (opts.panels.length - 1) + m.b;
      svg = el('svg', { viewBox: `0 0 ${W} ${H}`, height: H, tabindex: 0, role: 'img', 'aria-label': opts.aria });
      host.insertBefore(svg, tip);
      const [x0, x1] = state.x;
      const xs = v => m.l + (v - x0) / (x1 - x0) * (W - m.l - m.r);
      const id = 'c' + Math.random().toString(36).slice(2, 8);
      let top = m.t;
      const panels = [];
      for (const [pi, p] of opts.panels.entries()) {
        const pt = top + ptop, pb = pt + p.h;
        let [y0, y1] = p.y || autoY(p, x0, x1);
        const yt = niceTicks(y0, y1, p.h > 120 ? 5 : 3);
        y0 = Math.min(y0, yt[0]); y1 = Math.max(y1, yt[yt.length - 1]);
        const ys = v => pb - (v - y0) / (y1 - y0) * p.h;
        if (opts.bands) for (const [a, b] of opts.bands) {
          if (b < x0 || a > x1) continue;
          const xa = Math.max(xs(a), m.l), xb = Math.min(xs(b), W - m.r);
          el('rect', { x: xa, y: pt, width: Math.max(1, xb - xa), height: p.h, style: { fill: 'var(--bbc-band)' } }, svg);
        }
        for (const v of yt) {
          const y = ys(v);
          el('line', { x1: m.l, x2: W - m.r, y1: y, y2: y, style: { stroke: v === 0 ? 'var(--bbc-axis)' : 'var(--bbc-grid)', strokeWidth: 1 } }, svg);
          el('text', { x: m.l - 8, y: y + 3.5, 'text-anchor': 'end', class: 'bbc-tick', text: p.yFmt ? p.yFmt(v) : fmtN(v) }, svg);
        }
        el('text', { x: m.l, y: pt - 7, class: 'bbc-plabel', text: p.label }, svg);
        const cp = el('clipPath', { id: id + pi }, svg);
        el('rect', { x: m.l, y: pt - 4, width: W - m.l - m.r, height: p.h + 8 }, cp);
        const g = el('g', { 'clip-path': `url(#${id + pi})` }, svg);
        for (const s of p.series) {
          let d = '', pen = false;
          const pad = (x1 - x0) * 0.02;
          for (const q of s.data) {
            if (!q || q[0] < x0 - pad || q[0] > x1 + pad) { pen = false; continue; }
            d += (pen ? 'L' : 'M') + xs(q[0]).toFixed(1) + ' ' + ys(q[1]).toFixed(1);
            pen = true;
          }
          el('path', { d, style: { fill: 'none', stroke: s.color, strokeWidth: s.w || 2, strokeLinejoin: 'round', strokeLinecap: 'round', opacity: s.opacity || 1 } }, g);
        }
        if (p.annotations && W >= 600) for (const a of p.annotations) {
          const tx = xs(a.tx), ty = ys(a.ty);
          for (const [px_, py_] of a.pts) {
            if (px_ < x0 || px_ > x1) continue;
            el('line', { x1: xs(px_), y1: ys(py_), x2: tx + (a.anchor === 'end' ? 4 : -4), y2: ty - 4, style: { stroke: 'var(--bbc-ink-2)', strokeWidth: 1, opacity: 0.6 } }, svg);
            el('circle', { cx: xs(px_), cy: ys(py_), r: 4, style: { fill: a.color, stroke: 'var(--bbc-surface)', strokeWidth: 2 } }, svg);
          }
          el('text', { x: tx, y: ty, 'text-anchor': a.anchor || 'start', class: 'bbc-annot', text: a.text }, svg);
          if (a.sub) el('text', { x: tx, y: ty + 15, 'text-anchor': a.anchor || 'start', class: 'bbc-annot-sub', text: a.sub }, svg);
        }
        panels.push({ p, pt, pb, ys });
        top = pb + gap;
      }
      const lastB = panels[panels.length - 1].pb;
      el('line', { x1: m.l, x2: W - m.r, y1: lastB, y2: lastB, style: { stroke: 'var(--bbc-axis)', strokeWidth: 1 } }, svg);
      const xt = opts.xType === 'time' ? timeTicks(x0, x1, W) : niceTicks(x0, x1, Math.max(3, Math.floor(W / 90)));
      for (const v of xt) {
        el('line', { x1: xs(v), x2: xs(v), y1: lastB, y2: lastB + 4, style: { stroke: 'var(--bbc-axis)' } }, svg);
        el('text', { x: xs(v), y: lastB + 17, 'text-anchor': 'middle', class: 'bbc-tick', text: opts.xType === 'time' ? clock(v) : (opts.xFmt ? opts.xFmt(v) : fmtN(v)) }, svg);
      }
      cross = el('g', { style: { display: 'none' } }, svg);
      el('line', { y1: m.t + ptop, y2: lastB, style: { stroke: 'var(--bbc-ink-2)', strokeWidth: 1, opacity: 0.5 } }, cross);
      const hit = el('rect', { x: m.l, y: m.t, width: W - m.l - m.r, height: lastB - m.t, style: { fill: 'transparent', cursor: 'crosshair' } }, svg);
      geo = { W, m, xs, panels, x0, x1 };
      hit.addEventListener('pointermove', e => {
        const r = svg.getBoundingClientRect();
        const px = (e.clientX - r.left) * (W / r.width);
        showAt(x0 + (px - m.l) / (W - m.l - m.r) * (x1 - x0));
      });
      hit.addEventListener('pointerleave', hide);
      svg.addEventListener('focus', () => showAt(state.hover ?? (x0 + x1) / 2));
      svg.addEventListener('blur', hide);
      svg.addEventListener('keydown', e => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        e.preventDefault();
        const step = (x1 - x0) / 100 * (e.shiftKey ? 10 : 1);
        showAt(Math.min(x1, Math.max(x0, (state.hover ?? (x0 + x1) / 2) + (e.key === 'ArrowRight' ? step : -step))));
      });
    }
    function autoY(p, x0, x1) {
      let lo = Infinity, hi = -Infinity;
      for (const s of p.series) for (const q of s.data) if (q && q[0] >= x0 && q[0] <= x1) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
      if (p.zero) lo = 0;
      const pad = (hi - lo) * 0.06 || 1;
      return [p.zero ? 0 : lo - pad, hi + pad];
    }
    function timeTicks(x0, x1, W) {
      const maxN = Math.max(3, Math.floor(W / 70));
      const step = [60, 120, 300, 600].find(s => (x1 - x0) / s <= maxN) || 600;
      const out = [];
      for (let c = Math.ceil((T0 + x0) / step) * step; c <= T0 + x1; c += step) out.push(c - T0);
      return out;
    }
    function hide() { if (cross) cross.style.display = 'none'; tip.hidden = true; cross?.querySelectorAll('circle').forEach(c => c.remove()); }
    function showAt(x) {
      const { xs, panels, W } = geo;
      state.hover = x;
      const X = xs(x);
      cross.style.display = '';
      cross.querySelector('line').setAttribute('x1', X);
      cross.querySelector('line').setAttribute('x2', X);
      cross.querySelectorAll('circle').forEach(c => c.remove());
      tip.textContent = '';
      hel('div', 'hd', opts.xType === 'time' ? clock(x, true) : (opts.tipX ? opts.tipX(x) : fmtN(x, 1)), tip);
      for (const { p, ys } of panels) for (const s of p.series) {
        const v = opts.interp ? interp(s._l, x) : nearest(s._l, x, opts.tol || 2.5);
        const row = hel('div', 'row', null, tip);
        const k = hel('i', null, null, row); k.style.setProperty('--c', s.color);
        hel('b', null, v ? (s.fmt ? s.fmt(v[1]) : fmtN(v[1], 1)) : '—', row);
        hel('span', null, s.label, row);
        if (v) el('circle', { cx: xs(v[0]), cy: ys(v[1]), r: 4, style: { fill: s.color, stroke: 'var(--bbc-surface)', strokeWidth: 2 } }, cross);
      }
      tip.hidden = false;
      const hr = host.getBoundingClientRect(), sr = svg.getBoundingClientRect();
      const scale = sr.width / W;
      const tw = tip.offsetWidth;
      let left = X * scale + 14;
      if (left + tw > hr.width) left = X * scale - tw - 14;
      tip.style.left = Math.max(0, left) + 'px';
      tip.style.top = (panels[0].pt * scale) + 'px';
    }
    new ResizeObserver(() => { render(); hide(); }).observe(host);
    return { setX(x) { state.x = x.slice(); state.hover = null; render(); hide(); } };
  }

  /* ---------- speed + cadence ---------- */
  figures('speed').forEach(fig => {
    const chart = lineChart(fig.querySelector('.bbc-chart'), {
      x: [150, 450], xType: 'time', bands: STOPS, tol: 1.6,
      aria: STR.speedAria,
      panels: [
        { label: STR.speedLabel, h: 230, zero: true, series: [
          { label: 'BB16S', color: C1, data: D.speed.bb16s, fmt: v => fmtN(v, 1) + ' km/h' },
          { label: 'BB18', color: C2, data: D.speed.bb18, fmt: v => fmtN(v, 1) + ' km/h' },
        ] },
        { label: STR.cadLabel, h: 80, y: [0, 120], series: [{ label: STR.cadence, color: C0, data: D.cad, w: 1.5, fmt: v => fmtN(v) + ' rpm' }] },
      ],
    });
    const RANGES = { climb: [150, 450], desc: [1420, 1700], all: [-4, 1896] };
    const buttons = fig.querySelectorAll('[data-range]');
    buttons.forEach(b => b.addEventListener('click', () => {
      pressGroup(buttons, b);
      chart.setX(RANGES[b.dataset.range]);
    }));
  });

  /* ---------- altitude ---------- */
  figures('alt').forEach(fig => {
    lineChart(fig.querySelector('.bbc-chart'), {
      x: [-4, 1896], xType: 'time', bands: STOPS, tol: 1.6,
      aria: STR.altAria,
      panels: [{
        label: STR.altLabel, h: 280, y: [0, 240],
        series: [
          { label: STR.stravaMap, color: C0, data: D.alt.map, w: 1.5, fmt: v => fmtN(v) + ' m' },
          { label: 'BB16S', color: C1, data: D.alt.bb16s, fmt: v => fmtN(v) + ' m' },
          { label: 'BB18', color: C2, data: D.alt.bb18, fmt: v => fmtN(v) + ' m' },
        ],
        annotations: [
          { pts: [[60, 65], [295, 67]], tx: 130, ty: 228, color: C1, text: STR.altNote1[0], sub: STR.altNote1[1] },
          { pts: [[1780, 44.6]], tx: 1885, ty: 128, anchor: 'end', color: C1, text: STR.altNote2[0], sub: STR.altNote2[1] },
        ],
      }],
    });
  });

  /* ---------- CDF ---------- */
  figures('cdf').forEach(fig => {
    lineChart(fig.querySelector('.bbc-chart'), {
      x: [0, 40], interp: true, xFmt: v => v + ' m', tipX: v => STR.within(fmtN(v, 1)),
      aria: STR.cdfAria,
      panels: [{
        label: STR.cdfLabel, h: 220, y: [0, 100],
        series: [
          { label: 'BB16S', color: C1, data: D.cdf.bb16s, fmt: v => fmtN(v) + '%' },
          { label: 'BB18', color: C2, data: D.cdf.bb18, fmt: v => fmtN(v) + '%' },
        ],
      }],
    });
  });

  /* ---------- dumbbell: same road, up vs down ---------- */
  figures('dumbbell').forEach(fig => {
    const host = fig.querySelector('.bbc-chart');
    const rows = [
      { label: 'BB16S', color: C1, up: 1607.8, down: 1727.1 },
      { label: 'BB18', color: C2, up: 1735.0, down: 1734.0 },
    ];
    const tip = hel('div', 'bbc-tip', null, host); tip.hidden = true;
    function render() {
      host.querySelectorAll('svg').forEach(n => n.remove());
      const W = Math.max(280, host.clientWidth), m = { l: 58, r: 64, t: 14, b: 28 }, rowH = 58;
      const H = m.t + rows.length * rowH + m.b;
      const x0 = 1580, x1 = 1760;
      const xs = v => m.l + (v - x0) / (x1 - x0) * (W - m.l - m.r);
      const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, height: H, role: 'img', 'aria-label': STR.dumbAria });
      host.insertBefore(svg, tip);
      const ticks = niceTicks(x0, x1, Math.max(2, Math.floor((W - m.l - m.r) / 70)));
      const base = m.t + rows.length * rowH;
      for (const v of ticks) {
        el('line', { x1: xs(v), x2: xs(v), y1: m.t, y2: base, style: { stroke: 'var(--bbc-grid)' } }, svg);
        el('text', { x: xs(v), y: base + 17, 'text-anchor': 'middle', class: 'bbc-tick', text: fmtN(v) + ' m' }, svg);
      }
      rows.forEach((r, i) => {
        const y = m.t + i * rowH + rowH / 2 + 6;
        el('text', { x: 0, y: y + 4, class: 'bbc-plabel', text: r.label, style: { fontSize: '13px' } }, svg);
        el('line', { x1: xs(r.up), x2: xs(r.down), y1: y, y2: y, style: { stroke: r.color, strokeWidth: 2, opacity: 0.55 } }, svg);
        const pct = (r.up / r.down - 1) * 100;
        el('text', { x: W - 4, y: y + 4, 'text-anchor': 'end', class: 'bbc-tick', style: { fill: 'var(--bbc-ink)', fontWeight: 600, fontSize: '12.5px' }, text: (pct >= 0 ? '+' : '−') + fmtN(Math.abs(pct), 1) + '%' }, svg);
        const close = Math.abs(xs(r.up) - xs(r.down)) < 70;
        const pts = [[STR.climbingCap, r.up, true], [STR.descendingCap, r.down, false]];
        for (const [name, v, hollow] of pts) {
          const c = el('circle', { cx: xs(v), cy: y, r: 6, tabindex: 0, style: { fill: hollow ? 'var(--bbc-surface)' : r.color, stroke: r.color, strokeWidth: 2.5, cursor: 'default' } }, svg);
          const show = () => {
            tip.textContent = '';
            hel('div', 'hd', r.label + ' · ' + (LANG === 'en' ? name.toLowerCase() : name), tip);
            const row = hel('div', 'row', null, tip); const k = hel('i', null, null, row); k.style.setProperty('--c', r.color);
            hel('b', null, fmtN(v) + ' m', row); hel('span', null, STR.sharedRoad, row);
            tip.hidden = false;
            const sc = svg.getBoundingClientRect().width / W;
            let left = xs(v) * sc + 12; if (left + tip.offsetWidth > host.clientWidth) left = xs(v) * sc - tip.offsetWidth - 12;
            tip.style.left = left + 'px'; tip.style.top = (y * sc - 50) + 'px';
          };
          c.addEventListener('pointerenter', show); c.addEventListener('focus', show);
          c.addEventListener('pointerleave', () => { tip.hidden = true; }); c.addEventListener('blur', () => { tip.hidden = true; });
          if (!close) el('text', { x: xs(v), y: y - 14, 'text-anchor': 'middle', class: 'bbc-tick', style: { fill: 'var(--bbc-ink-2)' }, text: fmtN(v) + ' m' }, svg);
        }
        if (close) el('text', { x: xs((r.up + r.down) / 2), y: y - 14, 'text-anchor': 'middle', class: 'bbc-tick', style: { fill: 'var(--bbc-ink-2)' }, text: STR.upDown(fmtN(r.up), fmtN(r.down)) }, svg);
      });
    }
    new ResizeObserver(render).observe(host);
  });

  /* ---------- track map ---------- */
  figures('map').forEach(fig => {
    const host = fig.querySelector('.bbc-chart'), legend = fig.querySelector('.bbc-map-legend');
    const tip = hel('div', 'bbc-tip', null, host); tip.hidden = true;
    const VIEWS = { whole: null, lower: [-135, 75, -245, 35], middle: [25, 180, -735, -365], top: [-210, -10, -1005, -700] };
    const TOP = D.t_top, DESC = D.t_desc;
    const st = { mode: 'both', view: 'whole' };
    const all = [...D.track.bb16s, ...D.track.bb18];
    const ext = all.reduce((e, p) => [Math.min(e[0], p[0]), Math.max(e[1], p[0]), Math.min(e[2], p[1]), Math.max(e[3], p[1])], [1e9, -1e9, 1e9, -1e9]);
    function layers() {
      const a = D.track.bb16s, b = D.track.bb18;
      if (st.mode === 'both') return [
        { label: 'BB16S', color: C1, pts: a, unit: 'BB16S' },
        { label: 'BB18', color: C2, pts: b, unit: 'BB18' }];
      const src = st.mode === 'up16' ? a : b, unit = st.mode === 'up16' ? 'BB16S' : 'BB18';
      const col = st.mode === 'up16' ? C1 : C2;
      return [
        { label: STR.layerUp(unit), color: C0, pts: src.filter(p => p[2] <= TOP), unit },
        { label: STR.layerDown(unit), color: col, pts: src.filter(p => p[2] >= DESC), unit }];
    }
    let hits = [];
    function render() {
      host.querySelectorAll('svg').forEach(n => n.remove());
      const L = layers();
      legend.textContent = '';
      for (const l of L) { const k = hel('span', 'bbc-key', null, legend); const i = hel('i', null, null, k); i.style.setProperty('--c', l.color); k.appendChild(document.createTextNode(l.label)); }
      const W = Math.max(280, host.clientWidth);
      const v = VIEWS[st.view] || [ext[0] - 30, ext[1] + 30, ext[2] - 30, ext[3] + 30];
      const Hmax = st.view === 'whole' ? 560 : 460, pad = 8;
      const sc = Math.min((W - 2 * pad) / (v[1] - v[0]), (Hmax - 2 * pad) / (v[3] - v[2]));
      const H = (v[3] - v[2]) * sc + 2 * pad;
      const ox = (W - (v[1] - v[0]) * sc) / 2;
      const px = x => ox + (x - v[0]) * sc, py = y => pad + (v[3] - y) * sc;
      const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, height: H, role: 'img', 'aria-label': STR.mapAria });
      host.insertBefore(svg, tip);
      const id = 'm' + Math.random().toString(36).slice(2, 8);
      const cp = el('clipPath', { id }, svg); el('rect', { x: px(v[0]), y: py(v[3]), width: (v[1] - v[0]) * sc, height: (v[3] - v[2]) * sc }, cp);
      el('rect', { x: px(v[0]), y: py(v[3]), width: (v[1] - v[0]) * sc, height: (v[3] - v[2]) * sc, rx: 6, style: { fill: 'var(--bbc-bg)' } }, svg);
      const gstep = st.view === 'whole' ? 100 : 50;
      const gg = el('g', { 'clip-path': `url(#${id})` }, svg);
      for (let x = Math.ceil(v[0] / gstep) * gstep; x <= v[1]; x += gstep) el('line', { x1: px(x), x2: px(x), y1: py(v[3]), y2: py(v[2]), style: { stroke: 'var(--bbc-grid)' } }, gg);
      for (let y = Math.ceil(v[2] / gstep) * gstep; y <= v[3]; y += gstep) el('line', { x1: px(v[0]), x2: px(v[1]), y1: py(y), y2: py(y), style: { stroke: 'var(--bbc-grid)' } }, gg);
      const g = el('g', { 'clip-path': `url(#${id})` }, svg);
      hits = [];
      const zoomed = st.view !== 'whole';
      for (const l of L) {
        let d = '', first = true;
        for (const p of l.pts) {
          d += (first ? 'M' : 'L') + px(p[0]).toFixed(1) + ' ' + py(p[1]).toFixed(1);
          first = false;
        }
        el('path', { d, style: { fill: 'none', stroke: l.color, strokeWidth: 2, strokeLinejoin: 'round', strokeLinecap: 'round', opacity: 0.9 } }, g);
        for (const p of l.pts) {
          const X = px(p[0]), Y = py(p[1]);
          if (p[0] < v[0] || p[0] > v[1] || p[1] < v[2] || p[1] > v[3]) continue;
          if (zoomed) el('circle', { cx: X, cy: Y, r: 2.6, style: { fill: l.color, stroke: 'var(--bbc-bg)', strokeWidth: 1 } }, g);
          hits.push([X, Y, l, p[2]]);
        }
      }
      if (!zoomed) {
        const s = D.track.bb16s[0], f = D.track.bb16s[D.track.bb16s.length - 1];
        const topP = D.track.bb16s.reduce((best, p) => Math.abs(p[2] - TOP) < Math.abs(best[2] - TOP) ? p : best);
        for (const [p, txt, dx, anchor] of [[s, STR.start, 12, 'start'], [topP, STR.top, 12, 'start'], [f, STR.finish, -12, 'end']]) {
          el('circle', { cx: px(p[0]), cy: py(p[1]), r: 5, style: { fill: 'var(--bbc-surface)', stroke: 'var(--bbc-ink)', strokeWidth: 2 } }, svg);
          el('text', { x: px(p[0]) + dx, y: py(p[1]) + 4, 'text-anchor': anchor, class: 'bbc-annot', text: txt }, svg);
        }
      }
      // scale bar + north arrow, kept in an empty corner of each view
      const sbm = [10, 20, 50, 100, 200].find(mm => mm * sc >= 60) || 200;
      const br = st.view === 'top';
      const bx = br ? px(v[1]) - 12 - sbm * sc : px(v[0]) + 12, by = br ? py(v[2]) - 14 : py(v[3]) + 28;
      el('line', { x1: bx, x2: bx + sbm * sc, y1: by, y2: by, style: { stroke: 'var(--bbc-ink)', strokeWidth: 2 } }, svg);
      for (const xx of [bx, bx + sbm * sc]) el('line', { x1: xx, x2: xx, y1: by - 4, y2: by + 1, style: { stroke: 'var(--bbc-ink)', strokeWidth: 2 } }, svg);
      el('text', { x: bx, y: by - 8, class: 'bbc-annot-sub', text: sbm + ' m' }, svg);
      el('text', { x: br ? px(v[1]) - 12 : bx, y: br ? by - 26 : by + 22, 'text-anchor': br ? 'end' : 'start', class: 'bbc-annot', text: 'N ↑' }, svg);
      const ring = el('circle', { r: 6, style: { fill: 'none', stroke: 'var(--bbc-ink)', strokeWidth: 2, display: 'none' } }, svg);
      svg.addEventListener('pointermove', e => {
        const r = svg.getBoundingClientRect(), k = W / r.width;
        const mx = (e.clientX - r.left) * k, my = (e.clientY - r.top) * k;
        let best = null, bd = 22 * 22;
        for (const h of hits) { const dd = (h[0] - mx) ** 2 + (h[1] - my) ** 2; if (dd < bd) { bd = dd; best = h; } }
        if (!best) { ring.style.display = 'none'; tip.hidden = true; return; }
        ring.setAttribute('cx', best[0]); ring.setAttribute('cy', best[1]); ring.style.display = '';
        tip.textContent = '';
        hel('div', 'hd', clock(best[3], true), tip);
        const row = hel('div', 'row', null, tip); const kk = hel('i', null, null, row); kk.style.setProperty('--c', best[2].color);
        hel('b', null, best[2].unit, row);
        hel('span', null, best[3] <= TOP ? STR.climbing : best[3] < 1690 ? STR.descending : STR.flatFinish, row);
        tip.hidden = false;
        const s2 = r.width / W;
        let left = best[0] * s2 + 14; if (left + tip.offsetWidth > host.clientWidth) left = best[0] * s2 - tip.offsetWidth - 14;
        tip.style.left = left + 'px'; tip.style.top = Math.max(0, best[1] * s2 - 24) + 'px';
      });
      svg.addEventListener('pointerleave', () => { ring.style.display = 'none'; tip.hidden = true; });
    }
    const modeButtons = fig.querySelectorAll('[data-mode]'), viewButtons = fig.querySelectorAll('[data-view]');
    modeButtons.forEach(b => b.addEventListener('click', () => { st.mode = b.dataset.mode; pressGroup(modeButtons, b); render(); }));
    viewButtons.forEach(b => b.addEventListener('click', () => { st.view = b.dataset.view; pressGroup(viewButtons, b); render(); }));
    new ResizeObserver(render).observe(host);
  });
})();
