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
  const ink = v === 'zwart' ? '#141414' : 'url(#goldText)';
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="1600" height="900">
  <defs>
    <linearGradient id="goldText" gradientUnits="userSpaceOnUse" x1="450" y1="150" x2="1150" y2="750">
      <stop offset="0" stop-color="#b8902f"/><stop offset="0.45" stop-color="#f1d77e"/>
      <stop offset="0.7" stop-color="#d4ab4c"/><stop offset="1" stop-color="#a98128"/>
    </linearGradient>
  </defs>
  ${branch(800, 235, ink)}
  <text x="800" y="560" text-anchor="middle" font-family="Cookie" font-size="360" fill="${ink}">Beldia</text>
  <line x1="640" y1="625" x2="960" y2="625" stroke="${ink}" stroke-width="5"/>
  <text x="800" y="705" text-anchor="middle" font-family="Corm" font-weight="600" font-size="46" letter-spacing="10" fill="${ink}">OLIJFOLIE · OUEZZANE, MAROKKO</text>
</svg>`;
}

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 2 });
  for (const v of ['goud', 'zwart']) {
    const s = svg(v);
    const html = `<html><head><style>
      @font-face{font-family:Cookie;src:url(file://${dir}/cookie.woff)}
      @font-face{font-family:Corm;font-weight:600;src:url(file://${dir}/corm.woff)}
      html,body{margin:0;background:transparent}</style></head><body>${s}</body></html>`;
    fs.writeFileSync(`${dir}/${v}.html`, html);
    await p.goto(`file://${dir}/${v}.html`);
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: `${out}/beldia-woordmerk-${v}-transparant.png`, omitBackground: true });
    await p.evaluate(() => document.body.style.background = '#ffffff');
    await p.screenshot({ path: `${out}/beldia-woordmerk-${v}-wit.png` });
    if (v==='goud'){ await p.evaluate(() => document.body.style.background = '#121412'); await p.screenshot({ path: `${out}/beldia-woordmerk-goud-op-zwart.png` }); }
    await p.pdf({ path: `${out}/beldia-woordmerk-${v}.pdf`, width: '1600px', height: '900px', printBackground: false, pageRanges: '1' });
  }
  await b.close();
})();
