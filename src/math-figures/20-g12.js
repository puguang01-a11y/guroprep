/* Mathematics Grades 1–2: paper items with figures (GuroPrep original content). Helpers are prefixed g12_. */

/* ---------- small helpers ---------- */
const g12_T=(x,y,s,o)=>['text',x,y,String(s),Object.assign({size:10},o||{})];
const g12_sum=a=>a.reduce((s,v)=>s+v,0);
const g12_uniq=(a,ok)=>{const out=[];for(const v of a){const s=String(v);if(s!==String(ok)&&!out.map(String).includes(s))out.push(v)}return out};
const g12_no=(r,pool,ok,n)=>shuf(r,g12_uniq(pool,ok)).slice(0,n||3);
const g12_NAMES=['Ana','Ben','Carlo','Dina','Elsa','Fe','Gino','Hana','Isko','Joy','Kiko','Lara','Mika','Noel','Rosa','Tino'];
const g12_LET='ABCDEF';
/* points on an ellipse; t in degrees (0 = right, 90 = down) */
const g12_ell=(cx,cy,rx,ry,t0,t1,n)=>{n=n||24;const o=[];for(let i=0;i<=n;i++){const t=(t0+(t1-t0)*i/n)*Math.PI/180;o.push([+(cx+rx*Math.cos(t)).toFixed(1),+(cy+ry*Math.sin(t)).toFixed(1)])}return o};
/* points on a circle arc; angles clockwise from 12 o'clock (same as GPFIG sectors) */
const g12_arc=(cx,cy,R,a0,a1,n)=>{n=n||20;const o=[];for(let i=0;i<=n;i++){const a=(a0+(a1-a0)*i/n-90)*Math.PI/180;o.push([+(cx+R*Math.cos(a)).toFixed(1),+(cy+R*Math.sin(a)).toFixed(1)])}return o};

/* simple shapes centred at (cx,cy), size s */
function g12_shape(k,cx,cy,s,fill){
  if(k==='circle')return[['circle',cx,cy,s*0.9,{fill:fill||'#eee'}]];
  if(k==='square')return[['rect',cx-s*0.8,cy-s*0.8,s*1.6,s*1.6,{fill:fill||'#bbb'}]];
  if(k==='triangle')return[['poly',[[cx,cy-s],[cx+s,cy+s*0.8],[cx-s,cy+s*0.8]],{fill:fill||'#fff'}]];
  if(k==='star'){const p=[];for(let i=0;i<10;i++){const R=i%2?s*0.42:s,a=(i*36-90)*Math.PI/180;p.push([+(cx+R*Math.cos(a)).toFixed(1),+(cy+R*Math.sin(a)+s*0.08).toFixed(1)])}return[['poly',p,{fill:fill||'#888'}]]}
  if(k==='heart'){const p=[];for(let i=0;i<=40;i++){const t=i/40*2*Math.PI,x=16*Math.pow(Math.sin(t),3),y=13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t);p.push([+(cx+x*s/17).toFixed(1),+(cy-y*s/17).toFixed(1)])}return[['poly',p,{fill:fill||'#ddd'}]]}
  return[]}
const g12_SHDESC={circle:'circle',square:'square',triangle:'triangle',star:'star',heart:'heart'};

/* a paper clip lying flat, from x to x+L */
const g12_clip=(x,y,L)=>[['rect',x+1,y,L-2,10,{w:1}],['rect',x+4,y+2.5,L-9,5,{w:.8}]];
/* objects drawn lying flat from x to x+L, top at y */
function g12_obj(k,x,y,L){
  if(k==='pencil'||k==='crayon'){const tip=k==='pencil'?14:10,h=k==='pencil'?10:12;return[['rect',x,y,k==='pencil'?8:0.01,h,{fill:'#bbb'}],['rect',x+(k==='pencil'?8:0),y,L-tip-(k==='pencil'?8:0),h,{fill:k==='pencil'?'#eee':'#888'}],['poly',[[x+L-tip,y],[x+L,y+h/2],[x+L-tip,y+h]],{fill:'#fff'}]]}
  if(k==='ribbon')return[['poly',[[x,y],[x+L,y],[x+L-6,y+6],[x+L,y+12],[x,y+12],[x+6,y+6]],{fill:'#ddd'}]];
  if(k==='straw')return[['rect',x,y+2,L,7,{fill:'#eee'}],['line',x+L*0.75,y+2,x+L*0.75,y+9,{w:.6}]];
  if(k==='stick')return[['rect',x,y+1,L,9,{fill:'#bbb'}]];
  return[['rect',x,y,L,10]]}
const g12_OBJ=['pencil','crayon','ribbon','straw','stick'];
const g12_OBJDESC={pencil:'a pencil',crayon:'a crayon',ribbon:'a ribbon',straw:'a drinking straw',stick:'a barbecue stick'};

/* Philippine money */
const g12_coin=(cx,cy,v)=>{const R={1:12,5:14,10:15,20:16}[v]||14;return[['circle',cx,cy,R,{fill:'#ddd'}],['circle',cx,cy,R-3,{w:.6}],g12_T(cx,cy+3.5,'₱'+v,{size:9,anchor:'middle',bold:true})]};
const g12_bill=(x,y,v)=>[['rect',x,y,64,32,{fill:'#eee'}],['rect',x+3,y+3,58,26,{w:.6}],g12_T(x+32,y+20,'₱'+v,{size:11,anchor:'middle',bold:true})];
/* lay out a row of money: items {v,k:'c'|'b'}; returns {els,w,lab:[centre x]} */
function g12_money(items,x0,y,labels){const els=[];let x=x0;const lab=[];
  items.forEach((it,i)=>{if(it.k==='b'){els.push(...g12_bill(x,y,it.v));lab.push(x+32);x+=72}else{const R={1:12,5:14,10:15,20:16}[it.v];els.push(...g12_coin(x+R,y+16,it.v));lab.push(x+R);x+=2*R+10}
    if(labels)els.push(g12_T(lab[i],y+48,g12_LET[i],{size:10,anchor:'middle',bold:true}))});
  return{els,w:x-x0,lab}}
const g12_mdesc=it=>`a ₱${it.v} ${it.k==='b'?'bill':'coin'}`;

/* tally marks for n at (x,y), height 14 */
function g12_tally(x,y,n){const els=[];let px=x;for(let i=1;i<=n;i++){if(i%5===0){els.push(['line',px-22,y+11,px+1,y+2,{w:1.2}]);px+=8}else{els.push(['line',px,y,px,y+14,{w:1.2}]);px+=5}}return els}

/* a simple table: rows of [left, right] text */
function g12_table(x,y,head,rows,w1,w2,rowEls){const els=[],H=18;
  els.push(['rect',x,y,w1+w2,H,{fill:'#eee'}],g12_T(x+6,y+13,head[0],{size:10,bold:true}),g12_T(x+w1+6,y+13,head[1],{size:10,bold:true}));
  rows.forEach((rw,i)=>{const yy=y+H*(i+1);els.push(['rect',x,yy,w1,H],['rect',x+w1,yy,w2,H],g12_T(x+6,yy+13,rw[0],{size:10}));
    if(rowEls)els.push(...rowEls(i,x+w1+6,yy+2));else els.push(g12_T(x+w1+6,yy+13,rw[1],{size:10}))});
  els.push(['line',x+w1,y,x+w1,y+H,{w:1.1}]);return{els,h:H*(rows.length+1)}}

const g12_TOPICS=[
  {t:'their favorite fruit',ask:'chose',cats:['mango','banana','guava','papaya','pineapple'],title:'Favorite Fruit'},
  {t:'how they go to school',ask:'said',cats:['walk','jeepney','tricycle','bicycle'],title:'How We Go to School'},
  {t:'their favorite pet',ask:'chose',cats:['dog','cat','fish','bird'],title:'Favorite Pet'},
  {t:'their favorite color',ask:'chose',cats:['red','blue','green','yellow'],title:'Favorite Color'}];
/* pick a topic, 3 categories and counts (unique largest if want) */
function g12_data(r,lo,hi,uniqMax){const tp=pick(r,g12_TOPICS),cats=shuf(r,tp.cats).slice(0,3);let n;
  for(let k=0;k<50;k++){n=cats.map(()=>ri(r,lo,hi));const m=Math.max(...n);if(!uniqMax||n.filter(v=>v===m).length===1)break}
  if(uniqMax){const m=Math.max(...n);if(n.filter(v=>v===m).length>1){n[n.indexOf(m)]=m+1}}
  return{tp,cats,n}}
const g12_cap=s=>s[0].toUpperCase()+s.slice(1);

/* solids: box, can, ball, cone centred near (cx,cy) */
function g12_solid(k,cx,cy){
  if(k==='box')return[['rect',cx-26,cy-12,40,34,{fill:'#eee'}],['poly',[[cx-26,cy-12],[cx-14,cy-24],[cx+26,cy-24],[cx+14,cy-12]],{fill:'#ddd'}],['poly',[[cx+14,cy-12],[cx+26,cy-24],[cx+26,cy+10],[cx+14,cy+22]],{fill:'#bbb'}]];
  if(k==='can'){const rx=20,ry=7,t=cy-18,b=cy+18;return[['poly',[[cx-rx,t],...g12_ell(cx,b,rx,ry,180,0),[cx+rx,t],...g12_ell(cx,t,rx,ry,0,180)],{fill:'#eee'}],['poly',g12_ell(cx,t,rx,ry,0,360,36),{fill:'#ddd'}]]}
  if(k==='ball')return[['circle',cx,cy,24,{fill:'#eee'}],['poly',g12_ell(cx,cy,24,7,0,180),{open:true,w:.8}],['poly',g12_ell(cx,cy,24,7,180,360),{open:true,w:.6,dash:true}]];
  if(k==='cone'){const rx=22,ry=7,b=cy+20;return[['poly',[[cx,cy-26],[cx-rx,b],...g12_ell(cx,b,rx,ry,180,0),[cx+rx,b]],{fill:'#eee'}],['poly',g12_ell(cx,b,rx,ry,180,360),{open:true,w:.6,dash:true}]]}
  return[]}
const g12_SOL={box:{name:'box',flat:6,curved:0,desc:'a box shape with 6 flat faces and straight edges'},
  can:{name:'can',flat:2,curved:1,desc:'a closed can shape with a round flat top, a round flat bottom and a side that bends around'},
  ball:{name:'ball',flat:0,curved:1,desc:'a ball shape that is round all over'},
  cone:{name:'cone',flat:1,curved:1,desc:'a cone shape with a round flat bottom and a side that bends up to a point'}};

/* polygon in grid cells -> points */
const g12_gp=(p,ox,oy,c,dx,dy)=>p.map(q=>[ox+(q[0]+(dx||0))*c,oy+(q[1]+(dy||0))*c]);
const g12_SL=[
  {n:'triangle',p:[[0,0],[0,2],[2,2]],w:2,h:2,d:'a triangle with its square corner at the bottom left'},
  {n:'L',p:[[0,0],[1,0],[1,2],[2,2],[2,3],[0,3]],w:2,h:3,d:'an L-shaped figure'},
  {n:'flag',p:[[0,0],[2,0],[2,1],[1,1],[1,3],[0,3]],w:2,h:3,d:'a flag-shaped figure (a pole with a square on the top right)'},
  {n:'step',p:[[0,0],[1,0],[1,1],[3,1],[3,2],[0,2]],w:3,h:2,d:'a step-shaped figure'}];
const g12_mir=s=>s.p.map(q=>[s.w-q[0],q[1]]);

/* =================================================================== */
FIGSK('m1-1-2',{   /* Compose and decompose triangles, squares, and rectangles */
 F:[r=>{const c=pick(r,['sqd','sqm','rem','red']),s=ri(r,50,70),x=20,y=15,w=c[0]==='s'?s:2*s,h=s,els=[['rect',x,y,w,h,{fill:'#eee'}]],flip=r()<.5;
    if(c[2]==='d')els.push(flip?['line',x,y+h,x+w,y,{dash:true,w:1.6}]:['line',x,y,x+w,y+h,{dash:true,w:1.6}]);else els.push(['line',x+w/2,y,x+w/2,y+h,{dash:true,w:1.6}]);
    const ok=c[2]==='d'?'two triangles':c[0]==='s'?'two rectangles':'two squares';
    const alt=(c[0]==='s'?'a four-sided figure with 4 equal sides and 4 square corners':'a four-sided figure with square corners, twice as long as it is wide')+(c[2]==='d'?', with a dashed line from one corner to the opposite corner':', with a dashed line down the middle from top to bottom');
    return{q:'This shape is cut along the dashed line. What are the two pieces?',ok,no:g12_no(r,['two triangles','two squares','two rectangles','two circles'],ok),fig:{w:x+w+20,h:y+h+15,els},alt}},
  r=>{const k=ri(r,1,4),s=ri(r,36,44),x=15,y=12,els=[];const dirs=[];
    for(let i=0;i<k;i++){const X=x+i*s,d=r()<.5;dirs.push(d);els.push(['rect',X,y,s,s,{fill:'#eee'}],d?['line',X,y,X+s,y+s]:['line',X,y+s,X+s,y])}
    return{q:'This shape is cut along all the lines. How many triangle pieces are there?',a:String(2*k),fig:{w:x+k*s+15,h:y+s+12,els},alt:k===1?'a square with one line from one corner to the opposite corner':`a long four-sided figure made of ${k} equal squares in a row; each square has one line from corner to opposite corner`}}],
 C:[r=>{const a=ri(r,2,4),b=r()<.4?a:ri(r,2,4),c=16,els=[['grid',5,5,a+b+4,Math.max(a,b)+2,c]];const oy=5+c;
    els.push(['poly',g12_gp([[0,0],[0,b],[a,b]],5+c,oy,c),{fill:'#ddd'}],['poly',g12_gp([[0,0],[a,0],[a,b]],5+c*(a+3),oy,c),{fill:'#ddd'}]);
    const ok=a===b?'a square':'a rectangle';
    return{q:'These two matching triangles are put together along their longest sides, with no gaps. What shape do they make?',ok,no:g12_no(r,['a square','a rectangle','a triangle','a circle'],ok),
      fig:{w:10+c*(a+b+4),h:10+c*(Math.max(a,b)+2),els},alt:`on a square grid, two matching triangles, each with a square corner and short sides ${a} and ${b} squares long`}},
  r=>{const a=ri(r,2,5),b=ri(r,1,3),c=24,x=12,y=12,els=[];for(let i=0;i<a;i++)for(let j=0;j<b;j++)els.push(['rect',x+i*c,y+j*c,c,c,{fill:'#eee'}]);
    return{q:'How many small squares make this rectangle?',a:String(a*b),fig:{w:x+a*c+12,h:y+b*c+12,els},alt:`a rectangle made of small equal squares: ${b} row${b>1?'s':''} of ${a} squares`}}],
 E:[r=>{const cols=ri(r,2,3),rows=2,s=38,x=12,y=12,els=[];let cut;
    for(let t=0;t<30;t++){cut=Array.from({length:cols*rows},()=>r()<.5);const n=cut.filter(Boolean).length;if(n>0&&n<cols*rows)break}
    if(cut.every(Boolean))cut[0]=false;if(!cut.some(Boolean))cut[0]=true;
    cut.forEach((c,i)=>{const X=x+(i%cols)*s,Y=y+Math.floor(i/cols)*s;els.push(['rect',X,Y,s,s,{fill:'#eee'}]);if(c)els.push(r()<.5?['line',X,Y,X+s,Y+s]:['line',X,Y+s,X+s,Y])});
    const t=2*cut.filter(Boolean).length,q=cut.filter(c=>!c).length;
    return{q:'Ana cut this big shape along all the lines. How many triangle pieces and how many square pieces did she get?',a:`${t} triangles and ${q} square${q>1?'s':''}`,
      fig:{w:x+cols*s+12,h:y+rows*s+12,els},alt:`a rectangle made of ${cols*rows} equal squares in ${rows} rows of ${cols}; ${cut.filter(Boolean).length} of the squares have a line from corner to opposite corner, the other ${q} have no line`}},
  r=>{const s=ri(r,1,3),c=40,x=12,y=12,els=[];
    els.push(['poly',[[x+c,y],[x+c,y+c],[x,y+c]],{fill:'#bbb'}]);for(let i=0;i<s;i++)els.push(['rect',x+c*(i+1),y,c,c,{fill:'#eee'}]);
    els.push(['poly',[[x+c*(s+1),y],[x+c*(s+2),y+c],[x+c*(s+1),y+c]],{fill:'#bbb'}]);
    const add=['2',...Array(s).fill('2')].join(' + ');
    return{q:`This shape is made of 2 triangles and ${s} square${s>1?'s':''}. If each square is cut into 2 triangles, how many triangles will there be in all?`,a:`${2+2*s} triangles (${add} = ${2+2*s})`,
      fig:{w:x+c*(s+2)+12,h:y+c+12,els},alt:`a row: a three-sided piece, then ${s} four-sided piece${s>1?'s':''} with equal sides, then another three-sided piece`}}]
});

/* =================================================================== */
FIGSK('m1-1-13',{   /* Measure length and distance using non-standard units */
 F:[r=>{const n=ri(r,3,8),U=24,k=pick(r,g12_OBJ),x=12,els=[...g12_obj(k,x,12,n*U)];for(let i=0;i<n;i++)els.push(...g12_clip(x+i*U,34,U));
    return{q:`How many paper clips long is the ${k}?`,a:`${n} paper clips`,fig:{w:x+n*U+12,h:56,els},alt:`${g12_OBJDESC[k]} with ${n} equal paper clips laid end to end under it, from one end of it to the other`}},
  r=>{const n=ri(r,3,9),U=22,k=pick(r,g12_OBJ),x=12,els=[...g12_obj(k,x,12,n*U)];for(let i=0;i<n;i++)els.push(['rect',x+i*U,32,U,U,{fill:i%2?'#ddd':'#fff'}]);
    return{q:`How many blocks long is the ${k}?`,a:`${n} blocks`,fig:{w:x+n*U+12,h:32+U+12,els},alt:`${g12_OBJDESC[k]} with ${n} equal blocks in a row under it, from one end of it to the other`}}],
 C:[r=>{const ks=shuf(r,g12_OBJ).slice(0,2);let n1=ri(r,4,8),n2=ri(r,2,7);if(n2>=n1)n2=n1-ri(r,1,2);const U=24,x=60,els=[];
    [[ks[0],n1,10],[ks[1],n2,64]].forEach(([k,n,y])=>{els.push(g12_T(x-8,y+10,g12_cap(k),{anchor:'end',size:10}),...g12_obj(k,x,y,n*U));for(let i=0;i<n;i++)els.push(...g12_clip(x+i*U,y+20,U))});
    return{q:`How many paper clips longer is the ${ks[0]} than the ${ks[1]}?`,a:`${n1-n2} paper clip${n1-n2>1?'s':''} (${n1} − ${n2} = ${n1-n2})`,fig:{w:x+n1*U+12,h:100,els},
      alt:`${g12_OBJDESC[ks[0]]} measured with ${n1} paper clips, and ${g12_OBJDESC[ks[1]]} measured with ${n2} paper clips`}},
  r=>{const n=ri(r,2,8),U=20,x=12,bw=16,bh=56,els=[],y=10;const th=pick(r,['books','chairs','bottles']);
    els.push(['rect',x,y,bw,bh,{fill:'#bbb'}],['rect',x+bw+n*U,y,bw,bh,{fill:'#bbb'}]);for(let i=0;i<n;i++)els.push(['rect',x+bw+i*U,y+bh-U,U,U,{fill:i%2?'#ddd':'#fff'}]);
    els.push(g12_T(x+bw/2,y+bh+14,'1',{anchor:'middle',size:9}),g12_T(x+bw*1.5+n*U,y+bh+14,'2',{anchor:'middle',size:9}));
    return{q:`How many blocks apart are the two ${th}?`,a:`${n} blocks`,fig:{w:x+2*bw+n*U+12,h:y+bh+20,els},alt:`two ${th} standing apart with ${n} equal blocks in a row filling the space between them`}}],
 E:[r=>{const m=ri(r,2,5),U=40,k=pick(r,g12_OBJ),x=12,els=[...g12_obj(k,x,12,m*U)];for(let i=0;i<m;i++)els.push(...g12_clip(x+i*U,34,U));
    els.push(g12_T(x,66,'small clip:',{size:9}),...g12_clip(x+56,58,U/2));
    return{q:`The ${k} is ${m} big clips long. One big clip is as long as 2 small clips. How many small clips long is the ${k}?`,a:`${2*m} small clips (${Array(m).fill(2).join(' + ')} = ${2*m})`,
      fig:{w:x+m*U+12,h:76,els},alt:`${g12_OBJDESC[k]} with ${m} big paper clips under it end to end; a small clip half as long is shown below`}},
  r=>{const c=pick(r,['ok','gap','late','ok2']),n=ri(r,3,6),U=24,k=pick(r,g12_OBJ),x=12,g=c==='gap'?8:0,st=c==='late'?14:0,L=n*U+(n-1)*g+st+(c==='late'?0:0);
    const els=[...g12_obj(k,x,12,L)];for(let i=0;i<n;i++)els.push(...g12_clip(x+st+i*(U+g),34,U));
    const a=c==='gap'?`No. There are gaps between the clips, so the ${k} is longer than ${n} clips. The clips must touch end to end.`:c==='late'?`No. The first clip does not start at the end of the ${k}, so ${n} clips do not cover the whole length.`:`Yes. The ${n} equal clips touch end to end and go from one end of the ${k} to the other.`;
    return{q:`Ana measured the ${k} with paper clips and says it is ${n} clips long. Is she right? Explain.`,a,fig:{w:x+L+12,h:56,els},
      alt:`${g12_OBJDESC[k]} with ${n} paper clips under it`+(c==='gap'?'; there are small gaps between the clips':c==='late'?'; the clips start a little after the left end of it, with no gaps between clips':'; the clips touch end to end and start and stop exactly at its ends')}},
  r=>{const n=ri(r,2,6),m=ri(r,1,3),U=20,x=12,bw=16,bh=56,y=10,els=[];
    els.push(['rect',x,y,bw,bh,{fill:'#bbb'}],['rect',x+bw+n*U,y,bw,bh,{fill:'#bbb'}]);for(let i=0;i<n;i++)els.push(['rect',x+bw+i*U,y+bh-U,U,U,{fill:i%2?'#ddd':'#fff'}]);
    return{q:`The two books are ${n} blocks apart. Then the second book is moved ${m} block${m>1?'s':''} farther away. How many blocks apart are they now?`,a:`${n+m} blocks (${n} + ${m} = ${n+m})`,
      fig:{w:x+2*bw+n*U+12,h:y+bh+10,els},alt:`two books standing apart with ${n} equal blocks between them`}}]
});

/* =================================================================== */
function g12_tallyFig(d,title){const tb=g12_table(10,24,['Answer','Tally'],d.cats.map(c=>[g12_cap(c),'']),80,90,(i,x,y)=>g12_tally(x,y,d.n[i]));
  return{fig:{w:200,h:24+tb.h+10,els:[g12_T(10,14,title,{size:10,bold:true}),...tb.els]},alt:`a tally chart titled "${title}": `+d.cats.map((c,i)=>`${c} ${d.n[i]} mark${d.n[i]>1?'s':''}`).join(', ')}}
function g12_listFig(r,d){const rows=[];d.cats.forEach((c,i)=>{for(let j=0;j<d.n[i];j++)rows.push(c)});const ans=shuf(r,rows),nm=shuf(r,g12_NAMES).slice(0,ans.length);
  const tb=g12_table(10,10,['Name','Answer'],ans.map((a,i)=>[nm[i],g12_cap(a)]),70,90);
  return{els:tb.els,h:tb.h+20,rows:ans.map((a,i)=>[nm[i],a]),alt:'a list of interview answers: '+ans.map((a,i)=>`${nm[i]} – ${a}`).join('; ')}}
FIGSK('m1-2-23',{   /* Collect data in one variable through a simple interview */
 F:[r=>{const d=g12_data(r,1,9),i=ri(r,0,2),T=g12_tallyFig(d,d.tp.title);
    return{q:`Children were asked about ${d.tp.t}. How many children ${d.tp.ask} ${d.cats[i]}?`,a:String(d.n[i]),fig:T.fig,alt:T.alt}},
  r=>{const d=g12_data(r,1,3),i=ri(r,0,2),L=g12_listFig(r,d);
    return{q:`Mila asked her classmates about ${d.tp.t} and wrote their answers. How many children ${d.tp.ask} ${d.cats[i]}?`,a:String(d.n[i]),fig:{w:180,h:L.h,els:L.els},alt:L.alt}}],
 C:[r=>{const d=g12_data(r,1,9),T=g12_tallyFig(d,d.tp.title),s=g12_sum(d.n);
    return{q:`Each child gave one answer. How many children were asked in all?`,a:`${s} children (${d.n.join(' + ')} = ${s})`,fig:T.fig,alt:T.alt}},
  r=>{const d=g12_data(r,1,4,true),L=g12_listFig(r,d),m=d.cats[d.n.indexOf(Math.max(...d.n))];
    return{q:`Jun asked his classmates about ${d.tp.t}. Which answer did the most children give?`,ok:m,no:d.cats.filter(c=>c!==m),fig:{w:180,h:L.h,els:L.els},alt:L.alt}}],
 E:[r=>{const d=g12_data(r,1,3),L=g12_listFig(r,d),bad=ri(r,0,2),wn=d.n.slice();wn[bad]=d.n[bad]+(d.n[bad]>1&&r()<.5?-1:1);
    const tb=g12_table(200,10,['Answer','Tally'],d.cats.map(c=>[g12_cap(c),'']),80,70,(i,x,y)=>g12_tally(x,y,wn[i]));
    return{q:'Lito made a tally from the list of answers. Which answer has the wrong number of tally marks?',ok:d.cats[bad],no:d.cats.filter((c,i)=>i!==bad),
      fig:{w:360,h:Math.max(L.h,tb.h+20),els:[...L.els,...tb.els]},alt:L.alt+'. Beside it, a tally chart: '+d.cats.map((c,i)=>`${c} ${wn[i]} mark${wn[i]>1?'s':''}`).join(', ')}},
  r=>{const d=g12_data(r,1,7),T=g12_tallyFig(d,d.tp.title),i=ri(r,0,2),k=ri(r,1,3),s=g12_sum(d.n);
    return{q:`${k} more child${k>1?'ren were':' was'} asked, and each said ${d.cats[i]}. Now how many children ${d.tp.ask} ${d.cats[i]}, and how many children were asked in all?`,
      a:`${d.cats[i]}: ${d.n[i]} + ${k} = ${d.n[i]+k}; in all: ${s} + ${k} = ${s+k} children`,fig:T.fig,alt:T.alt}}]
});

/* =================================================================== */
function g12_picto(d,rowsN){const n=rowsN||d.n,els=[g12_T(10,14,d.tp.title,{size:10,bold:true})],R=7;
  d.cats.forEach((c,i)=>{const y=26+i*24;els.push(g12_T(70,y+14,g12_cap(c),{anchor:'end',size:10}),['line',76,y,76,y+20,{w:.8}]);for(let j=0;j<n[i];j++)els.push(['circle',88+j*19,y+10,R,{fill:'#bbb'}])});
  return{fig:{w:Math.max(150,88+Math.max(...n)*19+5),h:26+d.cats.length*24+6,els},alt:`a pictograph titled "${d.tp.title}" with one circle for each child: `+d.cats.map((c,i)=>`${c} ${n[i]} circle${n[i]>1?'s':''}`).join(', ')}}
FIGSK('m1-2-24',{   /* Present data in a pictograph without a scale */
 F:[r=>{const d=g12_data(r,1,8),i=ri(r,0,2),P=g12_picto(d);
    return{q:`Each circle stands for 1 child. How many children ${d.tp.ask} ${d.cats[i]}?`,a:String(d.n[i]),fig:P.fig,alt:P.alt}},
  r=>{const d=g12_data(r,1,8,true),P=g12_picto(d),most=r()<.6;let v=most?Math.max(...d.n):Math.min(...d.n);
    if(!most&&d.n.filter(x=>x===v).length>1){return{q:`Each circle stands for 1 child. Which answer did the most children give?`,ok:d.cats[d.n.indexOf(Math.max(...d.n))],no:d.cats.filter((c,i)=>i!==d.n.indexOf(Math.max(...d.n))),fig:P.fig,alt:P.alt}}
    const i=d.n.indexOf(v);return{q:`Each circle stands for 1 child. Which answer did the ${most?'most':'fewest'} children give?`,ok:d.cats[i],no:d.cats.filter((c,j)=>j!==i),fig:P.fig,alt:P.alt}}],
 C:[r=>{const d=g12_data(r,1,8);let [i,j]=shuf(r,[0,1,2]);if(d.n[i]===d.n[j])d.n[i]++;if(d.n[i]<d.n[j])[i,j]=[j,i];const P=g12_picto(d);
    return{q:`How many more children ${d.tp.ask} ${d.cats[i]} than ${d.cats[j]}?`,a:`${d.n[i]-d.n[j]} (${d.n[i]} − ${d.n[j]} = ${d.n[i]-d.n[j]})`,fig:P.fig,alt:P.alt}},
  r=>{const d=g12_data(r,1,7),P=g12_picto(d),s=g12_sum(d.n);
    return{q:'Each circle stands for 1 child. How many children answered in all?',a:`${s} children (${d.n.join(' + ')} = ${s})`,fig:P.fig,alt:P.alt}}],
 E:[r=>{const d=g12_data(r,2,7),P=g12_picto(d),[i,j]=shuf(r,[0,1,2]),s=g12_sum(d.n);
    return{q:`One child who ${d.tp.ask} ${d.cats[i]} changes the answer to ${d.cats[j]}. How many circles will each of these two rows have now? Does the total change?`,
      a:`${g12_cap(d.cats[i])}: ${d.n[i]-1}, ${d.cats[j]}: ${d.n[j]+1}. The total stays ${s}, because one circle only moves to another row.`,fig:P.fig,alt:P.alt}},
  r=>{const d=g12_data(r,1,6),bad=ri(r,0,2),wn=d.n.slice();wn[bad]+=wn[bad]>1&&r()<.5?-1:1;const P=g12_picto(d,wn);
    const tb=g12_table(10,P.fig.h+12,['Answer','Children'],d.cats.map((c,i)=>[g12_cap(c),String(d.n[i])]),80,70);
    return{q:'Rey drew a pictograph from the table, one circle for each child. Which row of his pictograph is wrong?',ok:d.cats[bad],no:d.cats.filter((c,i)=>i!==bad),
      fig:{w:Math.max(P.fig.w,170),h:P.fig.h+tb.h+20,els:[...P.fig.els,...tb.els]},alt:P.alt+'. Below it, a table: '+d.cats.map((c,i)=>`${c} ${d.n[i]}`).join(', ')}}]
});

/* =================================================================== */
const g12_UNITS=['AB','AAB','ABB','ABC','AABB'];
function g12_pat(r,nk){const u=pick(r,g12_UNITS),ks=shuf(r,nk||['circle','square','triangle','star','heart']);const m={A:ks[0],B:ks[1],C:ks[2]};return{u:u.split('').map(c=>m[c]),ks}}
function g12_row(items,hide,cell){const els=[],c=cell||34;items.forEach((k,i)=>{const cx=12+c/2+i*c,cy=12+c/2;
  if(i===hide){els.push(['rect',cx-c/2+3,cy-c/2+3,c-6,c-6,{dash:true,w:1}],g12_T(cx,cy+5,'?',{size:14,anchor:'middle',bold:true}))}
  else if(typeof k==='number'||/^\d+$/.test(k))els.push(['rect',cx-c/2+3,cy-c/2+3,c-6,c-6,{w:1}],g12_T(cx,cy+5,k,{size:13,anchor:'middle'}));
  else els.push(...g12_shape(k,cx,cy,c*0.36))});return{els,w:24+items.length*c,h:24+c}}
FIGSK('m1-3-34',{   /* Create repeating patterns */
 F:[r=>{const P=g12_pat(r),L=Math.min(10,ri(r,2,3)*P.u.length+ri(r,0,P.u.length-1)),items=[];for(let i=0;i<=L;i++)items.push(P.u[i%P.u.length]);const ok=items[L],R=g12_row(items,L);
    return{q:'What shape comes next in this pattern?',ok,no:g12_no(r,P.ks.slice(0,4),ok),fig:{w:R.w,h:R.h,els:R.els},alt:'a row of shapes: '+items.slice(0,L).join(', ')+', then a box with a question mark'}},
  r=>{const P=g12_pat(r,shuf(r,['1','2','3','4','5','6','7','8','9'])),L=Math.min(10,ri(r,2,3)*P.u.length+ri(r,0,P.u.length-1)),items=[];for(let i=0;i<=L;i++)items.push(P.u[i%P.u.length]);const R=g12_row(items,L,30);
    return{q:'What number comes next in this pattern?',a:items[L],fig:{w:R.w,h:R.h,els:R.els},alt:'a row of number boxes: '+items.slice(0,L).join(', ')+', then a box with a question mark'}}],
 C:[r=>{const P=g12_pat(r),L=3*P.u.length,items=[];for(let i=0;i<L;i++)items.push(P.u[i%P.u.length]);const h=ri(r,P.u.length,L-2),ok=items[h],R=g12_row(items.slice(0,Math.min(L,10)),h,32);
    return{q:'Which shape is missing from this pattern?',ok,no:g12_no(r,P.ks.slice(0,4),ok),fig:{w:R.w,h:R.h,els:R.els},alt:'a row of shapes with one box hidden: '+items.slice(0,Math.min(L,10)).map((k,i)=>i===h?'?':k).join(', ')}},
  r=>{const P=g12_pat(r),k=P.u.length,items=[];for(let i=0;i<3*k&&i<10;i++)items.push(P.u[i%k]);const R=g12_row(items,-1,32),ok=P.u.join(', ');
    const rot=new Set(P.u.map((_,i)=>P.u.slice(i).concat(P.u.slice(0,i)).join(', ')));const rep=P.u.slice(0,k-1).concat([P.ks[3]]);
    const pool=[P.u.concat(P.u[0]).join(', '),P.u.slice(0,k-1).join(', '),rep.join(', '),P.ks.slice(0,3).join(', ')].filter(x=>!rot.has(x));
    return{q:'Which part of this pattern repeats?',ok,no:g12_no(r,pool,ok),fig:{w:R.w,h:R.h,els:R.els},alt:'a row of shapes: '+items.join(', ')}}],
 E:[r=>{const u=shuf(r,[1,2,3,4,5,6,7,8,9]).slice(0,3).map(String),k=3,p=ri(r,8,15),items=[];for(let i=0;i<6;i++)items.push(u[i%k]);const R=g12_row(items,-1,30);
    for(let i=0;i<6;i++)R.els.push(g12_T(27+i*30,R.h+4,String(i+1),{size:8,anchor:'middle',color:'#555'}));const v=u[(p-1)%k],j=(p-1)%k+1;
    return{q:`The pattern keeps going. What number will be in place ${p}? Explain.`,a:`${v}. The pattern ${u.join(', ')} repeats every 3 places, so place ${p} is like place ${j}, which is ${v}.`,fig:{w:R.w,h:R.h+12,els:R.els},alt:'a row of number boxes numbered 1 to 6 under them: '+items.join(', ')}},
  r=>{const P=g12_pat(r),k=P.u.length,L=k===2?8:Math.min(3*k,12),items=[];for(let i=0;i<L;i++)items.push(P.u[i%k]);const p=ri(r,k,L-1),right=items[p];const wrong=pick(r,P.ks.slice(0,4).filter(x=>x!==right));items[p]=wrong;
    const cell=L>10?28:32,R=g12_row(items,-1,cell);for(let i=0;i<L;i++)R.els.push(g12_T(12+cell/2+i*cell,R.h+4,String(i+1),{size:8,anchor:'middle',color:'#555'}));
    return{q:'One shape in this pattern is wrong. Which place is it, and what shape should be there?',a:`Place ${p+1}: it should be a ${right}, not a ${wrong}.`,fig:{w:R.w,h:R.h+12,els:R.els},alt:'a row of shapes numbered from 1: '+items.join(', ')}}]
});

/* =================================================================== */
const g12_COINS=[1,5,10,20],g12_BILLS=[20,50,100];
const g12_rm=r=>r()<.55?{v:pick(r,g12_COINS),k:'c'}:{v:pick(r,g12_BILLS),k:'b'};
FIGSK('m1-3-38',{   /* Recognize coins and bills up to ₱100 and their notations */
 F:[r=>{const it=g12_rm(r),M=g12_money([it],15,12),ok=`₱${it.v} ${it.k==='b'?'bill':'coin'}`;
    const pool=[`₱${it.v} ${it.k==='b'?'coin':'bill'}`,...g12_COINS.map(v=>`₱${v} coin`),...g12_BILLS.map(v=>`₱${v} bill`)].filter(s=>!(s==='₱100 coin'||s==='₱50 coin'||/^₱(1|5|10) bill$/.test(s)));
    return{q:'What money is this? Choose the coin or bill and its value.',ok,no:g12_no(r,pool,ok),fig:{w:M.w+30,h:58,els:M.els},alt:`a ${it.k==='b'?'paper rectangle':'round metal piece'} marked ₱${it.v}`}},
  r=>{const n=ri(r,3,6);let items;for(let t=0;t<20;t++){items=Array.from({length:n},()=>g12_rm(r));if(items.some(i=>i.k==='b')&&items.some(i=>i.k==='c'))break}
    if(!items.some(i=>i.k==='b'))items[0]={v:50,k:'b'};if(!items.some(i=>i.k==='c'))items[1]={v:5,k:'c'};
    const M=g12_money(items,12,12),wb=r()<.5,cnt=items.filter(i=>(i.k==='b')===wb).length;
    return{q:`How many ${wb?'bills':'coins'} are there?`,a:String(cnt),fig:{w:M.w+22,h:58,els:M.els},alt:'a row of money: '+items.map(g12_mdesc).join(', ')}}],
 C:[r=>{let items,s;for(let t=0;t<50;t++){const n=ri(r,2,4);items=Array.from({length:n},()=>r()<.7?{v:pick(r,[1,5,10,20]),k:'c'}:{v:pick(r,[20,50]),k:'b'});s=g12_sum(items.map(i=>i.v));if(s<=100)break}
    if(s>100){items=[{v:50,k:'b'},{v:10,k:'c'},{v:5,k:'c'}];s=65}
    const M=g12_money(items,12,12);
    return{q:'How much money is there in all?',a:`₱${s} (${items.map(i=>'₱'+i.v).join(' + ')})`,fig:{w:M.w+22,h:58,els:M.els},alt:'a row of money: '+items.map(g12_mdesc).join(', ')}},
  r=>{const vals=shuf(r,[{v:1,k:'c'},{v:5,k:'c'},{v:10,k:'c'},{v:20,k:'c'},{v:50,k:'b'},{v:100,k:'b'}]).slice(0,4),M=g12_money(vals,12,12,true);
    const srt=vals.slice().sort((a,b)=>a.v-b.v),ok=srt.map(i=>'₱'+i.v).join(', ');
    const pool=[srt.slice().reverse().map(i=>'₱'+i.v).join(', '),vals.map(i=>'₱'+i.v).join(', '),[srt[1],srt[0],srt[2],srt[3]].map(i=>'₱'+i.v).join(', '),[srt[0],srt[2],srt[1],srt[3]].map(i=>'₱'+i.v).join(', ')];
    return{q:'Which list puts this money in order from least to greatest value?',ok,no:g12_no(r,pool,ok),fig:{w:M.w+22,h:66,els:M.els},alt:'money labeled A to D: '+vals.map((i,j)=>`${g12_LET[j]} ${g12_mdesc(i)}`).join(', ')}}],
 E:[r=>{let items,s;for(let t=0;t<50;t++){items=Array.from({length:ri(r,2,4)},()=>r()<.75?{v:pick(r,[1,5,10,20]),k:'c'}:{v:pick(r,[20,50]),k:'b'});s=g12_sum(items.map(i=>i.v));if(s<=95&&s>=8)break}
    if(s>95||s<8){items=[{v:20,k:'b'},{v:10,k:'c'},{v:5,k:'c'}];s=35}
    const d=pick(r,[-5,-3,-2,-1,0,1,2,3,5]),p=Math.max(2,s+d),th=pick(r,['pack of biscuits','bottle of juice','notebook','bag of pandesal','box of crayons']),M=g12_money(items,12,12);
    const a=p<s?`Yes. The money is ₱${s} in all, which is more than ₱${p}.`:p===s?`Yes. The money is ₱${s} in all, which is exactly ₱${p}.`:`No. The money is only ₱${s} in all, which is less than ₱${p}.`;
    return{q:`At the sari-sari store, a ${th} costs ₱${p}. Is this money enough to buy it? Explain.`,a,fig:{w:M.w+22,h:58,els:M.els},alt:'a row of money: '+items.map(g12_mdesc).join(', ')}},
  r=>{const [b,s]=pick(r,[[20,5],[20,10],[50,10],[100,20],[100,50],[10,5],[50,5],[20,1],[10,1]]),bk=b===10?'c':'b',sk=s===50?'b':'c';const els=[];
    const M1=g12_money([{v:b,k:bk}],12,12),M2=g12_money([{v:s,k:sk}],12+M1.w+60,12);
    els.push(...M1.els,g12_T(12+M1.w+30,33,'=',{size:16,anchor:'middle',bold:true}),...M2.els,g12_T(12+M1.w+60+M2.w+8,33,'× ?',{size:13,bold:true}));
    const n=b/s;
    const sn=sk==='b'?'bill':'coin';return{q:`How many ₱${s} ${sn}s have the same value as one ₱${b} ${bk==='b'?'bill':'coin'}? Explain.`,a:`${n} ${sn}s, because ${Array(n).fill(s).join(' + ')} = ${b}.`,fig:{w:12+M1.w+60+M2.w+48,h:58,els},alt:`a ₱${b} ${bk==='b'?'bill':'coin'}, an equals sign, a ₱${s} ${sn} and "times ?"`}}]
});

/* =================================================================== */
function g12_circPiece(k,cx,cy,R,rot,fill){const o={fill:fill||'#ddd'};if(k==='circle')return[['circle',cx,cy,R,o]];if(k==='half')return[['sector',cx,cy,R,rot,rot+180,o]];return[['sector',cx,cy,R,rot,rot+90,o]]}
function g12_piece(k,W,H,R,rot){if(k==='circle')return[['circle',W/2,H/2,R,{fill:'#ddd'}]];const span=k==='half'?180:90,P=[[0,0],...g12_arc(0,0,R,rot,rot+span)];
  const xs=P.map(p=>p[0]),ys=P.map(p=>p[1]),dx=W/2-(Math.min(...xs)+Math.max(...xs))/2,dy=H/2-(Math.min(...ys)+Math.max(...ys))/2;return[['sector',+(dx).toFixed(1),+(dy).toFixed(1),R,rot,rot+span,{fill:'#ddd'}]]}
const g12_CDESC={circle:'a round closed curve with no straight sides',half:'a figure with one straight side and one curved side; the straight side goes across the middle of the round part',quarter:'a figure with two straight sides of equal length meeting at a square corner, and one curved side'};
FIGSK('m2-1-47',{   /* Represent and describe circles, half circles and quarter circles */
 F:[r=>{const k=pick(r,['circle','half','quarter']),R=ri(r,34,48),rot=ri(r,0,3)*90,els=g12_piece(k,120,120,k==='quarter'?R+10:R,rot);
    const ok={circle:'circle',half:'half circle',quarter:'quarter circle'}[k];
    return{q:'What is the name of this shape?',ok,no:g12_no(r,['circle','half circle','quarter circle','triangle'],ok),fig:{w:120,h:120,els},alt:g12_CDESC[k]}},
  r=>{const n=pick(r,[2,4]),R=ri(r,36,46),cx=60,cy=58,rot=ri(r,0,3)*90,els=[['circle',cx,cy,R,{fill:'#fff'}]],s=ri(r,0,n-1),st=360/n;
    els.push(['sector',cx,cy,R,rot+s*st,rot+(s+1)*st,{fill:'#bbb'}]);for(let i=0;i<n;i++){const p=g12_arc(cx,cy,R,rot+i*st,rot+i*st,1)[0];els.push(['line',cx,cy,p[0],p[1]])}
    const ok=n===2?'a half circle':'a quarter circle';
    return{q:'The circle is cut into equal parts. What is the shaded part called?',ok,no:g12_no(r,['a half circle','a quarter circle','a whole circle','a triangle'],ok),fig:{w:120,h:116,els},alt:`a circle cut into ${n} equal parts by straight lines from the centre; one part is shaded (${n===2?['the right part','the bottom part','the left part','the top part'][((rot+s*180)/90)%4]:['the top right part','the bottom right part','the bottom left part','the top left part'][((rot+s*90)/90)%4]})`}}],
 C:[r=>{const c=pick(r,['4q','h2q','2h']),R=ri(r,38,46),cx=60,cy=58,rot=ri(r,0,3)*90,els=[['circle',cx,cy,R,{fill:'#eee'}]];const L=a=>{const p=g12_arc(cx,cy,R,a,a,1)[0];els.push(['line',cx,cy,p[0],p[1]])};
    if(c==='4q')[0,90,180,270].forEach(a=>L(rot+a));else if(c==='2h'){L(rot);L(rot+180)}else{L(rot);L(rot+180);L(rot+90)}
    const ask=c==='4q'?'quarter':c==='2h'?'half':pick(r,['quarter','half']),cnt={'4q':{quarter:4,half:0},'h2q':{quarter:2,half:1},'2h':{quarter:0,half:2}}[c][ask];
    return{q:`This circle is cut into pieces along the lines. How many ${ask} circles are there?`,a:String(cnt),fig:{w:120,h:116,els},
      alt:c==='4q'?'a circle cut by two straight lines through the centre that cross at square corners, making 4 equal pieces':c==='2h'?'a circle cut by one straight line through the centre into 2 equal pieces':'a circle cut by a line through the centre; one side is cut again by a line from the centre to the edge, making 1 big piece and 2 smaller equal pieces'}},
  r=>{const c=pick(r,[['quarter','whole circle',4],['quarter','half circle',2],['half','whole circle',2]]),R=ri(r,30,40),rot=ri(r,0,3)*90,els=g12_piece(c[0],110,110,R,rot);
    return{q:`How many pieces like this one are needed to make a ${c[1]} of the same size?`,a:String(c[2]),fig:{w:110,h:110,els},alt:g12_CDESC[c[0]]}}],
 E:[r=>{const R=ri(r,40,48),cx=60,cy=58,els=[['circle',cx,cy,R,{dash:true}]],k=ri(r,1,3),rot=ri(r,0,3)*90,half=k>=2&&r()<.5;
    [0,90,180,270].forEach(a=>{const p=g12_arc(cx,cy,R,a,a,1)[0];els.push(['line',cx,cy,p[0],p[1],{dash:true,w:.7}])});
    if(half){els.push(['sector',cx,cy,R,rot,rot+180,{fill:'#bbb'}]);if(k===3)els.push(['sector',cx,cy,R,rot+180,rot+270,{fill:'#ddd'}])}else for(let i=0;i<k;i++)els.push(['sector',cx,cy,R,rot+i*90,rot+(i+1)*90,{fill:i%2?'#ddd':'#bbb'}]);
    const pieces=half?(k===3?'one half circle and one quarter circle':'one half circle'):`${k} quarter circle${k>1?'s':''}`;
    return{q:`The shaded pieces (${pieces}) are put on a dashed circle of the same size. How many more quarter circles are needed to fill the whole circle? Explain.`,a:`${4-k}. A whole circle is 4 quarter circles${half?' and a half circle is 2 quarters':''}; ${k} quarter${k>1?'s are':' is'} already covered, so 4 − ${k} = ${4-k}.`,
      fig:{w:120,h:116,els},alt:`a dashed circle split into 4 equal parts; ${k} of the 4 parts are covered by shaded pieces (${pieces})`}},
  r=>{const ok=r()<.45,R=44,cx=60,cy=60,px=ok?cx:cx+pick(r,[-14,-10,10,14]),py=ok?cy:cy+pick(r,[-12,-9,9,12]);
    const dx=Math.sqrt(R*R-(py-cy)**2),dy=Math.sqrt(R*R-(px-cx)**2);const ang=(x,y)=>((Math.atan2(x-cx,-(y-cy))*180/Math.PI)+360)%360;
    const a0=ang(px,cy-dy),a1=ang(cx+dx,py),sh=[[px,py],...g12_arc(cx,cy,R,a0,a1<a0?a1+360:a1),[cx+dx,py]];
    const els=[['circle',cx,cy,R,{fill:'#fff'}],['poly',sh,{fill:'#bbb'}],['line',px,cy-dy,px,cy+dy],['line',cx-dx,py,cx+dx,py],['dot',cx,cy,{r:1.8}],g12_T(px<cx?cx+5:cx-5,py>cy?cy-5:cy+12,'centre',{size:8,anchor:px<cx?'start':'end'})];
    return{q:'Is the shaded piece a quarter circle? Explain.',a:ok?'Yes. The two lines cross at the centre at a square corner, so the circle is cut into 4 equal pieces. The shaded piece is one of them.':'No. The two lines do not cross at the centre, so the 4 pieces are not equal. A quarter circle is one of 4 equal pieces.',
      fig:{w:124,h:120,els},alt:`a circle with its centre marked; one straight line goes up and down and one goes across${ok?', and they cross at the centre at a square corner':`, and they cross ${px<cx?'left':'right'} of and ${py<cy?'above':'below'} the centre, so the pieces have different sizes`}; the top right piece is shaded`}}]
});

/* =================================================================== */
/* composite figures: list of pieces {k,el,desc} */
function g12_comp(t,x,y){const P=[];
  if(t==='house'){P.push({k:'square',e:['rect',x+10,y+40,60,60,{fill:'#eee'}],d:'a four-sided piece with 4 equal sides'},{k:'triangle',e:['poly',[[x,y+40],[x+40,y],[x+80,y+40]],{fill:'#bbb'}],d:'a three-sided piece on top'})}
  if(t==='icecream'){P.push({k:'triangle',e:['poly',[[x+10,y+40],[x+70,y+40],[x+40,y+100]],{fill:'#ddd'}],d:'a three-sided piece pointing down'},{k:'half circle',e:['sector',x+40,y+40,30,270,450,{fill:'#eee'}],d:'a piece with one straight side and one curved side on top'})}
  if(t==='boat'){P.push({k:'rectangle',e:['rect',x,y+70,100,22,{fill:'#bbb'}],d:'a long four-sided piece with square corners at the bottom'},{k:'triangle',e:['poly',[[x+50,y],[x+50,y+70],[x+90,y+70]],{fill:'#eee'}],d:'a three-sided piece standing on it'})}
  if(t==='umbrella'){P.push({k:'half circle',e:['sector',x+50,y+48,46,270,450,{fill:'#ddd'}],d:'a piece with one straight side and one curved side on top'},{k:'rectangle',e:['rect',x+47,y+48,6,50,{fill:'#888'}],d:'a thin long four-sided piece below it'})}
  if(t==='tree'){P.push({k:'triangle',e:['poly',[[x+40,y],[x+80,y+70],[x,y+70]],{fill:'#bbb'}],d:'a three-sided piece on top'},{k:'rectangle',e:['rect',x+30,y+70,20,30,{fill:'#eee'}],d:'a four-sided piece with square corners below it, taller than it is wide'})}
  if(t==='lollipop'){P.push({k:'circle',e:['circle',x+40,y+30,28,{fill:'#ddd'}],d:'a round piece on top'},{k:'rectangle',e:['rect',x+37,y+58,6,46,{fill:'#eee'}],d:'a thin long four-sided piece below it'})}
  if(t==='fan'){P.push({k:'quarter circle',e:['sector',x+20,y+90,70,0,90,{fill:'#ddd'}],d:'a piece with two straight sides meeting at a square corner and one curved side'},{k:'rectangle',e:['rect',x+10,y+90,20,12,{fill:'#888'}],d:'a small four-sided piece with square corners at its corner'})}
  return P}
const g12_CT=['house','icecream','boat','umbrella','tree','lollipop','fan'];
const g12_cset=t=>g12_comp(t,0,0).map(p=>p.k).join(' and ');
function g12_poly(r,n,W,H){const cells=new Set(['0,0']);let g=0;while(cells.size<n&&g++<500){const a=pick(r,[...cells]).split(',').map(Number),d=pick(r,[[1,0],[-1,0],[0,1],[0,-1]]),b=[a[0]+d[0],a[1]+d[1]];if(b[0]>=0&&b[1]>=0&&b[0]<W&&b[1]<H)cells.add(b.join(','))}return[...cells].map(s=>s.split(',').map(Number))}
FIGSK('m2-1-48',{   /* Compose and decompose composite figures */
 F:[r=>{const t=pick(r,g12_CT),P=g12_comp(t,15,12),ok=g12_cset(t);
    return{q:'Which shapes make this figure?',ok,no:g12_no(r,g12_CT.map(g12_cset).concat(['circle and triangle','square and rectangle']),ok),fig:{w:130,h:120,els:P.map(p=>p.e)},alt:'a figure made of '+P.map(p=>p.d).join(' and ')}},
  r=>{const n=ri(r,3,8),cells=g12_poly(r,n,4,3),c=22,x=12,y=12,els=[['grid',x,y,4,3,c]];cells.forEach(([i,j])=>els.push(['rect',x+i*c,y+j*c,c,c,{fill:'#bbb'}]));
    return{q:'This figure is made of small squares on a grid. How many small squares make it?',a:String(cells.length),fig:{w:x+4*c+12,h:y+3*c+12,els},alt:`a figure on a square grid made of ${cells.length} shaded squares joined edge to edge`}}],
 C:[r=>{const c=26,x=12,y=12,els=[['grid',x,y,5,3,c,{color:'#ccc'}]],cells=g12_poly(r,ri(r,3,6),5,3);let sq=0,tr=0;const kd=cells.map(()=>r()<.45);if(kd.every(Boolean))kd[0]=false;if(!kd.some(Boolean))kd[kd.length-1]=true;
    cells.forEach(([i,j],ci)=>{const X=x+i*c,Y=y+j*c;if(kd[ci]){tr++;const v=ri(r,0,3),P=[[X,Y],[X+c,Y],[X+c,Y+c],[X,Y+c]];P.splice(v,1);els.push(['poly',P,{fill:'#ddd'}])}else{sq++;els.push(['rect',X,Y,c,c,{fill:'#888'}])}});
    return{q:'This figure is made of small squares (dark) and triangles (light). How many squares and how many triangles are there?',a:`${sq} square${sq===1?'':'s'} and ${tr} triangle${tr===1?'':'s'}`,fig:{w:x+5*c+12,h:y+3*c+12,els},alt:`a figure on a square grid made of ${sq} dark full squares and ${tr} light half-square pieces with three sides`}},
  r=>{const k=ri(r,1,3),ask=pick(r,['circles','rectangles']),els=[],x=10,y=10,cw=52;
    for(let i=0;i<k;i++){const X=x+i*(cw+6);els.push(['rect',X,y+14,cw,30,{fill:'#eee'}],['circle',X+13,y+52,8,{fill:'#bbb'}],['circle',X+cw-13,y+52,8,{fill:'#bbb'}])}
    const E=x+k*(cw+6);els.push(['rect',E,y,30,44,{fill:'#ddd'}],['poly',[[E+30,y+14],[E+50,y+44],[E+30,y+44]],{fill:'#fff'}],['circle',E+8,y+52,8,{fill:'#bbb'}],['circle',E+30,y+52,8,{fill:'#bbb'}]);
    const cnt=ask==='circles'?2*k+2:k+1;
    return{q:`This toy train is made of shapes. How many ${ask} are there?`,a:String(cnt),fig:{w:E+72,h:y+68,els},alt:`a toy train: an engine made of one tall four-sided piece with square corners, a three-sided front piece and 2 round wheels, pulling ${k} car${k>1?'s':''}; each car is one long four-sided piece with square corners on 2 round wheels`}}],
 E:[r=>{const c=26,x=12,y=12,els=[['grid',x,y,5,3,c,{color:'#ccc'}]];let cells,sq,tr,tries=0;
    do{cells=g12_poly(r,ri(r,3,7),5,3);const kinds=cells.map(()=>r()<.5);tr=kinds.filter(Boolean).length;sq=cells.length-tr;cells=cells.map((cl,i)=>[cl,kinds[i]])}while((tr%2||tr===0)&&tries++<50);
    if(tr%2||tr===0){cells=[[[0,0],true],[[1,0],false],[[2,0],true]];sq=1;tr=2}
    cells.forEach(([[i,j],t])=>{const X=x+i*c,Y=y+j*c;if(t){const v=ri(r,0,3),P=[[X,Y],[X+c,Y],[X+c,Y+c],[X,Y+c]];P.splice(v,1);els.push(['poly',P,{fill:'#ddd'}])}else els.push(['rect',X,Y,c,c,{fill:'#888'}])});
    return{q:'Two of the light triangles make one small square of the grid. How many small squares does this whole figure cover? Explain.',a:`${sq+tr/2} squares: ${sq} full square${sq===1?'':'s'} + ${tr} triangles (${tr} ÷ 2 = ${tr/2} squares) = ${sq+tr/2}.`,
      fig:{w:x+5*c+12,h:y+3*c+12,els},alt:`a figure on a square grid made of ${sq} dark full squares and ${tr} light half-square pieces with three sides`}},
  r=>{const t=pick(r,g12_CT),P=g12_comp(t,15,12),m=ri(r,0,P.length-1),els=P.map((p,i)=>{if(i!==m)return p.e;const e=p.e.slice();e[e.length-1]={dash:true};return e});const ok=P[m].k;
    return{q:'One piece of this figure is missing; its place is shown with a dashed outline. Which shape is the missing piece?',ok,no:g12_no(r,['square','triangle','rectangle','circle','half circle','quarter circle'],ok),
      fig:{w:130,h:120,els},alt:'a figure made of '+P.map((p,i)=>i===m?`a dashed empty outline of ${p.d.replace(/^a /,'')}`:p.d).join(' and ')}}]
});

/* =================================================================== */
function g12_slideFig(S,c,cols,rows,pos,mir){const els=[['grid',10,10,cols,rows,c,{color:'#bbb'}]];
  pos.forEach(p=>els.push(['poly',g12_gp(p.m?g12_mir(S):S.p,10,10,c,p.x,p.y),p.o]));return{w:20+cols*c,h:20+rows*c,els}}
FIGSK('m2-1-49',{   /* One-direction multi-step slide */
 F:[r=>{const S=pick(r,g12_SL),d=ri(r,S.w,6),cols=S.w+d+2,rows=S.h+2,x0=1,y0=1,left=r()<.35;
    const a=left?x0+d:x0,b=left?x0:x0+d;const f=g12_slideFig(S,16,cols,rows,[{x:a,y:y0,o:{fill:'#fff',w:1.3}},{x:b,y:y0,o:{fill:'#bbb',w:1.3}}]);
    return{q:`The white shape slid to the grey shape. How many squares did it slide, and which way?`,a:`${d} squares to the ${left?'left':'right'}`,fig:f,alt:`a square grid with ${S.d} in white and the same figure in grey, ${d} squares to the ${left?'left':'right'} of it on the same rows`}},
  r=>{const S=pick(r,g12_SL),dir=pick(r,['right','left','up','down']),h=dir==='right'||dir==='left',d=ri(r,h?S.w:S.h,h?S.w+2:S.h+1);const cols=h?S.w+d+2:S.w+4,rows=h?S.h+2:S.h+d+2;
    let A={x:1,y:1},B={x:1,y:1};if(dir==='right')B.x+=d;if(dir==='left')A.x+=d;if(dir==='down')B.y+=d;if(dir==='up')A.y+=d;
    const f=g12_slideFig(S,16,cols,rows,[{x:A.x,y:A.y,o:{fill:'#fff',w:1.3}},{x:B.x,y:B.y,o:{fill:'#bbb',w:1.3}}]);
    return{q:'The white shape slid to the grey shape. Which way did it slide?',ok:dir,no:['right','left','up','down'].filter(x=>x!==dir),fig:f,alt:`a square grid with ${S.d} in white and the same figure in grey, ${d} squares ${dir==='up'?'above':dir==='down'?'below':'to the '+dir+' of'} it`}}],
 C:[r=>{const S=pick(r,g12_SL),s1=ri(r,S.w,S.w+2),s2=ri(r,1,5),cols=S.w+s1+s2+2,rows=S.h+2,f=g12_slideFig(S,16,cols,rows,[{x:1,y:1,o:{fill:'#bbb',w:1.3}},{x:1+s1,y:1,o:{dash:true,w:1.1}}]);
    return{q:`The grey shape slid ${s1} square${s1>1?'s':''} to the right to the dashed shape. Then it slides ${s2} more square${s2>1?'s':''} to the right. How many squares to the right of the grey shape will it be in all?`,a:`${s1+s2} squares (${s1} + ${s2})`,fig:f,alt:`a square grid with ${S.d} shaded grey and the same figure drawn dashed ${s1} squares to its right`}},
  r=>{const S=pick(r,g12_SL),up=r()<.5,m=up?S.h:S.w,s1=ri(r,m,m+1),s2=ri(r,m,m+1),c=up?12:15;let f;
    if(up){const rows=S.h+s1+s2+1,y3=1,y2=1+s2,y1=1+s1+s2;f=g12_slideFig(S,c,S.w+4,rows,[{x:2,y:y1,o:{fill:'#bbb',w:1.3}},{x:2,y:y2,o:{dash:true}},{x:2,y:y3,o:{fill:'#fff',w:1.6}}])}
    else f=g12_slideFig(S,c,S.w+s1+s2+2,S.h+2,[{x:1,y:1,o:{fill:'#bbb',w:1.3}},{x:1+s1,y:1,o:{dash:true}},{x:1+s1+s2,y:1,o:{fill:'#fff',w:1.6}}]);
    const dir=up?'up':'to the right';
    return{q:`A shape slid in two steps: from the grey place, to the dashed place, then to the white place. How many squares did it slide in all, and which way?`,a:`${s1+s2} squares ${dir} (${s1} + ${s2})`,fig:f,
      alt:`a square grid with ${S.d} three times in a line: grey, then dashed ${s1} square${s1>1?'s':''} ${up?'higher':'to the right'}, then white ${s2} more square${s2>1?'s':''} ${up?'higher':'to the right'}`}}],
 E:[r=>{const S=pick(r,g12_SL),a=ri(r,Math.ceil(S.h/2),3),c=13,rows=S.h+2*a+1,f=g12_slideFig(S,c,S.w+4,rows,[{x:2,y:1+2*a,o:{dash:true,w:1.2}},{x:2,y:1,o:{fill:'#bbb',w:1.3}}]);
    return{q:'The dashed shape slid up two times, the same number of squares each time, and ended at the grey shape. How many squares was each slide? How do you slide it back to where it started?',
      a:`Each slide was ${a} square${a>1?'s':''} up (${2*a} in all). To go back, slide it ${2*a} squares down.`,fig:f,alt:`a square grid with ${S.d} drawn dashed, and the same figure in grey ${2*a} squares straight above it`}},
  r=>{const S=pick(r,g12_SL),d=ri(r,S.w+1,5),m=r()<.5,f=g12_slideFig(S,16,S.w+d+2,S.h+2,[{x:1,y:1,o:{fill:'#fff',w:1.3}},{x:1+d,y:1,o:{fill:'#bbb',w:1.3},m}]);
    return{q:'Ana says the grey shape is the white shape after a slide. Is she right? Explain.',a:m?'No. The grey shape is flipped (it faces the other way). A slide only moves a shape; it does not flip or turn it.':`Yes. The grey shape is the same size and faces the same way; it moved ${d} squares to the right.`,
      fig:f,alt:`a square grid with ${S.d} in white and a grey figure ${d} squares to its right`+(m?' that is its mirror image, facing the other way':' that looks exactly the same and faces the same way')}}]
});

/* =================================================================== */
const g12_EST=[{n:'pencil',v:15,u:'cm'},{n:'crayon',v:8,u:'cm'},{n:'eraser',v:5,u:'cm'},{n:'notebook',v:25,u:'cm'},{n:'spoon',v:15,u:'cm'},
  {n:'classroom door',v:2,u:'m'},{n:'blackboard',v:4,u:'m'},{n:'jeepney',v:5,u:'m'},{n:'classroom',v:8,u:'m'},{n:'basketball court',v:28,u:'m'}];
function g12_sketch(n,x,y){const T=g12_T;
  if(n==='pencil'||n==='crayon')return g12_obj(n,x,y+20,n==='pencil'?110:70);
  if(n==='eraser')return[['rect',x,y+10,50,24,{fill:'#eee'}],['line',x+18,y+10,x+18,y+34,{w:.7}]];
  if(n==='notebook')return[['rect',x,y,70,52,{fill:'#eee'}],['line',x+10,y,x+10,y+52,{w:.7}],['line',x+18,y+14,x+62,y+14,{w:.5}],['line',x+18,y+24,x+62,y+24,{w:.5}],['line',x+18,y+34,x+62,y+34,{w:.5}]];
  if(n==='spoon')return[['poly',g12_ell(x+14,y+26,14,8,0,360),{fill:'#ddd'}],['rect',x+28,y+23,70,6,{fill:'#ddd'}]];
  if(n==='classroom door')return[['rect',x,y,40,80,{fill:'#ddd'}],['circle',x+32,y+42,2.5,{fill:'#000'}]];
  if(n==='blackboard')return[['rect',x,y,130,50,{fill:'#888'}],['rect',x-4,y+50,138,5,{fill:'#bbb'}]];
  if(n==='jeepney')return[['rect',x,y+10,120,30,{fill:'#ddd'}],['poly',[[x+120,y+18],[x+136,y+24],[x+136,y+40],[x+120,y+40]],{fill:'#bbb'}],...[0,1,2,3].map(i=>['rect',x+10+i*26,y+15,18,10,{fill:'#fff'}]),['circle',x+24,y+42,8,{fill:'#888'}],['circle',x+112,y+42,8,{fill:'#888'}]];
  if(n==='classroom')return[['rect',x,y,130,60,{fill:'#eee'}],...[0,1,2].map(i=>['rect',x+15+i*40,y+20,22,16,{fill:'#bbb'}])];
  if(n==='basketball court')return[['rect',x,y,140,64,{fill:'#eee'}],['line',x+70,y,x+70,y+64],['circle',x+70,y+32,12]];
  return[]}
FIGSK('m2-2-66',{   /* Estimate length using m or cm, and distance using m */
 F:[r=>{const o=pick(r,g12_EST),ou=o.u==='cm'?'m':'cm',ok=`about ${o.v} ${o.u}`;
    return{q:`About how long is a real ${o.n}?`,ok,no:g12_no(r,[`about ${o.v} ${ou}`,`about ${o.v*10} ${o.u}`,`about ${o.v*10} ${ou}`],ok),fig:{w:170,h:100,els:[...g12_sketch(o.n,15,8),g12_T(15,96,g12_cap(o.n),{size:10})]},alt:`a simple drawing of ${/^[ae]/.test(o.n)?'an':'a'} ${o.n}`}},
  r=>{const n=ri(r,2,6),U=34,x=14,th=pick(r,['blackboard','table','bench','window']),ok=`about ${n} m`,els=[['rect',x,12,n*U,40,{fill:th==='blackboard'?'#888':'#ddd'}],['rect',x,64,U,8,{fill:'#bbb'}],g12_T(x+U+6,72,'1 meter stick',{size:9})];
    return{q:`The stick is 1 meter long. About how long is the ${th}?`,ok,no:g12_no(r,[`about ${n} cm`,`about ${n+3} m`,`about ${n*10} m`,'about 1 m'],ok),fig:{w:x+Math.max(n*U,U+80)+14,h:82,els},alt:`a ${th} and below it a 1 meter stick; the ${th} is about ${n} times as long as the stick`}}],
 C:[r=>{const k=ri(r,3,9),S=24,x=12,els=[['rect',x,10,14,50,{fill:'#ddd'}],g12_T(x+7,72,'door',{size:9,anchor:'middle'})];
    for(let i=0;i<k;i++){const fx=x+26+i*S,fy=i%2?40:24;els.push(['poly',g12_ell(fx+8,fy,8,4,0,360,16),{fill:'#bbb'}])}
    const tx=x+26+k*S+6;els.push(['rect',tx,26,36,8,{fill:'#bbb'}],['line',tx+4,34,tx+4,54],['line',tx+32,34,tx+32,54],g12_T(tx+18,72,'table',{size:9,anchor:'middle'}),g12_T(x+26,88,'1 step = about 1 meter',{size:9}));
    return{q:'Mr. Cruz walked from the door to the table. Each footprint is one of his steps. About how far is the table from the door?',a:`about ${k} meters`,fig:{w:tx+50,h:94,els},alt:`a door on the left, a table on the right, and ${k} footprints between them; a note says 1 step is about 1 meter`}},
  r=>{const cm=r()<.6,real=cm?ri(r,40,99):ri(r,6,30),off=cm?ri(r,3,20):ri(r,1,5),est=r()<.5?real+off:real-off,th=cm?pick(r,['desk','window','table']):pick(r,['hallway','garden','stage']),u=cm?'cm':'m';
    const els=[['rect',12,14,200,30,{fill:'#eee'}],['line',12,58,212,58,{arrow:'both'}],g12_T(112,74,`measured: ${real} ${u}`,{size:10,anchor:'middle'}),g12_T(112,34,g12_cap(th),{size:10,anchor:'middle'})];
    return{q:`Jun estimated the length of the ${th} as ${est} ${u}. Then he measured it. How far off was his estimate?`,a:`${off} ${u} (${Math.max(real,est)} − ${Math.min(real,est)} = ${off})`,fig:{w:224,h:82,els},alt:`a long ${th} with a measuring arrow under it labeled measured: ${real} ${u}`}}],
 E:[r=>{const n=ri(r,8,20),sh=r()<.5,who=sh?'Lea':'Mr. Santos',els=[['rect',12,14,120,8,{fill:'#bbb'}],g12_T(140,22,'1 meter',{size:9}),['rect',12,36,sh?80:156,8,{fill:'#eee'}],g12_T(sh?100:176,44,`${who}'s step`,{size:9})];
    return{q:`${who} counted ${n} steps along the hallway and said it is ${n} meters long. Compare ${who}'s step with 1 meter. Is the hallway really longer or shorter than ${n} meters? Explain.`,
      a:sh?`Shorter. Each of Lea's steps is less than 1 meter, so ${n} steps are less than ${n} meters.`:`Longer. Each of Mr. Santos's steps is more than 1 meter, so ${n} steps are more than ${n} meters.`,
      fig:{w:sh?190:240,h:54,els},alt:`a bar showing 1 meter, and below it a bar showing ${who}'s step, which is ${sh?'shorter':'longer'} than 1 meter`}},
  r=>{const o=pick(r,g12_EST),wrong=r()<.65,ou=o.u==='cm'?'m':'cm',said=wrong?`${o.v} ${ou}`:`${o.v} ${o.u}`,who=pick(r,['Ben','Rosa','Kiko','Joy']);
    return{q:`${who} says a real ${o.n} is about ${said} long. Is this a sensible estimate? Explain.`,a:wrong?`No. ${o.v} ${ou} is ${ou==='m'?'far too long':'far too short'} for ${/^[ae]/.test(o.n)?'an':'a'} ${o.n}. It is about ${o.v} ${o.u} long.`:`Yes. ${/^[ae]/.test(o.n)?'An':'A'} ${o.n} is about ${o.v} ${o.u} long, and ${o.u==='cm'?'centimeters are used for short things':'meters are used for long things'}.`,
      fig:{w:170,h:100,els:[...g12_sketch(o.n,15,8),g12_T(15,96,g12_cap(o.n),{size:10})]},alt:`a simple drawing of ${/^[ae]/.test(o.n)?'an':'a'} ${o.n}`}}]
});

/* =================================================================== */
function g12_seq(r,maxN,len){for(let t=0;t<100;t++){const d=pick(r,[1,2,3,4,5,10,20,25,50,100].filter(v=>v<=maxN/len)),inc=r()<.55,a=inc?ri(r,1,maxN-d*(len-1)):ri(r,d*(len-1)+1,maxN);const s=Array.from({length:len},(_,i)=>inc?a+i*d:a-i*d);if(s.every(v=>v>=1&&v<=maxN))return{s,d,inc}}return{s:[2,4,6,8,10,12,14,16].slice(0,len),d:2,inc:true}}
FIGSK('m2-2-74',{   /* Create increasing or decreasing patterns */
 F:[r=>{const big=r()<.5,Q=g12_seq(r,big?1000:100,5),R=g12_row(Q.s.slice(0,4).map(String).concat(['']),4,big?40:34);
    return{q:'What number comes next in this pattern?',a:String(Q.s[4]),fig:{w:R.w,h:R.h,els:R.els},alt:'a row of number boxes: '+Q.s.slice(0,4).join(', ')+', then a box with a question mark'}},
  r=>{const d=ri(r,1,2),inc=r()<.6,k=4,h0=inc?ri(r,1,2):1+d*k+ri(r,0,1),hs=Array.from({length:k+1},(_,i)=>inc?h0+i*d:h0-i*d),B=13,els=[],base=12+B*Math.max(...hs);
    hs.slice(0,k).forEach((h,i)=>{for(let j=0;j<h;j++)els.push(['rect',12+i*30,base-(j+1)*B,B+6,B,{fill:'#ddd'}])});
    els.push(['rect',12+k*30,base-30,B+6,30,{dash:true}],g12_T(12+k*30+(B+6)/2,base-10,'?',{size:13,anchor:'middle',bold:true}));
    return{q:'The towers of blocks make a pattern. How many blocks will the next tower have?',a:String(hs[k]),fig:{w:12+k*30+40,h:base+10,els},alt:'towers of blocks with '+hs.slice(0,k).join(', ')+' blocks, then a question mark'}}],
 C:[r=>{const big=r()<.5,Q=g12_seq(r,big?1000:100,6),h=ri(r,1,4),R=g12_row(Q.s.map(String),h,big?40:34);
    return{q:'What number is missing from this pattern?',a:String(Q.s[h]),fig:{w:R.w,h:R.h,els:R.els},alt:'a row of number boxes: '+Q.s.map((v,i)=>i===h?'?':v).join(', ')}},
  r=>{const Q=g12_seq(r,r()<.5?1000:100,5),R=g12_row(Q.s.map(String),-1,40),ok=`${Q.inc?'add':'subtract'} ${Q.d} each time`;
    return{q:'What is the rule of this pattern?',ok,no:g12_no(r,[`${Q.inc?'subtract':'add'} ${Q.d} each time`,`${Q.inc?'add':'subtract'} ${Q.d+1} each time`,`${Q.inc?'add':'subtract'} ${2*Q.d} each time`],ok),fig:{w:R.w,h:R.h,els:R.els},alt:'a row of number boxes: '+Q.s.join(', ')}}],
 E:[r=>{const Q=g12_seq(r,r()<.5?1000:100,8),R=g12_row(Q.s.slice(0,4).map(String),-1,40);for(let i=0;i<4;i++)R.els.push(g12_T(32+i*40,R.h+4,String(i+1)+(['st','nd','rd','th'][i]),{size:8,anchor:'middle',color:'#555'}));
    return{q:'The pattern keeps going the same way. What is the 8th number? Show how you found it.',a:`${Q.s[7]}. The rule is ${Q.inc?'add':'subtract'} ${Q.d}: ${Q.s.slice(3).join(', ')}.`,fig:{w:R.w,h:R.h+12,els:R.els},alt:'a row of number boxes labeled 1st to 4th: '+Q.s.slice(0,4).join(', ')}},
  r=>{const Q=g12_seq(r,r()<.5?1000:100,6),p=ri(r,1,4),s=Q.s.slice();let w;for(let t=0;t<20;t++){w=s[p]+pick(r,[-3,-2,-1,1,2,3]);if(w>0&&!s.includes(w))break}s[p]=w;const R=g12_row(s.map(String),-1,40);
    return{q:'One number in this pattern is wrong. Which number is it, and what should it be? Explain.',a:`${w} is wrong; it should be ${Q.s[p]}, because the rule is ${Q.inc?'add':'subtract'} ${Q.d} each time.`,fig:{w:R.w,h:R.h,els:R.els},alt:'a row of number boxes: '+s.join(', ')}}]
});

/* =================================================================== */
function g12_lineEl(curved,x,y,r){if(!curved){const dy=ri(r,-20,20);return['line',x,y+25-dy,x+60,y+25+dy,{w:1.6}]}
  const t=ri(r,0,2);if(t===0)return['poly',g12_arc(x+30,y+48,34,-60,60),{open:true,w:1.6}];if(t===1){const p=[];for(let i=0;i<=24;i++)p.push([x+i*2.5,+(y+25+14*Math.sin(i/24*2*Math.PI)).toFixed(1)]);return['poly',p,{open:true,w:1.6}]}
  return['poly',g12_ell(x+30,y+25,28,18,200,470),{open:true,w:1.6}]}
const g12_SOLK=['box','can','ball','cone'];
function g12_solRow(ks){const els=[];ks.forEach((k,i)=>{els.push(...g12_solid(k,45+i*80,50),g12_T(45+i*80,100,g12_LET[i],{size:11,anchor:'middle',bold:true}))});return{w:ks.length*80+10,h:108,els}}
FIGSK('m2-3-96',{   /* Straight and curved lines, flat and curved surfaces */
 F:[r=>{const n=ri(r,4,6),cv=Array.from({length:n},()=>r()<.5);if(cv.every(Boolean))cv[0]=false;if(!cv.some(Boolean))cv[1]=true;const els=[];
    cv.forEach((c,i)=>{const x=12+(i%3)*84,y=10+Math.floor(i/3)*72;els.push(g12_lineEl(c,x,y,r),g12_T(x+30,y+66,g12_LET[i],{size:10,anchor:'middle',bold:true}))});
    const ask=r()<.5,cnt=cv.filter(c=>c===ask).length;
    return{q:`How many ${ask?'curved':'straight'} lines are there?`,a:`${cnt} (${cv.map((c,i)=>c===ask?g12_LET[i]:null).filter(Boolean).join(', ')})`,fig:{w:264,h:n>3?156:84,els},alt:'lines labeled '+cv.map((c,i)=>`${g12_LET[i]} ${c?'bends':'does not bend'}`).join(', ')}},
  r=>{const v=r()<.5,ks=shuf(r,v?['ball','box','can']:['box','can','cone']).concat([]),f=g12_solRow(ks),tgt=v?'ball':'box',i=ks.indexOf(tgt);
    return{q:`Which object has ${v?'only a curved surface':'only flat surfaces'}?`,ok:g12_LET[i],no:[0,1,2].filter(j=>j!==i).map(j=>g12_LET[j]),fig:f,alt:'objects '+ks.map((k,j)=>`${g12_LET[j]}: ${g12_SOL[k].desc}`).join('; ')}}],
 C:[r=>{const k=pick(r,g12_SOLK),S=g12_SOL[k],nm={box:'box',can:'can of sardines',ball:'ball',cone:'party hat that is closed at the bottom'}[k];
    return{q:`Look at this ${nm}. How many flat surfaces and how many curved surfaces does it have?`,a:`${S.flat} flat surface${S.flat===1?'':'s'} and ${S.curved} curved surface${S.curved===1?'':'s'}`,fig:{w:100,h:90,els:g12_solid(k,50,46)},alt:`a drawing of ${S.desc}`}},
  r=>{const v=r()<.5,others=v?['ball','can','cone']:['box','can','cone'],ks=shuf(r,[v?'box':'ball',...shuf(r,others).slice(0,2)]),i=ks.indexOf(v?'box':'ball'),f=g12_solRow(ks);
    return{q:v?'Which object cannot roll? Explain why.':'Which object has no flat surface at all?',ok:g12_LET[i],no:[0,1,2].filter(j=>j!==i).map(j=>g12_LET[j]),fig:f,alt:'objects '+ks.map((k,j)=>`${g12_LET[j]}: ${g12_SOL[k].desc}`).join('; ')}}],
 E:[r=>{const k=pick(r,['box','can','cone']),part=k==='cone'?'bottom':pick(r,['top','bottom']),cur=k!=='box';
    return{q:`The ${part} of this ${k==='can'?'can':k==='cone'?'cone':'box'} is a flat surface. Is the edge around it made of straight lines or a curved line? Explain how the surface and its edge are different.`,
      a:cur?`A curved line. The ${part} is flat, but its edge goes around in a circle, so the line bends. The surface covers a space; the line is only its border.`:`Straight lines. The ${part} is flat and its edge is 4 straight lines. The surface covers a space; the lines are only its border.`,
      fig:{w:100,h:90,els:g12_solid(k,50,46)},alt:`a drawing of ${g12_SOL[k].desc}`}},
  r=>{const k=pick(r,g12_SOLK),S=g12_SOL[k],lie=r()<.6;let f=S.flat,c=S.curved;if(lie){if(r()<.5)f=f===2?1:f===0?1:f===6?4:2;else c=c?0:1}const who=pick(r,['Ana','Gino','Mika','Noel']);
    const same=f===S.flat&&c===S.curved;
    return{q:`${who} says this object has ${f} flat surface${f===1?'':'s'} and ${c} curved surface${c===1?'':'s'}. Is ${who} right? Explain.`,a:same?`Yes. It has ${S.flat} flat and ${S.curved} curved surface${S.curved===1?'':'s'}.`:`No. It has ${S.flat} flat surface${S.flat===1?'':'s'} and ${S.curved} curved surface${S.curved===1?'':'s'}.`+(k==='ball'?' A ball is round all over.':k==='box'?' Every face of a box is flat.':''),
      fig:{w:100,h:90,els:g12_solid(k,50,46)},alt:`a drawing of ${S.desc}`}}]
});

/* =================================================================== */
function g12_tri(r){for(let t=0;t<200;t++){const a=ri(r,4,10),b=ri(r,4,10),c=ri(r,4,10);if(a+b>c+1&&a+c>b+1&&b+c>a+1){const S=14,x=(a*a+c*c-b*b)/(2*a),y=Math.sqrt(Math.max(1,c*c-x*x));const P=[[20,20+y*S],[20+a*S,20+y*S],[20+x*S,20]];const mx=Math.min(...P.map(p=>p[0]));if(mx<20)P.forEach(p=>p[0]+=20-mx);return{a,b,c,P,S}}}return{a:5,b:5,c:5,P:[[20,90],[90,90],[55,29]],S:14}}
function g12_triFig(T,labs){const [A,B,C]=T.P,els=[['poly',T.P,{fill:'#eee'}]];const L=(p,q,s)=>{const mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2,cx=(A[0]+B[0]+C[0])/3,cy=(A[1]+B[1]+C[1])/3;let nx=-(q[1]-p[1]),ny=q[0]-p[0];const d=Math.hypot(nx,ny)||1;nx/=d;ny/=d;if(nx*(mx-cx)+ny*(my-cy)<0){nx=-nx;ny=-ny}
    els.push(g12_T(mx+nx*6,my+ny*6+(ny>0.4?10:ny<-0.4?-2:4),s,{size:10,anchor:nx>0.3?'start':nx<-0.3?'end':'middle'}))};
  L(A,B,labs[0]);L(B,C,labs[1]);L(C,A,labs[2]);const W=Math.max(...T.P.map(p=>p[0]))+40,H=Math.max(...T.P.map(p=>p[1]))+24;return{w:W,h:H,els}}
FIGSK('m2-3-97',{   /* Identify and measure the perimeter of a plane figure */
 F:[r=>{const T=g12_tri(r),f=g12_triFig(T,[`${T.a} cm`,`${T.b} cm`,`${T.c} cm`]),s=T.a+T.b+T.c;
    return{q:'An ant walks once around the edge of this triangle. How far does it walk? (This is the perimeter.)',a:`${s} cm (${T.a} + ${T.b} + ${T.c})`,fig:f,alt:`a triangle with sides ${T.a} cm, ${T.b} cm and ${T.c} cm`}},
  r=>{const w=ri(r,2,6),h=ri(r,1,4),c=20,x=12,y=12,els=[['grid',x,y,w+1,h+1,c,{color:'#ccc'}],['rect',x,y,w*c,h*c,{fill:'#ddd',w:2}],g12_T(x,y+(h+1)*c+14,'Each small square side is 1 cm.',{size:9})];
    return{q:'Count the sides of the small squares around the shaded rectangle. What is its perimeter?',a:`${2*(w+h)} cm (${w} + ${h} + ${w} + ${h})`,fig:{w:Math.max(x+(w+1)*c+12,170),h:y+(h+1)*c+22,els},alt:`a shaded rectangle on a 1 cm square grid, ${w} squares long and ${h} square${h>1?'s':''} wide`}}],
 C:[r=>{const l=ri(r,4,15),w=ri(r,2,Math.min(9,l-1)),u=pick(r,['cm','m']),S=Math.min(14,180/l),x=14,y=14,els=[['rect',x,y,l*S,w*S,{fill:'#eee'}],g12_T(x+l*S/2,y+w*S+14,`${l} ${u}`,{size:10,anchor:'middle'}),g12_T(x+l*S+6,y+w*S/2+4,`${w} ${u}`,{size:10})];
    const th=u==='m'?pick(r,['garden plot','classroom floor','stage floor']):pick(r,['card','picture frame','notebook cover']);
    return{q:`This ${th} is a rectangle. What is its perimeter?`,a:`${2*(l+w)} ${u} (${l} + ${w} + ${l} + ${w})`,fig:{w:x+l*S+44,h:y+w*S+22,els},alt:`a rectangle ${l} ${u} long and ${w} ${u} wide; only one long side and one short side are labeled`}},
  r=>{const W=ri(r,3,6),H=ri(r,3,4),a=ri(r,1,W-1),b=ri(r,1,H-1),c=20,x=12,y=12,cor=pick(r,[0,1]);
    const P=cor?[[0,0],[W-a,0],[W-a,b],[W,b],[W,H],[0,H]]:[[0,0],[W,0],[W,H-b],[W-a,H-b],[W-a,H],[0,H]];
    const els=[['grid',x,y,W+1,H+1,c,{color:'#ccc'}],['poly',g12_gp(P,x,y,c),{fill:'#ddd',w:2}],g12_T(x,y+(H+1)*c+14,'Each small square side is 1 cm.',{size:9})];
    return{q:'What is the perimeter of the shaded figure? Count the unit sides all around it.',a:`${2*(W+H)} cm`,fig:{w:Math.max(x+(W+1)*c+12,170),h:y+(H+1)*c+22,els},alt:`on a 1 cm grid, an L-shaped figure: a ${W} by ${H} rectangle with a ${a} by ${b} corner cut away`}}],
 E:[r=>{const l=ri(r,4,12),w=ri(r,2,Math.min(8,l-1)),S=Math.min(14,170/l),x=14,y=14,els=[['rect',x,y,l*S,w*S,{fill:'#eee'}],g12_T(x+l*S/2,y+w*S+14,`${l} cm`,{size:10,anchor:'middle'}),g12_T(x+l*S+6,y+w*S/2+4,`${w} cm`,{size:10})];
    return{q:`Ben says the perimeter of this rectangle is ${l} + ${w} = ${l+w} cm. Is he right? Explain.`,a:`No. The perimeter goes all the way around, so all 4 sides are added: ${l} + ${w} + ${l} + ${w} = ${2*(l+w)} cm.`,fig:{w:x+l*S+44,h:y+w*S+22,els},alt:`a rectangle labeled ${l} cm long and ${w} cm wide`}},
  r=>{const T=g12_tri(r),s=T.a+T.b+T.c,f=g12_triFig(T,[`${T.a} cm`,`${T.b} cm`,'? cm']);
    return{q:`A string put once around this triangle is ${s} cm long. How long is the side marked "?"? Explain.`,a:`${T.c} cm, because ${s} − ${T.a} − ${T.b} = ${T.c}.`,fig:f,alt:`a triangle with two sides labeled ${T.a} cm and ${T.b} cm and the third side labeled ? cm`}}]
});
