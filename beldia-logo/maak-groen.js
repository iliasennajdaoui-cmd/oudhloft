const { chromium } = require('playwright');
const fs = require('fs');
const dir = __dirname;
const out = '/home/user/oudhloft/beldia-logo';
const W = 1600, H = 1250;

// slender olive leaf, base at origin pointing along +x
const leaf = (x, y, a, len, grad = 'url(#leaf)') => {
  const w = len * 0.17;
  return `<g transform="translate(${x},${y}) rotate(${a})">
    <path d="M0,0 C${len * 0.25},${-w * 1.35} ${len * 0.7},${-w * 1.15} ${len},${-w * 0.1} C${len * 0.7},${w * 0.95} ${len * 0.28},${w * 1.05} 0,0 Z" fill="${grad}"/>
    <path d="M${len * 0.04},0 C${len * 0.35},${-w * 0.2} ${len * 0.7},${-w * 0.2} ${len * 0.95},${-w * 0.1}" stroke="#d9f2b0" stroke-opacity="0.75" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  </g>`;
};
const olive = (x, y, a) => `<g transform="translate(${x},${y}) rotate(${a})">
  <path d="M0,0 Q4,14 0,26" stroke="#2f4a12" stroke-width="5" fill="none"/>
  <ellipse cx="0" cy="52" rx="22" ry="30" fill="url(#olive)"/>
  <ellipse cx="-7" cy="40" rx="6" ry="10" fill="#fff" fill-opacity="0.35"/></g>`;


function moroccoStar(cx, cy, R) {
  const P = [...Array(5)].map((_, k) => { const t = (-90 + 72 * k) * Math.PI / 180; return [cx + R * Math.cos(t), cy + R * Math.sin(t)]; });
  const order = [0, 2, 4, 1, 3];
  const segs = order.map((v, i) => [P[v], P[order[(i + 1) % 5]]]);
  const inter = (a, b) => { const [p, p2] = a, [q, q2] = b; const r = [p2[0]-p[0], p2[1]-p[1]], s = [q2[0]-q[0], q2[1]-q[1]];
    const d = r[0]*s[1]-r[1]*s[0]; if (Math.abs(d) < 1e-9) return null;
    const t = ((q[0]-p[0])*s[1]-(q[1]-p[1])*s[0])/d, u = ((q[0]-p[0])*r[1]-(q[1]-p[1])*r[0])/d;
    return (t > 0.01 && t < 0.99 && u > 0.01 && u < 0.99) ? t : null; };
  const band = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#102a1c" stroke-width="30" stroke-linecap="butt"/>
    <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#2f9a3c" stroke-width="16" stroke-linecap="round"/>`;
  let base = '', over = '';
  segs.forEach(([p, q]) => base += `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="#2f9a3c" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>`);
  segs.forEach((sg, i) => {
    const ts = segs.map((o, j) => j === i ? null : inter(sg, o)).filter(t => t !== null).sort((x, y) => x - y);
    const t = ts[0]; if (t === undefined) return;
    const L = Math.hypot(sg[1][0]-sg[0][0], sg[1][1]-sg[0][1]); const d = 34 / L;
    const f = tt => [sg[0][0] + (sg[1][0]-sg[0][0]) * tt, sg[0][1] + (sg[1][1]-sg[0][1]) * tt];
    const A = f(t - d), B = f(t + d); over += band(A[0], A[1], B[0], B[1]);
  });
  return `<g opacity="0.28">${base}${over}</g>`;
}

function svg() {
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<defs>
  <linearGradient id="leaf" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#9ad14b"/><stop offset="0.55" stop-color="#3f9a2c"/><stop offset="1" stop-color="#1f6a1e"/></linearGradient>
  <radialGradient id="olive" cx="0.35" cy="0.3" r="0.85">
    <stop offset="0" stop-color="#8fa84a"/><stop offset="0.6" stop-color="#4c6420"/><stop offset="1" stop-color="#2a3a10"/></radialGradient>
  <radialGradient id="oval" cx="0.45" cy="0.4" r="0.75">
    <stop offset="0" stop-color="#173826"/><stop offset="1" stop-color="#0a1c13"/></radialGradient>
  <linearGradient id="gold" gradientUnits="userSpaceOnUse" x1="250" y1="250" x2="1350" y2="1000">
    <stop offset="0" stop-color="#b8902f"/><stop offset="0.4" stop-color="#f3dc8c"/><stop offset="0.7" stop-color="#d4ab4c"/><stop offset="1" stop-color="#a98128"/></linearGradient>
  <linearGradient id="swoosh" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#2e8b2a" stop-opacity="0"/><stop offset="0.4" stop-color="#2e8b2a"/><stop offset="1" stop-color="#7cc443"/></linearGradient>
  <filter id="blur" x="-20%" y="-20%" width="140%" height="150%"><feGaussianBlur stdDeviation="16"/></filter>
  <filter id="glow" x="-20%" y="-20%" width="140%" height="150%">
    <feGaussianBlur in="SourceAlpha" stdDeviation="14"/><feOffset dy="16"/>
    <feFlood flood-color="#3fae3a" flood-opacity="0.45"/><feComposite operator="in" in2="SourceGraphic"/>
    <feComposite operator="out" in2="SourceAlpha" result="sh"/>
    <feMerge><feMergeNode in="sh"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
</defs>
<g transform="rotate(-9 800 640)">
  <!-- green swoosh above top-right -->
  <path d="M578,274 A650 390 0 0 1 1411,507" stroke="url(#swoosh)" stroke-width="14" fill="none" stroke-linecap="round"/>
  <!-- white rim with green glow -->
  <ellipse cx="800" cy="668" rx="600" ry="340" fill="#4cb944" opacity="0.55" filter="url(#blur)"/>
  <ellipse cx="800" cy="640" rx="610" ry="350" fill="#ffffff"/>
  <ellipse cx="800" cy="640" rx="610" ry="350" fill="none" stroke="#e8efe6" stroke-width="2"/>
  <!-- gold ring -->
  <ellipse cx="800" cy="640" rx="566" ry="310" fill="none" stroke="url(#gold)" stroke-width="9"/>
  <!-- dark oval -->
  <ellipse cx="800" cy="640" rx="552" ry="296" fill="url(#oval)"/>
  <!-- stitch -->
  <!-- Moroccan star (interlaced pentagram) -->
  ${moroccoStar(905, 600, 190)}
  <!-- name -->
  <text x="790" y="700" text-anchor="middle" font-family="Cookie" font-size="330" fill="#ffffff">Beldia</text>
  <text x="845" y="800" text-anchor="middle" font-family="Cookie" font-size="72" fill="url(#gold)">Natural products from Morocco</text>
</g>
<!-- top-left olive sprig -->
<g transform="translate(130,140)">
  <path d="M330,420 C300,360 270,320 220,290" stroke="#2f4a12" stroke-width="8" fill="none" stroke-linecap="round"/>
  ${leaf(318, 398, -150, 210)}
  ${leaf(300, 360, -100, 230)}
  ${leaf(262, 322, -175, 175)}
  ${leaf(240, 305, -128, 160)}
  ${olive(290, 345, 25)}
</g>
<!-- bottom-right olive sprig -->
<g transform="translate(-60,-20)">
  <path d="M1250,860 C1290,900 1320,950 1350,1010" stroke="#2f4a12" stroke-width="8" fill="none" stroke-linecap="round"/>
  ${leaf(1268, 880, 75, 210)}
  ${leaf(1290, 900, 20, 200)}
  ${leaf(1325, 955, 50, 150)}
  ${olive(1300, 915, -10)}
</g>
</svg>`;
}

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
  const css = `@font-face{font-family:Cookie;src:url(file://${dir}/cookie.woff)} html,body{margin:0}`;
  fs.writeFileSync(`${dir}/g.html`, `<html><head><style>${css}</style></head><body>${svg()}</body></html>`);
  await p.goto(`file://${dir}/g.html`); await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: `${out}/beldia-groen-transparant.png`, omitBackground: true });
  await p.evaluate(() => document.body.style.background = '#ffffff');
  await p.screenshot({ path: `${out}/beldia-groen-wit.png` });
  await p.pdf({ path: `${out}/beldia-groen.pdf`, width: `${W}px`, height: `${H}px`, pageRanges: '1' });
  await b.close();
})();
