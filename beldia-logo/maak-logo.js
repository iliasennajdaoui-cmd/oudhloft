const { chromium } = require('playwright');
const fs = require('fs');
const dir = __dirname;
const out = '/home/user/oudhloft/beldia-logo';
fs.mkdirSync(out, { recursive: true });

const leaf = (x, y, rot, s, fill, vein) => `
  <g transform="translate(${x},${y}) rotate(${rot}) scale(${s})">
    <path d="M0,0 C55,-48 175,-52 250,0 C175,52 55,48 0,0 Z" fill="${fill}"/>
    <path d="M8,0 C80,-6 170,-6 238,0" stroke="${vein}" stroke-width="5" fill="none" stroke-linecap="round"/>
  </g>`;

function branch(cx, cy, color) {
  const P0=[cx-215, cy+14], P1=[cx, cy-26], P2=[cx+215, cy+6];
  const q=(t)=>[ (1-t)**2*P0[0]+2*(1-t)*t*P1[0]+t*t*P2[0], (1-t)**2*P0[1]+2*(1-t)*t*P1[1]+t*t*P2[1] ];
  const ang=(t)=>{const dx=2*(1-t)*(P1[0]-P0[0])+2*t*(P2[0]-P1[0]); const dy=2*(1-t)*(P1[1]-P0[1])+2*t*(P2[1]-P1[1]); return Math.atan2(dy,dx)*180/Math.PI;};
  const lf=(t,side,len)=>{const [x,y]=q(t); const a=ang(t)+side*32; const w=len*0.085;
    return `<g transform="translate(${x},${y}) rotate(${a})"><path d="M0,0 C${len*0.25},${-w} ${len*0.7},${-w} ${len},0 C${len*0.7},${w} ${len*0.25},${w} 0,0 Z" fill="${color}"/></g>`;};
  let s=`<path d="M${P0} Q${P1} ${P2}" stroke="${color}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  const leaves=[[0.06,-1,70],[0.14,1,82],[0.23,-1,92],[0.33,1,96],[0.44,-1,98],[0.56,1,96],[0.67,-1,92],[0.77,1,84],[0.87,-1,74],[0.95,1,60]];
  for(const [t,sd,l] of leaves) s+=lf(t,sd,l);
  // tip leaf
  const [tx,ty]=q(1); s+=`<g transform="translate(${tx},${ty}) rotate(${ang(1)})"><path d="M0,0 C12,-9 34,-9 52,0 C34,9 12,9 0,0 Z" fill="${color}"/></g>`;
  // olives
  for(const [t,sd] of [[0.30,-1],[0.52,1],[0.74,-1]]){const [x,y]=q(t); const a=ang(t)+sd*90; const r=a*Math.PI/180; const ox=x+Math.cos(r)*20, oy=y+Math.sin(r)*20;
    s+=`<line x1="${x}" y1="${y}" x2="${ox}" y2="${oy}" stroke="${color}" stroke-width="4"/><ellipse cx="${ox+Math.cos(r)*14}" cy="${oy+Math.sin(r)*14}" rx="13" ry="18" transform="rotate(${a-90} ${ox+Math.cos(r)*14} ${oy+Math.sin(r)*14})" fill="${color}"/>`;}
  return s;
}

function svg(v) {
  const gold = v === 'goud';
  const ovalFill = gold ? 'url(#gold)' : '#121412';
  const ink = gold ? '#141414' : 'url(#goldText)';
  const ring = gold ? '#141414' : 'url(#goldText)';
  const leafFill = gold ? '#141414' : 'url(#goldText)';
  const vein = gold ? '#c9a043' : '#121412';
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1200" width="1600" height="1200">
  <defs>
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#b38a2e"/><stop offset="0.28" stop-color="#f1d77e"/>
      <stop offset="0.5" stop-color="#cfa547"/><stop offset="0.72" stop-color="#ecd07a"/>
      <stop offset="1" stop-color="#a98128"/>
    </linearGradient>
    <linearGradient id="goldText" gradientUnits="userSpaceOnUse" x1="250" y1="250" x2="1350" y2="950">
      <stop offset="0" stop-color="#c79c3e"/><stop offset="0.45" stop-color="#f3dc8c"/>
      <stop offset="1" stop-color="#b8902f"/>
    </linearGradient>
    <filter id="brush" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.0015 0.9" numOctaves="2" seed="4" result="n"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.22 0" result="w"/>
      <feComposite in="w" in2="SourceGraphic" operator="in" result="wi"/>
      <feBlend in="SourceGraphic" in2="wi" mode="soft-light"/>
    </filter>
  </defs>
  <g>
    <ellipse cx="800" cy="610" rx="585" ry="355" fill="${ovalFill}" ${gold ? 'filter="url(#brush)"' : ''}/>
    <ellipse cx="800" cy="610" rx="585" ry="355" fill="none" stroke="${ring}" stroke-width="14"/>
    <ellipse cx="800" cy="610" rx="550" ry="322" fill="none" stroke="${ring}" stroke-width="4"/>
  </g>
  ${leaf(395, 360, -150, 0.95, leafFill, vein)}
  ${leaf(410, 350, -112, 0.75, leafFill, vein)}
  ${leaf(1205, 860, 30, 0.95, leafFill, vein)}
  ${leaf(1190, 870, 68, 0.75, leafFill, vein)}
  <g>
    ${branch(800, 392, ink)}
    <text x="800" y="680" text-anchor="middle" font-family="Cookie" font-size="330" fill="${ink}">Beldia</text>
    <line x1="590" y1="745" x2="1010" y2="745" stroke="${ink}" stroke-width="6"/>
    <text x="800" y="820" text-anchor="middle" font-family="Corm" font-weight="600" font-size="50" letter-spacing="6" fill="${ink}">OLIJFOLIE · UIT MAROKKO</text>
  </g>
</svg>`;
}

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1600, height: 1200 }, deviceScaleFactor: 2 });
  for (const v of ['goud', 'zwart']) {
    const s = svg(v);
    const html = `<html><head><style>
      @font-face{font-family:Cookie;src:url(file://${dir}/cookie.woff)}
      @font-face{font-family:Corm;font-weight:600;src:url(file://${dir}/corm.woff)}
      html,body{margin:0;background:transparent}</style></head><body>${s}</body></html>`;
    fs.writeFileSync(`${dir}/${v}.html`, html);
    await p.goto(`file://${dir}/${v}.html`);
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: `${out}/beldia-logo-${v}-transparant.png`, omitBackground: true });
    await p.evaluate(() => document.body.style.background = '#ffffff');
    await p.screenshot({ path: `${out}/beldia-logo-${v}-wit.png` });
    await p.pdf({ path: `${out}/beldia-logo-${v}.pdf`, width: '1600px', height: '1200px', printBackground: false, pageRanges: '1' });
  }
  await b.close();
})();
