/* The plots run locally, including when the portfolio is opened from disk. */
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const svg = (w, h, body) => `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
  const line = (x1,y1,x2,y2,attr='') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${attr}/>`;
  const dot = (x,y,r,fill,attr='') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${attr}/>`;
  const label = (x,y,text,attr='') => `<text x="${x}" y="${y}" ${attr}>${text}</text>`;
  const fmt = v => (v < 0 ? '−' : v > 0 ? '+' : '') + Math.abs(v).toFixed(2);
  const money = x => (x < 0 ? '−' : '') + '€' + Math.abs(x).toLocaleString('en-US');
  const bookDays = n => n + (n === 1 ? ' day' : ' days');
  const ink = '#142d35', orange = '#e85423';

  // A Gaussian kernel at each (liter, MPG) pair produces a two-dimensional density.
  // Project the surface from back to front, hiding the rear edges behind each ridge.
  function drawSurface(year) {
    const rows = MPG.observations.filter(r => !year || r[0] === year);
    const m = 78, n = 57;
    const xs = Array.from({length:m+1},(_,i) => 1 + 6.5*i/m);
    const ys = Array.from({length:n+1},(_,j) => 46 - 38*j/n);
    const gaussian = z => Math.exp(-.5 * z * z);
    const mesh = ys.map(() => xs.map(() => 0));
    for (const [,liters,mpg] of rows) {
      const a = xs.map(x => gaussian((x-liters)/.38));
      const b = ys.map(y => gaussian((y-mpg)/2.2));
      for (let j=0;j<=n;j++) for (let i=0;i<=m;i++) mesh[j][i] += a[i]*b[j];
    }
    const max = Math.max(...mesh.flat());
    const project = (u,v,z=0) => [28 + 390*u + 206*v, 245 - 86*u + 113*v - 231*z];
    const coord = p => p.map(v => v.toFixed(2)).join(',');
    const paths = mesh.map((row,j) => row.map((z,i) => project(i/m,j/n,z/max)));
    let s = `<defs>
        <linearGradient id="height" x1="0" x2="0" y1="32" y2="330" gradientUnits="userSpaceOnUse">
          <stop stop-color="#ed501d"/><stop offset=".36" stop-color="#ed6129"/>
          <stop offset=".63" stop-color="#983d26"/><stop offset=".77" stop-color="#25434b"/>
          <stop offset="1" stop-color="#637d7f"/>
        </linearGradient>
        <linearGradient id="paper" x1="0" x2="0" y1="35" y2="336" gradientUnits="userSpaceOnUse">
          <stop stop-color="#ffab7e"/><stop offset=".36" stop-color="#ffdec6"/>
          <stop offset=".70" stop-color="#faf6ed"/><stop offset="1" stop-color="#f3f6f3"/>
        </linearGradient></defs>`;
    s += '<g stroke="#ced2cb" stroke-width=".8" stroke-dasharray="3 5">';
    for (let k=0;k<=5;k++) s+=line(28,245-k*38,418,159-k*27);
    s+='</g>';
    s+='<g stroke="#a7b1ad" stroke-width="1">';
    for (const [x,y] of [[28,55],[624,55],[28,358],[624,358]]) {
      s+=line(x-5,y,x+5,y)+line(x,y-5,x,y+5);
    }
    s+='</g><g fill="url(#paper)" stroke="url(#height)" stroke-linecap="round" stroke-linejoin="round">';
    for (let j=1;j<=n;j++) {
      const prev=paths[j-1], curr=paths[j];
      const upper = prev.map(coord).join(' ');
      const lower = curr.slice().reverse().map(coord).join(' ');
      s+=`<polygon points="${upper} ${lower}" stroke-width="0.98"/>`;
      const ribs = curr.map((pt,i) => 'M'+coord(prev[i])+'L'+coord(pt)).join('');
      s+=`<path d="${ribs}" stroke-width=".67" stroke-opacity=".8" fill="none"/>`;
    }
    s+='</g><g fill="#536362" font-size="13" font-family="DM Mono,monospace" text-anchor="middle">';
    for (const x of [1,2,3,4,5,6,7]) {
      const [a,b] = project((x-1)/6.5,1);
      s+=label(a+6,b+21,x===7?'7 L':x);
    }
    for (const y of [15,25,35,45]) {
      const [a,b]=project(0,(46-y)/38);
      s+=label(a-19,b+16,y===45?'45 MPG':y);
    }
    s+='</g>';
    const home = $('surface');
    home.innerHTML = svg(664,398,s);
    home.setAttribute('aria-label', `${rows.length} EPA records, ${year || '1999 and 2008'}. Peaks show frequent engine and mileage combinations. Smaller engines tend to have higher highway MPG.`);
  }

  function drawThumbnails() {
    let a='', b='';
    for (let y=26;y<=172;y+=48) {
      a+=line(36,y,526,y,'stroke="#bdcece" stroke-dasharray="3 5"');
      b+=line(36,y,526,y,'stroke="#dfcbb9" stroke-dasharray="3 5"');
    }
    const x = v => 36+(v-1)/6.5*490, y = v => 173-(v-10)/36*160;
    // Group coincident records so that marker area also indicates frequency.
    const counts = new Map();
    for (const [,d,h] of MPG.observations) {
      const key = d+','+h;
      counts.set(key,(counts.get(key)||0)+1);
    }
    for (const [k,count] of counts) {
      const [d,h] = k.split(',').map(Number);
      a+=dot(x(d),y(h),Math.sqrt(count)*3.8,ink,'fill-opacity=".75"');
    }
    const mean = i => MPG.observations.reduce((t,r)=>t+r[i],0)/MPG.observations.length;
    const mx=mean(1),my=mean(2);
    const slope=MPG.observations.reduce((v,[,d,h])=>v+(d-mx)*(h-my),0)/
                MPG.observations.reduce((v,[,d])=>v+(d-mx)**2,0);
    a+=line(x(1.3),y(my+slope*(1.3-mx)),x(7.1),y(my+slope*(7.1-mx)),`stroke="${orange}" stroke-width="2.7"`);
    const axis = 'fill="#486568" font-size="12" font-family="DM Mono,monospace"';
    a+=label(36,195,'Engine size (L)',axis)+label(526,195,'Highway MPG',axis+' text-anchor="end"');
    for(let d=1;d<=30;d++) {
      const height = d*5.15;
      b+=`<rect x="${36+(d-1)*16.4}" y="${171-height}" width="11.9" height="${height}" rx="1.4" fill="${d>=22 ? orange:'#d4ad96'}"/>`;
    }
    const target = 171 - 576/27*5.15;
    const x22=36+21*16.4+5.95;
    b+=line(36,target,527,target,`stroke="${ink}" stroke-width="1.3" stroke-dasharray="5 4"`);
    b+=dot(x22,target,5,ink,'stroke="white" stroke-width="2"');
    b+=label(x22-13,target-12,'Day 22',`fill="${ink}" font-family="DM Mono,monospace" font-size="14" text-anchor="end"`);
    b+=label(36,195,'01',axis)+label(526,195,'30 days',axis+' text-anchor="end"');
    $('mpg-thumb').innerHTML=svg(562,210,a);
    $('rental-thumb').innerHTML=svg(562,210,b);
  }

  const prettify = s => s.replace(/\b\w/g, c=>c.toUpperCase()).replace(/\b(4wd|2wd|Gti|Awd)\b/gi,m=>m.toUpperCase());
  function modelTable(){
    const mode=$('model-filter').value;
    const subset = MPG.models.filter(([,,a,b]) =>
      mode==='up'?b>a:mode==='down'?b<a:mode==='same'?a===b:true);
    const models=mode==='top' ? [...subset].sort((a,b)=>Math.abs(b[3]-b[2])-Math.abs(a[3]-a[2])).slice(0,8) : subset;
    const items = models.map(([make,model,a,b]) => {
      const d=b-a, amount=Math.abs(d)*100/14;
      const bar=`<span class="bar ${d<0?'loss':'gain'}" style="width:${amount}%;left:${d<0?50-amount:50}%"></span>`;
      return `<tr><th scope="row">${prettify(make+' '+model)}</th><td>${a.toFixed(2)}</td><td>${b.toFixed(2)}</td><td class="bars"><div>${bar}</div></td><td>${fmt(d)}</td></tr>`;
    }).join('');
    $('model-table').innerHTML=`<table><thead><tr><th scope="col">Model</th><th scope="col">1999</th><th scope="col">2008</th><th scope="col" class="bars">MPG difference</th><th scope="col">Change</th></tr></thead><tbody>${items}</tbody></table>`;
  }

  function rent() {
    const [regular,offer,days,cost]=['regular','offer','days','cost'].map(k=>{
      const input=$(k), amount=Number(input.value);
      $(k+'-out').textContent=k==='days'?amount:money(amount);
      input.setAttribute('aria-valuetext', k==='days'?bookDays(amount):money(amount));
      return amount;
    });
    const target = (regular-cost)*days, net=offer-cost;
    const needed=net>0?Math.ceil(target/net):Infinity;
    const feasible=needed<=30;
    const gap=needed-days;
    const full=net*30;
    let statement;
    if (net<=0) statement=`Each booked day contributes ${money(net)}. The proposed rate must exceed the daily cost to reach ${money(target)}.`;
    else if (!feasible) statement=`At this rate, you’d need ${bookDays(needed)}. A full month contributes ${money(full)}, leaving a ${money(target-full)} gap.`;
    else {
      const change=gap===0 ? 'The same number of days' : `${Math.abs(gap)} ${gap>0?'extra':'fewer'} ${Math.abs(gap)===1?'day':'days'}`;
      const total=net*needed;
      statement=`${change} at ${money(offer)} per day. After daily costs, that brings in ${money(total)}, ${total===target?'matching the current amount exactly.':money(total-target)+' above the current '+money(target)+'.'}`;
    }
    $('result-n').textContent=feasible?bookDays(needed):'Out of reach';
    $('result-text').textContent=statement;
    const max=Math.max(target,full)*1.13, min=Math.min(0,full)*1.1;
    const x=d=>65+d/30*440, y=p=>248-(p-min)*196/(max-min);
    const nums='fill="#495d5b" font-family="DM Mono,monospace" font-size="13"';
    let s='';
    for(let i=0;i<=30;i+=5) {
      s+=line(x(i),43,x(i),248,'stroke="#d9dcd5" stroke-dasharray="3 5"');
      s+=label(x(i),270,i,nums+' text-anchor="middle"');
    }
    s+=line(x(0),y(0),x(30),y(0),'stroke="#a6b0ac"');
    s+=`<path d="M${x(0)} ${y(0)}L${x(30)} ${y(full)}V${y(0)}Z" fill="#ed662b" opacity=".09"/>`;
    s+=line(x(0),y(0),x(30),y(full),`stroke="${orange}" stroke-width="3.5"`);
    s+=line(x(0),y(target),x(30),y(target),`stroke="${ink}" stroke-width="1.8" stroke-dasharray="6 3"`);
    s+=label(58,y(target)+4,money(target),nums+' text-anchor="end"');
    if(feasible) {
      s+=line(x(needed),y(needed*net),x(needed),248,'stroke="#69301c" stroke-width="1.5" stroke-dasharray="4 4"');
      s+=dot(x(needed),y(needed*net),6,orange,'stroke="white" stroke-width="2"');
      s+=label(x(needed),y(needed*net)-13,bookDays(needed),`font-size="15" text-anchor="${needed<4?'start':needed>26?'end':'middle'}" fill="${ink}" font-weight="bold"`);
    }
    s+=label(285,295,'Days booked',nums+' text-anchor="middle"');
    s+=line(65,16,90,16,`stroke="${ink}" stroke-width="2" stroke-dasharray="5 3"`)+label(98,21,'Current target',nums);
    s+=line(268,16,293,16,`stroke="${orange}" stroke-width="3"`)+label(301,21,'Proposed contribution',nums);
    $('rate-plot').innerHTML=svg(534,306,s);
    $('rate-plot').setAttribute('aria-label',`Target ${money(target)}. Proposed daily contribution ${money(net)}. ${statement}`);
  }

  const navLink = () => {
    const selector = document.body.classList.contains('home') && location.hash!=='#projects' ? '.home-link' :
      document.body.classList.contains('resume') ? '.resume-link' : '.project-link';
    all('nav a').forEach(a => a.matches(selector) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  };
  navLink();
  window.addEventListener('hashchange',navLink);
  if ($('surface')) {
    drawSurface(0);
    drawThumbnails();
    const buttons=all('[data-year]');
    buttons.forEach(b=>b.addEventListener('click',()=>{
      buttons.forEach(k=>k.setAttribute('aria-pressed',String(k===b)));
      drawSurface(Number(b.dataset.year));
    }));
  }
  if ($('model-filter')) {
    $('model-filter').addEventListener('change',modelTable);
    modelTable();
  }
  if ($('rate-plot')) {
    const sliders=all('.inputs input');
    sliders.forEach(s=>s.addEventListener('input',rent));
    $('reset').addEventListener('click',()=>{
      sliders.forEach(s=>s.value=s.defaultValue);
      rent();
    });
    rent();
  }
})();
