const { chromium } = require('playwright');
const fs = require('fs');
const dir = __dirname;
const out = '/home/user/oudhloft/beldia-logo';
const W = 1400, H = 1540;

// one curved olive sprig from (sx,sy), direction dir (+1 right, -1 left)
function sprig(sx, sy, d, ink, bg) {
  const P0 = [sx, sy], P1 = [sx + d * 150, sy - 75], P2 = [sx + d * 300, sy - 70];
  const q = t => [(1 - t) ** 2 * P0[0] + 2 * (1 - t) * t * P1[0] + t * t * P2[0], (1 - t) ** 2 * P0[1] + 2 * (1 - t) * t * P1[1] + t * t * P2[1]];
  const ang = t => { const dx = 2 * (1 - t) * (P1[0] - P0[0]) + 2 * t * (P2[0] - P1[0]); const dy = 2 * (1 - t) * (P1[1] - P0[1]) + 2 * t * (P2[1] - P1[1]); return Math.atan2(dy, dx) * 180 / Math.PI; };
  const leaf = (x, y, a, len) => {
    const w = len * 0.11;
    return `<g transform="translate(${x},${y}) rotate(${a})">
      <path d="M0,0 C${len * 0.28},${-w * 1.5} ${len * 0.72},${-w * 1.2} ${len},${-w * 0.25} C${len * 0.7},${w * 0.7} ${len * 0.3},${w * 0.9} 0,0 Z" fill="${ink}"/>
      <path d="M${len * 0.06},${-w * 0.1} C${len * 0.4},${-w * 0.55} ${len * 0.7},${-w * 0.5} ${len * 0.92},${-w * 0.28}" stroke="${bg}" stroke-opacity="0.55" stroke-width="2.2" fill="none"/></g>`;
  };
  let s = `<path d="M${P0} Q${P1} ${P2}" stroke="${ink}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  const pairs = [[0.14, 96], [0.36, 90], [0.58, 80], [0.8, 66]];
  for (const [t, len] of pairs) {
    const [x, y] = q(t), a = ang(t);
    s += leaf(x, y, a - 40 * d, len) + leaf(x, y, a + 40 * d, len * 0.95);
  }
  const [tx, ty] = q(1); s += leaf(tx, ty, ang(1), 58);
  for (const [t, side] of [[0.25, 1], [0.69, 1]]) {
    const [x, y] = q(t), a = (ang(t) + 90 * side * d) * Math.PI / 180;
    const ox = x + Math.cos(a) * 34, oy = y + Math.sin(a) * 34;
    s += `<path d="M${x},${y} Q${x + Math.cos(a) * 18 + 6},${y + Math.sin(a) * 18} ${ox},${oy}" stroke="${ink}" stroke-width="4" fill="none"/>
      <ellipse cx="${ox}" cy="${oy + 20}" rx="17" ry="23" fill="url(#olijf)"/>
      <ellipse cx="${ox - 6}" cy="${oy + 12}" rx="5" ry="8" fill="#ffffff" fill-opacity="0.35"/>`;
  }
  return s;
}

function star(cx, cy, r, ink) {
  const sq = rot => `<rect x="${cx - r}" y="${cy - r}" width="${2 * r}" height="${2 * r}" transform="rotate(${rot} ${cx} ${cy})" fill="${ink}"/>`;
  return sq(0) + sq(45);
}

function svg(v, bgcol) {
  const ink = v === 'zwart' ? '#141414' : 'url(#g)';
  const bg = bgcol;
  const x0 = 230, x1 = 1170, cx = 700, ys = 720, ya = 170, yb = 1390;
  const arch = (o) => `M${x0 + o},${yb - o} L${x0 + o},${ys} C${x0 + o},${ys - 330} ${cx - 170},${ya + o + 60} ${cx},${ya + o} C${cx + 170},${ya + o + 60} ${x1 - o},${ys - 330} ${x1 - o},${ys} L${x1 - o},${yb - o} Z`;
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="250" y1="150" x2="1150" y2="1550">
    <stop offset="0" stop-color="#b8902f"/><stop offset="0.4" stop-color="#f1d77e"/>
    <stop offset="0.65" stop-color="#d4ab4c"/><stop offset="1" stop-color="#a98128"/></linearGradient><radialGradient id="olijf" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#8a9a45"/><stop offset="0.6" stop-color="#4f5f22"/><stop offset="1" stop-color="#2f3a12"/></radialGradient></defs>
  <path d="${arch(0)}" fill="none" stroke="${ink}" stroke-width="9"/>
  <path d="${arch(24)}" fill="none" stroke="${ink}" stroke-width="3"/>
  ${star(cx, 330, 26, ink)}
  ${sprig(cx - 14, 560, -1, ink, bg)}
  ${sprig(cx + 14, 560, 1, ink, bg)}
  <text x="${cx}" y="930" text-anchor="middle" font-family="Cookie" font-size="330" fill="${ink}">Beldia</text>
  <line x1="${cx - 260}" y1="1040" x2="${cx - 50}" y2="1040" stroke="${ink}" stroke-width="4"/>
  ${star(cx, 1040, 13, ink)}
  <line x1="${cx + 50}" y1="1040" x2="${cx + 260}" y2="1040" stroke="${ink}" stroke-width="4"/>
  <text x="${cx}" y="1160" text-anchor="middle" font-family="Corm" font-weight="600" font-size="64" letter-spacing="16" fill="${ink}">OLIJFOLIE</text>
  <text x="${cx}" y="1240" text-anchor="middle" font-family="Corm" font-weight="600" font-size="40" letter-spacing="12" fill="${ink}">UIT MAROKKO</text>
</svg>`;
}

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
  const css = `@font-face{font-family:Cookie;src:url(file://${dir}/cookie.woff)}
    @font-face{font-family:Corm;font-weight:600;src:url(file://${dir}/corm.woff)}
    html,body{margin:0}`;
  const jobs = [['goud', '#121412', 'goud-op-zwart', true], ['zwart', '#ffffff', 'zwart-wit', true], ['goud', '#ffffff', 'goud-wit', true]];
  for (const [v, bgc, name] of jobs) {
    fs.writeFileSync(`${dir}/b.html`, `<html><head><style>${css} body{background:${bgc}}</style></head><body>${svg(v, bgc)}</body></html>`);
    await p.goto(`file://${dir}/b.html`); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: `${out}/beldia-boog-${name}.png` });
  }
  for (const [v, bgc] of [['goud', '#121412'], ['zwart', '#ffffff']]) {
    fs.writeFileSync(`${dir}/b.html`, `<html><head><style>${css} body{background:transparent}</style></head><body>${svg(v, bgc)}</body></html>`);
    await p.goto(`file://${dir}/b.html`); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: `${out}/beldia-boog-${v}-transparant.png`, omitBackground: true });
    await p.pdf({ path: `${out}/beldia-boog-${v}.pdf`, width: `${W}px`, height: `${H}px`, pageRanges: '1' });
  }
  await b.close();
})();
