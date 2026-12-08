/* Mathematics Grades 3–4: paper items with figures (points/lines, parallel/perpendicular, ruler, mass, capacity,
   chance experiments, bar graphs, slides, symmetry, reflections, protractor angles, fraction models, data over time, line graphs).
   Original GuroPrep content. All helpers are prefixed g34_. */

/* ---------- shared helpers ---------- */
const g34_T=(x,y,s,o)=>['text',+x.toFixed(1),+y.toFixed(1),String(s),Object.assign({size:9},o||{})];
const g34_r1=v=>+v.toFixed(1);
const g34_rad=d=>d*Math.PI/180;
/* point at distance L from (x,y) in direction a (degrees, counter-clockwise from the positive x-axis; screen y points down) */
const g34_at=(x,y,a,L)=>[g34_r1(x+L*Math.cos(g34_rad(a))),g34_r1(y-L*Math.sin(g34_rad(a)))];
const g34_LET='ABCDEFGHJKLMNPRSTUVWXYZ'.split('');
const g34_letters=(r,n)=>shuf(r,g34_LET).slice(0,n);
const g34_uniq=(ok,list)=>{const s=new Set([String(ok)]),o=[];for(const x of list){if(!s.has(String(x))){s.add(String(x));o.push(x)}}return o.slice(0,3)};
const g34_plural=(n,w)=>n+' '+w+(n===1?'':'s');

/* ---------- points, lines, segments, rays ---------- */
const g34_KIND={point:'point',seg:'line segment',ray:'ray',line:'line'};
/* draws one figure from A through B; la/lb labels ('' for none) */
function g34_geo(kind,A,B,la,lb){const els=[],dx=B[0]-A[0],dy=B[1]-A[1],L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L;
  let nx=-uy,ny=ux;if(ny>0){nx=-nx;ny=-ny}
  const lab=(P,t)=>{if(t)els.push(g34_T(P[0]+nx*11,P[1]+ny*11+3,t,{anchor:'middle',size:10,bold:true}))};
  if(kind==='point'){els.push(['dot',A[0],A[1],{r:2.8}]);lab(A,la);return els}
  if(kind==='seg')els.push(['line',A[0],A[1],B[0],B[1],{w:1.4}]);
  if(kind==='ray')els.push(['line',A[0],A[1],g34_r1(B[0]+ux*28),g34_r1(B[1]+uy*28),{w:1.4,arrow:'end'}]);
  if(kind==='line')els.push(['line',g34_r1(A[0]-ux*26),g34_r1(A[1]-uy*26),g34_r1(B[0]+ux*26),g34_r1(B[1]+uy*26),{w:1.4,arrow:'both'}]);
  els.push(['dot',A[0],A[1],{r:2.6}],['dot',B[0],B[1],{r:2.6}]);lab(A,la);lab(B,lb);return els}
function g34_geoAlt(kind,la,lb){la=la||'one dot';lb=lb||'another dot';
  return kind==='point'?`a single dot${la!=='one dot'?' labelled '+la:''}, with nothing coming out of it`:
    kind==='seg'?`a straight path from ${la==='one dot'?'one dot':'a dot at '+la} to ${lb==='another dot'?'another dot':'a dot at '+lb}; it stops at both dots, with no arrowheads`:
    kind==='ray'?`a straight path that starts at ${la==='one dot'?'one dot':'a dot at '+la}, passes through ${lb==='another dot'?'another dot':'a dot at '+lb} and has an arrowhead only beyond ${lb==='another dot'?'the second dot':lb}`:
    `a straight path through ${la==='one dot'?'two dots':'dots at '+la+' and '+lb} with arrowheads at both ends`}
/* a figure placed in a box: start/end points with random slant and direction */
function g34_geoPts(r,x0,y0,w,h){const a=ri(r,-25,25)+(r()<.5?180:0);const cx=x0+w/2,cy=y0+h/2+4;
  const len=Math.min(w*0.42,80);const A=g34_at(cx,cy,a+180,len/2),B=g34_at(cx,cy,a,len/2);return[A,B]}

FIGSK('m3-1-104',{   /* Recognize, using models, and draw a point, line, line segment, and ray */
 F:[r=>{const k=pick(r,['point','seg','ray','line','seg','ray','line']),[a,b]=g34_letters(r,2);const [A,B]=g34_geoPts(r,0,0,200,90);
    const els=g34_geo(k,k==='point'?[100,50]:A,B,a,k==='point'?'':b);
    return{q:'What is this figure called?',ok:g34_KIND[k],no:Object.values(g34_KIND).filter(x=>x!==g34_KIND[k]).slice(0,3),
      fig:{w:200,h:90,els},alt:g34_geoAlt(k,a,k==='point'?'':b)}},
  r=>{const kinds=shuf(r,['seg','ray','line','point',pick(r,['seg','ray','line']),pick(r,['seg','ray','line'])]);const want=pick(r,['seg','ray','line']);
    const els=[];kinds.forEach((k,i)=>{const x0=(i%3)*120,y0=Math.floor(i/3)*75;els.push(g34_T(x0+6,y0+14,'('+(i+1)+')',{size:9}));
      const [A,B]=g34_geoPts(r,x0+8,y0+6,110,70);els.push(...g34_geo(k,k==='point'?[x0+62,y0+44]:A,B,'',''))});
    const n=kinds.filter(k=>k===want).length;const nm={seg:'line segments',ray:'rays',line:'lines'}[want];
    return{q:`How many of the six figures are ${nm}?`,a:String(n),fig:{w:360,h:150,els},
      alt:'six numbered figures: '+kinds.map((k,i)=>`(${i+1}) ${g34_geoAlt(k)}`).join('; ')}}],
 C:[r=>{const [a,b]=g34_letters(r,2),k=pick(r,['ray','ray','seg','line']);const [A,B]=g34_geoPts(r,0,0,220,90);const els=g34_geo(k,A,B,a,b);
    const ok=k==='ray'?`ray ${a}${b}`:k==='seg'?`segment ${a}${b}`:`line ${a}${b}`;
    const no=k==='ray'?[`ray ${b}${a}`,`segment ${a}${b}`,`line ${a}${b}`]:k==='seg'?[`ray ${a}${b}`,`line ${a}${b}`,`point ${a}`]:[`segment ${a}${b}`,`ray ${a}${b}`,`ray ${b}${a}`];
    return{q:'Which name is correct for this figure?',ok,no,fig:{w:220,h:90,els},alt:g34_geoAlt(k,a,b)}},
  r=>{const kinds=shuf(r,['point','seg','ray','line']),want=pick(r,['point','seg','ray','line']);const els=[];
    kinds.forEach((k,i)=>{const x0=(i%2)*150,y0=Math.floor(i/2)*80;els.push(g34_T(x0+6,y0+14,'Figure '+(i+1),{size:9,bold:true}));
      const [A,B]=g34_geoPts(r,x0+4,y0+10,145,70);els.push(...g34_geo(k,k==='point'?[x0+75,y0+50]:A,B,'',''))});
    const i=kinds.indexOf(want);
    return{q:`Which figure is a ${g34_KIND[want]}?`,ok:'Figure '+(i+1),no:[1,2,3,4].filter(j=>j!==i+1).map(j=>'Figure '+j),
      fig:{w:300,h:160,els},alt:'four figures: '+kinds.map((k,j)=>`Figure ${j+1} is ${g34_geoAlt(k)}`).join('; ')}}],
 E:[r=>{const [a,b]=g34_letters(r,2),k=pick(r,['seg','ray','line']);const [A,B]=g34_geoPts(r,0,0,220,90);
    const ans=k==='seg'?`Yes. It is a line segment: it has two endpoints, ${a} and ${b}, so it has a length you can measure.`:
      k==='ray'?`No. It is a ray: it has only one endpoint (${a}) and goes on forever past ${b}, so it has no length to measure.`:
      `No. It is a line: it has no endpoints and goes on forever in both directions, so it has no length to measure.`;
    return{q:'Can you measure the length of this figure with a ruler? Explain.',a:ans,fig:{w:220,h:90,els:g34_geo(k,A,B,a,b)},alt:g34_geoAlt(k,a,b)}},
  r=>{const [a,b]=g34_letters(r,2),k=pick(r,['ray','ray','seg','line']);const [A,B]=g34_geoPts(r,0,0,220,90);const nm=pick(r,['Liza','Paolo','Jessa','Mark']);
    const said=pick(r,k==='ray'?[`ray ${b}${a}`,`ray ${a}${b}`,`segment ${a}${b}`]:k==='seg'?[`ray ${a}${b}`,`segment ${a}${b}`]:[`ray ${a}${b}`,`line ${a}${b}`]);
    const right=k==='ray'?`ray ${a}${b}`:k==='seg'?`segment ${a}${b}`:`line ${a}${b}`;
    const why=k==='ray'?`it starts at the endpoint ${a} and goes on past ${b}; a ray is named with its endpoint first`:k==='seg'?`it stops at both ${a} and ${b}`:`it has arrowheads at both ends and goes on in both directions`;
    const ans=said===right?`Yes. ${right[0].toUpperCase()+right.slice(1)} is correct because ${why}.`:`No. It should be ${right}, because ${why}.`;
    return{q:`${nm} named this figure "${said}". Is ${nm} correct? Explain.`,a:ans,fig:{w:220,h:90,els:g34_geo(k,A,B,a,b)},alt:g34_geoAlt(k,a,b)}}]
});

/* ---------- parallel, intersecting, perpendicular ---------- */
/* a line through (cx,cy) at angle a with arrowheads, length L */
const g34_ln=(cx,cy,a,L,o)=>{const P=g34_at(cx,cy,a+180,L/2),Q=g34_at(cx,cy,a,L/2);return['line',P[0],P[1],Q[0],Q[1],Object.assign({w:1.3,arrow:'both'},o||{})]};
const g34_rmark=(x,y,a1,a2,s)=>{s=s||7;const P=g34_at(x,y,a1,s),Q=g34_at(x,y,a2,s),R=[g34_r1(P[0]+Q[0]-x),g34_r1(P[1]+Q[1]-y)];return['poly',[P,R,Q],{open:true,w:.9}]};
/* a pair of lines centred at (cx,cy): type par | per | int */
function g34_pair(r,type,cx,cy,L){const a=ri(r,-40,40);const els=[];
  if(type==='par'){const off=ri(r,11,15);const P=g34_at(cx,cy,a+90,off),Q=g34_at(cx,cy,a-90,off);els.push(g34_ln(P[0],P[1],a,L),g34_ln(Q[0],Q[1],a,L))}
  else if(type==='per'){els.push(g34_ln(cx,cy,a,L),g34_ln(cx,cy,a+90,L),g34_rmark(cx,cy,a,a+90))}
  else{const b=a+pick(r,[1,-1])*ri(r,30,55);els.push(g34_ln(cx,cy,a,L),g34_ln(cx,cy,b,L))}
  return els}
const g34_pairAlt={par:'two straight lines with arrowheads that run side by side, always the same distance apart, and never meet',
  per:'two straight lines with arrowheads that cross and make four square corners (a small square marks one corner)',
  int:'two straight lines with arrowheads that cross at a slant, making two narrow and two wide corners'};
const g34_pairName={par:'parallel lines',per:'perpendicular lines',int:'intersecting lines that are not perpendicular'};
/* polygon on a grid: count pairs of parallel sides */
function g34_parCount(P){const n=P.length,S=[];for(let i=0;i<n;i++){const A=P[i],B=P[(i+1)%n];S.push([B[0]-A[0],B[1]-A[1]])}let c=0;
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(S[i][0]*S[j][1]-S[i][1]*S[j][0]===0)c++;return c}
function g34_sideWords(P){const n=P.length,o=[];for(let i=0;i<n;i++){const A=P[i],B=P[(i+1)%n],dx=B[0]-A[0],dy=B[1]-A[1];const p=[];
    if(dx)p.push(`${Math.abs(dx)} ${dx>0?'right':'left'}`);if(dy)p.push(`${Math.abs(dy)} ${dy>0?'down':'up'}`);o.push(p.join(' and '))}return o.join('; ')}

FIGSK('m3-1-105',{   /* Recognize and draw parallel, intersecting, and perpendicular lines */
 F:[r=>{const t=pick(r,['par','per','int']);return{q:'Which words describe this pair of lines?',ok:g34_pairName[t],no:Object.keys(g34_pairName).filter(k=>k!==t).map(k=>g34_pairName[k]),
    fig:{w:170,h:130,els:g34_pair(r,t,85,65,120)},alt:g34_pairAlt[t]}},
  r=>{const want=pick(r,['par','per','int']),others=Object.keys(g34_pairName).filter(k=>k!==want);const types=shuf(r,[want,...others,pick(r,others)]);const els=[];
    types.forEach((t,i)=>{const x0=(i%2)*130,y0=Math.floor(i/2)*115;els.push(g34_T(x0+4,y0+12,'Pair '+(i+1),{bold:true}),...g34_pair(r,t,x0+65,y0+66,86))});
    const i=types.indexOf(want);const nm={par:'parallel lines',per:'perpendicular lines',int:'lines that intersect but are NOT perpendicular'}[want];
    return{q:`Which pair shows ${nm}?`,ok:'Pair '+(i+1),no:[1,2,3,4].filter(j=>j!==i+1).map(j=>'Pair '+j),fig:{w:260,h:230,els},
      alt:'four pairs of lines: '+types.map((t,j)=>`Pair ${j+1}: ${g34_pairAlt[t]}`).join('; ')}}],
 C:[r=>{const L=shuf(r,['a','b','c','d']),[h1,h2,v,s]=L;const xv=ri(r,55,95),xs=ri(r,150,190),as=ri(r,55,70)*(r()<.5?1:-1)+(r()<.5?0:0);
    const sa=as>0?as:180+as;const P=g34_at(xs,85,sa,80),Q=g34_at(xs,85,sa+180,80);
    const els=[['line',15,45,245,45,{w:1.3,arrow:'both'}],['line',15,125,245,125,{w:1.3,arrow:'both'}],['line',xv,12,xv,158,{w:1.3,arrow:'both'}],['line',P[0],P[1],Q[0],Q[1],{w:1.3,arrow:'both'}],
      g34_rmark(xv,45,0,-90),g34_rmark(xv,125,0,90),g34_T(252,49,h1,{size:11,bold:true}),g34_T(252,129,h2,{size:11,bold:true}),g34_T(xv+6,20,v,{size:11,bold:true})];
    const top=P[1]<Q[1]?P:Q;els.push(g34_T(top[0]+(top[0]>xs?6:-12),top[1]+12,s,{size:11,bold:true}));
    const k=ri(r,0,2);let q,ok;if(k===0){q=`Which line is parallel to line ${h1}?`;ok=h2}else if(k===1){q=`Which line is perpendicular to line ${h2}?`;ok=v}else{q=`Which line crosses line ${h1} but is NOT perpendicular to it?`;ok=s}
    return{q,ok:'line '+ok,no:L.filter(x=>x!==ok&&!(k===0&&x===h1)&&!(k===1&&x===h2)&&!(k===2&&x===h1)).map(x=>'line '+x),fig:{w:260,h:170,els},
      alt:`four lines: line ${h1} and line ${h2} go straight across, one above the other, always the same distance apart; line ${v} goes straight up and down and crosses both with square corners (marked); line ${s} slants and crosses line ${h1} and line ${h2} without square corners`}},
  r=>{const S=16;let P,kind;const t=ri(r,0,5),w=ri(r,3,6),h=ri(r,2,4),x=1,y=1;
    if(t===0)P=[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
    else if(t===1){const sh=ri(r,1,2);P=[[x+sh,y],[x+sh+w,y],[x+w,y+h],[x,y+h]]}
    else if(t===2){const a=ri(r,1,2),b=ri(r,1,2);P=[[x+a,y],[x+w+a+b-ri(r,1,2)+1,y],[x+w+a+b,y+h],[x,y+h]]}
    else if(t===3){P=[[x,y],[x+w,y],[x+w+ri(r,1,2),y+h],[x,y+h]]}
    else if(t===4){P=[[x,y+h],[x+w,y+h],[x+ri(r,1,w-1),y]]}
    else{P=[[x,y+ri(r,0,1)],[x+w,y],[x+w+1,y+h],[x+1,y+h-ri(r,1,2)+1]]}
    const n=g34_parCount(P);const W=(Math.max(...P.map(p=>p[0]))+2),H=(Math.max(...P.map(p=>p[1]))+2);
    const els=[['grid',0,0,W,H,S],['poly',P.map(p=>[p[0]*S,p[1]*S]),{fill:'#ddd',w:1.5}]];
    return{q:'How many pairs of parallel sides does this figure have?',ok:String(n),no:['0','1','2','3'].filter(v=>v!==String(n)).slice(0,3),fig:{w:W*S,h:H*S,els},
      alt:`a closed figure with ${P.length} straight sides on a square grid; going around from the top-left corner the sides go: ${g34_sideWords(P)}`}}],
 E:[r=>{const [p,q,t]=g34_letters(r,3).map(s=>s.toLowerCase());const horiz=r()<.5;const els=[];const tx=ri(r,70,140);
    if(horiz){els.push(['line',10,50,230,50,{w:1.3,arrow:'both'}],['line',10,110,230,110,{w:1.3,arrow:'both'}],['line',tx,10,tx,150,{w:1.3,arrow:'both'}],g34_rmark(tx,50,0,90),
      g34_T(236,54,p,{size:11,bold:true}),g34_T(236,114,q,{size:11,bold:true}),g34_T(tx+6,18,t,{size:11,bold:true}))}
    else{els.push(['line',60,10,60,150,{w:1.3,arrow:'both'}],['line',150,10,150,150,{w:1.3,arrow:'both'}],['line',10,tx-20,230,tx-20,{w:1.3,arrow:'both'}],g34_rmark(60,tx-20,0,-90),
      g34_T(66,20,p,{size:11,bold:true}),g34_T(156,20,q,{size:11,bold:true}),g34_T(236,tx-16,t,{size:11,bold:true}))}
    return{q:`Lines ${p} and ${q} are parallel. Line ${t} makes a square corner with line ${p} (see the mark). Is line ${t} also perpendicular to line ${q}? Explain.`,
      a:`Yes. Line ${q} runs the same way as line ${p}, so line ${t} crosses ${q} the same way it crosses ${p}, making square corners. Line ${t} is perpendicular to both lines.`,
      fig:{w:250,h:160,els},alt:`lines ${p} and ${q} run side by side, the same distance apart; line ${t} crosses both; a small square marks the square corner where ${t} meets ${p}; the corner at ${q} is not marked`}},
  r=>{const [m,n]=g34_letters(r,2).map(s=>s.toLowerCase());const nm=pick(r,['Ana','Ben','Carla','Dino']);const par=r()<.4;const g1=ri(r,2,4),g2=par?g1:g1+ri(r,1,2)*(r()<.5?1:-1)||1;
    const G2=Math.max(1,g2);const S=18,y1=40,xl=50,xr=210;const els=[['line',15,y1,245,y1,{w:1.3,arrow:'both'}]];
    const yl=y1+g1*S,yr=y1+G2*S,sl=(yr-yl)/(xr-xl);const ya=yl+sl*(15-xl),yb=yl+sl*(245-xl);els.push(['line',15,g34_r1(ya),245,g34_r1(yb),{w:1.3,arrow:'both'}]);
    els.push(['line',xl,y1,xl,yl,{dash:1,w:.8}],['line',xr,y1,xr,g34_r1(yr),{dash:1,w:.8}],g34_T(xl+4,(y1+yl)/2+3,g1+' cm',{size:8}),g34_T(xr+4,(y1+yr)/2+3,G2+' cm',{size:8}),
      g34_T(250,y1+4,m,{size:11,bold:true}),g34_T(250,yb+4,n,{size:11,bold:true}));
    const same=g1===G2;
    return{q:`${nm} says lines ${m} and ${n} are parallel because they do not cross in this drawing. Is ${nm} right? Explain using the distances shown.`,
      a:same?`Yes. The distance between the lines is ${g1} cm at both places, so they stay the same distance apart and never meet. They are parallel.`:
        `No. The distance changes from ${g1} cm to ${G2} cm, so the lines get ${G2<g1?'closer to the right':'closer to the left'}. If they are extended, they will meet, so they are intersecting lines, not parallel.`,
      fig:{w:265,h:Math.max(yb,ya,yr)+20,els},alt:`two straight lines with arrowheads, line ${m} on top and line ${n} below; the gap between them is marked ${g1} cm at the left and ${G2} cm at the right`}}]
});

/* ---------- ruler and equal segments ---------- */
const g34_CM=20;
/* ruler from x0 at y (top edge), n cm long */
function g34_ruler(x0,y,n){const els=[['rect',x0-8,y,n*g34_CM+16,30,{fill:'#eee'}]];
  for(let i=0;i<=n*2;i++){const x=x0+i*g34_CM/2,big=i%2===0;els.push(['line',x,y,x,y+(big?10:6),{w:.8}]);if(big)els.push(g34_T(x,y+21,i/2,{size:8,anchor:'middle'}))}
  els.push(g34_T(x0+n*g34_CM+11,y+21,'cm',{size:8}));return els}
/* segment from mark s to mark e (cm) at height y with letters and dashed guides down to ruler top ry */
function g34_rseg(x0,s,e,y,ry,a,b){const xa=x0+s*g34_CM,xb=x0+e*g34_CM;return[['line',xa,y,xb,y,{w:1.6}],['dot',xa,y,{r:2.4}],['dot',xb,y,{r:2.4}],
  ['line',xa,y+3,xa,ry,{dash:1,w:.6,color:'#888'}],['line',xb,y+3,xb,ry,{dash:1,w:.6,color:'#888'}],g34_T(xa-3,y-5,a,{size:10,bold:true,anchor:'end'}),g34_T(xb+3,y-5,b,{size:10,bold:true})]}
const g34_f=v=>String(+v.toFixed(1));

FIGSK('m3-1-106',{   /* Identify and draw line segments of equal length using a ruler */
 F:[r=>{const n=ri(r,3,10),N=Math.max(n+1,8);const [a,b]=g34_letters(r,2);const els=[...g34_rseg(20,0,n,30,60,a,b),...g34_ruler(20,60,N)];
    return{q:`How long is segment ${a}${b}?`,a:n+' cm',fig:{w:N*g34_CM+56,h:95,els},alt:`segment ${a}${b} drawn above a centimetre ruler; ${a} is at the 0 mark and ${b} is at the ${n} cm mark`}},
  r=>{const n=ri(r,3,8),N=10;const L=g34_letters(r,8);const segs=shuf(r,[n,n+ri(r,1,2),n-1]);const els=[...g34_rseg(20,0,n,20,110,L[0],L[1])];
    segs.forEach((v,i)=>els.push(...g34_rseg(20,0,v,46+i*24,110,L[2+2*i],L[3+2*i])));els.push(...g34_ruler(20,110,N));
    const names=segs.map((v,i)=>L[2+2*i]+L[3+2*i]);const k=segs.indexOf(n);
    return{q:`All the segments start at 0. Which segment is equal in length to segment ${L[0]}${L[1]}?`,ok:names[k],no:names.filter((x,i)=>i!==k),fig:{w:N*g34_CM+56,h:145,els},
      alt:`segments above a centimetre ruler, all starting at 0: ${L[0]}${L[1]} ends at ${n} cm; `+segs.map((v,i)=>`${names[i]} ends at ${v} cm`).join('; ')}}],
 C:[r=>{const s=ri(r,1,4),n=ri(r,3,7),N=Math.max(s+n+1,10);const [a,b]=g34_letters(r,2);const els=[...g34_rseg(20,s,s+n,30,60,a,b),...g34_ruler(20,60,N)];
    return{q:`How long is segment ${a}${b}?`,ok:n+' cm',no:g34_uniq(n+' cm',[(s+n)+' cm',(n+1)+' cm',(n-1)+' cm',(n+2)+' cm']),fig:{w:N*g34_CM+56,h:95,els},alt:`segment ${a}${b} above a centimetre ruler; ${a} is at the ${s} cm mark and ${b} is at the ${s+n} cm mark`}},
  r=>{const n=ri(r,3,6),N=12,L=g34_letters(r,6);const lens=shuf(r,[n,n,n+pick(r,[1,-1])]);const els=[];
    lens.forEach((v,i)=>{const s=ri(r,0,N-v);els.push(...g34_rseg(20,s,s+v,22+i*26,100,L[2*i],L[2*i+1]))});els.push(...g34_ruler(20,100,N));
    const nm=lens.map((v,i)=>L[2*i]+L[2*i+1]);const odd=lens.findIndex(v=>lens.filter(w=>w===v).length===1);const pr=[0,1,2].filter(i=>i!==odd);
    const pairs=[[0,1],[0,2],[1,2]].map(([i,j])=>`${nm[i]} and ${nm[j]}`);const ok=`${nm[pr[0]]} and ${nm[pr[1]]}`;
    const el=els.filter(e=>e[0]==='line'&&!e[5].dash&&e[5].w===1.6).map(e=>[Math.round((e[1]-20)/g34_CM),Math.round((e[3]-20)/g34_CM)]);
    return{q:'Which two segments are equal in length?',ok,no:pairs.filter(p=>p!==ok),fig:{w:N*g34_CM+56,h:135,els},
      alt:'three segments above a centimetre ruler: '+nm.map((x,i)=>`${x} from the ${el[i][0]} cm mark to the ${el[i][1]} cm mark`).join('; ')}}],
 E:[r=>{const s=ri(r,1,4),n=ri(r,3,7),N=Math.max(s+n+1,10);const [a,b]=g34_letters(r,2);const nm=pick(r,['Ben','Rina','Jomar','Lea']);const right=r()<.25;const said=right?n:s+n;
    const els=[...g34_rseg(20,s,s+n,30,60,a,b),...g34_ruler(20,60,N)];
    return{q:`${nm} says segment ${a}${b} is ${said} cm long. Is ${nm} correct? Explain.`,a:right?`Yes. ${a}${b} goes from the ${s} cm mark to the ${s+n} cm mark, and ${s+n} − ${s} = ${n} cm.`:
      `No. ${nm} only read the mark at ${b}. The segment starts at the ${s} cm mark, not at 0, so its length is ${s+n} − ${s} = ${n} cm.`,
      fig:{w:N*g34_CM+56,h:95,els},alt:`segment ${a}${b} above a centimetre ruler; ${a} is at the ${s} cm mark and ${b} is at the ${s+n} cm mark`}},
  r=>{const n=ri(r,3,8),N=10,L=g34_letters(r,6);const lens=shuf(r,[n,n,n+.5]);const els=[];lens.forEach((v,i)=>els.push(...g34_rseg(20,0,v,22+i*26,100,L[2*i],L[2*i+1])));els.push(...g34_ruler(20,100,N));
    const nm=lens.map((v,i)=>L[2*i]+L[2*i+1]),k=lens.indexOf(n+.5);
    return{q:'All three segments start at 0. Which segment is NOT equal to the other two, and how much longer is it?',a:`${nm[k]}; it is ${g34_f(n+.5)} cm, which is 0.5 cm (half a centimetre) longer than the other two (${n} cm each).`,
      fig:{w:N*g34_CM+56,h:135,els},alt:'three segments above a centimetre ruler with half-centimetre marks, all starting at 0: '+nm.map((x,i)=>`${x} ends at ${g34_f(lens[i])} cm`).join('; ')}},
  r=>{const n=ri(r,3,6),s=ri(r,1,4),N=s+n+1>10?s+n+1:10;const [a,b]=g34_letters(r,2);const nm=pick(r,['Mia','Carlo','Nica','Jun']);
    const els=[...g34_rseg(20,0,n,30,60,a,b),['line',20+s*g34_CM,42,20+s*g34_CM,59,{w:1.4,arrow:'end'}],g34_T(20+s*g34_CM+4,48,'start',{size:8}),...g34_ruler(20,60,N)];
    return{q:`${nm} wants to draw a segment equal in length to ${a}${b}. ${nm} starts at the ${s} cm mark (arrow). At which mark should ${nm} stop?`,
      ok:`at the ${s+n} cm mark`,no:g34_uniq(`at the ${s+n} cm mark`,[`at the ${n} cm mark`,`at the ${s+n+1} cm mark`,`at the ${s+n-1} cm mark`]),
      fig:{w:N*g34_CM+56,h:95,els},alt:`segment ${a}${b} above a centimetre ruler from 0 to the ${n} cm mark; an arrow marks the ${s} cm mark labelled "start"`}}]
});

/* ---------- mass: dial scales, platform scales, pan balances ---------- */
/* dial scale centred at (cx,cy): 0..max over 270°, ticks every step, numbers every lab */
function g34_dial(cx,cy,R,max,step,lab,unit,val,obj){const els=[],A=v=>-135+270*v/max,P=(a,rr)=>[g34_r1(cx+rr*Math.sin(g34_rad(a))),g34_r1(cy-rr*Math.cos(g34_rad(a)))];
  const ow=Math.max(46,obj.length*5.6+12);
  els.push(['rect',cx-ow/2,cy-R-46,ow,22,{fill:'#eee'}],g34_T(cx,cy-R-31,obj,{anchor:'middle'}),['rect',cx-R*.8,cy-R-24,R*1.6,5,{fill:'#bbb'}],['line',cx,cy-R-19,cx,cy-R,{w:2}]);
  els.push(['circle',cx,cy,R,{w:1.4}]);
  const n=Math.round(max/step);for(let i=0;i<=n;i++){const v=i*step,a=A(v),big=Math.abs(v/lab-Math.round(v/lab))<1e-9;const p1=P(a,R),p2=P(a,R-(big?9:5));els.push(['line',p1[0],p1[1],p2[0],p2[1],{w:big?1.1:.7}]);
    if(big){const t=P(a,R+12);els.push(g34_T(t[0],t[1]+3,g34_f(v),{size:8,anchor:'middle'}))}}
  const pe=P(A(val),R-5);els.push(['line',cx,cy,pe[0],pe[1],{w:1.8,arrow:'end'}],['dot',cx,cy,{r:3}],g34_T(cx,cy+R*.55,unit,{size:9,anchor:'middle',bold:true}));return els}
const g34_dialAlt=(max,lab,unit,val,obj)=>`a ${obj} on a dial scale numbered 0 to ${max} ${unit} (numbers every ${lab}${max/lab<=5&&lab<=1?'':''}, small marks between); the pointer points ${Number.isInteger(val/lab)?'at '+g34_f(val):'to the '+g34_f(val)+' mark'}`;
/* two-pan balance, level: object on the left, weights on the right */
function g34_balance(obj,ws){const els=[['poly',[[150,150],[138,172],[162,172]],{fill:'#bbb'}],['line',40,150,260,150,{w:2.4}],['line',60,150,60,120,{w:1.4}],['line',240,150,240,120,{w:1.4}],
  ['line',15,120,105,120,{w:2}],['line',185,120,295,120,{w:2}],['rect',138,172,24,6,{fill:'#888'}]];
  const ow=Math.max(60,obj.length*5.6+12);els.push(['rect',60-ow/2,88,ow,32,{fill:'#eee'}],g34_T(60,108,obj,{anchor:'middle'}));
  const W=ws.length*36;ws.forEach((w,i)=>{const x=240-W/2+i*36;els.push(['rect',x+1,100,33,20,{fill:'#ddd'}],g34_T(x+17.5,114,w,{size:8,anchor:'middle'}))});return els}
function g34_platform(obj){const ow=Math.max(60,obj.length*5.6+12);return[['rect',100-ow/2,30,ow,34,{fill:'#eee'}],g34_T(100,51,obj,{anchor:'middle'}),['rect',40,64,120,8,{fill:'#bbb'}],['rect',50,72,100,34,{fill:'#eee'}],
  ['rect',80,79,40,20,{fill:'#fff'}],g34_T(100,94,'?',{size:11,anchor:'middle',bold:true})]}
const g34_MASS=[['schoolbag full of books','3 kg',['3 g','3 mg']],['grain of rice','20 mg',['20 g','20 kg']],['eraser','20 g',['20 kg','20 mg']],['ripe mango','300 g',['300 kg','300 mg']],
  ['sack of rice','25 kg',['25 g','25 mg']],['₱1 coin','6 g',['6 kg','6 mg']],['pencil','5 g',['5 kg','5 mg']],['watermelon','3 kg',['3 g','3 mg']],['ant','3 mg',['3 g','3 kg']],
  ['paper clip','1 g',['1 kg','1 mg']],['monobloc chair','2 kg',['2 g','2 mg']],['mosquito','2 mg',['2 g','2 kg']],['bunch of bananas','2 kg',['2 g','2 mg']]];
const g34_OBJ=['mango','bag of sugar','papaya','pineapple','bag of flour','squash','cabbage','bag of rice','fish','pack of noodles'];

FIGSK('m3-2-115',{   /* Estimate mass of an object using grams, kilograms, and/or milligrams */
 F:[r=>{const v=ri(r,1,5)*200-(r()<.3?0:0),o=pick(r,g34_OBJ);const val=Math.min(v,1000);
    return{q:`What mass does the scale show for the ${o}?`,a:val+' g',fig:{w:200,h:195,els:g34_dial(100,118,62,1000,100,200,'grams',val,o)},alt:g34_dialAlt(1000,200,'g',val,o)}},
  r=>{const [o,ok,no]=pick(r,g34_MASS);return{q:`Which is the most sensible estimate for the mass of a ${o}?`,ok,no,fig:{w:200,h:110,els:g34_platform(o)},alt:`a ${o} on a weighing scale whose display shows a question mark`}}],
 C:[r=>{const val=pick(r,[100,300,500,700,900]),o=pick(r,g34_OBJ);
    return{q:`What mass does the scale show for the ${o}?`,ok:val+' g',no:g34_uniq(val+' g',[(val+100)+' g',(val-100)+' g',(val+50)+' g',val+' kg']),fig:{w:200,h:195,els:g34_dial(100,118,62,1000,100,200,'grams',val,o)},alt:g34_dialAlt(1000,200,'g',val,o)}},
  r=>{const o=pick(r,g34_OBJ);const ws=shuf(r,[pick(r,['500 g','200 g','100 g']),pick(r,['200 g','100 g','50 g']),...(r()<.6?[pick(r,['100 g','50 g','500 g'])]:[])]);
    const tot=ws.reduce((s,w)=>s+parseInt(w),0);
    return{q:`The balance is level. What is the mass of the ${o}?`,a:tot+' g',fig:{w:300,h:180,els:g34_balance(o,ws)},alt:`a two-pan balance with the beam level; a ${o} on the left pan; weights of ${ws.join(', ')} on the right pan`}}],
 E:[r=>{const val=ri(r,6,19)*100,o=pick(r,['pineapple','bag of flour','squash','papaya','jackfruit slice']);const nm=pick(r,['Rico','Ana','Joy','Nestor']);
    return{q:`${nm} read the scale and wrote "${o}: ${val} kg". What mistake did ${nm} make? Write the correct mass.`,
      a:`The scale is marked in grams, not kilograms. The correct mass is ${val} g, which is ${val<1000?'a little less':'a little more'} than 1 kg. ${val} kg would be heavier than a car.`,
      fig:{w:200,h:195,els:g34_dial(100,118,62,2000,100,500,'grams',val,o)},alt:g34_dialAlt(2000,500,'g',val,o)}},
  r=>{const k=ri(r,1,4),g=ri(r,1,9)*100;const els=[...g34_dial(90,115,58,5,.5,1,'kilograms',k,'bag of rice'),...g34_dial(270,115,58,1000,100,200,'grams',g,'bag of sugar'),
      g34_T(90,198,'Scale A',{anchor:'middle',bold:true}),g34_T(270,198,'Scale B',{anchor:'middle',bold:true})];
    return{q:'Scale A shows a bag of rice and Scale B shows a bag of sugar. Which bag is heavier, and by how many grams? Show how you found it.',
      a:`The bag of rice. It is ${k} kg = ${k*1000} g; ${k*1000} g − ${g} g = ${k*1000-g} g heavier.`,
      fig:{w:360,h:205,els},alt:`Scale A: a bag of rice on a dial scale numbered 0 to 5 kilograms; the pointer is at ${k}. Scale B: a bag of sugar on a dial scale numbered 0 to 1000 grams; the pointer is at the ${g} mark.`}}]
});

/* ---------- capacity: measuring jugs and containers ---------- */
function g34_jug(x,y,w,h,max,step,lab,level,name){const k=h*.86/max,yb=y+h,els=[];
  if(level>0)els.push(['rect',x,g34_r1(yb-level*k),w,g34_r1(level*k),{fill:'#ddd',color:'#ddd',w:.1}]);
  els.push(['poly',[[x,y],[x,yb],[x+w,yb],[x+w,y]],{open:true,w:1.5}],['line',x+w,y+8,x+w+10,y+2,{w:1.2}]);
  const n=Math.round(max/step);for(let i=1;i<=n;i++){const v=i*step,yy=g34_r1(yb-v*k),big=v%lab===0;els.push(['line',x,yy,x+(big?12:7),yy,{w:.9}]);if(big)els.push(g34_T(x+15,yy+3,v+' mL',{size:8}))}
  if(name)els.push(g34_T(x+w/2,yb+14,name,{anchor:'middle',bold:true}));return els}
const g34_CAP=[['teaspoon','5 mL',['5 L','500 mL']],['drinking glass','250 mL',['250 L','2 mL']],['pail','10 L',['10 mL','1000 L']],['water drum','200 L',['200 mL','2 L']],
  ['small bottle of water','500 mL',['500 L','5 mL']],['kettle','2 L',['2 mL','200 L']],['soup bowl','300 mL',['300 L','3 mL']],['medicine cup','30 mL',['30 L','3 L']]];
function g34_container(kind){const T=(t)=>g34_T(100,128,t,{anchor:'middle',bold:true});
  if(kind==='teaspoon')return[['circle',80,80,10],['line',90,80,140,76,{w:2}],T(kind)];
  if(kind==='drinking glass'||kind==='medicine cup')return[['poly',[[82,50],[118,50],[113,108],[87,108]],{fill:'#eee'}],T(kind)];
  if(kind==='pail')return[['poly',[[65,50],[135,50],[125,110],[75,110]],{fill:'#eee'}],['arc',100,50,35,-90,90,{w:1.2}],T(kind)];
  if(kind==='water drum')return[['rect',65,25,70,85,{fill:'#eee'}],['line',65,50,135,50],['line',65,85,135,85],T(kind)];
  if(kind==='small bottle of water')return[['poly',[[92,30],[108,30],[108,45],[116,55],[116,110],[84,110],[84,55],[92,45]],{fill:'#eee'}],T(kind)];
  if(kind==='kettle')return[['poly',[[70,60],[130,60],[138,110],[62,110]],{fill:'#eee'}],['line',70,75,50,58,{w:2}],['arc',100,60,22,-80,80,{w:1.4}],T(kind)];
  return[['poly',[[60,70],[140,70],[125,100],[75,100]],{fill:'#eee'}],T(kind)]}

FIGSK('m3-2-118',{   /* Estimate capacity using liters and/or milliliters */
 F:[r=>{const lv=ri(r,1,9)*100;return{q:'How much water is in the measuring jug?',a:lv+' mL',fig:{w:150,h:200,els:g34_jug(30,10,60,170,1000,100,100,lv,'')},
    alt:`a measuring jug marked every 100 mL from 100 mL to 1000 mL; the water reaches the ${lv} mL mark`}},
  r=>{const [o,ok,no]=pick(r,g34_CAP);return{q:`Which is the best estimate for how much a ${o} can hold?`,ok,no,fig:{w:200,h:135,els:g34_container(o)},alt:`a drawing of a ${o}`}}],
 C:[r=>{const lv=pick(r,[100,300,500,700,900]);return{q:'How much water is in the measuring jug?',ok:lv+' mL',no:g34_uniq(lv+' mL',[(lv+100)+' mL',(lv-100)+' mL',(lv+50)+' mL',lv+' L']),
    fig:{w:150,h:200,els:g34_jug(30,10,60,170,1000,100,200,lv,'')},alt:`a measuring jug with marks every 100 mL and numbers at 200, 400, 600, 800 and 1000 mL; the water reaches the mark halfway between ${lv-100} and ${lv+100} mL`}},
  r=>{const lv=ri(r,1,9)*100+(r()<.3?50:0),st=lv%100?50:100;const lv2=lv;
    return{q:'How many more milliliters of water are needed to fill the jug up to the 1000 mL (1 liter) mark?',a:`${1000-lv2} mL (1000 mL − ${lv2} mL)`,
      fig:{w:150,h:200,els:g34_jug(30,10,60,170,1000,st,200,lv2,'')},alt:`a measuring jug with marks every ${st} mL and numbers at 200, 400, 600, 800 and 1000 mL; the water reaches the ${lv2} mL mark`}}],
 E:[r=>{const [b,c]=pick(r,[[1,250],[1,200],[1.5,250],[1.5,500],[2,250],[2,500],[1,100],[1.5,300],[2,400]]);const n=b*1000/c;
    const els=[['poly',[[52,25],[72,25],[72,42],[84,56],[84,150],[40,150],[40,56],[52,42]],{fill:'#eee'}],g34_T(62,110,g34_f(b)+' L',{anchor:'middle',bold:true,size:11}),g34_T(62,166,'bottle',{anchor:'middle'}),
      ['poly',[[130,108],[170,108],[165,150],[135,150]],{fill:'#eee'}],g34_T(150,100,c+' mL',{anchor:'middle',bold:true,size:10}),g34_T(150,166,'cup',{anchor:'middle'})];
    return{q:'About how many full cups of water are needed to fill the bottle? Explain.',a:`${n} cups. ${g34_f(b)} L = ${b*1000} mL, and ${b*1000} ÷ ${c} = ${n}. (A real pour may differ a little because of spills.)`,
      fig:{w:200,h:175,els},alt:`a bottle labelled ${g34_f(b)} L and a cup labelled ${c} mL`}},
  r=>{const a=ri(r,2,8)*100,b=ri(r,2,8)*100;const t=a+b;const els=[...g34_jug(25,10,50,150,1000,100,200,a,'Jug A'),...g34_jug(165,10,50,150,1000,100,200,b,'Jug B')];
    return{q:'All the water in Jug A and Jug B is poured into an empty 1-liter pitcher. Will the pitcher overflow? Explain.',
      a:t>1000?`Yes. ${a} mL + ${b} mL = ${t} mL, which is ${t-1000} mL more than 1 L (1000 mL).`:t===1000?`No, it will be exactly full: ${a} mL + ${b} mL = 1000 mL = 1 L.`:`No. ${a} mL + ${b} mL = ${t} mL, which is ${1000-t} mL less than 1 L (1000 mL).`,
      fig:{w:270,h:180,els},alt:`two measuring jugs marked every 100 mL with numbers every 200 mL up to 1000 mL; Jug A has water up to the ${a} mL mark and Jug B up to the ${b} mL mark`}}]
});

/* ---------- chance experiments: tallies and die faces ---------- */
function g34_tally(x,y,n){const els=[];for(let i=0;i<n;i++){const g=Math.floor(i/5),k=i%5,x0=x+g*30;if(k<4)els.push(['line',x0+k*5,y,x0+k*5,y+14,{w:1.2}]);else els.push(['line',x0-3,y+11,x0+19,y+3,{w:1.2}])}return els}
/* table with header row; cells are strings or {tally:n} */
function g34_table(x,y,cw,rows,rh){rh=rh||22;const els=[],W=cw.reduce((a,b)=>a+b,0);rows.forEach((row,j)=>{let cx=x;const yy=y+j*rh;
    if(j===0)els.push(['rect',x,yy,W,rh,{fill:'#eee'}]);row.forEach((c,i)=>{if(c&&c.tally!==undefined)els.push(...g34_tally(cx+8,yy+4,c.tally));else els.push(g34_T(i===0?cx+6:cx+cw[i]/2,yy+rh/2+4,c,{bold:j===0,anchor:i===0?'start':'middle'}));cx+=cw[i]})});
  els.push(['rect',x,y,W,rows.length*rh]);for(let j=1;j<rows.length;j++)els.push(['line',x,y+j*rh,x+W,y+j*rh,{w:.8}]);let cx=x;cw.slice(0,-1).forEach(w=>{cx+=w;els.push(['line',cx,y,cx,y+rows.length*rh,{w:.8}])});return els}
function g34_die(x,y,s,n){const p=s/4,P={1:[[2,2]],2:[[1,1],[3,3]],3:[[1,1],[2,2],[3,3]],4:[[1,1],[3,1],[1,3],[3,3]],5:[[1,1],[3,1],[2,2],[1,3],[3,3]],6:[[1,1],[3,1],[1,2],[3,2],[1,3],[3,3]]}[n];
  return[['rect',x,y,s,s,{fill:'#fff',w:1.2}],...P.map(([i,j])=>['dot',x+i*p,y+j*p,{r:s/11}])]}
/* random counts with a unique largest value */
function g34_counts(r,k,lo,hi){for(;;){const c=Array.from({length:k},()=>ri(r,lo,hi));const m=Math.max(...c);if(c.filter(v=>v===m).length===1)return c}}
const g34_dieTable=(c,cw)=>g34_table(10,10,cw||[70,110],[['Number','Tally'],...c.map((v,i)=>[String(i+1),{tally:v}])],20);
const g34_dieAlt=c=>'a tally table of die rolls: '+c.map((v,i)=>`${i+1}: ${v} tally marks`).join(', ');

FIGSK('m3-2-128',{   /* Collect data from experiments with a small number of possible outcomes */
 F:[r=>{const h=ri(r,3,12),t=ri(r,3,12),k=ri(r,0,2);const els=g34_table(10,10,[90,110],[['Outcome','Tally'],['Heads (H)',{tally:h}],['Tails (T)',{tally:t}]],24);
    const q=k===0?'Ella tossed a coin and made this tally. How many times did the coin land on heads?':k===1?'Ella tossed a coin and made this tally. How many times did the coin land on tails?':'Ella tossed a coin and made this tally. How many times did she toss the coin in all?';
    return{q,a:String(k===0?h:k===1?t:h+t),fig:{w:220,h:90,els},alt:`a tally table: Heads ${h} tally marks, Tails ${t} tally marks (tallies are grouped in fives)`}},
  r=>{const c=g34_counts(r,6,0,6),m=c.indexOf(Math.max(...c))+1;const no=shuf(r,[1,2,3,4,5,6].filter(v=>v!==m)).slice(0,3).map(String);
    return{q:'Paolo rolled a die and tallied the results. Which number came up most often?',ok:String(m),no,fig:{w:200,h:160,els:g34_dieTable(c)},alt:g34_dieAlt(c)}}],
 C:[r=>{const c=Array.from({length:6},()=>ri(r,0,7));let a=ri(r,0,5),b=ri(r,0,5);if(c[a]===c[b]){c[a]++;}const hi=c[a]>c[b]?a:b,lo=hi===a?b:a;
    const k=r()<.5;const q=k?`How many more times did ${hi+1} come up than ${lo+1}?`:'How many times was the die rolled in all?';
    return{q:'Paolo rolled a die and tallied the results. '+q,a:String(k?c[hi]-c[lo]:c.reduce((s,v)=>s+v,0)),fig:{w:200,h:160,els:g34_dieTable(c)},alt:g34_dieAlt(c)}},
  r=>{const rolls=Array.from({length:12},()=>ri(r,1,6)),want=pick(r,[1,2,3,4,5,6]);const els=[];rolls.forEach((n,i)=>els.push(...g34_die(10+(i%6)*34,10+Math.floor(i/6)*34,26,n)));
    const cnt=rolls.filter(v=>v===want).length;
    return{q:`Mae rolled a die 12 times. These are her results. Make a tally. How many times did she roll a ${want}?`,a:String(cnt),fig:{w:215,h:80,els},alt:'twelve die faces in two rows showing '+rolls.join(', ')+' dots'}}],
 E:[r=>{const c=g34_counts(r,6,1,6),m=c.indexOf(Math.max(...c))+1,[nm,pr]=pick(r,[['Ana','she'],['Lito','he'],['Grace','she'],['Jun','he']]);
    return{q:`${nm} rolled a die and made this tally. ${nm} says ${m} is sure to come up most often the next time ${pr} rolls the die the same number of times. Is ${nm} right? Explain.`,
      a:`No. Each number from 1 to 6 has the same chance on a fair die. ${m} came up most this time only by chance; the next set of rolls can turn out differently.`,fig:{w:200,h:160,els:g34_dieTable(c)},alt:g34_dieAlt(c)}},
  r=>{const h=ri(r,4,14),t=ri(r,4,14),said=pick(r,[h+t,h+t,h+t+pick(r,[-2,-1,1,2])]),nm=pick(r,['Jun','Lea','Rey','Pia']);const els=g34_table(10,10,[90,110],[['Outcome','Tally'],['Heads (H)',{tally:h}],['Tails (T)',{tally:t}]],24);
    return{q:`${nm} says ${nm==='Lea'||nm==='Pia'?'she':'he'} tossed a coin ${said} times and recorded every toss in this tally. Can that be true? Explain.`,
      a:said===h+t?`Yes. ${h} heads + ${t} tails = ${h+t} tosses, which matches ${said}.`:`No. The tally shows ${h} heads + ${t} tails = ${h+t} tosses, not ${said}. ${said>h+t?'Some tosses were not recorded.':'Some tosses were counted twice.'}`,
      fig:{w:220,h:90,els},alt:`a tally table: Heads ${h} tally marks, Tails ${t} tally marks (tallies are grouped in fives)`}}]
});

/* ---------- bar graphs ---------- */
const g34_CTX=[{t:'Favorite Fruit of Grade 3 Learners',cats:['Mango','Banana','Papaya','Guava','Atis'],c:'Fruit',v:'Number of learners',ask:x=>`How many learners chose ${x}?`,more:(x,y)=>`How many more learners chose ${x} than ${y}?`,most:'Which fruit did the most learners choose?',few:'Which fruit did the fewest learners choose?',tot:'How many learners answered in all?',u:'learners'},
  {t:'How Learners Go to School',cats:['Walk','Jeepney','Tricycle','Bike'],c:'Way',v:'Number of learners',ask:x=>`How many learners go to school by ${x.toLowerCase()==='walk'?'walking':x.toLowerCase()}?`,more:(x,y)=>`How many more learners use ${x} than ${y}?`,most:'Which way do the most learners use?',few:'Which way do the fewest learners use?',tot:'How many learners are shown in all?',u:'learners'},
  {t:'Plastic Bottles Collected',cats:['Rizal','Mabini','Luna','Bonifacio'],c:'Section',v:'Number of bottles',ask:x=>`How many bottles did section ${x} collect?`,more:(x,y)=>`How many more bottles did ${x} collect than ${y}?`,most:'Which section collected the most bottles?',few:'Which section collected the fewest bottles?',tot:'How many bottles were collected in all?',u:'bottles'}];
function g34_bars(o){const {cats,vals,step,max,horiz}=o,n=cats.length,els=[g34_T(horiz?150:(44+n*46)/2+20,12,o.title,{anchor:'middle',bold:true,size:10})];
  if(!horiz){const ox=44,PH=150,oy=36+PH,sl=48;for(let v=0;v<=max;v+=step){const y=g34_r1(oy-v/max*PH);els.push(['line',ox,y,ox+n*sl,y,{w:.5,color:'#bbb'}],g34_T(ox-5,y+3,v,{size:8,anchor:'end'}))}
    vals.forEach((v,i)=>{if(v>0)els.push(['rect',ox+i*sl+10,g34_r1(oy-v/max*PH),sl-20,g34_r1(v/max*PH),{fill:'#bbb'}]);els.push(g34_T(ox+i*sl+sl/2,oy+13,cats[i],{size:8,anchor:'middle'}))});
    els.push(['line',ox,oy,ox+n*sl+6,oy,{w:1.2}],['line',ox,oy,ox,oy-PH-6,{w:1.2}],g34_T(ox+n*sl/2,oy+28,o.c,{size:9,anchor:'middle',bold:true}),g34_T(6,28,o.v,{size:8,bold:true}));
    return{els,w:Math.max(ox+n*sl+12,200),h:oy+34}}
  const ox=70,PW=210,sl=28,oy=30+n*sl;for(let v=0;v<=max;v+=step){const x=g34_r1(ox+v/max*PW);els.push(['line',x,30,x,oy,{w:.5,color:'#bbb'}],g34_T(x,oy+12,v,{size:8,anchor:'middle'}))}
  vals.forEach((v,i)=>{const y=30+i*sl;if(v>0)els.push(['rect',ox,y+6,g34_r1(v/max*PW),sl-12,{fill:'#bbb'}]);els.push(g34_T(ox-5,y+sl/2+3,cats[i],{size:8,anchor:'end'}))});
  els.push(['line',ox,oy,ox+PW+6,oy,{w:1.2}],['line',ox,oy,ox,26,{w:1.2}],g34_T(ox+PW/2,oy+26,o.v,{size:9,anchor:'middle',bold:true}),g34_T(ox-5,26,o.c,{size:8,bold:true,anchor:'end'}));
  return{els,w:ox+PW+20,h:oy+32}}
/* data set: values multiples of `mult`, scale step, top of scale */
function g34_bdata(r,mult,uniqMax){const C=pick(r,g34_CTX),step=pick(r,[1,2,5]),top=step===1?ri(r,8,10):step===2?ri(r,6,8)*2:ri(r,6,8)*5;const n=C.cats.length;
  for(;;){const u=mult||step===5?step:1;const vals=Array.from({length:n},()=>ri(r,1,Math.floor(top/u))*u);const m=Math.max(...vals),mn=Math.min(...vals);
    if(!uniqMax||(vals.filter(v=>v===m).length===1&&vals.filter(v=>v===mn).length===1))return{C,step,top,vals,horiz:r()<.5}}}
const g34_barAlt=(D)=>`a ${D.horiz?'horizontal':'vertical'} bar graph titled "${D.C.t}"; scale from 0 to ${D.top} in steps of ${D.step}; `+D.C.cats.map((c,i)=>`${c} ${D.vals[i]}`).join(', ');
const g34_bfig=D=>{const g=g34_bars({cats:D.C.cats,vals:D.vals,step:D.step,max:D.top,horiz:D.horiz,title:D.C.t,c:D.C.c,v:D.C.v});return{w:g.w,h:g.h,els:g.els}};

FIGSK('m3-2-129',{   /* Present data in tables and single bar graphs (horizontal and vertical) */
 F:[r=>{const D=g34_bdata(r,true);const i=ri(r,0,D.vals.length-1);return{q:'Use the bar graph. '+D.C.ask(D.C.cats[i]),a:String(D.vals[i]),fig:g34_bfig(D),alt:g34_barAlt(D)}},
  r=>{const D=g34_bdata(r,true,true),most=r()<.6,v=most?Math.max(...D.vals):Math.min(...D.vals),i=D.vals.indexOf(v);
    return{q:'Use the bar graph. '+(most?D.C.most:D.C.few),ok:D.C.cats[i],no:shuf(r,D.C.cats.filter((c,j)=>j!==i)).slice(0,3),fig:g34_bfig(D),alt:g34_barAlt(D)}}],
 C:[r=>{const D=g34_bdata(r,false);let i=0,j=1;for(let k=0;k<20;k++){i=ri(r,0,D.vals.length-1);j=ri(r,0,D.vals.length-1);if(D.vals[i]!==D.vals[j])break}if(D.vals[i]===D.vals[j]){D.vals[i]=Math.min(D.top,D.vals[i]+1);if(D.vals[i]===D.vals[j])D.vals[j]--}
    const [a,b]=D.vals[i]>D.vals[j]?[i,j]:[j,i];return{q:'Use the bar graph. '+D.C.more(D.C.cats[a],D.C.cats[b]),a:String(D.vals[a]-D.vals[b]),fig:g34_bfig(D),alt:g34_barAlt(D)}},
  r=>{const D=g34_bdata(r,false);return{q:'Use the bar graph. '+D.C.tot,a:String(D.vals.reduce((s,v)=>s+v,0)),fig:g34_bfig(D),alt:g34_barAlt(D)}}],
 E:[r=>{const D=g34_bdata(r,true);D.horiz=false;const i=ri(r,0,D.vals.length-1);const shown=D.vals.slice();let d=pick(r,[D.step,-D.step]);if(shown[i]+d<=0||shown[i]+d>D.top)d=-d;shown[i]+=d;
    const g=g34_bars({cats:D.C.cats,vals:shown,step:D.step,max:D.top,title:D.C.t,c:D.C.c,v:D.C.v});const tb=g34_table(0,22,[70,46],[[D.C.c,'Count'],...D.C.cats.map((c,j)=>[c,String(D.vals[j])])],20);
    const els=[...tb,...g.els.map(e=>{const c=e.slice();if(c[0]==='text'||c[0]==='dot'){c[1]+=130}else if(c[0]==='line'){c[1]+=130;c[3]+=130}else if(c[0]==='rect'){c[1]+=130}return c})];
    return{q:'The table and the bar graph should show the same data. Which bar is drawn wrong, and what should its value be?',a:`The ${D.C.cats[i]} bar. It shows ${shown[i]}, but the table says ${D.vals[i]}.`,
      fig:{w:g.w+130,h:Math.max(g.h,22+20*(D.vals.length+1)+4),els},alt:`a table: ${D.C.cats.map((c,j)=>`${c} ${D.vals[j]}`).join(', ')}; beside it a vertical bar graph with bars at ${D.C.cats.map((c,j)=>`${c} ${shown[j]}`).join(', ')} (scale steps of ${D.step})`}},
  r=>{const D=g34_bdata(r,true);let i=ri(r,0,D.vals.length-1),j=(i+ri(r,1,D.vals.length-1))%D.vals.length;const tw=r()<.5;
    const U=Math.floor(D.top/D.step);if(tw){const y=ri(r,1,Math.floor(U/2))*D.step;D.vals[j]=y;D.vals[i]=2*y}else{for(;;){const b=ri(r,1,U-1)*D.step,a=ri(r,2,U)*D.step;if(a>b&&a!==2*b){D.vals[i]=a;D.vals[j]=b;break}}}
    const nm=pick(r,['Juan','Liza','Mark','Rosa']),A=D.C.cats[i],B=D.C.cats[j],a=D.vals[i],b=D.vals[j];
    return{q:`${nm} says ${A} has twice as many as ${B}. Is ${nm} right? Explain using the graph.`,a:a===2*b?`Yes. ${A} has ${a} and ${B} has ${b}; 2 × ${b} = ${a}.`:`No. ${A} has ${a} and ${B} has ${b}; twice ${b} is ${2*b}, not ${a}.`,fig:g34_bfig(D),alt:g34_barAlt(D)}}]
});

/* ---------- square-grid cell shapes (slides, symmetry, reflections) ---------- */
const g34_SHAPES=[[[0,0],[0,1],[0,2],[1,2]],[[0,0],[1,0],[0,1],[1,1],[0,2]],[[1,0],[2,0],[0,1],[1,1]],[[1,0],[2,0],[0,1],[1,1],[1,2]],[[0,0],[0,1],[1,1],[1,2],[2,2]],[[0,0],[1,0],[2,0],[2,1]]];
const g34_bb=cs=>[Math.max(...cs.map(c=>c[0]))+1,Math.max(...cs.map(c=>c[1]))+1];
const g34_mv=(cs,dx,dy)=>cs.map(([c,r])=>[c+dx,r+dy]);
const g34_flipH=cs=>{const [w]=g34_bb(cs);return cs.map(([c,r])=>[w-1-c,r])};
const g34_key=cs=>new Set(cs.map(c=>c.join(',')));
const g34_disj=(...L)=>{const s=new Set();for(const cs of L){for(const c of cs){for(const k of [[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const kk=(c[0]+k[0])+','+(c[1]+k[1]);if(s.has(kk))return false}}
  cs.forEach(c=>s.add(c.join(',')))}return true};
const g34_in=(cs,C,R)=>cs.every(([c,r])=>c>=0&&r>=0&&c<C&&r<R);
function g34_cellEls(cs,ox,oy,S,fill,lab){const els=cs.map(([c,r])=>['rect',ox+c*S,oy+r*S,S,S,{fill,w:1.2}]);if(lab){const [c,r]=cs[0];els.push(g34_T(ox+c*S+S/2,oy+r*S+S/2+3.5,lab,{anchor:'middle',bold:true,size:9}))}return els}
const g34_dirw=(dx,dy)=>`${Math.abs(dx)} ${Math.abs(dx)===1?'square':'squares'} ${dx>0?'right':'left'} and ${Math.abs(dy)} ${Math.abs(dy)===1?'square':'squares'} ${dy>0?'down':'up'}`;
const g34_shapeAlt=(cs)=>{const [w,h]=g34_bb(cs);return `a shape made of ${cs.length} squares (${w} squares wide, ${h} tall)`};
/* random slide with the shape and its image both inside a C×R grid and not touching */
function g34_slide(r,C,R,cs){const [w,h]=g34_bb(cs);for(let t=0;t<200;t++){const dx=pick(r,[1,-1])*ri(r,1,5),dy=pick(r,[1,-1])*ri(r,1,4);const ax=ri(r,0,C-w),ay=ri(r,0,R-h);
    const A=g34_mv(cs,ax,ay),B=g34_mv(A,dx,dy);if(g34_in(B,C,R)&&g34_disj(A,B))return{A,B,dx,dy,ax,ay}}return null}
const g34_pos=(A)=>{const c=Math.min(...A.map(x=>x[0])),r=Math.min(...A.map(x=>x[1]));return `its top-left corner square is ${c+1} squares from the left and ${r+1} from the top`};

FIGSK('m3-3-148',{   /* Describe and draw the effect of a two-direction multi-step slide (translation) */
 F:[r=>{const cs=pick(r,g34_SHAPES),S=16,C=14,R=9;const m=g34_slide(r,C,R,cs);const els=[['grid',0,0,C,R,S],...g34_cellEls(m.A,0,0,S,'#bbb','A'),...g34_cellEls(m.B,0,0,S,'#eee','B')];
    const ok=g34_dirw(m.dx,m.dy);const no=g34_uniq(ok,[g34_dirw(-m.dx,m.dy),g34_dirw(m.dx,-m.dy),g34_dirw(Math.sign(m.dx)*Math.abs(m.dy),Math.sign(m.dy)*Math.abs(m.dx)),g34_dirw(-m.dx,-m.dy)]);
    return{q:'Shape A slid to shape B. How did it move?',ok,no,fig:{w:C*S,h:R*S,els},alt:`a square grid; shape A (dark) is ${g34_shapeAlt(cs)}; shape B (light) is the same shape, same way up; every square of B is ${ok} of the matching square of A`}},
  r=>{const cs=pick(r,g34_SHAPES),S=16,C=14,R=9;let m,cand,P;for(let t=0;t<100;t++){m=g34_slide(r,C,R,cs);if(Math.abs(m.dx)===Math.abs(m.dy))continue;const [c0,r0]=m.A[0];P=[c0,r0];
      const L=[[m.dx,m.dy],[Math.sign(m.dx)*Math.abs(m.dy),Math.sign(m.dy)*Math.abs(m.dx)],[-m.dx,m.dy],[m.dx,-m.dy]].map(([a,b])=>[P[0]+a,P[1]+b]);
      if(L.every(p=>p[0]>=0&&p[0]<=C&&p[1]>=0&&p[1]<=R)){cand=L;break}}
    if(!cand){m={A:g34_mv(cs,2,1),dx:4,dy:2};P=m.A[0].slice();cand=[[P[0]+4,P[1]+2],[P[0]+2,P[1]+4],[P[0]-4<0?P[0]+5:P[0]-4,P[1]+2],[P[0]+4,P[1]-2<0?P[1]+3:P[1]-2]]}
    const labs=shuf(r,['A','B','C','D']);const els=[['grid',0,0,C,R,S],...g34_cellEls(m.A,0,0,S,'#bbb',''),['dot',P[0]*S,P[1]*S,{r:3.2}],g34_T(P[0]*S-4,P[1]*S-4,'P',{anchor:'end',bold:true,size:10})];
    cand.forEach((p,i)=>els.push(['circle',p[0]*S,p[1]*S,3.2,{fill:'#fff',w:1.2}],g34_T(p[0]*S+5,p[1]*S-4,labs[i],{bold:true,size:10})));
    return{q:`The shaded shape slides ${g34_dirw(m.dx,m.dy)}. Corner P moves with it. At which point does corner P land?`,ok:labs[0],no:labs.slice(1),fig:{w:C*S,h:R*S,els},
      alt:`a square grid with a shaded shape; corner P is its top-left corner; four lettered points: `+cand.map((p,i)=>`${labs[i]} is ${g34_dirw(p[0]-P[0],p[1]-P[1])} of P`).join('; ')}}],
 C:[r=>{const cs=pick(r,g34_SHAPES),S=15,C=16,R=11;let A,Bs,dx,dy;for(let t=0;t<400;t++){dx=pick(r,[1,-1])*ri(r,2,5);dy=pick(r,[1,-1])*ri(r,1,4);if(Math.abs(dx)===Math.abs(dy))continue;
      const [w,h]=g34_bb(cs);A=g34_mv(cs,ri(r,0,C-w),ri(r,0,R-h));const ok=g34_mv(A,dx,dy),sw=g34_mv(A,Math.sign(dx)*Math.abs(dy),Math.sign(dy)*Math.abs(dx)),wr=g34_mv(A,-dx,dy);
      Bs=[ok,sw,wr];if(Bs.every(b=>g34_in(b,C,R))&&g34_disj(A,...Bs))break;Bs=null}
    if(!Bs){A=g34_mv(cs,6,4);dx=4;dy=-3;Bs=[g34_mv(A,4,-3),g34_mv(A,3,-4).map(([c,r])=>[c+0,r+8]),g34_mv(A,-5,1)]}
    const labs=shuf(r,['1','2','3']);const els=[['grid',0,0,C,R,S],...g34_cellEls(A,0,0,S,'#888','A')];Bs.forEach((b,i)=>els.push(...g34_cellEls(b,0,0,S,'#eee',labs[i])));
    return{q:`Slide shape A ${g34_dirw(dx,dy)}. Which shape is its image?`,ok:'Shape '+labs[0],no:labs.slice(1).map(x=>'Shape '+x),fig:{w:C*S,h:R*S,els},
      alt:`a square grid; shape A (dark) is ${g34_shapeAlt(cs)}; three light copies: `+Bs.map((b,i)=>`shape ${labs[i]} is ${g34_dirw(b[0][0]-A[0][0],b[0][1]-A[0][1])} of A`).join('; ')}},
  r=>{const cs=pick(r,g34_SHAPES),S=15,C=16,R=11;let B,As,dx,dy;for(let t=0;t<400;t++){dx=pick(r,[1,-1])*ri(r,2,5);dy=pick(r,[1,-1])*ri(r,1,4);if(Math.abs(dx)===Math.abs(dy))continue;
      const [w,h]=g34_bb(cs);B=g34_mv(cs,ri(r,0,C-w),ri(r,0,R-h));As=[g34_mv(B,-dx,-dy),g34_mv(B,dx,dy),g34_mv(B,-Math.sign(dx)*Math.abs(dy),-Math.sign(dy)*Math.abs(dx))];
      if(As.every(b=>g34_in(b,C,R))&&g34_disj(B,...As))break;As=null}
    if(!As){B=g34_mv(cs,7,4);dx=3;dy=2;As=[g34_mv(B,-3,-2),g34_mv(B,3,2),g34_mv(B,-5,4)]}
    const labs=shuf(r,['1','2','3']);const els=[['grid',0,0,C,R,S],...g34_cellEls(B,0,0,S,'#888','B')];As.forEach((a,i)=>els.push(...g34_cellEls(a,0,0,S,'#eee',labs[i])));
    return{q:`Shape B is the image of one of the light shapes after a slide ${g34_dirw(dx,dy)}. Which shape was slid?`,ok:'Shape '+labs[0],no:labs.slice(1).map(x=>'Shape '+x),fig:{w:C*S,h:R*S,els},
      alt:`a square grid; shape B (dark) is ${g34_shapeAlt(cs)}; three light copies: `+As.map((a,i)=>`shape ${labs[i]} is ${g34_dirw(a[0][0]-B[0][0],a[0][1]-B[0][1])} of B`).join('; ')}}],
 E:[r=>{const cs=pick(r,g34_SHAPES),S=16,C=14,R=9;const m=g34_slide(r,C,R,cs);const els=[['grid',0,0,C,R,S],...g34_cellEls(m.A,0,0,S,'#bbb','A'),...g34_cellEls(m.B,0,0,S,'#eee','B')];
    return{q:'Shape A slid to shape B. Describe a two-step slide that moves shape B back to where shape A is. Explain how you know.',
      a:`Slide B ${g34_dirw(-m.dx,-m.dy)}. A moved ${g34_dirw(m.dx,m.dy)}, so going back uses the same numbers in the opposite directions.`,
      fig:{w:C*S,h:R*S,els},alt:`a square grid; shape A (dark) is ${g34_shapeAlt(cs)}; shape B (light) is the same shape, ${g34_dirw(m.dx,m.dy)} of A`}},
  r=>{const cs=pick(r,g34_SHAPES),S=16,C=14,R=9;let m;for(let t=0;t<50;t++){m=g34_slide(r,C,R,cs);if(Math.abs(m.dx)!==Math.abs(m.dy))break}
    const els=[['grid',0,0,C,R,S],...g34_cellEls(m.A,0,0,S,'#bbb','A'),...g34_cellEls(m.B,0,0,S,'#eee','B')];const nm=pick(r,['Mia','Jessa','Paulo','Ken']);
    const right=g34_dirw(m.dx,m.dy),said=pick(r,[right,g34_dirw(Math.sign(m.dx)*Math.abs(m.dy),Math.sign(m.dy)*Math.abs(m.dx)),g34_dirw(m.dx,-m.dy)]);
    return{q:`${nm} says shape A slid ${said} to reach shape B. Is ${nm} right? Explain how to check.`,
      a:said===right?`Yes. Pick one corner of A and its matching corner of B and count the squares: it moves ${right}.`:`No. Counting from a corner of A to the matching corner of B, the shape moved ${right}, not ${said}.`,
      fig:{w:C*S,h:R*S,els},alt:`a square grid; shape A (dark) is ${g34_shapeAlt(cs)}; shape B (light) is the same shape, ${right} of A`}}]
});

/* ---------- line symmetry ---------- */
/* half-shape as runs from the mirror line: lens[i] squares in row (or column) i */
function g34_runs(r,n,maxL){for(;;){const t=ri(r,0,1),b=ri(r,n-2,n-1);const L=Array.from({length:n},(_,i)=>i>=t&&i<=b?ri(r,1,maxL):0);if(L.filter(v=>v>0).length>=3&&new Set(L).size>2)return L}}
/* build cells: orient 'v' = vertical mirror line at column a (rows n); 'h' = horizontal line at row a (columns n) */
function g34_runCells(Ls,Rs,a,orient){const cs=[];Ls.forEach((l,i)=>{for(let k=0;k<l;k++)cs.push(orient==='v'?[a-1-k,i]:[i,a-1-k])});Rs.forEach((l,i)=>{for(let k=0;k<l;k++)cs.push(orient==='v'?[a+k,i]:[i,a+k])});return cs}
function g34_symFig(cs,C,R,S,orient,a,ox,oy){ox=ox||0;oy=oy||0;const els=[['grid',ox,oy,C,R,S],...g34_cellEls(cs,ox,oy,S,'#bbb','')];
  els.push(orient==='v'?['line',ox+a*S,oy-8,ox+a*S,oy+R*S+8,{dash:1,w:1.6}]:['line',ox-8,oy+a*S,ox+C*S+8,oy+a*S,{dash:1,w:1.6}]);return els}
/* a grid shape with a dashed line that is (sym=true) or is not a line of symmetry */
function g34_symCase(r,sym,orient){const n=orient==='v'?6:8,half=orient==='v'?4:3;const L=g34_runs(r,n,half);const R=L.slice();
  if(!sym){const idx=L.map((v,i)=>v>0?i:-1).filter(i=>i>=0);const i=pick(r,idx);R[i]=R[i]>=half?R[i]-1:R[i]<=1?R[i]+1:R[i]+pick(r,[1,-1])}
  const cs=g34_runCells(L,R,half,orient);return{L,R,cs,orient,half,C:orient==='v'?8:8,Rr:orient==='v'?6:6}}
function g34_symWhy(c){const i=c.L.findIndex((v,k)=>v!==c.R[k]);if(i<0)return c.orient==='v'?'Every row has the same number of shaded squares on both sides of the line, touching the line, so the two halves match when folded.':'Every column has the same number of shaded squares above and below the line, touching the line, so the two halves match when folded.';
  return c.orient==='v'?`In row ${i+1} from the top there ${c.L[i]===1?'is 1 shaded square':'are '+c.L[i]+' shaded squares'} on the left of the line but ${c.R[i]} on the right, so the halves do not match when folded.`:
    `In column ${i+1} from the left there ${c.L[i]===1?'is 1 shaded square':'are '+c.L[i]+' shaded squares'} above the line but ${c.R[i]} below it, so the halves do not match when folded.`}
const g34_symAlt=c=>`a square grid ${c.C} squares wide and 6 tall with a dashed ${c.orient==='v'?'up-and-down line through the middle':'across line through the middle'}; shaded squares touching the line: `+
  c.L.map((v,i)=>c.orient==='v'?`row ${i+1}: ${v} left, ${c.R[i]} right`:`column ${i+1}: ${v} above, ${c.R[i]} below`).filter((t,i)=>c.L[i]||c.R[i]).join('; ');
function g34_symGridItem(r){const c=g34_symCase(r,r()<.5,pick(r,['v','h']));const sym=c.L.every((v,i)=>v===c.R[i]);
  return{q:'Is the dashed line a line of symmetry of the shaded figure? Answer yes or no.',a:sym?'Yes':'No',fig:{w:8*16,h:6*16,els:g34_symFig(c.cs,8,6,16,c.orient,c.half)},alt:g34_symAlt(c)}}
function g34_symWhyItem(r){const c=g34_symCase(r,r()<.4,pick(r,['v','h']));const sym=c.L.every((v,i)=>v===c.R[i]);
  return{q:'Is the dashed line a line of symmetry of the shaded figure? Explain using the squares.',a:(sym?'Yes. ':'No. ')+g34_symWhy(c),fig:{w:8*16,h:6*16,els:g34_symFig(c.cs,8,6,16,c.orient,c.half)},alt:g34_symAlt(c)}}
function g34_symPickItem(r){const labs=['A','B','C'],k=ri(r,0,2);const els=[],alts=[];for(let i=0;i<3;i++){const c=g34_symCase(r,i===k,pick(r,['v','h']));const ox=8+i*112;
    els.push(g34_T(ox+48,10,'Figure '+labs[i],{anchor:'middle',bold:true}),...g34_symFig(c.cs,8,6,12,c.orient,c.half,ox,24));alts.push(`Figure ${labs[i]}: `+g34_symAlt(c))}
  return{q:'In which figure is the dashed line a line of symmetry?',ok:'Figure '+labs[k],no:labs.filter((x,i)=>i!==k).map(x=>'Figure '+x),fig:{w:340,h:104,els},alt:alts.join('. ')}}
/* polygons with side lengths, for counting lines of symmetry */
function g34_poly(kind,r){const S=15;let P,labs=[],lines,desc;const c=(x,y)=>[x,y];
  const sq=ri(r,3,5),w=ri(r,5,7),h=ri(r,2,4);
  if(kind==='square'){P=[c(0,0),c(sq,0),c(sq,sq),c(0,sq)];lines=4;desc=`4 sides, each ${sq} cm, and 4 square corners`}
  else if(kind==='rect'){P=[c(0,0),c(w,0),c(w,h),c(0,h)];lines=2;desc=`4 square corners; two sides ${w} cm and two sides ${h} cm`}
  else if(kind==='equi'){const s=ri(r,4,5);P=[c(0,s*Math.sqrt(3)/2),c(s,s*Math.sqrt(3)/2),c(s/2,0)];lines=3;desc=`3 sides, each ${s} cm`}
  else if(kind==='iso'){const b=ri(r,3,4),s=b+ri(r,1,2);P=[c(0,Math.sqrt(s*s-b*b/4)),c(b,Math.sqrt(s*s-b*b/4)),c(b/2,0)];lines=1;desc=`3 sides: two sides ${s} cm and one side ${b} cm`}
  else if(kind==='scal'){const [a,b,cc]=pick(r,[[4,5,6],[3,5,6],[4,6,7],[3,4,6]]);const x=(b*b-a*a+cc*cc)/(2*cc),y=Math.sqrt(b*b-x*x);P=[c(0,y),c(cc,y),c(x,0)];lines=0;desc=`3 sides: ${cc} cm, ${a} cm and ${b} cm`}
  else if(kind==='rhombus'){const s=ri(r,3,4),an=pick(r,[55,60,65]);const dx=s*Math.cos(g34_rad(an)),dy=s*Math.sin(g34_rad(an));P=[c(dx,0),c(dx+s,0),c(s,dy),c(0,dy)];lines=2;desc=`4 sides, each ${s} cm, with slanted corners (no square corners)`}
  else if(kind==='kite'){const a=ri(r,2,3),b=a+ri(r,2,3);const half=1.6,y1=Math.sqrt(a*a-half*half),y2=Math.sqrt(b*b-half*half);P=[c(half,0),c(2*half,y1),c(half,y1+y2),c(0,y1)];lines=1;desc=`4 sides: two short sides of ${a} cm next to each other and two long sides of ${b} cm next to each other`}
  else if(kind==='para'){const a=ri(r,5,6),b=ri(r,3,4),an=pick(r,[55,60,65]);const dx=b*Math.cos(g34_rad(an)),dy=b*Math.sin(g34_rad(an));P=[c(dx,0),c(dx+a,0),c(a,dy),c(0,dy)];lines=0;desc=`4 sides: opposite sides equal (${a} cm and ${b} cm) and parallel, with slanted corners`}
  else if(kind==='trap'){const t=ri(r,2,3),b=t+2*ri(r,1,2),hh=ri(r,2,3);const leg=+Math.hypot((b-t)/2,hh).toFixed(1);P=[c((b-t)/2,0),c((b-t)/2+t,0),c(b,hh),c(0,hh)];lines=1;desc=`4 sides: top ${t} cm, bottom ${b} cm, both slanted sides about ${leg} cm, top and bottom parallel`}
  else{const s=2.5;P=Array.from({length:6},(_,i)=>{const a=g34_rad(60*i);return c(s+s*Math.cos(a),s*Math.sin(Math.PI/3)+s*Math.sin(a))});lines=6;desc='6 equal sides of 2.5 cm and 6 equal corners'}
  const pts=P.map(([x,y])=>[g34_r1(20+x*S),g34_r1(20+y*S)]);const cx=pts.reduce((s,p)=>s+p[0],0)/pts.length,cy=pts.reduce((s,p)=>s+p[1],0)/pts.length;const els=[['poly',pts,{fill:'#ddd',w:1.4}]];
  const len=(A,B)=>Math.hypot(A[0]-B[0],A[1]-B[1])/S;const nmL=kind==='hex'?[0]:pts.map((p,i)=>i);
  nmL.forEach(i=>{const A=pts[i],B=pts[(i+1)%pts.length],mx=(A[0]+B[0])/2,my=(A[1]+B[1])/2,d=Math.hypot(mx-cx,my-cy)||1;const L=len(A,B);
    const ux=(mx-cx)/d,uy=(my-cy)/d;els.push(g34_T(mx+ux*8,my+uy*12+3+(uy>.5?4:0),(Math.abs(L-Math.round(L))<.05?Math.round(L):(kind==='trap'?'≈':'')+g34_f(L))+' cm',{size:8,anchor:ux>.45?'start':ux<-.45?'end':'middle'}))});
  const W=Math.max(...pts.map(p=>p[0]))+40,H=Math.max(...pts.map(p=>p[1]))+30;return{els,w:W,h:H,lines,desc,pts}}
function g34_countItem(kinds){return r=>{const k=pick(r,kinds),p=g34_poly(k,r);const extra=k==='hex'?' All its sides are equal and all its corners are equal.':'';
  return{q:'How many lines of symmetry does this figure have?'+extra,ok:String(p.lines),no:g34_uniq(String(p.lines),[p.lines+1,p.lines-1,p.lines+2,0,1,2].filter(v=>v>=0).map(String)),
    fig:{w:p.w,h:p.h,els:p.els},alt:`a closed figure with ${p.desc}`}}}
/* block letters on a 5×5 grid */
const g34_LTR={H:['X...X','X...X','XXXXX','X...X','X...X'],T:['XXXXX','..X..','..X..','..X..','..X..'],E:['XXXXX','X....','XXXX.','X....','XXXXX'],L:['X....','X....','X....','X....','XXXXX'],
  I:['XXXXX','..X..','..X..','..X..','XXXXX'],C:['XXXXX','X....','X....','X....','XXXXX'],U:['X...X','X...X','X...X','X...X','XXXXX'],F:['XXXXX','X....','XXXX.','X....','X....'],
  Z:['XXXXX','...X.','..X..','.X...','XXXXX'],O:['XXXXX','X...X','X...X','X...X','XXXXX'],J:['..XXX','....X','....X','X...X','.XXX.'],P:['XXXX.','X...X','XXXX.','X....','X....']};
function g34_ltrSym(g){const n=g.length;let v=true,h=true;for(let i=0;i<n;i++)for(let j=0;j<n;j++){if(g[i][j]!==g[i][n-1-j])v=false;if(g[i][j]!==g[n-1-i][j])h=false}return{v,h}}
const g34_ltrCells=g=>{const cs=[];g.forEach((row,i)=>row.split('').forEach((ch,j)=>{if(ch==='X')cs.push([j,i])}));return cs};

FIGSK('m3-3-149',{   /* Identify shapes or figures that show line symmetry by drawing the line of symmetry */
 F:[g34_symGridItem,g34_symPickItem],
 C:[g34_countItem(['square','rect','equi','iso','scal','square','rect']),
  r=>{const L=pick(r,Object.keys(g34_LTR)),g=g34_LTR[L],s=g34_ltrSym(g);const opts=['only an up-and-down (vertical) line','only an across (horizontal) line','both a vertical and a horizontal line','no line of symmetry'];
    const ok=s.v&&s.h?opts[2]:s.v?opts[0]:s.h?opts[1]:opts[3];const cs=g34_ltrCells(g);
    return{q:'This figure is made of squares. Which lines of symmetry does it have?',ok,no:opts.filter(o=>o!==ok),fig:{w:5*18,h:5*18,els:[['grid',0,0,5,5,18],...g34_cellEls(cs,0,0,18,'#888','')]},
      alt:'a 5 by 5 square grid with shaded squares; row by row from the top (X = shaded, . = empty): '+g.join(' / ')}}],
 E:[r=>{const sq=r()<.35,w=ri(r,4,7),h=sq?w:ri(r,2,w-1),S=18,nm=pick(r,['Rosa','Ely','Dan','Kim']);const els=[['rect',15,15,w*S,h*S,{fill:'#ddd',w:1.4}],['line',15,15,15+w*S,15+h*S,{dash:1,w:1.5}],
      g34_T(15+w*S/2,10,w+' cm',{size:9,anchor:'middle'}),g34_T(20+w*S,15+h*S/2+3,h+' cm',{size:9})];
    return{q:`${nm} says the dashed diagonal is a line of symmetry of this figure. Is ${nm} right? Explain.`,
      a:sq?`Yes. All four sides are ${w} cm, so when you fold along the diagonal, the two halves fit exactly on top of each other.`:`No. The sides are ${w} cm and ${h} cm. When you fold along the diagonal, the corners do not land on each other, so the halves do not match.`,
      fig:{w:w*S+50,h:h*S+30,els},alt:`a four-sided figure with square corners, ${w} cm wide and ${h} cm tall, with a dashed line from one corner to the opposite corner`}},
  g34_symWhyItem]
});

/* polygons with one dashed test line (yes/no) */
function g34_polyLine(r){const k=pick(r,['rectV','rectD','sqD','rhD','paraV','isoA','kiteA','kiteB','trapV','scalV']);const S=15;let P,L,ok,desc;
  const w=ri(r,5,7),h=ri(r,2,4),s=ri(r,3,5);
  if(k==='rectV'){P=[[0,0],[w,0],[w,h],[0,h]];L=[[w/2,-.6],[w/2,h+.6]];ok=true;desc=`a four-sided figure with square corners, ${w} cm by ${h} cm, with a dashed line joining the middles of the top and bottom sides`}
  else if(k==='rectD'){P=[[0,0],[w,0],[w,h],[0,h]];L=[[0,0],[w,h]];ok=false;desc=`a four-sided figure with square corners, ${w} cm by ${h} cm, with a dashed line from one corner to the opposite corner`}
  else if(k==='sqD'){P=[[0,0],[s,0],[s,s],[0,s]];L=[[0,0],[s,s]];ok=true;desc=`a four-sided figure with four ${s} cm sides and square corners, with a dashed line from one corner to the opposite corner`}
  else if(k==='rhD'){const dx=2.2,dy=1.4;P=[[dx,0],[2*dx,dy],[dx,2*dy],[0,dy]];L=pick(r,[[[dx,-.5],[dx,2*dy+.5]],[[-.5,dy],[2*dx+.5,dy]]]);ok=true;desc='a four-sided figure with four equal sides and no square corners, standing on a corner, with a dashed line joining two opposite corners'}
  else if(k==='paraV'){P=[[1.5,0],[1.5+w-1,0],[w-1,h],[0,h]];L=pick(r,[[[(w+.5)/2,-.6],[(w+.5)/2,h+.6]],[[1.5,0],[w-1,h]]]);ok=false;desc='a four-sided figure with opposite sides equal and parallel but slanted corners, with a dashed line through it'}
  else if(k==='isoA'){P=[[0,4],[4,4],[2,0]];L=[[2,-.5],[2,4.6]];ok=true;desc='a three-sided figure with two equal slanted sides, with a dashed line from the top corner straight down to the middle of the bottom side'}
  else if(k==='scalV'){P=[[0,4],[5,4],[1.2,0]];L=[[2.5,-.5],[2.5,4.6]];ok=false;desc='a three-sided figure with three different side lengths, with a dashed up-and-down line through the middle of the bottom side'}
  else if(k==='kiteA'){P=[[1.6,0],[3.2,1.2],[1.6,4.4],[0,1.2]];L=[[1.6,-.5],[1.6,4.9]];ok=true;desc='a four-sided figure with two short equal sides at the top and two long equal sides at the bottom, with a dashed line from the top corner to the bottom corner'}
  else if(k==='kiteB'){P=[[1.6,0],[3.2,1.2],[1.6,4.4],[0,1.2]];L=[[-.5,1.2],[3.7,1.2]];ok=false;desc='a four-sided figure with two short equal sides at the top and two long equal sides at the bottom, with a dashed line across joining the left and right corners'}
  else{P=[[1,0],[4,0],[5,2.5],[0,2.5]];L=[[2.5,-.6],[2.5,3.1]];ok=true;desc='a four-sided figure with a short top side and a longer bottom side, both slanted sides equal, with a dashed up-and-down line through the middles of the top and bottom'}
  const T=([x,y])=>[g34_r1(20+x*S),g34_r1(20+y*S)];const pts=P.map(T),[A,B]=L.map(T);const W=Math.max(...pts.map(p=>p[0]),A[0],B[0])+25,H=Math.max(...pts.map(p=>p[1]),A[1],B[1])+20;
  return{els:[['poly',pts,{fill:'#ddd',w:1.4}],['line',A[0],A[1],B[0],B[1],{dash:1,w:1.5}]],w:W,h:H,ok,desc}}

FIGSK('m4-3-189',{   /* Identify symmetry with respect to a line */
 F:[r=>{const p=g34_polyLine(r);return{q:'Is the dashed line a line of symmetry of this figure? Answer yes or no.',a:p.ok?'Yes':'No',fig:{w:p.w,h:p.h,els:p.els},alt:p.desc}},
  g34_symGridItem],
 C:[g34_countItem(['rect','square','rhombus','kite','para','trap','equi','iso','hex']),
  r=>{for(let t=0;t<60;t++){const c=g34_symCase(r,true,'v');const set=g34_key(c.cs);const mir=(f)=>c.cs.every(x=>set.has(f(x).join(',')));
      const tests=[['v',4,mir(([x,y])=>[7-x,y])],['h',3,mir(([x,y])=>[x,5-y])],['v',3,mir(([x,y])=>[5-x,y])],['v',5,mir(([x,y])=>[9-x,y])]];const pickT=shuf(r,[tests[0],tests[1],pick(r,[tests[2],tests[3]])]);
      if(pickT.filter(x=>x[2]).length!==1)continue;const S=16;const els=[['grid',0,0,8,6,S],...g34_cellEls(c.cs,0,0,S,'#bbb','')];
      pickT.forEach((tt,i)=>{if(tt[0]==='v'){els.push(['line',tt[1]*S,-8,tt[1]*S,6*S+8,{dash:1,w:1.4}],g34_T(tt[1]*S,-12,String(i+1),{anchor:'middle',bold:true}))}else{els.push(['line',-8,tt[1]*S,8*S+8,tt[1]*S,{dash:1,w:1.4}],g34_T(-12,tt[1]*S+3,String(i+1),{anchor:'end',bold:true}))}});
      const k=pickT.findIndex(x=>x[2]);const d=tt=>tt[0]==='v'?`an up-and-down line ${tt[1]} squares from the left edge`:`an across line ${tt[1]} squares from the top`;
      return{q:'Which numbered dashed line is a line of symmetry of the shaded figure?',ok:'Line '+(k+1),no:[1,2,3].filter(i=>i!==k+1).map(i=>'Line '+i),fig:{w:8*S,h:6*S,els},
        alt:`a square grid 8 squares wide and 6 tall; shaded squares in each row from the top: `+c.L.map((v,i)=>v?`row ${i+1}: columns ${4-v+1} to ${4+v}`:`row ${i+1}: none`).join('; ')+'. Dashed lines: '+pickT.map((tt,i)=>`line ${i+1} is ${d(tt)}`).join('; ')}}
    return g34_symGridItem(r)}],
 E:[r=>{const w=ri(r,5,6),h=ri(r,2,3),S=16;const dx=ri(r,2,3)*S*.8,dy=ri(r,1,2)*S*.9+8;const ox=w*S+50;
    const els=[['rect',10,20,w*S,h*S,{fill:'#ddd',w:1.4}],['line',10,20,10+w*S,20+h*S,{dash:1}],['line',10+w*S,20,10,20+h*S,{dash:1}],g34_T(10+w*S/2,14,'Figure A',{anchor:'middle',bold:true}),
      ['poly',[[ox+dx,20],[ox+2*dx,20+dy],[ox+dx,20+2*dy],[ox,20+dy]],{fill:'#ddd',w:1.4}],['line',ox+dx,20,ox+dx,20+2*dy,{dash:1}],['line',ox,20+dy,ox+2*dx,20+dy,{dash:1}],g34_T(ox+dx,14,'Figure B',{anchor:'middle',bold:true})];
    return{q:'Both figures have their two diagonals drawn as dashed lines. For which figure are the diagonals lines of symmetry? Explain.',
      a:'Figure B. It has four equal sides, so folding along either diagonal makes the halves match. Figure A has two long and two short sides, so folding along a diagonal does not make the halves match.',
      fig:{w:ox+2*dx+15,h:Math.max(20+h*S,20+2*dy)+10,els},alt:`Figure A: a four-sided figure with square corners, ${w} units long and ${h} units wide, with both diagonals dashed. Figure B: a four-sided figure with four equal sides and no square corners, with both diagonals dashed.`}},
  g34_symWhyItem]
});

/* ---------- completing symmetric figures, reflections ---------- */
const g34_COLS='ABCDEFGHJK'.split('');
const g34_cn=([c,r])=>g34_COLS[c]+(r+1);
function g34_glab(ox,oy,C,R,S){const els=[];for(let c=0;c<C;c++)els.push(g34_T(ox+c*S+S/2,oy-4,g34_COLS[c],{size:8,anchor:'middle'}));for(let r=0;r<R;r++)els.push(g34_T(ox-4,oy+r*S+S/2+3,r+1,{size:8,anchor:'end'}));return els}
/* random cells on one side of a mirror line: orient 'v' (line at column a, cells left of it) or 'h' (line at row a, cells above it) */
function g34_pat(r,orient,a,n,k){const cs=[],seen=new Set();let t=0;while(cs.length<k&&t++<200){const c=orient==='v'?[ri(r,Math.max(0,a-4),a-1),ri(r,0,n-1)]:[ri(r,0,n-1),ri(r,Math.max(0,a-3),a-1)];const key=c.join(',');if(!seen.has(key)){seen.add(key);cs.push(c)}}return cs}
const g34_mir=(orient,a)=>orient==='v'?([c,r])=>[2*a-1-c,r]:orient==='h'?([c,r])=>[c,2*a-1-r]:([c,r])=>[r,c];
const g34_axis=(orient,a,C,R,S,ox,oy,ex)=>{ox=ox||0;oy=oy||0;ex=ex===undefined?8:ex;return orient==='v'?['line',ox+a*S,oy-ex,ox+a*S,oy+R*S+8,{dash:1,w:1.6}]:['line',ox-ex,oy+a*S,ox+C*S+8,oy+a*S,{dash:1,w:1.6}]};
const g34_names=cs=>cs.map(g34_cn).sort().join(', ');
const g34_setup=(orient)=>orient==='v'?{C:8,R:6,a:4,n:6}:{C:8,R:6,a:3,n:8};

function g34_completeCount(r){const o=pick(r,['v','h']),G=g34_setup(o),S=16,k=ri(r,3,7);const P=g34_pat(r,o,G.a,G.n,k);
  return{q:'Only one side of the figure is shaded. When the figure is completed so that it is symmetric about the dashed line, how many squares will be shaded in all?',a:String(2*P.length),
    fig:{w:G.C*S,h:G.R*S,els:[['grid',0,0,G.C,G.R,S],...g34_cellEls(P,0,0,S,'#bbb',''),g34_axis(o,G.a,G.C,G.R,S)]},alt:`a square grid with a dashed ${o==='v'?'up-and-down':'across'} line through the middle; ${P.length} squares are shaded ${o==='v'?'on the left':'above the line'}; the other side is empty`}}
function g34_dotItem(o){return r=>{const S=18,C=10,R=7,a=o==='v'?5:3;const d=ri(r,2,4);let P,Q,W;
    if(o==='v'){const y=ri(r,1,R-1);P=[a-d,y];Q=[a+d,y];W=[[a+d+1,y],[a+d,y+(y<R-1?1:-1)],[a+d-1,y],[a+d,y-(y>1?1:-1)]]}else{const x=ri(r,1,C-1),dd=Math.min(d,3);P=[x,a-dd];Q=[x,a+dd];W=[[x,a+dd+1],[x+(x<C-1?1:-1),a+dd],[x,a+dd-1],[x-(x>1?1:-1),a+dd]]}
    const ks=new Set([Q.join(','),P.join(',')]);const wr=[];for(const w of W){if(!ks.has(w.join(','))&&w[0]>=0&&w[0]<=C&&w[1]>=0&&w[1]<=R){ks.add(w.join(','));wr.push(w)}if(wr.length===3)break}
    const L=shuf(r,['A','B','C','D']).slice(0,wr.length+1),pts=[Q,...wr];const els=[['grid',0,0,C,R,S],g34_axis(o,a,C,R,S),['dot',P[0]*S,P[1]*S,{r:3.4}],g34_T(P[0]*S-5,P[1]*S-5,'P',{anchor:'end',bold:true,size:10})];
    pts.forEach((p,i)=>els.push(['circle',p[0]*S,p[1]*S,3.2,{fill:'#fff',w:1.2}],g34_T(p[0]*S+5,p[1]*S-5,L[i],{bold:true,size:10})));
    const dist=o==='v'?a-P[0]:a-P[1];const desc=(p)=>o==='v'?`${g34_plural(Math.abs(p[0]-a),'square')} ${p[0]>a?'right':'left'} of the line, ${p[1]===P[1]?'level with P':Math.abs(p[1]-P[1])+' square '+(p[1]>P[1]?'lower':'higher')+' than P'}`:`${g34_plural(Math.abs(p[1]-a),'square')} ${p[1]>a?'below':'above'} the line, ${p[0]===P[0]?'straight below P':Math.abs(p[0]-P[0])+' square '+(p[0]>P[0]?'to the right of':'to the left of')+' P'}`;
    return{q:'The dashed line is a mirror line. Which point is the mirror image of point P?',ok:L[0],no:L.slice(1),fig:{w:C*S,h:R*S,els},
      alt:`a square grid with a dashed ${o==='v'?'up-and-down':'across'} mirror line; point P is ${g34_plural(dist,'square')} ${o==='v'?'left of':'above'} the line; `+pts.map((p,i)=>`point ${L[i]} is ${desc(p)}`).join('; ')}}}
/* one (or two) mirror squares missing; labelled grid */
function g34_missing(r,o,nMiss){const G=g34_setup(o),S=16;for(let t=0;t<50;t++){const P=g34_pat(r,o,G.a,G.n,ri(r,3,5)),m=g34_mir(o,G.a);const M=P.map(m);const miss=shuf(r,M.slice()).slice(0,nMiss);const shown=M.filter(x=>!miss.includes(x));
    const all=g34_key([...P,...M]);const near=[];miss.forEach(x=>[[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{const y=[x[0]+dx,x[1]+dy];if(y[0]>=0&&y[1]>=0&&y[0]<G.C&&y[1]<G.R&&!all.has(y.join(','))&&(o==='v'?y[0]>=G.a:y[1]>=G.a))near.push(y)}));
    if(near.length<3)continue;return{G,S,P,shown,miss,near:shuf(r,near),o}}return null}
const g34_missFig=(m)=>({w:m.G.C*m.S+20,h:m.G.R*m.S+16,els:[...g34_glab(16,14,m.G.C,m.G.R,m.S),['grid',16,14,m.G.C,m.G.R,m.S],...g34_cellEls([...m.P,...m.shown],16,14,m.S,'#bbb',''),g34_axis(m.o,m.G.a,m.G.C,m.G.R,m.S,16,14,0)]});
const g34_missAlt=m=>`a square grid with columns lettered A to ${g34_COLS[m.G.C-1]} and rows numbered 1 to ${m.G.R}; a dashed mirror line ${m.o==='v'?'between columns D and E':'between rows 3 and 4'}; shaded squares: ${g34_names([...m.P,...m.shown])}`;
/* Leo's completion: correct or with one square in the wrong place */
function g34_leo(r,o){const G=g34_setup(o),S=16,m=g34_mir(o,G.a),nm=pick(r,['Leo','Ana','Ben','Lyn']);for(let t=0;t<60;t++){const P=g34_pat(r,o,G.a,G.n,ri(r,3,5)),M=P.map(m);const ok=r()<.3;let L=M.slice(),bad=null,good=null;
    if(!ok){const i=ri(r,0,M.length-1);good=M[i];const all=g34_key([...P,...M]);const opts=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>[good[0]+dx,good[1]+dy]).filter(y=>y[0]>=0&&y[1]>=0&&y[0]<G.C&&y[1]<G.R&&!all.has(y.join(','))&&(o==='v'?y[0]>=G.a:y[1]>=G.a));
      if(!opts.length)continue;bad=pick(r,opts);L[i]=bad}
    const els=[...g34_glab(16,14,G.C,G.R,S),['grid',16,14,G.C,G.R,S],...g34_cellEls(P,16,14,S,'#888',''),...g34_cellEls(L,16,14,S,'#ddd',''),g34_axis(o,G.a,G.C,G.R,S,16,14,0)];
    return{q:`The dark squares were given. ${nm} shaded the light squares to make the figure symmetric about the dashed line. Did ${nm} do it correctly? If not, which square is wrong and which square should be shaded instead?`,
      a:ok?`Yes. Every light square is the mirror image of a dark square: same distance from the line, on the other side.`:`No. ${g34_cn(bad)} is wrong; ${g34_cn(good)} should be shaded instead, because it is the mirror image of ${g34_cn(o==='v'?[2*G.a-1-good[0],good[1]]:[good[0],2*G.a-1-good[1]])}.`,
      fig:{w:G.C*S+20,h:G.R*S+16,els},alt:`a square grid with columns lettered A to H and rows numbered 1 to 6; a dashed mirror line ${o==='v'?'between columns D and E':'between rows 3 and 4'}; dark squares: ${g34_names(P)}; light squares: ${g34_names(L)}`}}
  return g34_completeCount(r)}

FIGSK('m3-3-150',{   /* Complete a figure that is symmetric with respect to a line */
 F:[g34_dotItem('v'),g34_completeCount],
 C:[r=>{const m=g34_missing(r,pick(r,['v','h']),1);if(!m)return g34_completeCount(r);const ok=g34_cn(m.miss[0]);
    return{q:'One more square must be shaded to make the figure symmetric about the dashed line. Which square?',ok,no:m.near.slice(0,3).map(g34_cn).filter(x=>x!==ok),fig:g34_missFig(m),alt:g34_missAlt(m)}},
  r=>{const o=pick(r,['v','h']),m=g34_missing(r,o,ri(r,2,3));if(!m)return g34_completeCount(r);
    return{q:'How many more squares must be shaded to make the figure symmetric about the dashed line? Name them.',a:`${m.miss.length} squares: ${g34_names(m.miss)}`,fig:g34_missFig(m),alt:g34_missAlt(m)}}],
 E:[r=>g34_leo(r,pick(r,['v','h'])),
  r=>{const S=18,C=8,R=8,a=4;const t=ri(r,0,1),b=ri(r,6,8),yp=ri(r,t+1,Math.min(3,b-2)),d=ri(r,2,4);const T=[a*S,t*S],B=[a*S,b*S],P=[(a-d)*S,yp*S];
    const els=[['grid',0,0,C,R,S],['poly',[T,P,B],{open:true,w:1.8}],['line',a*S,-8,a*S,R*S+8,{dash:1,w:1.6}],['dot',P[0],P[1],{r:3}],g34_T(P[0]-5,P[1]-4,'P',{anchor:'end',bold:true,size:10})];
    return{q:'Half of a kite is drawn on the left of the dashed line. Its top and bottom corners are on the line. Where must the missing corner go to complete the kite? Explain.',
      a:`${d} squares to the right of the dashed line, on the same grid line as P (level with P). A corner and its mirror image are the same distance from the mirror line, on opposite sides.`,
      fig:{w:C*S,h:R*S,els},alt:`a square grid with a dashed up-and-down line; two sides of a kite are drawn on the left: from a top corner on the line, down to corner P which is ${d} squares left of the line and ${yp-t} squares lower than the top corner, then to a bottom corner on the line ${b-yp} squares lower than P`}}]
});

FIGSK('m4-3-190',{   /* Complete a figure that is symmetric with respect to a line */
 F:[g34_dotItem('h'),g34_completeCount],
 C:[r=>{const m=g34_missing(r,pick(r,['v','h']),2);if(!m)return g34_completeCount(r);const ok=g34_names(m.miss);const a1=m.miss[0],n=m.near;
    const no=g34_uniq(ok,[g34_names([m.miss[0],n[0]]),g34_names([m.miss[1],n[1]]),g34_names([n[0],n[1]]),g34_names([n[1],n[2]])]);
    return{q:'Two more squares must be shaded to make the figure symmetric about the dashed line. Which two squares?',ok,no,fig:g34_missFig(m),alt:g34_missAlt(m)}},
  r=>{const S=15,C=8,R=8,k=ri(r,2,5);const P=[];const seen=new Set();while(P.length<k){const c=[ri(r,0,3),ri(r,0,3)];if(!seen.has(c.join(','))){seen.add(c.join(','));P.push(c)}}
    const els=[['grid',0,0,C,R,S],...g34_cellEls(P,0,0,S,'#bbb',''),['line',4*S,-8,4*S,R*S+8,{dash:1,w:1.6}],['line',-8,4*S,C*S+8,4*S,{dash:1,w:1.6}]];
    return{q:'The finished figure is symmetric about BOTH dashed lines. Only the top-left part is shaded so far. How many squares will be shaded in the finished figure? Explain.',
      a:`${4*k} squares. Each of the ${k} shaded squares has a mirror image in each of the other three parts, so ${k} × 4 = ${4*k}.`,
      fig:{w:C*S,h:R*S,els},alt:`an 8 by 8 square grid split into four equal parts by a dashed up-and-down line and a dashed across line; ${k} squares are shaded in the top-left part only`}}],
 E:[r=>{const S=18,N=6;const P=[];const seen=new Set();const k=ri(r,2,3);while(P.length<k){const c=[ri(r,0,N-2),0];c[1]=ri(r,c[0]+1,N-1);if(!seen.has(c.join(','))){seen.add(c.join(','));P.push(c)}}
    const M=P.map(([c,rr])=>[rr,c]);const els=[...g34_glab(16,14,N,N,S),['grid',16,14,N,N,S],...g34_cellEls(P,16,14,S,'#bbb',''),['line',10,8,16+N*S+6,14+N*S+6,{dash:1,w:1.6}]];
    return{q:'The dashed line goes through the corners of the grid from top-left to bottom-right. Which squares must be shaded to make the figure symmetric about the dashed line? Explain.',
      a:`${g34_names(M)}. Each shaded square is reflected across the slanted line, so its column number and row number swap: ${g34_cn(P[0])} (column ${P[0][0]+1}, row ${P[0][1]+1}) → ${g34_cn(M[0])} (column ${M[0][0]+1}, row ${M[0][1]+1}).`,
      fig:{w:N*S+30,h:N*S+26,els},alt:`a 6 by 6 square grid with columns A to F and rows 1 to 6; a dashed line from the top-left corner to the bottom-right corner; shaded squares below the line: ${g34_names(P)}`}},
  r=>g34_leo(r,pick(r,['h','v']))]
});

/* reflections and glide reflections */
function g34_reflPanels(r){const cs=pick(r,g34_SHAPES),S=13,C=10,R=6,a=5;const [w,h]=g34_bb(cs);const gap=ri(r,0,a-w-1);const A=g34_mv(cs,a-gap-w,ri(r,0,R-h));const m=g34_mir('v',a);
  const mir=A.map(m),sl=g34_mv(A,(2*a-1-(a-gap-w))-(a-gap-w)-(w-1),0);const far=g34_mv(mir,1,0);
  return{A,mir,sl,far,C,R,S,a,cs}}
/* glide reflection across a horizontal line at row b: A above, gl = slide k then reflect; ro = reflect only; so = slide only */
function g34_glide(r,three){const S=15,C=16,R=8,b=4;let cs,w,h,k,x,A,up,gl,ro,so;for(let t=0;t<300;t++){cs=pick(r,g34_SHAPES);[w,h]=g34_bb(cs);if(h>3)continue;k=three?ri(r,w+2,w+5):ri(r,w+1,w+6);x=ri(r,0,Math.max(0,C-w-k));up=ri(r,0,b-h);A=g34_mv(cs,x,b-h-up);
    gl=g34_mv(A.map(g34_mir('h',b)),k,0);ro=A.map(g34_mir('h',b));so=g34_mv(A,k,0);if(g34_in(gl,C,R)&&g34_in(so,C,R)&&g34_disj(A,so)&&g34_disj(ro,gl))return{S,C,R,b,cs,k,A,up,gl,ro,so}}
  cs=g34_SHAPES[0];k=4;up=0;A=g34_mv(cs,1,1);gl=g34_mv(A.map(g34_mir('h',b)),k,0);ro=A.map(g34_mir('h',b));so=g34_mv(A,k,0);return{S,C,R,b,cs,k,A,up,gl,ro,so}}
FIGSK('m4-3-191',{   /* Draw the image of an object after a reflection with respect to a line, including glide reflection */
 F:[r=>{const p=g34_reflPanels(r);const L=['1','2','3'],order=shuf(r,[['mir',p.mir],['sl',p.sl],['far',p.far]]);const els=[];
    order.forEach(([k,B],i)=>{const ox=8+i*(p.C*p.S+16),oy=18;els.push(g34_T(ox+p.C*p.S/2,10,'Panel '+L[i],{anchor:'middle',bold:true}),['grid',ox,oy,p.C,p.R,p.S],...g34_cellEls(p.A,ox,oy,p.S,'#888',''),...g34_cellEls(B,ox,oy,p.S,'#ddd',''),g34_axis('v',p.a,p.C,p.R,p.S,ox,oy))});
    const i=order.findIndex(x=>x[0]==='mir');const d={mir:'flipped over the line, each square the same distance from the line as in the dark shape',sl:'the same shape slid to the right without flipping',far:'flipped, but one square too far from the line'};
    return{q:'In which panel is the light shape the reflection of the dark shape across the dashed line?',ok:'Panel '+L[i],no:L.filter((x,j)=>j!==i).map(x=>'Panel '+x),fig:{w:3*(p.C*p.S+16),h:p.R*p.S+30,els},
      alt:`three panels, each with a dark ${g34_shapeAlt(p.cs)} left of a dashed up-and-down line and a light shape on the right: `+order.map(([k],j)=>`Panel ${L[j]}: ${d[k]}`).join('; ')}},
  r=>{const o=pick(r,['v','h']);return g34_dotItem(o)(r)}],
 C:[r=>{const S=18,C=10,R=8,b=4;let V;for(;;){V=[[ri(r,1,3),ri(r,1,3)],[ri(r,4,8),ri(r,1,3)],[ri(r,1,8),ri(r,1,3)]];const ar=Math.abs((V[1][0]-V[0][0])*(V[2][1]-V[0][1])-(V[2][0]-V[0][0])*(V[1][1]-V[0][1]));if(ar>=2&&V[0][1]!==V[1][1]||ar>=3)break}
    const nmV=['P','Q','R'],k=ri(r,0,2),P=V[k],Q=[P[0],2*b-P[1]];const W=g34_uniq(Q.join(','),[[P[0],Q[1]+1],[P[0]+1,Q[1]],[P[0]-1,Q[1]],[P[0],Q[1]-1]].filter(p=>p[0]>=0&&p[0]<=C&&p[1]>b&&p[1]<=R).map(p=>p.join(',')));
    const pts=[Q,...W.map(s=>s.split(',').map(Number))];const L=shuf(r,['A','B','C','D']).slice(0,pts.length);
    const els=[['grid',0,0,C,R,S],['poly',V.map(([x,y])=>[x*S,y*S]),{fill:'#ddd',w:1.4}],['line',-8,b*S,C*S+8,b*S,{dash:1,w:1.6}]];V.forEach((v,i)=>els.push(g34_T(v[0]*S+(i===1?5:-5),v[1]*S-4,nmV[i],{bold:true,size:10,anchor:i===1?'start':'end'})));
    pts.forEach((p,i)=>els.push(['circle',p[0]*S,p[1]*S,3.2,{fill:'#fff',w:1.2}],g34_T(p[0]*S+5,p[1]*S+4,L[i],{bold:true,size:10})));
    return{q:`The triangle is reflected across the dashed line. Which point is the image of corner ${nmV[k]}?`,ok:L[0],no:L.slice(1),fig:{w:C*S,h:R*S+6,els},
      alt:`a square grid with a dashed across line; a triangle above the line with corner ${nmV[k]} ${g34_plural(b-P[1],'square')} above the line; below the line, points: `+pts.map((p,i)=>`${L[i]} is ${g34_plural(p[1]-b,'square')} below the line and ${p[0]===P[0]?'straight below '+nmV[k]:Math.abs(p[0]-P[0])+' square '+(p[0]>P[0]?'right':'left')+' of '+nmV[k]}`).join('; ')}},
  r=>{const p=g34_reflPanels(r),isM=r()<.5,B=isM?p.mir:p.sl;const els=[['grid',0,0,p.C,p.R,16],...g34_cellEls(p.A,0,0,16,'#888','A'),...g34_cellEls(B,0,0,16,'#ddd','B'),g34_axis('v',p.a,p.C,p.R,16)];
    return{q:'Is shape B the reflection of shape A across the dashed line? Explain.',a:isM?'Yes. B is A flipped over the line: each square of B is the same distance from the line as its matching square of A, on the other side.':'No. B faces the same way as A, so A was slid, not flipped. A reflection would face the opposite way, like a mirror image.',
      fig:{w:p.C*16,h:p.R*16,els},alt:`a square grid with a dashed up-and-down line; dark shape A is ${g34_shapeAlt(p.cs)} on the left; light shape B on the right is ${isM?'A flipped over the line, each square the same distance from the line':'the same shape facing the same way, slid to the right'}`}}],
 E:[r=>{const g=g34_glide(r,true),L=shuf(r,['1','2','3']);const els=[['grid',0,0,g.C,g.R,g.S],...g34_cellEls(g.A,0,0,g.S,'#888','A'),...g34_cellEls(g.gl,0,0,g.S,'#ddd',L[0]),...g34_cellEls(g.ro,0,0,g.S,'#ddd',L[1]),...g34_cellEls(g.so,0,0,g.S,'#ddd',L[2]),g34_axis('h',g.b,g.C,g.R,g.S)];
    return{q:`Shape A is slid ${g.k} squares to the right (along the dashed line) and then reflected across the dashed line. Which shape is the final image?`,ok:'Shape '+L[0],no:['Shape '+L[1],'Shape '+L[2]],fig:{w:g.C*g.S,h:g.R*g.S,els},
      alt:`a square grid with a dashed across line; dark shape A is ${g34_shapeAlt(g.cs)} above the line; shape ${L[0]} is A flipped below the line and ${g.k} squares to the right; shape ${L[1]} is A flipped below the line, straight under A; shape ${L[2]} is A slid ${g.k} squares right, still above the line and not flipped`}},
  r=>{const g=g34_glide(r,false);const els=[['grid',0,0,g.C,g.R,g.S],...g34_cellEls(g.A,0,0,g.S,'#888','A'),...g34_cellEls(g.gl,0,0,g.S,'#ddd','B'),g34_axis('h',g.b,g.C,g.R,g.S)];
    return{q:'Shape A was moved onto shape B in two steps: a slide and a reflection. Describe the two steps.',a:`Slide A ${g.k} squares to the right (along the dashed line), then reflect it across the dashed line. (Reflecting first and then sliding ${g.k} squares right also works.) This is a glide reflection.`,
      fig:{w:g.C*g.S,h:g.R*g.S,els},alt:`a square grid with a dashed across line; dark shape A is ${g34_shapeAlt(g.cs)} above the line, ${g.up?g34_plural(g.up,'square')+' above it':'touching it'}; light shape B is A flipped to ${g.up?g34_plural(g.up,'square')+' below the line':'just below the line'} and ${g.k} squares further right`}}]
});

/* ---------- angles and the protractor ---------- */
/* half-circle protractor: outer numbers start at 0 on the right, inner numbers start at 0 on the left */
function g34_prot(cx,cy,R){const els=[['arc',cx,cy,R,-90,90,{w:1.2}],['line',cx-R-6,cy,cx+R+6,cy,{w:1.2}],['arc',cx,cy,R-26,-90,90,{w:.5,color:'#888'}]];
  for(let t=0;t<=180;t+=5){const big=t%10===0,P=g34_at(cx,cy,t,R),Q=g34_at(cx,cy,t,R-(big?8:4));els.push(['line',P[0],P[1],Q[0],Q[1],{w:big?.9:.6}]);
    if(big){const O=g34_at(cx,cy,t,R+10),I=g34_at(cx,cy,t,R-17);const e=t===0||t===180?-6:3;els.push(g34_T(O[0],O[1]+e,t,{size:8,anchor:'middle'}),g34_T(I[0],I[1]+e,180-t,{size:8,anchor:'middle',color:'#444'}))}}
  els.push(['dot',cx,cy,{r:2.4}]);return els}
const g34_ray=(cx,cy,t,L)=>{const P=g34_at(cx,cy,t,L);return['line',cx,cy,P[0],P[1],{w:2,arrow:'end'}]};
const g34_protAlt=(rays)=>`a protractor with two number scales: the outer scale counts 0 to 180 starting from the right, the inner scale counts 0 to 180 starting from the left; `+rays;
/* a plain angle at (cx,cy): first ray at direction d, opening m degrees counter-clockwise, with an arc or square mark */
function g34_angle(cx,cy,d,m,L){const els=[g34_ray(cx,cy,d,L),g34_ray(cx,cy,d+m,L),['dot',cx,cy,{r:2.4}]];if(m===90)els.push(g34_rmark(cx,cy,d,d+90,10));else els.push(['arc',cx,cy,16,90-d-m,90-d,{w:1}]);return els}
const g34_kind=m=>m<90?'acute':m===90?'right':m<180?'obtuse':'straight';

FIGSK('m4-1-152',{   /* Measure and draw angles using a protractor */
 F:[r=>{const t=ri(r,2,16)*10,R=100,cx=130,cy=125;const els=[...g34_prot(cx,cy,R),g34_ray(cx,cy,0,R+28),g34_ray(cx,cy,t,R+28)];
    return{q:'One ray of the angle is on the 0 mark on the right. What is the measure of the angle?',a:t+'°',fig:{w:260,h:140,els},alt:g34_protAlt(`one ray lies on the right half of the base line at 0 on the outer scale; the other ray passes through ${t} on the outer scale (${180-t} on the inner scale)`)}},
  r=>{const m=pick(r,[ri(r,2,7)*10,90,90,ri(r,10,15)*10,ri(r,2,7)*10+5,ri(r,20,29)*5+5]);   /* obtuse at most 150°, so it is clearly not straight */const M=Math.min(m,175),d=ri(r,-20,30);const L=80,cx=110,cy=100;
    const els=g34_angle(cx,cy,d,M,L);const ok=g34_kind(M);
    return{q:'What kind of angle is this?',ok,no:['acute','right','obtuse','straight'].filter(x=>x!==ok),fig:{w:220,h:190,els},
      alt:M===90?'two rays from one point forming a square corner, marked with a small square':`two rays from one point; the opening between them is ${M<90?'smaller':'larger'} than a square corner${M<90?'':' but less than a straight line'}`}}],
 C:[r=>{const m=ri(r,2,16)*10,R=100,cx=130,cy=125;const els=[...g34_prot(cx,cy,R),g34_ray(cx,cy,180,R+28),g34_ray(cx,cy,180-m,R+28)];
    return{q:'One ray of the angle is on the 0 mark on the LEFT. What is the measure of the angle?',ok:m+'°',no:g34_uniq(m+'°',[(180-m)+'°',(m+10)+'°',(m-10)+'°']),fig:{w:260,h:140,els},
      alt:g34_protAlt(`one ray lies on the left half of the base line at 0 on the inner scale; the other ray passes through ${m} on the inner scale (${180-m} on the outer scale)`)}},
  r=>{let m;do{m=ri(r,3,33)*5}while(Math.abs(m-90)<20);const d=ri(r,-25,25);const els=g34_angle(110,110,d,m,85);
    const opts=[m,m+45<180?m+45:m-45,180-m,m>60?m-40:m+70].map(v=>v+'°');
    return{q:'Without a protractor, which is the closest measure of this angle?',ok:m+'°',no:g34_uniq(m+'°',opts.slice(1).concat([(m>90?m-60:m+60)+'°'])),fig:{w:220,h:200,els},
      alt:`two rays from one point making an angle of about ${m}° (${g34_kind(m)})`}}],
 E:[r=>{const m=pick(r,[ri(r,2,8)*10,ri(r,10,16)*10]),left=r()<.5,R=100,cx=130,cy=125,nm=pick(r,['Kim','Joel','Aira','Bong']);
    const els=[...g34_prot(cx,cy,R),g34_ray(cx,cy,left?180:0,R+28),g34_ray(cx,cy,left?180-m:m,R+28)];
    return{q:`${nm} measured this angle and wrote ${180-m}°. Explain ${nm}'s mistake and give the correct measure.`,
      a:`The angle is ${m}° (${g34_kind(m)}). One ray is on the 0 of the ${left?'inner':'outer'} scale, so that scale must be read. ${nm} read the other scale and got ${180-m}°.`,
      fig:{w:260,h:140,els},alt:g34_protAlt(`one ray lies on the ${left?'left':'right'} half of the base line; the other ray passes through ${left?180-m:m} on the outer scale and ${left?m:180-m} on the inner scale`)}},
  r=>{const a=ri(r,1,8)*10,b=a+ri(r,3,9)*10,R=100,cx=130,cy=125;const B=Math.min(b,170);const els=[...g34_prot(cx,cy,R),g34_ray(cx,cy,a,R+28),g34_ray(cx,cy,B,R+28)];
    return{q:'Neither ray of this angle is on 0. What is the measure of the angle? Explain how you found it.',a:`${B-a}°. On the outer scale the rays pass through ${a} and ${B}, so the angle is ${B} − ${a} = ${B-a}°.`,
      fig:{w:260,h:140,els},alt:g34_protAlt(`the two rays pass through ${a} and ${B} on the outer scale (${180-a} and ${180-B} on the inner scale)`)}}]
});

/* ---------- fraction models ---------- */
function g34_fbar(x,y,w,h,n,k,cuts){const els=[];let xx=x;const ws=cuts||Array(n).fill(w/n);ws.forEach((cw,i)=>{els.push(['rect',g34_r1(xx),y,g34_r1(cw),h,{fill:i<k?'#bbb':'#fff',w:1.1}]);xx+=cw});return els}
function g34_fcirc(cx,cy,R,n,k){const els=[];for(let i=0;i<n;i++)els.push(['sector',cx,cy,R,360*i/n,360*(i+1)/n,{fill:i<k?'#bbb':'#fff',w:1.1}]);return els}
function g34_fset(x,y,n,k){const els=[],per=n>5?Math.ceil(n/2):n;for(let i=0;i<n;i++)els.push(['circle',x+(i%per)*24+10,y+Math.floor(i/per)*24+10,9,{fill:i<k?'#bbb':'#fff',w:1.1}]);return els}
const g34_fmod=(r,n,k)=>{const t=pick(r,['bar','circle','set']);if(t==='bar')return{t,els:g34_fbar(10,20,200,30,n,k),w:220,h:65,alt:`a bar cut into ${n} equal parts with ${k} parts shaded`};
  if(t==='circle')return{t,els:g34_fcirc(70,62,50,n,k),w:140,h:124,alt:`a circle cut into ${n} equal slices with ${k} slices shaded`};
  return{t,els:g34_fset(10,10,n,k),w:Math.min(n,n>5?Math.ceil(n/2):n)*24+20,h:n>5?68:44,alt:`a set of ${n} equal circles with ${k} of them shaded`}};

FIGSK('m4-2-178',{   /* Represent dissimilar fractions, with denominators up to 10, using models */
 F:[r=>{const n=ri(r,2,10),k=ri(r,1,n-1),m=g34_fmod(r,n,k);return{q:'What fraction of the whole is shaded?',a:`${k}/${n}`,fig:{w:m.w,h:m.h,els:m.els},alt:m.alt}},
  r=>{let n,k;do{n=ri(r,3,9);k=ri(r,1,n-1)}while(2*k===n);const L=['A','B','C'],mods=shuf(r,[[n,k,'ok'],[n,n-k,'rev'],[n+1,k,'den']]);const els=[];
    mods.forEach(([nn,kk],i)=>{els.push(g34_T(10,30+i*42,'Model '+L[i],{bold:true}),...g34_fbar(70,14+i*42,200,26,nn,kk))});const i=mods.findIndex(m=>m[2]==='ok');
    return{q:`Which model shows ${k}/${n}?`,ok:'Model '+L[i],no:L.filter((x,j)=>j!==i).map(x=>'Model '+x),fig:{w:280,h:140,els},alt:'three bars of the same length: '+mods.map(([nn,kk],j)=>`Model ${L[j]} is cut into ${nn} equal parts with ${kk} shaded`).join('; ')}}],
 C:[r=>{let a,b,c,d;do{b=ri(r,2,10);d=ri(r,2,10);a=ri(r,1,b-1);c=ri(r,1,d-1)}while(b===d||a*d===b*c);const els=[g34_T(10,32,'A',{bold:true,size:11}),...g34_fbar(30,14,240,28,b,a),g34_T(10,76,'B',{bold:true,size:11}),...g34_fbar(30,58,240,28,d,c)];
    const big=a*d>b*c?`${a}/${b}`:`${c}/${d}`,small=a*d>b*c?`${c}/${d}`:`${a}/${b}`;
    return{q:`Bar A shows ${a}/${b} and bar B shows ${c}/${d}. The bars are the same size. Which fraction is greater?`,ok:big,no:[small,'They are equal'],fig:{w:280,h:96,els},alt:`two bars of the same length: bar A cut into ${b} equal parts with ${a} shaded; bar B cut into ${d} equal parts with ${c} shaded`}},
  r=>{const [k,d]=pick(r,[[1,2],[1,3],[2,3],[1,4],[3,4],[1,5],[2,5]]),m=pick(r,d<=3?[2,3]:[2]);const n=d*m;const els=[...g34_fbar(10,10,240,28,d,k),...g34_fbar(10,54,240,28,n,0)];
    return{q:`The top bar shows ${k}/${d}. The bottom bar is the same size, cut into ${n} equal parts. How many parts of the bottom bar must be shaded to show the same amount?`,a:`${k*m} parts (${k}/${d} = ${k*m}/${n})`,
      fig:{w:260,h:92,els},alt:`two bars of the same length: the top bar cut into ${d} equal parts with ${k} shaded; the bottom bar cut into ${n} equal parts, none shaded`}}],
 E:[r=>{let d,a,b,m;do{d=pick(r,[2,3,4,5]);m=pick(r,d===5?[2]:d===4?[2]:[2,3]);a=ri(r,1,d-1);b=ri(r,1,d*m-1)}while(a*m===b);const n=d*m;
    const els=[g34_T(6,30,`${a}/${d}`,{bold:true}),...g34_fbar(40,12,240,28,d,a),g34_T(6,74,`${b}/${n}`,{bold:true}),...g34_fbar(40,56,240,28,n,b)];const big=a*m>b?`${a}/${d}`:`${b}/${n}`,diff=Math.abs(a*m-b);
    return{q:`Which is greater, ${a}/${d} or ${b}/${n}? By how much? Explain using the bars.`,a:`${big} is greater. ${a}/${d} = ${a*m}/${n} (each ${d===2?'half':'part'} of the top bar equals ${m} parts of the bottom bar), so the difference is ${diff}/${n} of the whole.`,
      fig:{w:290,h:94,els},alt:`two bars of the same length: the top bar cut into ${d} equal parts with ${a} shaded; the bottom bar cut into ${n} equal parts with ${b} shaded`}},
  r=>{const n=ri(r,3,6),eq=r()<.35,nm=pick(r,['Tess','Migs','Ella','Ronnie']);let cuts=null;if(!eq){const raw=Array.from({length:n},(_,i)=>i===0?ri(r,15,22):ri(r,5,12));const s=raw.reduce((a,b)=>a+b,0);cuts=raw.map(v=>v/s*240)}
    const els=g34_fbar(10,12,240,32,n,1,cuts);
    return{q:`${nm} says 1/${n} of this bar is shaded because 1 of the ${n} parts is shaded. Is ${nm} right? Explain.`,a:eq?`Yes. The bar is cut into ${n} equal parts and 1 is shaded, so 1/${n} is shaded.`:`No. The ${n} parts are not equal (the shaded part is bigger than the others), so the shaded part is not 1/${n} of the bar. Fractions need equal parts.`,
      fig:{w:260,h:56,els},alt:eq?`a bar cut into ${n} equal parts with 1 part shaded`:`a bar cut into ${n} parts of different sizes; the shaded part is much wider than each of the others`}}]
});

/* ---------- data over time: thermometers, tables ---------- */
function g34_thermo(x,y,val,lab,lo,hi){lo=lo||22;hi=hi||36;const H=140,k=H/(hi-lo),els=[];const yv=y+H-(val-lo)*k;
  els.push(['rect',x,g34_r1(yv),10,g34_r1(y+H-yv+6),{fill:'#888',color:'#888',w:.1}],['rect',x,y-6,10,H+12,{w:1.1}],['circle',x+5,y+H+14,10,{fill:'#888'}]);
  for(let v=lo;v<=hi;v++){const yy=g34_r1(y+H-(v-lo)*k),big=v%2===0;els.push(['line',x+10,yy,x+(big?18:14),yy,{w:.7}]);if(big)els.push(g34_T(x+21,yy+3,v,{size:8}))}
  els.push(g34_T(x+5,y-12,'°C',{size:8,anchor:'middle'}));if(lab)els.push(g34_T(x+12,y+H+38,lab,{anchor:'middle',bold:true,size:9}));return els}
const g34_TIMES=['6:00 a.m.','7:00 a.m.','8:00 a.m.','9:00 a.m.','10:00 a.m.','11:00 a.m.','12:00 noon','1:00 p.m.','2:00 p.m.','3:00 p.m.'];
const g34_hm=m=>{const h=Math.floor(m/60),mm=m%60;return `${h>12?h-12:h}:${String(mm).padStart(2,'0')}`};

FIGSK('m4-3-192',{   /* Collect data with time element using appropriate sources */
 F:[r=>{const v=ri(r,12,17)*2,t=pick(r,g34_TIMES);return{q:`Carla read the classroom thermometer at ${t}${t.endsWith('.')?'':'.'} What temperature did it show?`,a:v+' °C',fig:{w:120,h:200,els:g34_thermo(40,20,v,t)},alt:`a thermometer marked from 22 to 36 °C (numbers every 2 degrees, small marks every degree); the liquid reaches ${v}; labelled ${t}`}},
  r=>{const st=ri(r,0,3)*5+ri(r,6,7)*60,c=g34_counts(r,4,2,12);const rows=c.map((v,i)=>[`${g34_hm(st+5*i)}–${g34_hm(st+5*i+5)}`,String(v)]);const i=c.indexOf(Math.max(...c));
    return{q:'Jose counted the jeepneys passing the school gate every 5 minutes. During which 5 minutes did the most jeepneys pass?',ok:rows[i][0],no:rows.filter((x,j)=>j!==i).map(x=>x[0]).slice(0,3),
      fig:{w:200,h:115,els:g34_table(10,5,[100,80],[['Time','Jeepneys'],...rows],21)},alt:'a table of jeepneys counted every 5 minutes: '+rows.map(x=>`${x[0]}: ${x[1]}`).join('; ')}}],
 C:[r=>{const t0=ri(r,0,5),ts=[t0,t0+2,t0+4].map(i=>g34_TIMES[Math.min(i,9)]);let v=[ri(r,23,35),ri(r,23,35),ri(r,23,35)];if(v[0]===v[2])v[2]=v[2]>28?v[2]-3:v[2]+3;
    const els=[];v.forEach((x,i)=>els.push(...g34_thermo(20+i*80,20,x,ts[i])));const d=v[2]-v[0];
    return{q:`The thermometer was read three times. How did the temperature change from ${ts[0]} to ${ts[2]}?`,a:`It ${d>0?'rose':'fell'} by ${Math.abs(d)} °C (from ${v[0]} °C to ${v[2]} °C).`,fig:{w:260,h:205,els},
      alt:'three thermometer readings: '+v.map((x,i)=>`${ts[i]}: ${x} °C`).join('; ')}},
  r=>{const st=ri(r,0,3)*5+ri(r,6,7)*60,c=Array.from({length:4},()=>ri(r,2,12));const rows=c.map((v,i)=>[`${g34_hm(st+5*i)}–${g34_hm(st+5*i+5)}`,String(v)]);const n=ri(r,2,4);
    return{q:`Jose counted the jeepneys passing the school gate every 5 minutes. How many jeepneys passed from ${g34_hm(st)} to ${g34_hm(st+5*n)}?`,a:`${c.slice(0,n).reduce((a,b)=>a+b,0)} jeepneys (${c.slice(0,n).join(' + ')})`,
      fig:{w:200,h:115,els:g34_table(10,5,[100,80],[['Time','Jeepneys'],...rows],21)},alt:'a table of jeepneys counted every 5 minutes: '+rows.map(x=>`${x[0]}: ${x[1]}`).join('; ')}}],
 E:[r=>{const t0=ri(r,0,5),k=ri(r,1,3),vals=[0,1,2,3,4].map(()=>ri(r,25,33));const ts=g34_TIMES.slice(t0,t0+5);const nm=pick(r,['Rey','Mila','Tonio','Joy']);
    const rows=ts.map((t,i)=>[t,i===k?'—':vals[i]+' °C']);
    return{q:`The temperature was not read at ${ts[k]} (shown as —). ${nm} wants to write 0 °C there. Is that a good idea? Explain.`,
      a:`No. The reading is missing, not zero. 0 °C would mean it was very cold, but the other readings are ${Math.min(...vals.filter((v,i)=>i!==k))}–${Math.max(...vals.filter((v,i)=>i!==k))} °C. Mark it as missing.`,
      fig:{w:200,h:140,els:g34_table(10,5,[100,80],[['Time','Temperature'],...rows],21)},alt:'a table of temperature readings: '+rows.map(x=>`${x[0]}: ${x[1]==='—'?'missing':x[1]}`).join('; ')}},
  r=>{const step=pick(r,[30,60]),start=ri(r,7,9)*60,k=ri(r,1,3);const tm=[];let t=start;for(let i=0;i<5;i++){tm.push(t);t+=i===k-1?step*2:step}const rows=tm.map((m,i)=>[g34_hm(m)+(m<720?' a.m.':' p.m.'),String(ri(r,3,15))]);
    return{q:'Lito recorded how many learners were in the library. Were the counts taken at equal time intervals? If not, which gap is different?',
      a:`No. Most counts are ${step} minutes apart, but from ${rows[k-1][0]} to ${rows[k][0]} the gap is ${step*2} minutes. ${step===60?'One hourly count':'One count'} is missing.`,
      fig:{w:200,h:140,els:g34_table(10,5,[100,80],[['Time','Learners'],...rows],21)},alt:'a table of library counts: '+rows.map(x=>`${x[0]}: ${x[1]}`).join('; ')}}]
});

/* ---------- single line graphs ---------- */
function g34_lineG(o){const {xs,vals,step,lo,hi}=o,n=xs.length,ox=46,PH=140,top=34,oy=top+PH,sl=o.sl||48,els=[g34_T(ox+n*sl/2,12,o.title,{anchor:'middle',bold:true,size:10}),g34_T(6,28,o.ylab,{size:8,bold:true})];
  const Y=v=>g34_r1(oy-(v-lo)/(hi-lo)*PH),X=i=>ox+sl/2+(o.pos?o.pos[i]:i)*sl;const N=o.slots||n;
  for(let v=lo;v<=hi;v+=step)els.push(['line',ox,Y(v),ox+N*sl,Y(v),{w:.5,color:'#bbb'}],g34_T(ox-5,Y(v)+3,v,{size:8,anchor:'end'}));
  (o.xl||xs).forEach((x,i)=>els.push(g34_T(ox+sl/2+i*sl,oy+13,x,{size:8,anchor:'middle'})));
  for(let i=1;i<n;i++)els.push(['line',X(i-1),Y(vals[i-1]),X(i),Y(vals[i]),{w:1.6}]);vals.forEach((v,i)=>els.push(['dot',X(i),Y(v),{r:3}]));
  els.push(['line',ox,oy,ox+N*sl+6,oy,{w:1.2}],['line',ox,oy,ox,top-6,{w:1.2}],g34_T(ox+N*sl/2,oy+28,o.xlab,{size:9,anchor:'middle',bold:true}));return{els,w:ox+N*sl+14,h:oy+34}}
const g34_LCTX=[{title:'Cups of Buko Juice Sold',ylab:'Cups',xlab:'Day',xs:['Mon','Tue','Wed','Thu','Fri'],lo:0,steps:[2,5],u:'cups',ask:x=>`How many cups were sold on ${x}?`,most:'On which day were the most cups sold?',few:'On which day were the fewest cups sold?'},
  {title:'Temperature in the Classroom',ylab:'°C',xlab:'Time',xs:['7 am','8 am','9 am','10 am','11 am'],lo:22,steps:[1,2],u:'°C',ask:x=>`What was the temperature at ${x}?`,most:'At what time was it warmest?',few:'At what time was it coolest?'},
  {title:'Height of a Mongo Plant',ylab:'cm',xlab:'Week',xs:['Wk 1','Wk 2','Wk 3','Wk 4','Wk 5'],lo:0,steps:[2],u:'cm',ask:x=>`How tall was the plant in ${x.replace('Wk','week')}?`,most:null,few:null,grow:1}];
function g34_ldata(r,ctx,uniq,anyv){const C=ctx||pick(r,g34_LCTX),step=pick(r,C.steps),hi=C.lo+step*ri(r,6,8);for(let t=0;t<200;t++){const u=anyv&&step===2?1:step;let v=C.xs.map(()=>C.lo+ri(r,0,(hi-C.lo)/u)*u);
    if(C.grow)v=v.slice().sort((a,b)=>a-b);if(uniq){const m=Math.max(...v),mn=Math.min(...v);if(v.filter(x=>x===m).length!==1||v.filter(x=>x===mn).length!==1)continue}return{C,step,hi,v}}
  return{C,step,hi,v:C.xs.map((x,i)=>C.lo+step*(i+1))}}
const g34_lfig=D=>{const g=g34_lineG({xs:D.C.xs,vals:D.v,step:D.step,lo:D.C.lo,hi:D.hi,title:D.C.title,ylab:D.C.ylab,xlab:D.C.xlab});return{w:g.w,h:g.h,els:g.els}};
const g34_lalt=D=>`a line graph titled "${D.C.title}"; the up-and-down scale (${D.C.ylab}) goes from ${D.C.lo} to ${D.hi} in steps of ${D.step}; points joined by lines: `+D.C.xs.map((x,i)=>`${x} ${D.v[i]}`).join(', ');

FIGSK('m4-3-193',{   /* Present data in a tabular form, or in a single line graph */
 F:[r=>{const D=g34_ldata(r);const i=ri(r,0,4);return{q:'Use the line graph. '+D.C.ask(D.C.xs[i]),a:`${D.v[i]} ${D.C.u}`,fig:g34_lfig(D),alt:g34_lalt(D)}},
  r=>{const D=g34_ldata(r,pick(r,g34_LCTX.slice(0,2)),true),most=r()<.5,val=most?Math.max(...D.v):Math.min(...D.v),i=D.v.indexOf(val);
    return{q:'Use the line graph. '+(most?D.C.most:D.C.few),ok:D.C.xs[i],no:shuf(r,D.C.xs.filter((x,j)=>j!==i)).slice(0,3),fig:g34_lfig(D),alt:g34_lalt(D)}}],
 C:[r=>{for(let t=0;t<100;t++){const D=g34_ldata(r,null,false,true);const inc=D.v.slice(1).map((v,i)=>v-D.v[i]);const m=Math.max(...inc);if(m<=0||inc.filter(x=>x===m).length!==1)continue;const i=inc.indexOf(m);
      const pairs=D.C.xs.slice(1).map((x,j)=>`${D.C.xs[j]} to ${x}`);
      return{q:'Use the line graph. Between which two neighbouring points did the value go up the most?',ok:pairs[i],no:pairs.filter((p,j)=>j!==i),fig:g34_lfig(D),alt:g34_lalt(D)}}
    const D=g34_ldata(r,g34_LCTX[2]);return{q:'Use the line graph. '+D.C.ask(D.C.xs[4]),a:`${D.v[4]} ${D.C.u}`,fig:g34_lfig(D),alt:g34_lalt(D)}},
  r=>{const D=g34_ldata(r,null,false,true);let i=ri(r,0,4),j=ri(r,0,4);if(i===j)j=(i+2)%5;if(D.v[i]===D.v[j])D.v[j]=D.v[j]+(D.v[j]<D.hi?1:-1);if(D.C.grow)D.v.sort((a,b)=>a-b);
    const [x,y]=i<j?[i,j]:[j,i];const d=D.v[y]-D.v[x];
    return{q:`Use the line graph. How did the value change from ${D.C.xs[x]} to ${D.C.xs[y]}?`,a:d===0?'It stayed the same.':`It ${d>0?'went up':'went down'} by ${Math.abs(d)} ${D.C.u} (from ${D.v[x]} to ${D.v[y]}).`,fig:g34_lfig(D),alt:g34_lalt(D)}}],
 E:[r=>{const D=g34_ldata(r,pick(r,g34_LCTX.slice(0,2)));const i=ri(r,0,4),shown=D.v.slice();let dd=pick(r,[D.step,-D.step]);if(shown[i]+dd<D.C.lo||shown[i]+dd>D.hi)dd=-dd;shown[i]+=dd;
    const g=g34_lineG({xs:D.C.xs,vals:shown,step:D.step,lo:D.C.lo,hi:D.hi,title:D.C.title,ylab:D.C.ylab,xlab:D.C.xlab});const tb=g34_table(0,30,[50,46],[[D.C.xlab,D.C.ylab],...D.C.xs.map((x,j)=>[x,String(D.v[j])])],20);
    const els=[...tb,...g.els.map(e=>{const c=e.slice();if(c[0]==='text'||c[0]==='dot'){c[1]+=110}else if(c[0]==='line'){c[1]+=110;c[3]+=110}return c})];
    return{q:'The table and the line graph should show the same data. Which point is plotted wrong, and where should it be?',a:`The point for ${D.C.xs[i]}. It is plotted at ${shown[i]}, but the table says ${D.v[i]}.`,
      fig:{w:g.w+110,h:Math.max(g.h,30+20*6+4),els},alt:`a table: ${D.C.xs.map((x,j)=>`${x} ${D.v[j]}`).join(', ')}; beside it a line graph with points at ${D.C.xs.map((x,j)=>`${x} ${shown[j]}`).join(', ')}`}},
  r=>{const base=ri(r,2,6)*2,d1=ri(r,1,3)*2,d2=ri(r,1,4)*2,d3=ri(r,0,2)*2;const v=[base,base+d1,base+d1+d2*2,base+d1+d2*2+d3].map(x=>x);const lv=[v[0],v[1],v[2],v[3]];const hi=Math.ceil((v[3]+2)/4)*4;
    const ctx=pick(r,[['Water in the Tank','Liters','L','water level'],['Height of a Pechay Plant','cm','cm','plant height']]);
    const g=g34_lineG({xs:['8 am','9 am','11 am','12 noon'],xl:['8 am','9 am','10 am','11 am','12 noon'],pos:[0,1,3,4],slots:5,vals:lv,step:hi>24?4:2,lo:0,hi,title:ctx[0],ylab:ctx[1],xlab:'Time'});
    return{q:`No reading was taken at 10 am. If the ${ctx[3]} rose steadily from 9 am to 11 am, what was it at about 10 am? Explain.`,a:`About ${v[1]+d2} ${ctx[2]}. From 9 am to 11 am it rose ${d2*2} ${ctx[2]} in 2 hours, so about ${d2} ${ctx[2]} each hour: ${v[1]} + ${d2} = ${v[1]+d2}.`,
      fig:{w:g.w,h:g.h,els:g.els},alt:`a line graph titled "${ctx[0]}" with times 8 am to 12 noon equally spaced; points at 8 am ${v[0]}, 9 am ${v[1]}, 11 am ${v[2]}, 12 noon ${v[3]} ${ctx[2]}; no point at 10 am; the 9 am and 11 am points are joined by a straight line`}}]
});
