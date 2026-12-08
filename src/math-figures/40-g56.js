/* Mathematics Grades 5–6: paper items with figures (GuroPrep original content). Helpers are prefixed g56_. */

/* ---------- shared helpers ---------- */
const g56_NM=['Ana','Ben','Carlo','Dina','Elsa','Franco','Gina','Hector','Ivy','Jun','Liza','Marco','Nora','Paolo','Rosa','Tess','Vince','Wena'];
const g56_n=v=>String(Math.round(v*100)/100);
const g56_r=v=>+(+v).toFixed(1);
const g56_rad=d=>d*Math.PI/180;
const g56_rot=(p,a)=>{const t=g56_rad(a);return[p[0]*Math.cos(t)-p[1]*Math.sin(t),p[0]*Math.sin(t)+p[1]*Math.cos(t)]};
/* map unit points (y up) into a W×H box with padding; keeps proportions */
const g56_fit=(pts,W,H,pad)=>{let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;pts.forEach(p=>{x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])});
  const s=Math.min((W-2*pad)/Math.max(x1-x0,.001),(H-2*pad)/Math.max(y1-y0,.001)),ox=(W-s*(x1-x0))/2,oy=(H-s*(y1-y0))/2;
  return p=>[g56_r(ox+(p[0]-x0)*s),g56_r(oy+(y1-p[1])*s)]};
const g56_cen=ps=>[ps.reduce((s,p)=>s+p[0],0)/ps.length,ps.reduce((s,p)=>s+p[1],0)/ps.length];
const g56_unit=(a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1;return[dx/L,dy/L]};
/* label beside segment a–b (screen points), on the side away from point c */
const g56_side=(a,b,c,t,d,size)=>{d=d||10;const m=[(a[0]+b[0])/2,(a[1]+b[1])/2],u=g56_unit(a,b);let n=[-u[1],u[0]];if(n[0]*(m[0]-c[0])+n[1]*(m[1]-c[1])<0)n=[-n[0],-n[1]];
  const x=m[0]+n[0]*d,y=m[1]+n[1]*d+3;return['text',g56_r(x),g56_r(y),t,{size:size||9,anchor:Math.abs(n[0])<.45?'middle':n[0]>0?'start':'end'}]};
/* label near vertex p, pushed away from point c */
const g56_vl=(p,c,t,d,o)=>{const u=g56_unit(c,p);d=d||9;return['text',g56_r(p[0]+u[0]*d),g56_r(p[1]+u[1]*d+3.5),t,Object.assign({size:10,anchor:Math.abs(u[0])<.4?'middle':u[0]>0?'start':'end'},o||{})]};
/* right-angle mark at foot F, u along the base, v toward the vertex (screen unit vectors) */
const g56_ra=(F,u,v,s)=>{s=s||7;return['poly',[[g56_r(F[0]+u[0]*s),g56_r(F[1]+u[1]*s)],[g56_r(F[0]+u[0]*s+v[0]*s),g56_r(F[1]+u[1]*s+v[1]*s)],[g56_r(F[0]+v[0]*s),g56_r(F[1]+v[1]*s)]],{open:true,w:.8}]};
const g56_ell=(cx,cy,rx,ry,t0,t1)=>{const o=[];for(let t=t0;t<=t1+.01;t+=10)o.push([g56_r(cx+rx*Math.cos(g56_rad(t))),g56_r(cy+ry*Math.sin(g56_rad(t)))]);return o};
/* coordinate grid: math x0..x1, y0..y1 with cell c */
function g56_cg(x0,x1,y0,y1,c,o){o=o||{};const pad=o.pad||16,P=(x,y)=>[pad+(x-x0)*c,pad+(y1-y)*c];const els=[['grid',pad,pad,x1-x0,y1-y0,c]];
  if(o.axes){const O=P(0,0);els.push(['line',pad,O[1],pad+(x1-x0)*c,O[1],{w:1.2}],['line',O[0],pad,O[0],pad+(y1-y0)*c,{w:1.2}]);
    if(o.nums){for(let x=x0;x<=x1;x++)if(x)els.push(['text',P(x,0)[0],O[1]+10,String(x),{size:8,anchor:'middle'}]);for(let y=y0;y<=y1;y++)if(y)els.push(['text',O[0]-3,P(0,y)[1]+3,String(y),{size:8,anchor:'end'}]);els.push(['text',O[0]-3,O[1]+10,'0',{size:8,anchor:'end'}])}
    els.push(['text',pad+(x1-x0)*c+4,O[1]+3,'x',{size:9}],['text',O[0],pad-5,'y',{size:9,anchor:'middle'}])}
  return{els,P,W:(x1-x0)*c+2*pad,H:(y1-y0)*c+2*pad}}
const g56_pt=p=>`(${p[0]}, ${p[1]})`;
/* table */
function g56_tab(x,y,head,rows,cw,rh){rh=rh||17;const els=[],W=cw.reduce((s,v)=>s+v,0),H=rh*(rows.length+1);
  els.push(['rect',x,y,W,rh,{fill:'#eee',w:.8}],['rect',x,y,W,H,{w:.9}]);for(let j=1;j<=rows.length;j++)els.push(['line',x,y+j*rh,x+W,y+j*rh,{w:.6}]);
  let cx=x;cw.forEach((w,i)=>{if(i)els.push(['line',cx,y,cx,y+H,{w:.6}]);els.push(['text',cx+w/2,y+rh-5,head[i],{size:9,bold:true,anchor:'middle'}]);rows.forEach((r,j)=>els.push(['text',cx+w/2,y+(j+2)*rh-5,String(r[i]),{size:9,anchor:'middle'}]));cx+=w});
  return{els,W,H}}
/* box in oblique view: front face top-left (x, y+dy); o.lab=[w,h,d] labels, o.sh='front'|'top'|'side' */
function g56_box(x,y,w,h,d,o){o=o||{};const dx=d*.6,dy=d*.45,R=g56_r;
  const A=[x,y+dy],B=[x+w,y+dy],C=[x+w,y+dy+h],D=[x,y+dy+h],A2=[x+dx,y],B2=[x+w+dx,y],C2=[x+w+dx,y+h],D2=[x+dx,y+h];const P=a=>a.map(p=>[R(p[0]),R(p[1])]);
  const els=[];const fl=k=>o.sh===k?{fill:o.fill||'#bbb'}:{};
  els.push(['line',R(D2[0]),R(D2[1]),R(A2[0]),R(A2[1]),{dash:1,w:.7}],['line',R(D2[0]),R(D2[1]),R(C2[0]),R(C2[1]),{dash:1,w:.7}],['line',R(D2[0]),R(D2[1]),R(D[0]),R(D[1]),{dash:1,w:.7}]);
  els.push(['poly',P([A,B,C,D]),fl('front')],['poly',P([A,A2,B2,B]),fl('top')],['poly',P([B,B2,C2,C]),fl('side')]);
  if(o.lab){const [lw,lh,ld]=o.lab;if(lw)els.push(['text',R(x+w/2),R(y+dy+h+13),lw,{size:9,anchor:'middle'}]);if(lh)els.push(['text',R(x-4),R(y+dy+h/2+3),lh,{size:9,anchor:'end'}]);if(ld)els.push(['text',R(x+w+dx/2+5),R(y+dy+h-dy/2+10),ld,{size:9}])}
  return els}
/* simple solids, size S, top-left near (x,y) */
function g56_sol(k,x,y,S,o){o=o||{};const R=g56_r,els=[];const sh=o.sh,F={fill:'#bbb'};
  if(k==='cube')return g56_box(x,y,S*.7,S*.7,S*.55,o);
  if(k==='rprism')return g56_box(x,y,S*.85,S*.5,S*.55,o);
  if(k==='pyramid'){const bw=S*.8,dx=S*.3,dy=S*.2,H=S*.95,P1=[x,y+H],P2=[x+bw,y+H],P3=[x+bw+dx,y+H-dy],P4=[x+dx,y+H-dy],T=[x+(bw+dx)/2,y];
    if(sh==='base')els.push(['poly',[P1,P2,P3,P4].map(p=>p.map(R)),F]);
    els.push(['line',R(P3[0]),R(P3[1]),R(P4[0]),R(P4[1]),{dash:1,w:.7}],['line',R(P4[0]),R(P4[1]),R(P1[0]),R(P1[1]),{dash:1,w:.7}],['line',R(T[0]),R(T[1]),R(P4[0]),R(P4[1]),{dash:1,w:.7}]);
    els.push(['poly',[T,P1,P2].map(p=>p.map(R)),sh==='front'?F:{}],['poly',[T,P2,P3].map(p=>p.map(R)),{}]);return els}
  if(k==='tripyr'){const bw=S*.9,H=S*.95,P1=[x,y+H],P2=[x+bw,y+H],P3=[x+bw*.62,y+H-S*.28],T=[x+bw*.45,y];
    els.push(['line',R(P1[0]),R(P1[1]),R(P3[0]),R(P3[1]),{dash:1,w:.7}],['line',R(P2[0]),R(P2[1]),R(P3[0]),R(P3[1]),{dash:1,w:.7}],['line',R(T[0]),R(T[1]),R(P3[0]),R(P3[1]),{dash:1,w:.7}]);
    els.push(['poly',[T,P1,P2].map(p=>p.map(R)),sh==='front'?F:{}]);return els}
  if(k==='triprism'){const tw=S*.6,th=S*.55,dx=S*.55,dy=S*.3,F1=[x,y+dy+th],F2=[x+tw,y+dy+th],F3=[x+tw/2,y+dy],B1=[F1[0]+dx,F1[1]-dy],B2=[F2[0]+dx,F2[1]-dy],B3=[F3[0]+dx,F3[1]-dy];
    [[F1,B1],[B1,B2],[B1,B3]].forEach(([a,b])=>els.push(['line',R(a[0]),R(a[1]),R(b[0]),R(b[1]),{dash:1,w:.7}]));
    els.push(['poly',[F1,F2,F3].map(p=>p.map(R)),sh==='end'?F:{}],['poly',[F3,B3,B2,F2].map(p=>p.map(R)),sh==='side'?F:{}]);return els}
  if(k==='cylinder'){const rx=S*.42,ry=S*.12,hh=S*.8,cx=x+rx,t=y+ry,b=t+hh;
    els.push(['poly',g56_ell(cx,b,rx,ry,180,360),{open:true,dash:1,w:.7}],['poly',g56_ell(cx,b,rx,ry,0,180),{open:true}],['line',R(cx-rx),R(t),R(cx-rx),R(b)],['line',R(cx+rx),R(t),R(cx+rx),R(b)],['poly',g56_ell(cx,t,rx,ry,0,360),sh==='top'?F:{}]);return els}
  if(k==='cone'){const rx=S*.42,ry=S*.12,cx=x+rx,b=y+S*.88;
    if(sh==='base')els.push(['poly',g56_ell(cx,b,rx,ry,0,360),Object.assign({w:.1},F)]);
    els.push(['poly',g56_ell(cx,b,rx,ry,180,360),{open:true,dash:1,w:.7}],['poly',g56_ell(cx,b,rx,ry,0,180),{open:true}],['line',R(cx),R(y),R(cx-rx),R(b)],['line',R(cx),R(y),R(cx+rx),R(b)]);return els}
  if(k==='sphere'){const r=S*.46,cx=x+r,cy=y+r;els.push(['circle',R(cx),R(cy),R(r)],['poly',g56_ell(cx,cy,r,r*.28,0,180),{open:true,w:.7}],['poly',g56_ell(cx,cy,r,r*.28,180,360),{open:true,dash:1,w:.6}]);return els}
  return els}
const g56_SD={cube:{n:'cube',f:6,e:12,v:8,alt:'a box shape with 6 equal square faces'},
  rprism:{n:'rectangular prism',f:6,e:12,v:8,alt:'a box shape whose 6 faces are rectangles; it is longer than it is tall'},
  pyramid:{n:'square pyramid',f:5,e:8,v:5,alt:'a solid with a square base and 4 triangular faces that meet at one top point'},
  tripyr:{n:'triangular pyramid',f:4,e:6,v:4,alt:'a solid with 4 triangular faces, one of them as the base, meeting at a top point'},
  triprism:{n:'triangular prism',f:5,e:9,v:6,alt:'a solid with 2 equal triangle ends joined by 3 rectangular faces'},
  cylinder:{n:'cylinder',alt:'a solid with 2 equal flat circle ends joined by one curved surface'},
  cone:{n:'cone',alt:'a solid with one flat circle base and a curved surface that narrows to one point'},
  sphere:{n:'sphere',alt:'a round solid like a ball, with one curved surface and no flat faces, edges or corners'}};
/* solids in a row with letters A, B, C, D */
function g56_row(kinds,S){const els=[];let x=8;kinds.forEach((k,i)=>{els.push(...g56_sol(k,x,10,S));els.push(['text',g56_r(x+S*.5),g56_r(S*1.1+26),String.fromCharCode(65+i),{size:11,bold:true,anchor:'middle'}]);x+=S*1.25+12});return{w:g56_r(x),h:g56_r(S*1.1+32),els}}
/* double bar / double line graph. ctx: cats, A, B, ylab, xlab, step */
function g56_graph(type,ctx,a,b){const n=ctx.cats.length,gw=Math.max(210,n*62),gh=150,L=40,T=26,mx=Math.max(...a,...b),top=(Math.floor(mx/ctx.step)+1)*ctx.step,Y=v=>g56_r(T+gh-v/top*gh),els=[];
  for(let v=0;v<=top;v+=ctx.step){els.push(['line',L,Y(v),L+gw,Y(v),{w:.4,color:'#bbb'}],['text',L-4,Y(v)+3,String(v),{size:8,anchor:'end'}])}
  els.push(['line',L,T-4,L,T+gh,{w:1.1}],['line',L,T+gh,L+gw,T+gh,{w:1.1}]);
  const X=i=>g56_r(L+(i+.5)*gw/n);
  ctx.cats.forEach((c,i)=>els.push(['text',X(i),T+gh+12,c,{size:9,anchor:'middle'}]));
  els.push(['text',L+gw/2,T+gh+27,ctx.xlab,{size:9,anchor:'middle',bold:true}],['text',4,T-12,ctx.ylab,{size:9,bold:true}]);
  if(type==='bar'){ctx.cats.forEach((c,i)=>{if(a[i]>0)els.push(['rect',X(i)-17,Y(a[i]),16,g56_r(T+gh-Y(a[i])),{fill:'#888',w:.8}]);if(b[i]>0)els.push(['rect',X(i)+1,Y(b[i]),16,g56_r(T+gh-Y(b[i])),{fill:'#ddd',w:.8}])});
    els.push(['rect',L+gw+12,T+4,10,10,{fill:'#888',w:.8}],['text',L+gw+26,T+13,ctx.A,{size:9}],['rect',L+gw+12,T+22,10,10,{fill:'#ddd',w:.8}],['text',L+gw+26,T+31,ctx.B,{size:9}])}
  else{els.push(['poly',a.map((v,i)=>[X(i),Y(v)]),{open:true,w:1.6}],['poly',b.map((v,i)=>[X(i),Y(v)]),{open:true,w:1.3,dash:1}]);
    a.forEach((v,i)=>els.push(['dot',X(i),Y(v),{r:2.8}]));b.forEach((v,i)=>els.push(['circle',X(i),Y(v),2.8,{fill:'#fff',w:1}]));
    els.push(['line',L+gw+10,T+9,L+gw+30,T+9,{w:1.6}],['dot',L+gw+20,T+9,{r:2.6}],['text',L+gw+34,T+12,ctx.A,{size:9}],['line',L+gw+10,T+27,L+gw+30,T+27,{w:1.3,dash:1}],['circle',L+gw+20,T+27,2.6,{fill:'#fff',w:1}],['text',L+gw+34,T+30,ctx.B,{size:9}])}
  return{w:L+gw+100,h:T+gh+34,els}}
const g56_galt=(type,ctx,a,b)=>`a double ${type} graph with ${ctx.xlab.toLowerCase()} on the horizontal axis and ${ctx.ylab} on the vertical axis (scale by ${ctx.step}s); ${ctx.A} (${type==='bar'?'dark bars':'solid line'}): `+ctx.cats.map((c,i)=>`${c} ${a[i]}`).join(', ')+`; ${ctx.B} (${type==='bar'?'light bars':'dashed line'}): `+ctx.cats.map((c,i)=>`${c} ${b[i]}`).join(', ');

/* ====================== m5-1-214 height of parallelogram, triangle, trapezoid ====================== */
const g56_KD={triangle:'a closed figure with 3 straight sides',parallelogram:'a 4-sided figure whose opposite sides are parallel',trapezoid:'a 4-sided figure with exactly one pair of parallel sides'};
/* build a shape in unit coords; returns verts, base [i,j], apex (top point of height), foot */
function g56_hshape(r,k){if(k==='triangle'){const b=ri(r,6,9),h=ri(r,4,6),p=ri(r,2,b-2);return{V:[[0,0],[b,0],[p,h]],top:[p,h],foot:[p,0],diag:[[p,h],[p+2<=b-1?p+2:p-2,0]],side:[[0,0],[p,h]]}}
  if(k==='parallelogram'){const b=ri(r,6,8),h=ri(r,3,5),o=ri(r,2,3),x1=ri(r,o+1,b-1);return{V:[[0,0],[b,0],[b+o,h],[o,h]],top:[x1,h],foot:[x1,0],diag:[[o,h],[b,0]],side:[[0,0],[o,h]]}}
  const b=ri(r,7,9),h=ri(r,3,5),o1=ri(r,1,2),o2=ri(r,1,3),x1=ri(r,o1+1,b-o2-1);return{V:[[0,0],[b,0],[b-o2,h],[o1,h]],top:[x1,h],foot:[x1,0],diag:[[o1,h],[b,0]],side:[[0,0],[o1,h]]}}
FIGSK('m5-1-214',{
 F:[r=>{const k=pick(r,['triangle','parallelogram','trapezoid']),S=g56_hshape(r,k),ang=pick(r,[0,90,180,270,30,150,210,330]);
    const T=p=>g56_rot(p,ang),all=S.V.map(T),m=g56_fit(all,220,170,26),M=p=>m(T(p)),V=S.V.map(M),c=g56_cen(V);
    const L=shuf(r,['a','b','c']),els=[['poly',V,{fill:'#eee'}]];
    const h1=M(S.top),h0=M(S.foot),d1=M(S.diag[0]),d0=M(S.diag[1]),s0=M(S.side[0]),s1=M(S.side[1]);
    els.push(['line',...h1,...h0,{dash:1,w:1.2}],g56_ra(h0,g56_unit(h0,M([S.V[1][0],0])),g56_unit(h0,h1)),['line',...d1,...d0,{dash:1,w:1.2}],['line',...s0,...s1,{w:2.2}]);
    els.push(g56_side(V[0],V[1],c,'base',11));
    const lab=(a,b,t,f)=>{const mid=[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f],u=g56_unit(a,b);return['text',g56_r(mid[0]-u[1]*9),g56_r(mid[1]+u[0]*9+3.5),t,{size:10,bold:true,anchor:'middle'}]};
    els.push(lab(h1,h0,L[0],.6),lab(d1,d0,L[1],.8),g56_side(s0,s1,c,L[2],9,10));
    return{q:'Which segment is the height of this figure, measured to the side marked “base”?',ok:`segment ${L[0]}`,no:[`segment ${L[1]}`,`segment ${L[2]}`],
     fig:{w:220,h:170,els},alt:`${g56_KD[k]}, turned ${ang}°; one side is marked base. Segment ${L[0]} is dashed and meets the base at a right angle (marked). Segment ${L[1]} is dashed and meets the base at a slant. Segment ${L[2]} is a slanted side of the figure (drawn thick).`}},
  r=>{const k=pick(r,['triangle','parallelogram','trapezoid']),[o,h,s]=pick(r,[[3,4,5],[4,3,5],[6,8,10],[8,6,10],[5,12,13],[9,12,15],[12,5,13]]);let b=o+ri(r,3,9);while(b===h||b===s)b++;
    const V=k==='triangle'?[[0,0],[b,0],[o,h]]:k==='parallelogram'?[[0,0],[b,0],[b+o,h],[o,h]]:[[0,0],[b,0],[b-Math.max(1,Math.round(o/2)),h],[o,h]];
    const ang=pick(r,[0,90,180,270,20,200]),T=p=>g56_rot(p,ang),m=g56_fit(V.map(T),230,170,30),M=p=>m(T(p)),P=V.map(M),c=g56_cen(P),top=M([o,h]),ft=M([o,0]);
    const els=[['poly',P,{fill:'#eee'}],['line',...top,...ft,{dash:1,w:1.2}],g56_ra(ft,g56_unit(ft,P[1]),g56_unit(ft,top)),g56_side(P[0],P[1],c,`${b} cm`),g56_side(P[0],top,c,`${s} cm`),g56_side(top,ft,M([0,h/2]),`${h} cm`,7)];
    return{q:`What is the height of this ${k} for the base of ${b} cm?`,ok:`${h} cm`,no:[`${s} cm`,`${b} cm`],
     fig:{w:230,h:170,els},alt:`${g56_KD[k]}, turned ${ang}°: base ${b} cm, a slanted side ${s} cm, and a dashed segment of ${h} cm from the opposite vertex to the base, meeting it at a right angle`}}],
 C:[r=>{let b,p,h;do{b=ri(r,6,9);p=ri(r,2,b-2);h=ri(r,5,8)}while(p*(b-p)>=h*h-2);
    const V=[[0,0],[b,0],[p,h]],ang=ri(r,0,23)*15,T=q=>g56_rot(q,ang),m=g56_fit(V.map(T),210,180,28),P=V.map(q=>m(T(q))),F=m(T([p,0])),c=g56_cen(P);
    const L=shuf(r,['A','B','C']),base=[L[0],L[1]].sort().join(''),others=['AB','BC','AC'].filter(s=>s!==base);
    const els=[['poly',P,{fill:'#eee'}],['line',...P[2],...F,{dash:1,w:1.2}],g56_ra(F,g56_unit(F,P[1]),g56_unit(F,P[2])),...P.map((q,i)=>g56_vl(q,c,L[i],9,{bold:true}))];
    return{q:'The dashed segment is a height of triangle ABC. Which side is the base for this height?',ok:`side ${base}`,no:others.map(s=>`side ${s}`),
     fig:{w:210,h:180,els},alt:`triangle ABC turned ${ang}°; a dashed segment goes from vertex ${L[2]} to side ${base} and meets it at a right angle`}},
  r=>{const c=16,k=pick(r,['para-h','para-v','tri-v','trap-h']);let V,q,h,desc;
    if(k==='para-h'){const b=ri(r,3,5);h=ri(r,2,5);const o=pick(r,[-3,-2,-1,1,2,3]),x0=o<0?1-o:1;V=[[x0,1],[x0+b,1],[x0+b+o,1+h],[x0+o,1+h]];q='How many units long is the height of this parallelogram, between its top and bottom sides?';desc=`a parallelogram whose top and bottom sides are ${b} units long and ${h} units apart; its other sides slant ${Math.abs(o)} units sideways`}
    else if(k==='trap-h'){const B=ri(r,5,8),Tt=ri(r,2,B-2);h=ri(r,2,5);const o=ri(r,0,B-Tt);V=[[1,1],[1+B,1],[1+o+Tt,1+h],[1+o,1+h]];q='How many units long is the height of this trapezoid, between its parallel sides?';desc=`a trapezoid with parallel sides ${B} units (bottom) and ${Tt} units (top), ${h} units apart`}
    else if(k==='para-v'){const b=ri(r,3,4);h=ri(r,2,5);const o=pick(r,[-2,-1,1,2]),y0=o<0?1-o:1;V=[[1,y0],[1,y0+b],[1+h,y0+b+o],[1+h,y0+o]];q='This parallelogram stands with two sides upright. How many units long is its height between those two upright sides?';desc=`a parallelogram with two upright sides ${b} units long that are ${h} units apart; the other sides slant ${Math.abs(o)} units`}
    else{const b=ri(r,3,4);h=ri(r,2,6);const ya=ri(r,0,b+2);V=[[1,1],[1,1+b],[1+h,ya+0.0]];V[2][1]=Math.max(0,Math.min(b+3,ya));q='The upright side of this triangle is its base. How many units long is the height to this base?';desc=`a triangle with an upright base ${b} units long on a grid; the third corner is ${h} units to the right of the base line`}
    const xs=V.map(p=>p[0]),ys=V.map(p=>p[1]),cols=Math.max(...xs)+1,rows=Math.max(...ys)+1,G=g56_cg(0,cols,0,rows,c,{pad:8}),P=V.map(p=>G.P(...p));
    const els=[...G.els,['poly',P,{fill:'#ddd',w:1.4}]];if(k==='tri-v')els.push(g56_side(P[0],P[1],g56_cen(P),'base',8,9));
    return{q:q+' (Each small square is 1 unit.)',a:`${h} units`,fig:{w:G.W,h:G.H,els},alt:desc+'; each grid square is 1 unit'}}],
 E:[r=>{const [e,h,s]=pick(r,[[3,4,5],[4,3,5],[6,8,10],[8,6,10],[9,12,15],[12,9,15]]),b=ri(r,Math.max(4,Math.round(s*.6)),s+2);
    const V=[[0,0],[b,0],[-e,h]],ang=pick(r,[0,180,90,270,15,195]),T=p=>g56_rot(p,ang),m=g56_fit([...V,[-e,0]].map(T),240,170,30),M=p=>m(T(p)),P=V.map(M),F=M([-e,0]),c=g56_cen(P);
    const els=[['poly',P,{fill:'#eee'}],['line',...P[0],...F,{w:.8,dash:1}],['line',...P[2],...F,{dash:1,w:1.2}],g56_ra(F,g56_unit(F,P[0]),g56_unit(F,P[2])),g56_vl(P[0],c,'B'),g56_vl(P[1],c,'C'),g56_vl(P[2],c,'A'),
      g56_side(P[0],P[1],c,`${b} cm`),g56_side(P[0],P[2],c,`${s} cm`,11),g56_side(P[2],F,c,`${h} cm`,8)];
    const who=pick(r,['Paolo','Rosa','Jun']),cl=pick(r,[0,1]);
    const q=cl?`${who} says the height of triangle ABC for base BC is ${s} cm, because AB is the side that goes up from the base. Is ${who} right? Explain.`:`${who} says triangle ABC has no height for base BC, because the dashed segment is outside the triangle. Is ${who} right? Explain.`;
    return{q,a:`No. The height for base BC is ${h} cm: the dashed segment from A meets line BC (extended past B) at a right angle. Because the angle at B is wider than a right angle, the height falls outside the triangle${cl?`; AB (${s} cm) is slanted, so it is longer than the height`:''}.`,
     fig:{w:240,h:170,els},alt:`triangle ABC turned ${ang}°: BC = ${b} cm, AB = ${s} cm, the angle at B is wider than a right angle; side CB is extended past B as a dashed line, and a dashed ${h} cm segment from A meets this extension at a right angle outside the triangle`}},
  r=>{let b,s,hb,hs,t=0;do{b=ri(r,8,14);s=ri(r,5,b-1);hb=ri(r,3,s-1);hs=b*hb/s;t++}while((Math.abs(hs*2-Math.round(hs*2))>1e-9||hs>=b||hb*hb>s*s-4)&&t<500);
    const o=Math.sqrt(s*s-hb*hb),A=[0,0],B=[b,0],C=[b+o,hb],D=[o,hb],m=g56_fit([A,B,C,D],260,170,30),P=[A,B,C,D].map(m),c=g56_cen(P);
    const tt=(b*o)/(s*s),Fu=[o*tt,hb*tt],F=m(Fu),H0=m([o,0]),els=[['poly',P,{fill:'#eee'}]];
    if(tt>1)els.push(['line',...P[3],...F,{w:.8,dash:1}]);
    els.push(['line',...P[3],...H0,{dash:1,w:1.2}],g56_ra(H0,g56_unit(H0,P[1]),g56_unit(H0,P[3])),['line',...P[1],...F,{dash:1,w:1.2}],g56_ra(F,g56_unit(F,P[0]),g56_unit(F,P[1])));
    ['A','B','C','D'].forEach((L,i)=>els.push(g56_vl(P[i],c,L)));
    els.push(g56_side(P[0],P[1],c,`${b} cm`),g56_side(P[0],P[3],c,`${s} cm`,9),g56_side(P[3],H0,P[1],`${hb} cm`,6),g56_side(P[1],F,P[0],'h = ?',7));
    return{q:`In parallelogram ABCD, base AB = ${b} cm has height ${hb} cm. Side AD = ${s} cm. The dashed segment h is the height to side AD. How long is h? (The area is the same whichever side is the base.)`,
     a:`${g56_n(hs)} cm, because ${b} × ${hb} = ${b*hb} square cm and ${b*hb} ÷ ${s} = ${g56_n(hs)}`,fig:{w:260,h:170,els},alt:`parallelogram ABCD with AB = ${b} cm along the bottom and AD = ${s} cm slanting up on the left; a dashed ${hb} cm height from D down to AB, and a dashed segment h from B meeting line AD at a right angle`}}]
});

/* ====================== m5-1-216 area on grids ====================== */
FIGSK('m5-1-216',{
 F:[r=>{const a=ri(r,2,8),b=ri(r,2,6),cn=ri(r,0,3),c=18,G=g56_cg(0,a+2,0,b+2,c,{pad:8});const R=[[1,1],[1+a,1],[1+a,1+b],[1,1+b]],V=[0,1,2,3].filter(i=>i!==(cn+2)%4).map(i=>R[i]);
    return{q:'Each small square is 1 square unit. Count the whole squares and the half squares inside the shaded triangle. What is its area?',a:`${g56_n(a*b/2)} square units (half of a ${a} by ${b} rectangle)`,
     fig:{w:G.W,h:G.H,els:[...G.els,['poly',V.map(p=>G.P(...p)),{fill:'#bbb',w:1.4}]]},alt:`a shaded triangle on a square grid with a square corner; its two sides along the grid lines are ${a} units and ${b} units long`}},
  r=>{const n=ri(r,3,8),m=ri(r,2,6),c=20,cells=shuf(r,Array.from({length:28},(_,i)=>[i%7,Math.floor(i/7)])).slice(0,n+m),G=g56_cg(0,7,0,4,c,{pad:8}),els=[...G.els];
    cells.forEach(([x,y],i)=>{const p=G.P(x,y+1),X=p[0],Y=p[1];if(i<n)els.push(['rect',X,Y,c,c,{fill:'#bbb',w:.6}]);else{const t=ri(r,0,3),Q=[[X,Y],[X+c,Y],[X+c,Y+c],[X,Y+c]];els.push(['poly',Q.filter((_,j)=>j!==t),{fill:'#bbb',w:.6}])}});
    return{q:'Each small square is 1 square unit. Some squares are fully shaded and some are half shaded (cut along a diagonal). What is the total shaded area?',a:`${n} whole squares + ${m} half squares = ${n} + ${g56_n(m/2)} = ${g56_n(n+m/2)} square units`,
     fig:{w:G.W,h:G.H,els},alt:`a 7 by 4 grid with ${n} squares fully shaded and ${m} squares half shaded along a diagonal`}}],
 C:[r=>{const b=ri(r,3,7),h=ri(r,2,5),o=pick(r,[-3,-2,-1,1,2,3]),x0=1+Math.max(0,-o),c=18,G=g56_cg(0,b+Math.abs(o)+2,0,h+2,c,{pad:8});const V=[[x0,1],[x0+b,1],[x0+b+o,1+h],[x0+o,1+h]];
    return{q:'Each small square is 1 square unit. Estimate the area of this parallelogram by counting squares (move the slanted part on one side to fill the gap on the other side). What is its area?',a:`${b*h} square units (base ${b} × height ${h})`,
     fig:{w:G.W,h:G.H,els:[...G.els,['poly',V.map(p=>G.P(...p)),{fill:'#bbb',w:1.4}]]},alt:`a parallelogram on a square grid; its top and bottom sides are ${b} units long and ${h} units apart, and the sides slant ${Math.abs(o)} units`}},
  r=>{let d1=pick(r,[4,6,8]),d2=pick(r,[2,4,6]);if(d1===d2)d2=d1-2;const vert=ri(r,0,1),W=vert?d2:d1,H=vert?d1:d2,c=18,G=g56_cg(0,W+2,0,H+2,c,{pad:8}),cx=1+W/2,cy=1+H/2;
    const V=[[cx,1],[1+W,cy],[cx,1+H],[1,cy]].map(p=>G.P(...p));
    return{q:'Each small square is 1 square unit. Estimate the area of this rhombus by counting whole and half squares. What is its area?',a:`${d1*d2/2} square units (half of the ${W} by ${H} rectangle around it)`,
     fig:{w:G.W,h:G.H,els:[...G.els,['poly',V,{fill:'#bbb',w:1.4}],['line',...V[0],...V[2],{dash:1,w:.8}],['line',...V[1],...V[3],{dash:1,w:.8}]]},alt:`a 4-sided figure with equal sides on a grid, its corners at the middles of the sides of a ${W} by ${H} rectangle; its diagonals (dashed) are ${W} and ${H} units`}},
  r=>{const b=pick(r,[2,4,6,8,3,5]),h=pick(r,b%2?[2,4]:[3,4,5]),p=ri(r,-1,b+1),x0=1+Math.max(0,-p),c=18,W=Math.max(b,p)-Math.min(0,p),G=g56_cg(0,W+2,0,h+2,c,{pad:8});const V=[[x0,1],[x0+b,1],[x0+p,1+h]];
    return{q:'Each small square is 1 square unit. Estimate the area of this triangle by counting squares and parts of squares. What is its area?',a:`${g56_n(b*h/2)} square units (base ${b} × height ${h} ÷ 2)`,
     fig:{w:G.W,h:G.H,els:[...G.els,['poly',V.map(q=>G.P(...q)),{fill:'#bbb',w:1.4}]]},alt:`a triangle on a square grid with a bottom side of ${b} units along a grid line; the top corner is ${h} units above the bottom side${p<0||p>b?', beyond the end of the bottom side':''}`}}],
 E:[r=>{const B=ri(r,5,9),T=ri(r,2,B-2),h=ri(r,2,4),o1=ri(r,0,B-T),c=18,G=g56_cg(0,B+2,0,h+2,c,{pad:8}),V=[[1,1],[1+B,1],[1+o1+T,1+h],[1+o1,1+h]];
    const tl=o1*h/2,tr=(B-T-o1)*h/2,A=(B+T)*h/2,parts=[`rectangle ${T} × ${h} = ${T*h}`];if(tl)parts.push(`left triangle ${o1} × ${h} ÷ 2 = ${g56_n(tl)}`);if(tr)parts.push(`right triangle ${B-T-o1} × ${h} ÷ 2 = ${g56_n(tr)}`);
    return{q:'Each small square is 1 square unit. Estimate the area of this trapezoid with the grid, then check by splitting it into a rectangle and triangles. What is the area?',a:`${g56_n(A)} square units: ${parts.join('; ')}; total ${g56_n(A)}`,
     fig:{w:G.W,h:G.H,els:[...G.els,['poly',V.map(p=>G.P(...p)),{fill:'#bbb',w:1.4}]]},alt:`a trapezoid on a square grid: bottom side ${B} units, top side ${T} units, ${h} units apart; the top side starts ${o1} units in from the left end of the bottom side`}},
  r=>{const b=ri(r,3,8),h=ri(r,2,5),p=ri(r,0,b),c=18,G=g56_cg(0,b+2,0,h+2,c,{pad:8}),V=[[1,1],[1+b,1],[1+p,1+h]],who=pick(r,['Leo','Mia','Carlo']);
    return{q:`${who} counted the squares inside the ${b} by ${h} rectangle around this triangle and said the triangle’s area is ${b*h} square units. What mistake did ${who} make? What is the correct area?`,
     a:`${who} counted the whole rectangle. The triangle covers only half of it: ${b} × ${h} ÷ 2 = ${g56_n(b*h/2)} square units.`,
     fig:{w:G.W,h:G.H,els:[...G.els,['poly',V.map(q=>G.P(...q)),{fill:'#bbb',w:1.4}]]},alt:`a triangle on a square grid with a ${b}-unit bottom side along a grid line and its top corner ${h} units above it, ${p} units from the left end`}}]
});

/* ====================== m5-2-229 bivariate data ====================== */
const g56_BV=[{c1:'Pencils',c2:'Pens',lo:0,hi:7,st:1},{c1:'Reading (min)',c2:'Writing (min)',lo:2,hi:12,st:5},{c1:'Mangoes',c2:'Bananas',lo:0,hi:9,st:1},{c1:'Brothers',c2:'Sisters',lo:0,hi:4,st:1},{c1:'Sleep (hours)',c2:'TV (hours)',lo:1,hi:10,st:1}];
function g56_bvdata(r,n,ns){const C=pick(r,ns?g56_BV.filter(c=>!c.c1.startsWith('Sleep')):g56_BV),names=shuf(r,g56_NM).slice(0,n),rows=names.map(nm=>[nm,ri(r,C.lo,C.hi)*C.st,ri(r,C.lo,C.hi)*C.st]);if(C.c1.startsWith('Sleep'))rows.forEach(x=>{x[1]=ri(r,7,10);x[2]=ri(r,1,4)});return{C,rows}}
const g56_bvtab=(C,rows)=>{const T=g56_tab(6,6,['Name',C.c1,C.c2],rows,[64,92,92]);return{w:T.W+12,h:T.H+12,els:T.els}};
const g56_bvalt=(C,rows)=>`a table with columns Name, ${C.c1} and ${C.c2}: `+rows.map(x=>`${x[0]} ${x[1]} and ${x[2]}`).join('; ');
FIGSK('m5-2-229',{
 F:[r=>{let d;do{d=g56_bvdata(r,4)}while(d.rows[0][1]===d.rows[0][2]||d.rows[0][2]===d.rows[1][2]||d.rows[0][1]===d.rows[1][2]);const {C,rows}=d,R=rows[0],sh=shuf(r,rows);
    return{q:`The table shows two answers from each learner. What did ${R[0]} answer for “${C.c2}”?`,ok:String(R[2]),no:[String(R[1]),String(rows[1][2])],fig:g56_bvtab(C,sh),alt:g56_bvalt(C,sh)}},
  r=>{let d;do{d=g56_bvdata(r,5)}while(new Set(d.rows.map(x=>x[1]+'/'+x[2])).size<5);const {C,rows}=d,R=rows[0],sh=shuf(r,rows);
    return{q:`Which learner answered ${R[1]} for “${C.c1}” and ${R[2]} for “${C.c2}”?`,ok:R[0],no:rows.slice(1,4).map(x=>x[0]),fig:g56_bvtab(C,sh),alt:g56_bvalt(C,sh)}}],
 C:[r=>{const {C,rows}=g56_bvdata(r,5,1),w=rows.filter(x=>x[1]>x[2]);
    return{q:`Each row of the table is one learner’s pair of answers. How many learners have a greater number for “${C.c1}” than for “${C.c2}”? Name them.`,a:w.length?`${w.length}: ${w.map(x=>x[0]).join(', ')}`:'0 — no learner',fig:g56_bvtab(C,rows),alt:g56_bvalt(C,rows)}},
  r=>{let d;do{d=g56_bvdata(r,5);const t=d.rows.map(x=>x[1]+x[2]),m=Math.max(...t);if(t.filter(v=>v===m).length===1)break}while(true);const {C,rows}=d,t=rows.map(x=>x[1]+x[2]),i=t.indexOf(Math.max(...t));
    const els=[];rows.forEach((x,k)=>{const X=6+(k%3)*120,Y=6+Math.floor(k/3)*62;els.push(['rect',X,Y,110,54,{fill:'#eee',w:.8}],['text',X+8,Y+16,`Name: ${x[0]}`,{size:9,bold:true}],['text',X+8,Y+31,`${C.c1}: ${x[1]}`,{size:9}],['text',X+8,Y+45,`${C.c2}: ${x[2]}`,{size:9}])});
    return{q:`These five cards are answers to a questionnaire. Put them in a table with one row per learner. Who has the greatest total of “${C.c1}” and “${C.c2}” together?`,a:`${rows[i][0]}: ${rows[i][1]} + ${rows[i][2]} = ${t[i]}`,
     fig:{w:372,h:132,els},alt:'five questionnaire cards: '+rows.map(x=>`${x[0]} — ${C.c1} ${x[1]}, ${C.c2} ${x[2]}`).join('; ')}}],
 E:[r=>{let A,B,bad;do{const bk=shuf(r,['Math','Science','English','Filipino','AP']).slice(0,4);A=bk.map(n=>[n,ri(r,18,30),ri(r,12,22)]);const L=A.map(x=>x[1]).sort((a,b)=>a-b),Wd=A.map(x=>x[2]).sort((a,b)=>a-b);B=L.map((l,i)=>[i+1,l,Wd[i]]);
      bad=B.filter(x=>!A.some(y=>y[1]===x[1]&&y[2]===x[2])).map(x=>x[0])}while(bad.length<1||bad.length>3);
    const T1=g56_tab(6,22,['Book','Length (cm)','Width (cm)'],A,[60,72,72]),T2=g56_tab(226,22,['Row','Length (cm)','Width (cm)'],B,[38,72,72]);
    return{q:'Table B was made by sorting each column of Table A from least to greatest, separately. Which rows of Table B describe a book that is not in Table A? Explain why sorting the columns separately is misleading.',
     a:`Row${bad.length>1?'s':''} ${bad.join(', ')}. Each row must keep one book’s own length and width together; sorting the columns separately makes new pairs that no book had.`,
     fig:{w:416,h:118,els:[['text',6,14,'Table A',{size:10,bold:true}],['text',226,14,'Table B',{size:10,bold:true}],...T1.els,...T2.els]},alt:'Table A (book, length, width): '+A.map(x=>`${x[0]} ${x[1]} by ${x[2]}`).join('; ')+'. Table B (row, length, width): '+B.map(x=>`row ${x[0]}: ${x[1]} by ${x[2]}`).join('; ')}},
  r=>{let d;for(;;){d=g56_bvdata(r,5);const a=d.rows.map(x=>x[1]),b=d.rows.map(x=>x[2]);if(a.filter(v=>v===Math.max(...a)).length===1&&b.filter(v=>v===Math.max(...b)).length===1)break}
    const {C,rows}=d,i=rows.findIndex(x=>x[1]===Math.max(...rows.map(y=>y[1]))),j=rows.findIndex(x=>x[2]===Math.max(...rows.map(y=>y[2]))),who=pick(r,['Lito','Grace','Ramon']);
    return{q:`${who} says the learner with the greatest number for “${C.c1}” also has the greatest number for “${C.c2}”. Is ${who} right? Use the pairs in the table to explain.`,
     a:i===j?`Yes. ${rows[i][0]} has the greatest ${C.c1} (${rows[i][1]}) and also the greatest ${C.c2} (${rows[i][2]}).`:`No. ${rows[i][0]} has the greatest ${C.c1} (${rows[i][1]}), but the greatest ${C.c2} belongs to ${rows[j][0]} (${rows[j][2]}); ${rows[i][0]}’s ${C.c2} is only ${rows[i][2]}.`,
     fig:g56_bvtab(C,rows),alt:g56_bvalt(C,rows)}}]
});

/* ====================== m5-2-231 double bar and double line graphs ====================== */
const g56_GC=[{cats:['Mon','Tue','Wed','Thu'],A:'Stall A',B:'Stall B',noun:'kilograms of mangoes',verb:'sell',pre:'on',ylab:'Mangoes sold (kg)',xlab:'Day',step:2,mx:7,time:1},
  {cats:['2022','2023','2024','2025'],A:'Farm A',B:'Farm B',noun:'sacks of palay',verb:'harvest',pre:'in',ylab:'Sacks of palay',xlab:'Year',step:10,mx:8,time:1},
  {cats:['Round 1','Round 2','Round 3','Round 4'],A:'Agila',B:'Tamaraw',noun:'points',verb:'score',pre:'in',ylab:'Points',xlab:'Round',step:1,mx:9,time:1},
  {cats:['Grade 4','Grade 5','Grade 6'],A:'Red',B:'Blue',noun:'votes',verb:'get',pre:'in',ylab:'Votes',xlab:'Grade',step:5,mx:7,time:0}];
const g56_gd=(r,ctx)=>[ctx.cats.map(()=>ctx.step*ri(r,1,ctx.mx)),ctx.cats.map(()=>ctx.step*ri(r,1,ctx.mx))];
const g56_ask=(ctx,w,c)=>ctx.noun==='votes'?`How many votes did ${w} get in ${c}?`:`How many ${ctx.noun} did ${w} ${ctx.verb} ${ctx.pre} ${c}?`;
FIGSK('m5-2-231',{
 F:[r=>{const ctx=pick(r,g56_GC);let a,b;do{[a,b]=g56_gd(r,ctx)}while(new Set([...a,...b]).size<4);const i=ri(r,0,ctx.cats.length-1),w=ri(r,0,1),v=w?b[i]:a[i],o=w?a[i]:b[i];
    const no=[o,v+ctx.step,v-ctx.step>0?v-ctx.step:v+2*ctx.step].filter((x,k,s)=>x!==v&&s.indexOf(x)===k).slice(0,3).map(String);
    return{q:g56_ask(ctx,w?ctx.B:ctx.A,ctx.cats[i])+' Use the legend to find the right bar.',ok:String(v),no,fig:g56_graph('bar',ctx,a,b),alt:g56_galt('bar',ctx,a,b)}},
  r=>{const ctx=pick(r,g56_GC.filter(c=>c.time));let a,b;do{[a,b]=g56_gd(r,ctx)}while(new Set([...a,...b]).size<4);const i=ri(r,0,ctx.cats.length-1),w=ri(r,0,1),v=w?b[i]:a[i],o=w?a[i]:b[i];
    const no=[o,v+ctx.step,v-ctx.step>0?v-ctx.step:v+2*ctx.step].filter((x,k,s)=>x!==v&&s.indexOf(x)===k).slice(0,3).map(String);
    return{q:g56_ask(ctx,w?ctx.B:ctx.A,ctx.cats[i])+` (${ctx.A} is the solid line; ${ctx.B} is the dashed line.)`,ok:String(v),no,fig:g56_graph('line',ctx,a,b),alt:g56_galt('line',ctx,a,b)}}],
 C:[r=>{const ctx=pick(r,g56_GC);let a,b,i;do{[a,b]=g56_gd(r,ctx);i=ri(r,0,ctx.cats.length-1)}while(a[i]===b[i]);const big=a[i]>b[i]?ctx.A:ctx.B,sm=a[i]>b[i]?ctx.B:ctx.A,d=Math.abs(a[i]-b[i]);
    const q=ctx.noun==='votes'?`In ${ctx.cats[i]}, how many more votes did ${big} get than ${sm}?`:`How many more ${ctx.noun} did ${big} ${ctx.verb} than ${sm} ${ctx.pre} ${ctx.cats[i]}?`;
    return{q,a:`${Math.max(a[i],b[i])} − ${Math.min(a[i],b[i])} = ${d}`,fig:g56_graph('bar',ctx,a,b),alt:g56_galt('bar',ctx,a,b)}},
  r=>{const ctx=pick(r,g56_GC.filter(c=>c.time));let a,b,d,m;do{[a,b]=g56_gd(r,ctx);d=a.map((v,i)=>Math.abs(v-b[i]));m=Math.max(...d)}while(d.filter(v=>v===m).length!==1);const i=d.indexOf(m);
    return{q:`In the double line graph, ${ctx.pre==='on'?'on which day':ctx.xlab==='Year'?'in which year':'in which round'} is the gap between ${ctx.A} and ${ctx.B} the greatest? How big is the gap?`,a:`${ctx.cats[i]}: ${ctx.A} ${a[i]}, ${ctx.B} ${b[i]}, a gap of ${m}`,fig:g56_graph('line',ctx,a,b),alt:g56_galt('line',ctx,a,b)}}],
 E:[r=>{const ctx=pick(r,g56_GC);const [a,b]=g56_gd(r,ctx),i=ri(r,0,ctx.cats.length-1),w=ri(r,0,1),tv=w?b[i]:a[i];let wv=tv+pick(r,[-2,-1,1,2])*ctx.step;if(wv<=0)wv=tv+ctx.step;
    const a2=a.slice(),b2=b.slice();if(w)b2[i]=wv;else a2[i]=wv;
    const tb=ctx.cats.map((c,k)=>`${c}: ${ctx.A} ${a[k]}, ${ctx.B} ${b[k]}`).join('; ');
    return{q:`A table shows these ${ctx.noun}: ${tb}. A learner made this double bar graph from the table, but one bar is wrong. Which bar is it, and what value should it show?`,a:`The ${w?ctx.B:ctx.A} bar for ${ctx.cats[i]}: it shows ${wv} but should show ${tv}.`,fig:g56_graph('bar',ctx,a2,b2),alt:g56_galt('bar',ctx,a2,b2)}},
  r=>{const ctx=pick(r,g56_GC.filter(c=>c.time));let a,b,w,s,inc,m;do{[a,b]=g56_gd(r,ctx);w=ri(r,0,1);s=w?b:a;inc=s.slice(1).map((v,i)=>v-s[i]);m=Math.max(...inc)}while(m<=0||inc.filter(v=>v===m).length!==1);const i=inc.indexOf(m),nm=w?ctx.B:ctx.A;
    return{q:`Look at the ${w?'dashed':'solid'} line for ${nm}. Between which two ${ctx.xlab.toLowerCase()}s next to each other did ${nm} increase the most? By how much? Why is a line graph good for showing this?`,
     a:`From ${ctx.cats[i]} to ${ctx.cats[i+1]}: from ${s[i]} to ${s[i+1]}, an increase of ${m}. The steepest upward part of the line shows the biggest increase, so a line graph shows change over time clearly.`,fig:g56_graph('line',ctx,a,b),alt:g56_galt('line',ctx,a,b)}}]
});

/* ---------- solids: shared bits ---------- */
const g56_FT={cube:'6 equal square faces',rprism:'6 rectangular faces',pyramid:'a square base and 4 triangular faces that meet at a point',tripyr:'4 triangular faces',triprism:'2 triangle ends and 3 rectangular faces',cylinder:'2 flat circle ends and one curved surface',cone:'1 flat circle base and a curved surface that comes to a point',sphere:'only one curved surface and no flat faces or edges'};
const g56_one=(k,S,o)=>({w:g56_r(S*1.3+20),h:g56_r(S*1.15+22),els:g56_sol(k,10,10,S,o)});
/* box with real proportions and edge labels; a = width, b = height, c = depth (cm) */
function g56_dbox(a,b,c,x0,y0,o){o=o||{};const k=Math.min((o.mw||120)/(a+.6*c),(o.mh||90)/(b+.45*c));const els=g56_box(x0,y0,a*k,b*k,c*k,Object.assign({lab:[`${a} cm`,`${b} cm`,`${c} cm`]},o));return{els,w:(a+.6*c)*k,h:(b+.45*c)*k}}
const g56_boxfig=(a,b,c,o)=>{const B=g56_dbox(a,b,c,46,10,o);return{w:g56_r(46+B.w+50),h:g56_r(10+B.h+24),els:B.els}};
/* outline views */
function g56_view(k,v,cx,cy,s){const R=g56_r,h=s/2;
  const sq=[['rect',R(cx-h*.8),R(cy-h*.8),R(s*.8),R(s*.8)]],rc=[['rect',R(cx-h),R(cy-h*.55),s,R(s*.55)]],ci=[['circle',cx,cy,R(h*.85)]],tr=[['poly',[[R(cx-h*.85),R(cy+h*.7)],[R(cx+h*.85),R(cy+h*.7)],[cx,R(cy-h*.8)]]]],tallr=[['rect',R(cx-h*.6),R(cy-h*.8),R(s*.6),R(s*.8)]];
  const T={cube:{top:sq,front:sq},rprism:{top:[['rect',R(cx-h),R(cy-h*.4),s,R(s*.4)]],front:rc},cylinder:{top:ci,front:tallr},cone:{top:[...ci,['dot',cx,cy,{r:1.8}]],front:tr},sphere:{top:ci,front:ci},
    pyramid:{top:[...sq,['line',R(cx-h*.8),R(cy-h*.8),R(cx+h*.8),R(cy+h*.8),{w:.8}],['line',R(cx+h*.8),R(cy-h*.8),R(cx-h*.8),R(cy+h*.8),{w:.8}]],front:tr},
    triprism:{top:[['rect',R(cx-h*.6),R(cy-h*.9),R(s*.6),R(s*.9)],['line',cx,R(cy-h*.9),cx,R(cy+h*.9),{w:.8}]],front:tr}};
  return T[k][v]}
const g56_VW={cube:['a square','a square'],rprism:['a long thin rectangle','a rectangle'],cylinder:['a circle','a rectangle'],cone:['a circle with a dot at its centre','a triangle'],sphere:['a circle','a circle'],pyramid:['a square with both diagonals drawn','a triangle'],triprism:['a rectangle with a line down the middle','a triangle']};

/* ====================== m5-3-244 illustrate solid figures ====================== */
const g56_OBJ={cylinder:['a can of sardines','a candle','a tin can of milk'],cone:['a party hat','an ice cream cone','a traffic cone'],sphere:['a basketball','a marble','a globe'],cube:['a die','a Rubik’s cube'],rprism:['a shoe box','a balikbayan box','a brick'],triprism:['a Toblerone box','a camping tent with a floor']};
FIGSK('m5-3-244',{
 F:[r=>{const k=pick(r,['cube','rprism','pyramid','cylinder','cone','sphere','triprism']),nm=g56_SD[k].n;
    return{q:'Which solid figure is drawn here? (Dashed lines show hidden edges.)',ok:nm,no:shuf(r,['cube','rectangular prism','square pyramid','cylinder','cone','sphere','triangular prism'].filter(x=>x!==nm)).slice(0,3),fig:g56_one(k,80),alt:g56_SD[k].alt}},
  r=>{const ks=shuf(r,['cube','rprism','pyramid','cylinder','cone','sphere','triprism']).slice(0,4),t=ri(r,0,3),L=i=>String.fromCharCode(65+i);
    return{q:`Which solid (A, B, C or D) is a ${g56_SD[ks[t]].n}?`,ok:L(t),no:[0,1,2,3].filter(i=>i!==t).map(L),fig:g56_row(ks,62),alt:'four solids: '+ks.map((k,i)=>`${L(i)} — ${g56_SD[k].alt}`).join('; ')}}],
 C:[r=>{const tk=pick(r,Object.keys(g56_OBJ)),ob=pick(r,g56_OBJ[tk]),ks=shuf(r,[tk,...shuf(r,['cube','rprism','pyramid','cylinder','cone','sphere','triprism'].filter(k=>k!==tk&&!(tk==='cube'&&k==='rprism')&&!(tk==='rprism'&&k==='cube'))).slice(0,3)]),t=ks.indexOf(tk),L=i=>String.fromCharCode(65+i);
    return{q:`Which solid (A, B, C or D) has the same shape as ${ob}?`,ok:L(t),no:[0,1,2,3].filter(i=>i!==t).map(L),fig:g56_row(ks,62),alt:'four solids: '+ks.map((k,i)=>`${L(i)} — ${g56_SD[k].alt}`).join('; ')}},
  r=>{const k=pick(r,Object.keys(g56_VW)),nm=g56_SD[k].n,els=[['rect',6,18,100,100,{w:.6,color:'#888'}],['rect',122,18,100,100,{w:.6,color:'#888'}],['text',56,12,'Top view',{size:9,anchor:'middle',bold:true}],['text',172,12,'Front view',{size:9,anchor:'middle',bold:true}],...g56_view(k,'top',56,68,80),...g56_view(k,'front',172,68,80)];
    return{q:'These are the top view and the front view of a solid. Which solid is it?',ok:nm,no:shuf(r,['cube','rectangular prism','square pyramid','cylinder','cone','sphere','triangular prism'].filter(x=>x!==nm)).slice(0,3),fig:{w:228,h:124,els},alt:`two views of a solid: the top view is ${g56_VW[k][0]}; the front view is ${g56_VW[k][1]}`}}],
 E:[r=>{const V=pick(r,[['top','circle',['cylinder','cone','sphere']],['top','square',['cube','pyramid']],['front','triangle',['pyramid','cone']],['front','rectangle',['rprism','cylinder']]]),ot=V[0]==='top'?'front':'top',oi=ot==='top'?0:1;
    const sh={circle:[['circle',60,62,40]],square:[['rect',22,24,76,76]],triangle:[['poly',[[20,100],[100,100],[60,22]]]],rectangle:[['rect',14,36,92,58]]}[V[1]];
    return{q:`This is the ${V[0]} view of a solid (its outline only). Name every solid from this list that could have this ${V[0]} view: cube, rectangular prism, square pyramid, cylinder, cone, sphere. Which other view would tell them apart?`,
     a:`${V[2].map(k=>g56_SD[k].n).join(', ')}. The ${ot} view tells them apart: `+V[2].map(k=>`${g56_SD[k].n} — ${g56_VW[k][oi]}`).join('; ')+'.',fig:{w:120,h:120,els:[['text',60,12,`${V[0][0].toUpperCase()+V[0].slice(1)} view`,{size:9,anchor:'middle',bold:true}],...sh]},alt:`the ${V[0]} view (outline) of a solid: ${V[1]==='circle'?'a circle':V[1]==='square'?'a square':V[1]==='triangle'?'a triangle':'a rectangle that is wider than it is tall'}`}},
  r=>{const k=pick(r,['pyramid','cylinder','cone','sphere','triprism']),cf={pyramid:'triangular prism',cylinder:'cone',cone:'square pyramid',sphere:'cylinder',triprism:'square pyramid'}[k],right=r()<.4,cl=right?g56_SD[k].n:cf,who=pick(r,['Mark','Liza','Nora','Vince']);
    const ck=Object.keys(g56_SD).find(x=>g56_SD[x].n===cl);
    return{q:`${who} says this solid is a ${cl}. Is ${who} right? Explain using its faces and surfaces.`,a:right?`Yes. It has ${g56_FT[k]}, so it is a ${cl}.`:`No. It is a ${g56_SD[k].n}: it has ${g56_FT[k]}. A ${cl} has ${g56_FT[ck]}.`,fig:g56_one(k,80),alt:g56_SD[k].alt}}]
});

/* ====================== m5-3-245 plane figures and solids ====================== */
FIGSK('m5-3-245',{
 F:[r=>{const [k,f,sh]=pick(r,[['cube','front','square'],['rprism','front','rectangle'],['rprism','top','rectangle'],['pyramid','front','triangle'],['cylinder','top','circle'],['triprism','end','triangle'],['triprism','side','rectangle'],['cone','base','circle'],['pyramid','base','square']]);
    return{q:`A ${g56_SD[k].n} is drawn. If you trace the shaded face on paper, what plane figure do you get?`,ok:sh,no:['square','rectangle','triangle','circle'].filter(x=>x!==sh),fig:g56_one(k,84,{sh:f}),alt:`a ${g56_SD[k].n} with its ${f==='end'?'front end':f==='base'?'base':f==='side'?'sloping side':f} face shaded`}},
  r=>{const [k,sh,n]=pick(r,[['pyramid','triangles',4],['pyramid','squares',1],['triprism','triangles',2],['triprism','rectangles',3],['cube','squares',6],['cylinder','circles',2],['cone','circles',1],['tripyr','triangles',4]]);
    return{q:`How many faces of this ${g56_SD[k].n} are ${sh}? Count the hidden faces too (dashed lines show hidden edges).`,a:String(n),fig:g56_one(k,84),alt:`a ${g56_SD[k].n} drawn in 3-D with hidden edges dashed`}}],
 C:[r=>{let a=ri(r,3,8),b=ri(r,2,6),c=ri(r,2,6);if(r()<.35)c=a;const f=pick(r,['front','top','side']),d=f==='front'?[a,b]:f==='top'?[a,c]:[c,b],sh=d[0]===d[1]?'a square':'a rectangle';
    return{q:`You trace the shaded face of this box on paper. What plane figure do you get, and what are its length and width?`,a:`${sh}, ${Math.max(...d)} cm by ${Math.min(...d)} cm`,fig:g56_boxfig(a,b,c,{sh:f}),alt:`a box ${a} cm wide, ${b} cm tall and ${c} cm deep, with its ${f} face shaded`}},
  r=>{const k=pick(r,['triprism','pyramid','cube','tripyr','cylinder','cone','rsq']);
    if(k==='rsq'){const s=ri(r,2,4),L=ri(r,5,9);return{q:'List the plane figures that make up the faces of this box.',a:`2 squares (${s} cm by ${s} cm) and 4 rectangles (${L} cm by ${s} cm)`,fig:g56_boxfig(L,s,s),alt:`a box ${L} cm long, ${s} cm tall and ${s} cm deep`}}
    const A={triprism:'2 triangles and 3 rectangles',pyramid:'1 square and 4 triangles',cube:'6 squares',tripyr:'4 triangles',cylinder:'2 circles (the curved surface opens into a rectangle)',cone:'1 circle (the curved surface opens into part of a circle)'}[k];
    return{q:`List the plane figures that make up the faces of this ${g56_SD[k].n}.`,a:A,fig:g56_one(k,84),alt:`a ${g56_SD[k].n} drawn in 3-D with hidden edges dashed`}}],
 E:[r=>{const k=pick(r,['pyramid','triprism','cube','rprism','tripyr','cylinder','cone']),els=[];let x=8;const R=g56_r;
    const P={sq:s=>{els.push(['rect',x,R(60-s/2),s,s,{fill:'#eee'}]);x+=s+10},re:(w,h)=>{els.push(['rect',x,R(60-h/2),w,h,{fill:'#eee'}]);x+=w+10},tr:s=>{els.push(['poly',[[x,R(60+s*.43)],[x+s,R(60+s*.43)],[R(x+s/2),R(60-s*.43)]],{fill:'#eee'}]);x+=s+10},
      ci:d=>{els.push(['circle',R(x+d/2),60,R(d/2),{fill:'#eee'}]);x+=d+10},se:()=>{els.push(['sector',x+38,26,62,150,210,{fill:'#eee'}]);x+=86}};
    const D={pyramid:()=>{P.sq(34);for(let i=0;i<4;i++)P.tr(34)},triprism:()=>{P.tr(32);P.tr(32);for(let i=0;i<3;i++)P.re(32,56)},cube:()=>{for(let i=0;i<6;i++)P.sq(34)},rprism:()=>{P.re(50,30);P.re(50,30);P.re(50,22);P.re(50,22);P.re(30,22);P.re(30,22)},
      tripyr:()=>{for(let i=0;i<4;i++)P.tr(40)},cylinder:()=>{P.ci(40);P.ci(40);P.re(126,56)},cone:()=>{P.ci(44);P.se()}};
    D[k]();const A={pyramid:'1 square and 4 triangles',triprism:'2 triangles and 3 rectangles',cube:'6 equal squares',rprism:'6 rectangles in 3 pairs of equal ones',tripyr:'4 triangles',cylinder:'2 equal circles and 1 rectangle (the curved surface laid flat)',cone:'1 circle and 1 part of a circle (the curved surface laid flat)'}[k];
    return{q:'Nika traced every face of a solid (curved surfaces were rolled flat) and cut out these pieces. Which solid was it? Explain.',a:`A ${g56_SD[k].n}: its faces are ${A}.`,fig:{w:R(x),h:112,els},alt:`cut-out pieces: ${A}`}},
  r=>{const t=pick(r,['abc','aab','aaa','abb']),a=ri(r,4,8);let b=ri(r,2,a-1),c=ri(r,2,7);if(t==='aaa'){b=a;c=a}if(t==='aab'){c=a}if(t==='abb'){c=b}if(t==='abc'){while(c===a||c===b)c=c%7+2}
    const pr=[[a,b],[a,c],[c,b]].map(p=>[Math.max(...p),Math.min(...p)].join(' cm by ')+' cm'),cnt={};pr.forEach(p=>cnt[p]=(cnt[p]||0)+2),K=Object.keys(cnt);
    return{q:'Tina traced all 6 faces of this box. How many different sizes of faces will she get? Give each size and how many faces have it.',a:`${K.length} size${K.length>1?'s':''}: `+K.map(p=>`${cnt[p]} faces ${p}`).join('; '),fig:g56_boxfig(a,b,c),alt:`a box ${a} cm wide, ${b} cm tall and ${c} cm deep`}}]
});

/* ====================== m5-3-247 solids and nets ====================== */
const g56_fold=cells=>{const key=p=>p[0]+','+p[1],S=new Set(cells.map(key));for(const [x,y] of cells)if(S.has(key([x+1,y]))&&S.has(key([x,y+1]))&&S.has(key([x+1,y+1])))return{ok:false,why:'block'};
  const seen=new Map(),st=[[cells[0],[0,1,2,3,4,5]]];seen.set(key(cells[0]),0);/* o = [bottom,top,north,south,east,west] */
  while(st.length){const [[x,y],o]=st.pop();const mv=[[1,0,o=>[o[4],o[5],o[2],o[3],o[1],o[0]]],[-1,0,o=>[o[5],o[4],o[2],o[3],o[0],o[1]]],[0,1,o=>[o[3],o[2],o[0],o[1],o[4],o[5]]],[0,-1,o=>[o[2],o[3],o[1],o[0],o[4],o[5]]]];
    for(const [dx,dy,f] of mv){const n=[x+dx,y+dy];if(S.has(key(n))&&!seen.has(key(n))){const no=f(o);seen.set(key(n),no[0]);st.push([n,no])}}}
  return{ok:new Set([...seen.values()]).size===6,why:'overlap'}};
const g56_hexo=(r,want)=>{for(let t=0;t<400;t++){let c=[[0,0]];while(c.length<6){const b=pick(r,c),d=pick(r,[[1,0],[-1,0],[0,1],[0,-1]]),n=[b[0]+d[0],b[1]+d[1]];if(!c.some(p=>p[0]===n[0]&&p[1]===n[1]))c.push(n)}
    const mx=Math.min(...c.map(p=>p[0])),my=Math.min(...c.map(p=>p[1]));c=c.map(p=>[p[0]-mx,p[1]-my]);const W=Math.max(...c.map(p=>p[0]))+1,H=Math.max(...c.map(p=>p[1]))+1;if(W>5||H>4)continue;
    const f=g56_fold(c);if(f.ok===want)return{c,W,H,why:f.why}}return{c:[[1,0],[0,1],[1,1],[2,1],[3,1],[1,2]],W:4,H:3,why:''}};
/* nets fitted in a B×B box at (x,y); returns {els, pcs:[{t, c:[x,y]}]} */
function g56_net(k,x,y,B,o){o=o||{};const R=g56_r,els=[],pcs=[],F={fill:'#eee'};
  const fit=(w,h)=>{const s=B/Math.max(w,h);return[s,x+(B-w*s)/2,y+(B-h*s)/2]};
  if(k==='cube'||k==='hexo'){const N=o.cells?o:{c:[[1,0],[0,1],[1,1],[2,1],[3,1],[1,2]],W:4,H:3},cl=o.cells?o.cells:N.c,W=o.cells?o.W:N.W,H=o.cells?o.H:N.H,[s,x0,y0]=fit(W,H);
    cl.forEach(([i,j])=>{els.push(['rect',R(x0+i*s),R(y0+j*s),R(s),R(s),F]);pcs.push({t:'square',c:[R(x0+(i+.5)*s),R(y0+(j+.5)*s)]})});return{els,pcs}}
  if(k==='pyramid'){const t=.85,[s,x0,y0]=fit(1+2*t,1+2*t),X=u=>R(x0+u*s),Y=v=>R(y0+v*s);els.push(['rect',X(t),Y(t),R(s),R(s),F]);pcs.push({t:'square',c:[X(t+.5),Y(t+.5)]});
    [[[t,t],[t+1,t],[t+.5,0]],[[t+1,t],[t+1,t+1],[2*t+1,t+.5]],[[t,t+1],[t+1,t+1],[t+.5,2*t+1]],[[t,t],[t,t+1],[0,t+.5]]].forEach(T=>{els.push(['poly',T.map(p=>[X(p[0]),Y(p[1])]),F]);const c=g56_cen(T);pcs.push({t:'triangle',c:[X(c[0]),Y(c[1])]})});return{els,pcs}}
  if(k==='tripyr'){const [s,x0,y0]=fit(2,1.73),X=u=>R(x0+u*s),Y=v=>R(y0+v*s),h=1.73,P=[[0,h],[1,h],[2,h],[.5,h/2],[1.5,h/2],[1,0]];
    [[0,1,3],[1,2,4],[3,4,5],[1,4,3]].forEach(T=>{const pts=T.map(i=>P[i]);els.push(['poly',pts.map(p=>[X(p[0]),Y(p[1])]),F]);const c=g56_cen(pts);pcs.push({t:'triangle',c:[X(c[0]),Y(c[1])]})});return{els,pcs}}
  if(k==='triprism'){const L=1.5,t=.87,[s,x0,y0]=fit(3,L+2*t),X=u=>R(x0+u*s),Y=v=>R(y0+v*s);for(let i=0;i<3;i++){els.push(['rect',X(i),Y(t),R(s),R(L*s),F]);pcs.push({t:'rectangle',c:[X(i+.5),Y(t+L/2)]})}
    els.push(['poly',[[X(1),Y(t)],[X(2),Y(t)],[X(1.5),Y(0)]],F],['poly',[[X(1),Y(t+L)],[X(2),Y(t+L)],[X(1.5),Y(2*t+L)]],F]);pcs.push({t:'triangle',c:[X(1.5),Y(t*.62)]},{t:'triangle',c:[X(1.5),Y(t+L+t*.38)]});return{els,pcs}}
  if(k==='cylinder'){const rr=.45,W=2*Math.PI*rr,H=1.3,[s,x0,y0]=fit(W,H+4*rr),X=u=>R(x0+u*s),Y=v=>R(y0+v*s);els.push(['rect',X(0),Y(2*rr),R(W*s),R(H*s),F],['circle',X(W/2),Y(rr),R(rr*s),F],['circle',X(W/2),Y(3*rr+H),R(rr*s),F]);
    pcs.push({t:'rectangle',c:[X(W/2),Y(2*rr+H/2)]},{t:'circle',c:[X(W/2),Y(rr)]},{t:'circle',c:[X(W/2),Y(3*rr+H)]});return{els,pcs,s,X,Y,W,H,rr}}
  if(k==='cone'){const L=1.5,a=150,rr=L*a/360,w=2*L*Math.sin(g56_rad(a/2)),hgt=L+2*rr,[s,x0,y0]=fit(w,hgt),cx=x0+w*s/2;els.push(['sector',R(cx),R(y0),R(L*s),180-a/2,180+a/2,F],['circle',R(cx),R(y0+(L+rr)*s),R(rr*s),F]);
    pcs.push({t:'curved',c:[R(cx),R(y0+L*.6*s)]},{t:'circle',c:[R(cx),R(y0+(L+rr)*s)]});return{els,pcs}}
  return{els,pcs}}
const g56_NA={cube:'6 equal squares joined edge to edge: a row of 4 with one square above and one below the second square',pyramid:'a square with a triangle attached to each of its 4 sides',tripyr:'a large triangle divided into 4 equal smaller triangles',triprism:'a row of 3 equal rectangles with a triangle attached to the top and the bottom of the middle rectangle',cylinder:'a rectangle with a circle touching its top edge and another circle touching its bottom edge',cone:'a fan-shaped piece (part of a large circle) with a small circle touching its curved edge'};
const g56_box6=(a,b,c)=>({F1:[0,b,a,c],F2:[a,b,b,c],F3:[a+b,b,a,c],F4:[2*a+b,b,b,c],T:[0,0,a,b],Bt:[0,b+c,a,b]});
FIGSK('m5-3-247',{
 F:[r=>{const k=pick(r,['cube','pyramid','tripyr','triprism','cylinder','cone']),nm=g56_SD[k].n,N=k==='cube'?g56_net('cube',10,10,140,(()=>{const h=g56_hexo(r,true);return{cells:h.c,W:h.W,H:h.H}})()):g56_net(k,10,10,140);
    return{q:'Which solid can be made by folding this net?',ok:nm,no:shuf(r,['cube','square pyramid','triangular pyramid','triangular prism','cylinder','cone'].filter(x=>x!==nm)).slice(0,3),fig:{w:160,h:160,els:N.els},alt:k==='cube'?'a net of 6 equal squares joined edge to edge':'a net: '+g56_NA[k]}},
  r=>{const V=pick(r,[['cylinder','rectangle','the curved surface'],['cylinder','circle','one of the two bases'],['cone','curved','the curved surface'],['cone','circle','the base'],['pyramid','square','the base']]),N=g56_net(V[0],10,10,150),L=shuf(r,['A','B','C','D','E']).slice(0,N.pcs.length);
    N.pcs.forEach((p,i)=>N.els.push(['text',p.c[0],p.c[1]+4,L[i],{size:11,bold:true,anchor:'middle'}]));const ans=N.pcs.map((p,i)=>p.t===V[1]?L[i]:null).filter(Boolean);
    return{q:`This net folds into a ${g56_SD[V[0]].n}. Which lettered piece becomes ${V[2]}?`+(ans.length>1?' (Name one.)':''),a:ans.join(' or ')+(ans.length>1?' (either circle)':''),fig:{w:170,h:170,els:N.els},alt:`a net for a ${g56_SD[V[0]].n}: `+N.pcs.map((p,i)=>`piece ${L[i]} is ${p.t==='curved'?'a fan shape (part of a large circle)':'a '+p.t}`).join(', ')}}],
 C:[r=>{const k=pick(r,['cube','pyramid','tripyr','triprism','cylinder','cone']),oth=k==='cube'?['hexo',pick(r,['pyramid','triprism'])]:k==='pyramid'?['tripyr','cube']:k==='cylinder'?['cone','triprism']:k==='cone'?['cylinder','pyramid']:k==='tripyr'?['pyramid','triprism']:['cube','tripyr'];
    const ks=shuf(r,[k,...oth]),els=[...g56_sol(k,8,20,76)],L=['A','B','C'],al=[];
    ks.forEach((kk,i)=>{let N;if(kk==='hexo'){const h=g56_hexo(r,false);N=g56_net('cube',110+i*114,8,100,{cells:h.c,W:h.W,H:h.H});al.push(`${L[i]} — 6 equal squares joined in a way that do not fold into a closed box (two squares overlap)`)}
      else if(kk==='cube'){const h=g56_hexo(r,true);N=g56_net('cube',110+i*114,8,100,{cells:h.c,W:h.W,H:h.H});al.push(`${L[i]} — 6 equal squares that fold into a closed box`)}else{N=g56_net(kk,110+i*114,8,100);al.push(`${L[i]} — ${g56_NA[kk]}`)}
      els.push(...N.els,['text',160+i*114,124,L[i],{size:11,bold:true,anchor:'middle'}])});
    const t=ks.indexOf(k);return{q:`Which net (A, B or C) folds into this ${g56_SD[k].n}?`,ok:L[t],no:L.filter((_,i)=>i!==t),fig:{w:452,h:130,els},alt:`a ${g56_SD[k].n} on the left and three nets: `+al.join('; ')}},
  r=>{const rr=ri(r,2,9),h=ri(r,5,15),N=g56_net('cylinder',10,10,170),C=Math.round(628*rr/10)/10,els=N.els;const cx=N.X(N.W/2),cy=N.Y(N.rr);
    els.push(['line',cx,cy,g56_r(cx+N.rr*N.s),cy,{w:1}],['dot',cx,cy,{r:1.6}],['text',g56_r(cx+N.rr*N.s+4),cy+3,`r = ${rr} cm`,{size:9}],['text',g56_r(N.X(N.W)+4),g56_r(N.Y(2*N.rr+N.H/2)+3),`${h} cm`,{size:9}],['text',g56_r(N.X(N.W/2)),g56_r(N.Y(2*N.rr+N.H/2)+3),'length = ?',{size:9,anchor:'middle'}]);
    return{q:`This is a net of a cylinder. The circles have radius ${rr} cm. How long must the rectangle be so that it wraps exactly around a circle? Use π ≈ 3.14 and round to the nearest tenth.`,a:`It equals the circumference: 2 × 3.14 × ${rr} = ${C.toFixed(1)} cm`,fig:{w:230,h:190,els},alt:`a cylinder net: a rectangle ${h} cm tall with a circle of radius ${rr} cm touching its top edge and another touching its bottom edge; the rectangle’s length is marked ?`}},
  r=>{const [a,b,c]=shuf(r,[ri(r,5,7),ri(r,2,3),ri(r,4,4)]),F=g56_box6(a,b,c),q=pick(r,['F3','F4','Bt']),k=Math.min(300/(2*a+2*b),200/(c+2*b)),els=[],R=g56_r;
    for(const id in F){const [x,y,w,h]=F[id];els.push(['rect',R(20+x*k),R(14+y*k),R(w*k),R(h*k),{fill:id===q?'#ddd':'#fff'}])}
    const [qx,qy,qw,qh]=F[q];els.push(['text',R(20+(qx+qw/2)*k),R(14+(qy+qh/2)*k+4),'?',{size:12,bold:true,anchor:'middle'}],['text',R(20+a*k/2),10,`${a} cm`,{size:9,anchor:'middle'}],['text',16,R(14+(b+c/2)*k+3),`${c} cm`,{size:9,anchor:'end'}],['text',R(20+(a+b/2)*k),R(14+b*k-4),`${b} cm`,{size:9,anchor:'middle'}]);
    const d=q==='Bt'?[a,b]:q==='F3'?[a,c]:[b,c];
    return{q:'This is a net of a box (rectangular prism). What are the length and width of the shaded face marked “?”',a:`${Math.max(...d)} cm by ${Math.min(...d)} cm`,fig:{w:R(30+(2*a+2*b)*k),h:R(22+(c+2*b)*k),els},
     alt:`a box net: a row of 4 faces ${c} cm tall with widths ${a}, ${b}, ${a}, ${b} cm, and a face above and a face below the first one, each ${a} cm by ${b} cm; the ${q==='Bt'?'face below the first face':q==='F3'?'third face in the row':'fourth face in the row'} is marked ?`}}],
 E:[r=>{const want=r()<.5,h=g56_hexo(r,want),N=g56_net('cube',10,10,150,{cells:h.c,W:h.W,H:h.H});
    return{q:'Can this net of 6 equal squares be folded into a cube? Explain.',a:want?'Yes. When it is folded, each square becomes a different face of the cube, with no gaps and no overlaps.':h.why==='block'?'No. Four squares meet at one corner in a 2 by 2 block, but only 3 faces meet at a corner of a cube, so the squares overlap and a face is left open.':'No. When it is folded, two squares land on the same face of the cube (they overlap), so one face of the cube is left open.',
     fig:{w:170,h:170,els:N.els},alt:'six equal squares joined edge to edge at these grid positions (column, row): '+h.c.map(p=>`(${p[0]+1}, ${p[1]+1})`).join(', ')}},
  r=>{const [a,b,c]=shuf(r,[ri(r,5,8),ri(r,2,3),4]),F=g56_box6(a,b,c),miss=pick(r,['T','F4','Bt']),k=Math.min(300/(2*a+2*b),200/(c+2*b)),els=[],R=g56_r;
    for(const id in F){if(id===miss)continue;const [x,y,w,h]=F[id];els.push(['rect',R(20+x*k),R(14+y*k),R(w*k),R(h*k),{fill:'#eee'}],['text',R(20+(x+w/2)*k),R(14+(y+h/2)*k+3),`${w} × ${h}`,{size:10,anchor:'middle'}])}
    const d=miss==='F4'?[b,c]:[a,b];
    return{q:'Joel drew this net for a box, but one face is missing. Each face shows its length × width in cm. What size must the missing face be? How many faces will the finished box have? Explain.',a:`${Math.max(...d)} cm by ${Math.min(...d)} cm. A box has 6 faces in 3 pairs of equal rectangles, and the ${d[0]} × ${d[1]} face has no partner yet.`,fig:{w:R(30+(2*a+2*b)*k),h:R(22+(c+2*b)*k),els},
     alt:'an unfinished box net with 5 faces (length × width in cm): '+Object.keys(F).filter(i=>i!==miss).map(i=>`${F[i][2]} × ${F[i][3]}`).join(', ')}}]
});

/* ====================== m5-3-248 make models of solids ====================== */
FIGSK('m5-3-248',{
 F:[r=>{const k=pick(r,['cube','rprism','pyramid','triprism','tripyr']),at=pick(r,[['faces','f'],['edges','e'],['corners (vertices)','v']]);
    return{q:`This paper model is a ${g56_SD[k].n}. How many ${at[0]} does it have? (Dashed lines show hidden edges.)`,a:String(g56_SD[k][at[1]]),fig:g56_one(k,84),alt:`a ${g56_SD[k].n} drawn in 3-D with hidden edges dashed`}},
  r=>{const k=pick(r,['cube','rprism','pyramid','triprism','tripyr']),D=g56_SD[k];
    return{q:`You will build a frame model of this ${D.n} with straws for the edges and small balls of clay to join them at the corners. How many straws and how many clay balls do you need?`,a:`${D.e} straws and ${D.v} clay balls`,fig:g56_one(k,84),alt:`a ${D.n} drawn in 3-D with hidden edges dashed`}}],
 C:[r=>{let a=ri(r,3,12),b=ri(r,2,9),c=ri(r,2,8);if(r()<.3){b=a;c=a}const t=4*(a+b+c);
    return{q:'A frame model of this box is made from straws, one straw for each edge, cut to the right length. What total length of straw is needed?',a:`There are 4 edges of each length: 4 × (${a} + ${b} + ${c}) = ${t} cm`,fig:g56_boxfig(a,b,c),alt:`a box ${a} cm wide, ${b} cm tall and ${c} cm deep`}},
  r=>{const a=ri(r,4,10),s=a+ri(r,1,5),S=90,x=50,y=12,els=g56_sol('pyramid',x,y,S),R=g56_r;
    els.push(['text',R(x+.4*S),R(y+.95*S+13),`${a} cm`,{size:9,anchor:'middle'}],['text',R(x+.275*S-6),R(y+.475*S),`${s} cm`,{size:9,anchor:'end'}]);
    return{q:`A frame model of this square pyramid is made from straws. Each side of the base is ${a} cm and each slanting edge is ${s} cm. What total length of straw is needed?`,a:`4 base edges and 4 slanting edges: 4 × ${a} + 4 × ${s} = ${4*a+4*s} cm`,fig:{w:170,h:130,els},alt:`a square pyramid; a base edge is labelled ${a} cm and a slanting edge is labelled ${s} cm`}}],
 E:[r=>{const T=pick(r,[[3,4,5],[4,4,4],[5,5,6],[3,3,4],[4,5,6]]),L=ri(r,6,9),bad=ri(r,0,2),mode=pick(r,['w','L']),R=g56_r,k=10;
    const rects=T.map(w=>[L,w]);let wrongTxt;if(mode==='w'){let w2=T[bad]+pick(r,[-1,1,2]);while(T.includes(w2))w2++;rects[bad]=[L,w2]}else{rects[bad]=[L+pick(r,[-1,1,2]),T[bad]]}
    const lt=shuf(r,['A','B','C','D','E']),els=[];let x=8;rects.forEach((d,i)=>{els.push(['rect',x,10,d[0]*k,d[1]*k,{fill:'#eee'}],['text',R(x+d[0]*k/2),R(10+d[1]*k/2+4),`${lt[i]}: ${d[0]} × ${d[1]}`,{size:9,anchor:'middle'}]);x+=d[0]*k+10});
    const [p,q,rr]=T,cx=(p*p+rr*rr-q*q)/(2*rr),cy=Math.sqrt(Math.max(p*p-cx*cx,1)),W=x;
    [0,1].forEach(j=>{const ox=20+j*(rr*k*1.5+30),oy=86+cy*k,P=[[ox,oy],[ox+rr*k,oy],[R(ox+cx*k),R(oy-cy*k)]],c=g56_cen(P);els.push(['poly',P,{fill:'#eee'}],['text',R(c[0]),R(c[1]+4),lt[3+j],{size:10,bold:true,anchor:'middle'}],g56_side(P[0],P[1],c,`${rr}`,8,8),g56_side(P[1],P[2],c,`${q}`,7,8),g56_side(P[2],P[0],c,`${p}`,7,8))});
    const wr=rects[bad];
    return{q:`Rina cut these 5 pieces (sizes in cm) to build a triangular prism model ${L} cm long. One piece will not fit. Which piece is it, and what size should it be? Explain.`,a:`Piece ${lt[bad]} (${wr[0]} × ${wr[1]}). Each rectangle must be ${L} cm long and as wide as one side of the triangles (${T.join(', ')} cm), so it should be ${L} × ${T[bad]}.`,
     fig:{w:R(Math.max(W,20+2*(rr*k*1.5+30))),h:R(100+cy*k),els},alt:`five cut-out pieces: rectangles ${rects.map((d,i)=>`${lt[i]} ${d[0]} by ${d[1]} cm`).join(', ')}; two triangles ${lt[3]} and ${lt[4]} with sides ${T.join(', ')} cm`}},
  r=>{const N=ri(r,20,70),C=ri(r,12,40),m=Math.min(Math.floor(N/12),Math.floor(C/8)),who=pick(r,['Rico','Bea','Jun']);
    return{q:`${who} has ${N} straws and ${C} balls of clay. Each cube frame model like this one needs one straw for each edge and one clay ball for each corner. How many complete cube models can ${who} make? What will be left over?`,
     a:`${m} model${m===1?'':'s'}: each needs 12 straws and 8 clay balls (${N} ÷ 12 gives ${Math.floor(N/12)}, ${C} ÷ 8 gives ${Math.floor(C/8)}). Left over: ${N-12*m} straws and ${C-8*m} clay balls.`,fig:g56_one('cube',84),alt:'a cube drawn in 3-D with hidden edges dashed'}}]
});

/* ====================== m5-3-251 cubes and rectangular prisms ====================== */
const g56_dims=r=>{const t=pick(r,['aaa','aab','abc','abc']);const a=ri(r,3,8);let b=ri(r,2,9),c=ri(r,2,9);if(t==='aaa'){b=a;c=a}if(t==='aab'){b=a;while(c===a)c=ri(r,2,9)}if(t==='abc'){while(b===a)b=ri(r,2,9);while(c===a||c===b)c=ri(r,2,9)}return shuf(r,[a,b,c])};
FIGSK('m5-3-251',{
 F:[r=>{const [a,b,c]=g56_dims(r),cube=a===b&&b===c;
    return{q:'Look at the edge lengths. Is this box a cube, or a rectangular prism that is not a cube?',ok:cube?'a cube':'a rectangular prism that is not a cube',no:[cube?'a rectangular prism that is not a cube':'a cube','a square pyramid'],fig:g56_boxfig(a,b,c),alt:`a box ${a} cm wide, ${b} cm tall and ${c} cm deep`}},
  r=>{const [a,b,c]=g56_dims(r),n=(a===b?2:0)+(a===c?2:0)+(b===c?2:0);
    return{q:'How many faces of this box are squares? (A face is a square when its two edges are equal.)',a:String(n),fig:g56_boxfig(a,b,c),alt:`a box ${a} cm wide, ${b} cm tall and ${c} cm deep`}}],
 C:[r=>{const d=g56_dims(r),[a,b,c]=d,x=pick(r,d),n=4*d.filter(v=>v===x).length;
    return{q:`A box has 12 edges. How many edges of this box are ${x} cm long?`,a:n===4?'4 edges (one group of 4 parallel edges)':`${n} edges (${n/4} groups of 4 parallel edges are ${x} cm long)`,fig:g56_boxfig(a,b,c),alt:`a box ${a} cm wide, ${b} cm tall and ${c} cm deep`}},
  r=>{const s=ri(r,3,6);let d;do{d=g56_dims(r)}while(d[0]===d[1]&&d[1]===d[2]);const cf=r()<.5,A=g56_dbox(cf?s:d[0],cf?s:d[1],cf?s:d[2],40,22,{mw:140,mh:100}),B=g56_dbox(cf?d[0]:s,cf?d[1]:s,cf?d[2]:s,250,22,{mw:140,mh:100});
    const L=v=>new Set(v).size,dv=cf?[d,[s,s,s]]:[[s,s,s],d],nm=['A','B'],desc=v=>L(v)===1?`all 12 edges are ${v[0]} cm (1 length)`:`${L(v)} different lengths: `+[...new Set(v)].map(x=>`${4*v.filter(y=>y===x).length} edges of ${x} cm`).join(', ');
    const sv=[cf?[s,s,s]:d,cf?d:[s,s,s]];
    return{q:'Compare box A and box B. Which one is a cube? For each box, how many different edge lengths are there?',a:`Box ${cf?'A':'B'} is the cube. Box A: ${desc(sv[0])}. Box B: ${desc(sv[1])}.`,fig:{w:450,h:g56_r(Math.max(A.h,B.h)+50),els:[...A.els,...B.els,['text',90,12,'A',{size:11,bold:true}],['text',300,12,'B',{size:11,bold:true}]]},
     alt:`box A is ${sv[0][0]} cm wide, ${sv[0][1]} cm tall and ${sv[0][2]} cm deep; box B is ${sv[1][0]} cm wide, ${sv[1][1]} cm tall and ${sv[1][2]} cm deep`}}],
 E:[r=>{const [a,b,c]=g56_dims(r),cube=a===b&&b===c,who=pick(r,['Ana','Dina','Paolo']);
    return{q:`${who} says this box is a cube because it has 6 faces, 12 edges and 8 corners. Is ${who}’s reason correct? Is the box a cube?`,a:cube?`The box is a cube, but the reason is wrong: every rectangular prism has 6 faces, 12 edges and 8 corners. It is a cube because all its edges are ${a} cm, so all faces are equal squares.`:`No. Every rectangular prism has 6 faces, 12 edges and 8 corners. A cube needs all edges equal, but this box has edges of ${[...new Set([a,b,c])].join(' cm, ')} cm, so it is a rectangular prism but not a cube.`,
     fig:g56_boxfig(a,b,c),alt:`a box ${a} cm wide, ${b} cm tall and ${c} cm deep`}},
  r=>{const a=ri(r,3,8);let b=ri(r,2,9);while(b===a)b=ri(r,2,9);const d=shuf(r,[a,a,b]),nm=['wide','tall','deep'][d.indexOf(b)];
    return{q:'Which edges of this box would you change, and to what length, to make it a cube? Is the box a rectangular prism before the change? After the change?',a:`Change the 4 edges of ${b} cm (the ${nm} edges) to ${a} cm. It is a rectangular prism before the change, and after the change it is a cube — which is also a rectangular prism, since all its faces are rectangles (squares).`,
     fig:g56_boxfig(...d),alt:`a box ${d[0]} cm wide, ${d[1]} cm tall and ${d[2]} cm deep`}}]
});

/* ====================== m5-3-253 rotation about a point ====================== */
const g56_T={cw:'90° clockwise',ccw:'90° counterclockwise',h:'180°'};
const g56_rt=(p,c,t)=>{const dx=p[0]-c[0],dy=p[1]-c[1];return t==='cw'?[c[0]+dy,c[1]-dx]:t==='ccw'?[c[0]-dy,c[1]+dx]:[c[0]-dx,c[1]-dy]};
const g56_dir=(dx,dy)=>[dx?`${Math.abs(dx)} ${dx>0?'right':'left'}`:'',dy?`${Math.abs(dy)} ${dy>0?'up':'down'}`:''].filter(Boolean).join(' and ');
FIGSK('m5-3-253',{
 F:[r=>{let dx,dy;do{dx=ri(r,-3,3);dy=ri(r,-3,3)}while(!dx||!dy||Math.abs(dx)===Math.abs(dy));const t=pick(r,['cw','ccw','h']),G=g56_cg(-4,4,-4,4,18,{pad:12});
    const cand={cw:g56_rt([dx,dy],[0,0],'cw'),ccw:g56_rt([dx,dy],[0,0],'ccw'),h:g56_rt([dx,dy],[0,0],'h'),f:[-dx,dy]},ks=shuf(r,['cw','ccw','h','f']),L=['A','B','C','D'],els=[...G.els];
    const O=G.P(0,0),P=G.P(dx,dy);els.push(['dot',...O,{r:3}],['text',O[0]-5,O[1]+12,'O',{size:10,bold:true,anchor:'end'}],['dot',...P,{r:3}],['text',P[0]+5,P[1]-5,'P',{size:10,bold:true}]);
    ks.forEach((k,i)=>{const q=G.P(...cand[k]);els.push(['circle',...q,3,{fill:'#fff',w:1.2}],['text',q[0]+5,q[1]-5,L[i],{size:10}])});const t0=ks.indexOf(t);
    return{q:`Point P is rotated ${g56_T[t]} about point O. Which point is its image?`,ok:L[t0],no:L.filter((_,i)=>i!==t0),fig:{w:G.W,h:G.H,els},alt:`a square grid with point O; P is ${g56_dir(dx,dy)} from O; `+ks.map((k,i)=>`${L[i]} is ${g56_dir(...cand[k])} from O`).join('; ')}},
  r=>{const k=ri(r,1,4),d=pick(r,[[1,0],[-1,0],[0,1],[0,-1]]),t=pick(r,['cw','ccw','h']),p=[d[0]*k,d[1]*k],im=g56_rt(p,[0,0],t),G=g56_cg(-5,5,-5,5,15,{pad:10}),O=G.P(0,0),P=G.P(...p);
    const els=[...G.els,['dot',...O,{r:3}],['text',O[0]-4,O[1]+12,'O',{size:10,bold:true,anchor:'end'}],['dot',...P,{r:3}],['text',P[0]+5,P[1]-5,'P',{size:10,bold:true}]];
    return{q:`Point P is rotated ${g56_T[t]} about point O. Where is its image? Give the number of squares and the direction from O.`,a:`${g56_dir(...im)} of O`.replace(/^(\d) /,'$1 squares ').replace(/^1 squares/,'1 square'),fig:{w:G.W,h:G.H,els},alt:`a square grid with point O and point P, ${k} square${k>1?'s':''} ${['right','left','up','down'][[[1,0],[-1,0],[0,1],[0,-1]].findIndex(e=>e[0]===d[0]&&e[1]===d[1])]} of O`}}],
 C:[r=>{let V;do{V=[[ri(r,1,4),ri(r,1,4)],[ri(r,1,4),ri(r,1,4)],[ri(r,1,4),ri(r,1,4)]]}while(Math.abs((V[1][0]-V[0][0])*(V[2][1]-V[0][1])-(V[2][0]-V[0][0])*(V[1][1]-V[0][1]))<2);
    const s=pick(r,[[1,1],[-1,1],[-1,-1],[1,-1]]);V=V.map(p=>[p[0]*s[0],p[1]*s[1]]);const t=pick(r,['cw','ccw','h']),I=V.map(p=>g56_rt(p,[0,0],t)),G=g56_cg(-5,5,-5,5,16,{axes:1,nums:1}),L=['A','B','C'],c=g56_cen(V.map(p=>G.P(...p)));
    const els=[...G.els,['poly',V.map(p=>G.P(...p)),{fill:'#bbb',w:1.4}],...V.map((p,i)=>g56_vl(G.P(...p),c,L[i],8,{size:9,bold:true}))];
    return{q:`Rotate triangle ABC ${g56_T[t]} about the origin (0, 0). What are the coordinates of the image A′, B′ and C′?`,a:I.map((p,i)=>`${L[i]}′${g56_pt(p)}`).join(', '),fig:{w:G.W,h:G.H,els},alt:'a coordinate grid from −5 to 5 with triangle '+V.map((p,i)=>`${L[i]}${g56_pt(p)}`).join(', ')}},
  r=>{let V;do{V=[[ri(r,1,4),ri(r,0,3)],[ri(r,1,4),ri(r,0,3)],[ri(r,1,4),ri(r,0,3)]]}while(Math.abs((V[1][0]-V[0][0])*(V[2][1]-V[0][1])-(V[2][0]-V[0][0])*(V[1][1]-V[0][1]))<2||new Set(V.map(p=>Math.hypot(...p).toFixed(3))).size<3);
    const t=pick(r,['cw','ccw','h']),I=V.map(p=>g56_rt(p,[0,0],t)),G=g56_cg(-5,5,-5,5,16,{pad:10}),O=G.P(0,0),cA=g56_cen(V.map(p=>G.P(...p))),cB=g56_cen(I.map(p=>G.P(...p)));
    const els=[...G.els,['poly',V.map(p=>G.P(...p)),{fill:'#bbb',w:1.4}],['poly',I.map(p=>G.P(...p)),{fill:'#eee',w:1.4}],['text',cA[0],cA[1]+4,'1',{size:10,bold:true,anchor:'middle'}],['text',cB[0],cB[1]+4,'2',{size:10,bold:true,anchor:'middle'}],['dot',...O,{r:3}],['text',O[0]-4,O[1]+12,'O',{size:10,bold:true,anchor:'end'}]];
    return{q:'Shape 2 is the image of shape 1 after a turn about point O. Which turn is it?',ok:g56_T[t],no:Object.keys(g56_T).filter(k=>k!==t).map(k=>g56_T[k]).concat(['a flip over a line']),fig:{w:G.W,h:G.H,els},alt:'a grid with point O at the centre; shape 1 has corners '+V.map(p=>g56_dir(...p)||'at O').join('; ')+' from O; shape 2 has corners '+I.map(p=>g56_dir(...p)||'at O').join('; ')+' from O'}}],
 E:[r=>{const C=[ri(r,3,5),ri(r,3,5)];let d;do{d=[ri(r,-3,3),ri(r,-3,3)]}while(!d[0]&&!d[1]);const P=[C[0]+d[0],C[1]+d[1]],t=pick(r,['cw','ccw']),P1=g56_rt(P,C,t),P2=g56_rt(P1,C,'h'),G=g56_cg(0,8,0,8,18,{axes:1,nums:1,pad:16});
    const els=[...G.els,['dot',...G.P(...C),{r:3}],['text',G.P(...C)[0]+5,G.P(...C)[1]+12,'C',{size:10,bold:true}],['dot',...G.P(...P),{r:3}],['text',G.P(...P)[0]+5,G.P(...P)[1]-5,'P',{size:10,bold:true}]];
    return{q:`Rotate point P ${g56_T[t]} about C. Then rotate that image 180° about C. Give the coordinates after each step. Which single turn about C gives the same final point?`,a:`After step 1: ${g56_pt(P1)}. After step 2: ${g56_pt(P2)}. One turn of ${g56_T[t==='cw'?'ccw':'cw']} gives the same point.`,fig:{w:G.W,h:G.H,els},alt:`a coordinate grid from 0 to 8 with centre C${g56_pt(C)} and point P${g56_pt(P)}`}},
  r=>{let V;do{V=[[ri(r,1,4),ri(r,1,4)],[ri(r,1,4),ri(r,1,4)],[ri(r,1,4),ri(r,1,4)]]}while(Math.abs((V[1][0]-V[0][0])*(V[2][1]-V[0][1])-(V[2][0]-V[0][0])*(V[1][1]-V[0][1]))<2);
    const t=pick(r,['cw','ccw']),used=pick(r,['cw','ccw','h']),I=V.map(p=>g56_rt(p,[0,0],used)),G=g56_cg(-5,5,-5,5,16,{axes:1,nums:1}),who=pick(r,['Ben','Gina','Marco']);
    const els=[...G.els,['poly',V.map(p=>G.P(...p)),{fill:'#bbb',w:1.4}],['poly',I.map(p=>G.P(...p)),{fill:'#eee',w:1.4,dash:1}]],c1=g56_cen(V.map(p=>G.P(...p))),c2=g56_cen(I.map(p=>G.P(...p)));
    els.push(['text',c1[0],c1[1]+4,'A',{size:10,bold:true,anchor:'middle'}],['text',c2[0],c2[1]+4,'B',{size:10,bold:true,anchor:'middle'}]);const right=used===t,ok=V.map(p=>g56_rt(p,[0,0],t));
    return{q:`${who} was asked to rotate triangle A ${g56_T[t]} about the origin. ${who} drew triangle B (dashed). Is ${who} right? If not, what turn did ${who} use, and where should the corners be?`,
     a:right?`Yes. Each corner turned ${g56_T[t]} about (0, 0): ${V.map((p,i)=>g56_pt(p)+' → '+g56_pt(I[i])).join(', ')}.`:`No. ${who} turned it ${g56_T[used]}. The corners should be at ${ok.map(g56_pt).join(', ')}.`,fig:{w:G.W,h:G.H,els},alt:'a coordinate grid with triangle A at '+V.map(g56_pt).join(', ')+' and dashed triangle B at '+I.map(g56_pt).join(', ')}}]
});

/* ====================== m6-1-254 does a shape tessellate? ====================== */
const g56_ang=n=>180-360/n;
const g56_rp=(n,L,phi)=>{const ext=360/n,v=[[0,0]];for(let i=0;i<n-1;i++){const a=g56_rad(phi+i*ext),p=v[v.length-1];v.push([p[0]+L*Math.cos(a),p[1]+L*Math.sin(a)])}return v};
const g56_scr=(v,cx,cy)=>v.map(p=>[g56_r(cx+p[0]),g56_r(cy-p[1])]);
function g56_around(n,k,R,cx,cy,phi0){const L=2*R*Math.sin(Math.PI/n),a=g56_ang(n),fl=['#ddd','#eee','#bbb','#fff','#ddd','#eee'],els=[];
  for(let j=0;j<k;j++)els.push(['poly',g56_scr(g56_rp(n,L,phi0+j*a),cx,cy),{fill:fl[j%6]}]);els.push(['dot',cx,cy,{r:2.6}]);return els}
const g56_PN={3:'3',4:'4',5:'5',6:'6',8:'8',9:'9',10:'10',12:'12'};
function g56_tiling(k){const els=[],R=g56_r;let P;
  if(k==='sq'){for(let i=0;i<5;i++)for(let j=0;j<4;j++)els.push(['rect',10+i*30,10+j*30,30,30,{fill:(i+j)%2?'#eee':'#fff'}]);P=[70,70]}
  else if(k==='rect'){for(let i=0;i<3;i++)for(let j=0;j<5;j++)els.push(['rect',10+i*50,10+j*25,50,25,{fill:(i+j)%2?'#eee':'#fff'}]);P=[60,60]}
  else if(k==='brick'){for(let j=0;j<5;j++)for(let i=-1;i<4;i++){const x=10+i*50+(j%2)*25;const x0=Math.max(10,x),x1=Math.min(185,x+50);if(x1>x0)els.push(['rect',x0,10+j*25,x1-x0,25,{fill:(i+j)%2?'#eee':'#fff'}])}P=[85,60]}
  else if(k==='tri'){const s=36,h=s*.866;for(let j=0;j<4;j++){const x0=10-(j%2)*s/2;for(let i=0;i<6;i++){const a=x0+i*s;els.push(['poly',[[R(a),R(10+(j+1)*h)],[R(a+s),R(10+(j+1)*h)],[R(a+s/2),R(10+j*h)]],{fill:'#eee'}],['poly',[[R(a+s/2),R(10+j*h)],[R(a+s*1.5),R(10+j*h)],[R(a+s),R(10+(j+1)*h)]],{fill:'#fff'}])}}P=[R(10-s/2+2*s+s/2),R(10+2*h)];P=[R(10+2*s),R(10+2*h)]}
  else{const Rr=22,h=Rr*Math.sqrt(3);for(let i=0;i<5;i++)for(let j=0;j<3;j++){const cx=20+i*1.5*Rr,cy=20+j*h+(i%2)*h/2;els.push(['poly',Array.from({length:6},(_,t)=>[R(cx+Rr*Math.cos(g56_rad(60*t))),R(cy+Rr*Math.sin(g56_rad(60*t)))]),{fill:(i%2)?'#eee':'#fff'}])}P=[R(20+1.5*Rr+Rr),R(20+h+h/2)]}
  els.push(['circle',P[0],P[1],5,{w:1.6}],['dot',P[0],P[1],{r:2}]);return els}
FIGSK('m6-1-254',{
 F:[r=>{const n=pick(r,[3,4,5,6,8,'c']);if(n==='c'){const els=[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>['circle',100+a*36,95+b*36,36,{fill:'#eee'}]);els.push(['dot',100,95,{r:2.4}]);
      return{q:'Equal circles are placed around a point. Can equal circles cover a flat surface with no gaps and no overlaps? Explain.',a:'No. Circles touch only at single points, so gaps are always left between them.',fig:{w:200,h:190,els},alt:'four equal circles touching each other around a point, with a curved four-pointed gap in the middle'}}
    const a=g56_ang(n),k=Math.floor(360/a),gap=360-k*a;
    return{q:`Copies of one regular shape are placed around a point. Each angle of the shape is ${a}°. Can this shape tile a flat surface with no gaps or overlaps? Explain.`,a:gap?`No. ${k} copies make ${k*a}°, leaving a ${gap}° gap; one more copy would overlap.`:`Yes. ${k} angles of ${a}° make exactly 360°, so the copies fit around a point with no gaps or overlaps.`,
     fig:{w:220,h:220,els:g56_around(n,k,48,110,110,ri(r,0,5)*15)},alt:`${k} copies of a closed figure with ${n} equal sides and equal angles of ${a}° placed around one point${gap?`, leaving a gap of ${gap}°`:', fitting with no gap'}`}},
  r=>{const k=pick(r,['sq','rect','brick','tri','hex']),N={sq:[4,'4 square corners of 90°'],rect:[4,'4 square corners of 90°'],brick:[3,'2 square corners of 90° and one tile whose straight side passes through the point (180°)'],tri:[6,'6 angles of 60°'],hex:[3,'3 angles of 120°']}[k];
    const D={sq:'equal squares in a grid',rect:'equal rectangles in straight rows and columns',brick:'equal rectangles laid like bricks, each row shifted by half a tile',tri:'equal triangles with 3 equal sides, pointing up and down in rows',hex:'equal shapes with 6 equal sides fitting together like a honeycomb'}[k];
    return{q:'The ringed point is a corner where tiles meet in this tiling. How many tiles meet at this point? Show that the angles there add up to 360°.',a:`${N[0]} tiles: ${N[1]}, which add up to 360°`,fig:{w:k==='hex'?170:200,h:k==='tri'?150:k==='hex'?150:135,els:g56_tiling(k)},alt:`a tiling of ${D}; one point where tiles meet is ringed`}}],
 C:[r=>{const n=pick(r,[3,4,5,6,8,9,10,12]),a=g56_ang(n),L=n>6?34:50,v=g56_rp(n,L,0),c=g56_cen(v),W=200,H=180,S=g56_scr(v.map(p=>[p[0]-c[0],p[1]-c[1]]),W/2,H/2),t=g56_rad(a/2),P=S[0];
    const els=[['poly',S,{fill:'#eee'}],['text',g56_r(P[0]+22*Math.cos(t)),g56_r(P[1]-22*Math.sin(t)+4),`${a}°`,{size:9,anchor:'middle'}]],k=Math.floor(360/a),gap=360-k*a;
    return{q:`This regular shape has ${n} equal sides and each angle is ${a}°. Can identical copies fit around a point with no gaps or overlaps? Show your work with angles.`,a:gap?`No: ${k} × ${a}° = ${k*a}° leaves a ${gap}° gap, and ${k+1} × ${a}° = ${(k+1)*a}° is more than 360°.`:`Yes: ${k} × ${a}° = 360°.`,fig:{w:W,h:H,els},alt:`a closed figure with ${n} equal sides; one angle is marked ${a}°`}},
  r=>{const n=pick(r,[5,8,9,10,12]),a=g56_ang(n),k=Math.floor(360/a),gap=360-k*a,ph=ri(r,0,7)*15,els=g56_around(n,k,48,110,110,ph),m=g56_rad(ph+k*a+gap/2),m0=g56_rad(ph+a/2);
    els.push(['text',g56_r(110+26*Math.cos(m)),g56_r(110-26*Math.sin(m)+4),'gap',{size:9,anchor:'middle',bold:true}],['text',g56_r(110+20*Math.cos(m0)),g56_r(110-20*Math.sin(m0)+4),`${a}°`,{size:8,anchor:'middle'}]);
    return{q:`Copies of a regular shape are placed around a point. Each angle of the shape is ${a}°. How big is the gap that is left? Does this shape tessellate?`,a:`360° − ${k} × ${a}° = ${gap}°. No, it does not tessellate.`,fig:{w:220,h:220,els},alt:`${k} copies of a closed figure with ${n} equal sides and ${a}° angles placed around a point, leaving a gap`}}],
 E:[r=>{const g=pick(r,[3,4,6]),b=pick(r,[5,8,9,10,12]),sw=r()<.5,[nA,nB]=sw?[b,g]:[g,b],els=[];
    [[nA,'A',70],[nB,'B',200]].forEach(([n,l,cx])=>{const L=n>6?30:n===3?60:44,v=g56_rp(n,L,0),c=g56_cen(v),S=g56_scr(v.map(p=>[p[0]-c[0],p[1]-c[1]]),cx,90),t=g56_rad(g56_ang(n)/2);els.push(['poly',S,{fill:'#eee'}],['text',cx,22,`Shape ${l}`,{size:10,bold:true,anchor:'middle'}],['text',g56_r(S[0][0]+20*Math.cos(t)),g56_r(S[0][1]-20*Math.sin(t)+4),`${g56_ang(n)}°`,{size:8,anchor:'middle'}])});
    const T=sw?'B':'A',ag=g56_ang(g),ab=g56_ang(b),kb=Math.floor(360/ab);
    return{q:'Both shapes are regular (all sides and angles equal). Which shape can tile a flat surface by itself, edge to edge? Explain using the angles at a point.',a:`Shape ${T}: ${360/ag} × ${ag}° = 360°. The other shape cannot: ${kb} × ${ab}° = ${kb*ab}° leaves a gap, and 360 is not a multiple of ${ab}.`,
     fig:{w:270,h:160,els},alt:`shape A has ${nA} equal sides with ${g56_ang(nA)}° angles; shape B has ${nB} equal sides with ${g56_ang(nB)}° angles`}},
  r=>{const q=r()<.5;let ang,pts;if(q){const A=ri(r,40,85),B=ri(r,40,95);const C=180-A-B;const b=Math.sin(g56_rad(B))/Math.sin(g56_rad(C));pts=[[0,0],[1,0],[b*Math.cos(g56_rad(A)),b*Math.sin(g56_rad(A))]];ang=[A,B,C]}
    else{const th=[ri(r,200,250),ri(r,290,340),ri(r,20,70),ri(r,110,160)],rr=th.map(()=>1+r()*.35);pts=th.map((t,i)=>[rr[i]*Math.cos(g56_rad(t)),rr[i]*Math.sin(g56_rad(t))]);
      ang=pts.map((p,i)=>{const a=pts[(i+3)%4],b=pts[(i+1)%4],u=[a[0]-p[0],a[1]-p[1]],v=[b[0]-p[0],b[1]-p[1]];return Math.round(Math.acos((u[0]*v[0]+u[1]*v[1])/Math.hypot(...u)/Math.hypot(...v))*180/Math.PI)});ang[3]=360-ang[0]-ang[1]-ang[2]}
    const m=g56_fit(pts,220,170,26),S=pts.map(m),c=g56_cen(S),els=[['poly',S,{fill:'#eee'}]];S.forEach((p,i)=>{const u=g56_unit(p,c);els.push(['text',g56_r(p[0]+u[0]*22),g56_r(p[1]+u[1]*22+3),`${ang[i]}°`,{size:9,anchor:'middle'}])});
    const s=ang.join('° + ')+'°';
    return{q:`Can identical copies of this ${q?'triangle':'4-sided shape'} tile a flat surface with no gaps or overlaps? Explain using the angles at a point.`,a:q?`Yes. The angles add up to ${s} = 180°. Around a point, two copies of each angle fit: 2 × 180° = 360°.`:`Yes. The angles add up to ${s} = 360°, so one copy of each angle fits exactly around a point.`,
     fig:{w:220,h:170,els},alt:`a ${q?'3':'4'}-sided figure with angles ${ang.map(a=>a+'°').join(', ')}`}}]
});

/* ====================== m6-1-255 tessellate a surface ====================== */
FIGSK('m6-1-255',{
 F:[r=>{const t=pick(r,['sq','re']),W=t==='re'?pick(r,[4,6,8]):ri(r,4,8),H=ri(r,3,5),c=22,G=g56_cg(0,W,0,H,c,{pad:8}),els=[...G.els,['rect',8,8,W*c,H*c,{w:1.6}]];
    for(let i=0;i<(t==='re'?W/2:W);i++)els.push(['rect',8+i*c*(t==='re'?2:1),8,c*(t==='re'?2:1),c,{fill:'#bbb',w:1.2}]);const n=t==='re'?W*H/2:W*H;
    return{q:`A floor is ${W} squares long and ${H} squares wide. Tiles like the shaded ones (${t==='re'?'2 squares by 1 square':'1 square each'}) will cover it with no gaps or overlaps. The first row is done. How many tiles are needed for the whole floor?`,a:`${n} tiles (${t==='re'?`${W/2} tiles in each row × ${H} rows`:`${W} × ${H}`})`,
     fig:{w:G.W,h:G.H,els},alt:`a ${W} by ${H} grid floor; the top row is covered with shaded ${t==='re'?'2 by 1 rectangle':'1 by 1 square'} tiles`}},
  r=>{const C=ri(r,3,4),Rw=ri(r,3,4),w=40,h=20,els=[];let n=0;for(let i=0;i<C;i++)for(let j=0;j<Rw;j++){const x=8+i*w,y=8+j*h;els.push(['rect',x,y,w,h,{fill:'#eee'}]);if(r()<.45){n++;const d=r()<.5;els.push(['line',x,y+(d?0:h),x+w,y+(d?h:0),{w:1}])}}
    if(!n){els.push(['line',8,8,8+w,8+h,{w:1}]);n=1}
    return{q:'This surface is tiled with equal rectangles. Some rectangles were cut along a diagonal into two triangles. How many triangles are there? How many tiles are there in all?',a:`${2*n} triangles; ${C*Rw-n} rectangles + ${2*n} triangles = ${C*Rw+n} tiles`,fig:{w:16+C*w,h:16+Rw*h,els},alt:`${C*Rw} equal rectangles in ${Rw} rows of ${C}; ${n} of them are cut along a diagonal into two triangles`}}],
 C:[r=>{const [a,b]=pick(r,[[20,20],[30,15],[25,25],[20,10],[40,20],[30,30]]),nx=ri(r,3,8),ny=ri(r,2,6),L=a*nx,Wd=b*ny,k=Math.min(200/L,120/Wd),R=g56_r;
    const els=[['rect',30,10,R(L*k),R(Wd*k),{w:1.4}],['rect',30,10,R(a*k),R(b*k),{fill:'#bbb'}],['text',R(30+L*k/2),R(10+Wd*k+14),`${L} cm`,{size:9,anchor:'middle'}],['text',26,R(10+Wd*k/2+3),`${Wd} cm`,{size:9,anchor:'end'}],['text',R(30+a*k+4),R(10+b*k/2+3),`tile ${a} cm × ${b} cm`,{size:9}]];
    return{q:`A table top ${L} cm by ${Wd} cm will be covered with tiles ${a} cm by ${b} cm, placed the same way as the shaded tile. How many tiles are needed?`,a:`${L} ÷ ${a} = ${nx} tiles along, ${Wd} ÷ ${b} = ${ny} rows; ${nx} × ${ny} = ${nx*ny} tiles`,fig:{w:R(Math.max(30+L*k,30+a*k+110)+10),h:R(10+Wd*k+22),els},alt:`a rectangle ${L} cm by ${Wd} cm with one ${a} cm by ${b} cm tile shaded in a corner`}},
  r=>{let sq,r1,r2;do{sq=r()<.4;r1=r()<.5;r2=r()<.5}while(!sq&&!r1&&!r2);const c=24,els=[['rect',10,10,2*c,2*c,{fill:'#ddd'}],['rect',10+2*c,10,2*c,c,{fill:'#eee'}],['rect',10+2*c,10+c,2*c,c,{fill:'#bbb'}]];
    if(sq)els.push(['line',10,10,10+2*c,10+2*c,{w:1}]);if(r1)els.push(['line',10+2*c,10+c,10+4*c,10,{w:1}]);if(r2)els.push(['line',10+2*c,10+c,10+4*c,10+2*c,{w:1}]);
    const S=sq?0:1,Rc=(r1?0:1)+(r2?0:1),T=(sq?2:0)+(r1?2:0)+(r2?2:0),N=ri(r,3,9);
    return{q:`This block is repeated ${N} times to tile a wall. How many squares, rectangles and triangles are in the ${N} blocks?`,a:`One block: ${S} square${S===1?'':'s'}, ${Rc} rectangle${Rc===1?'':'s'}, ${T} triangles. ${N} blocks: ${S*N} squares, ${Rc*N} rectangles, ${T*N} triangles.`,
     fig:{w:20+4*c,h:20+2*c,els},alt:`a 4 by 2 block: a 2 by 2 square on the left${sq?' cut along a diagonal into 2 triangles':''}, and two 2 by 1 rectangles stacked on the right${r1?'; the top one cut into 2 triangles':''}${r2?'; the bottom one cut into 2 triangles':''}`}}],
 E:[r=>{const W=ri(r,3,9),H=ri(r,3,7),c=20,G=g56_cg(0,W,0,H,c,{pad:8}),ok=(W*H)%2===0;
    return{q:`Can this ${W} by ${H} floor be covered exactly with 2 by 1 rectangle tiles, without cutting any tile? Explain.`,a:ok?`Yes. The area is ${W} × ${H} = ${W*H} squares, an even number, and one side (${W%2===0?W:H}) is even, so rows of whole tiles fit: ${W*H/2} tiles.`:`No. The area is ${W} × ${H} = ${W*H} squares, an odd number. Each tile covers 2 squares, so whole tiles always cover an even number of squares.`,
     fig:{w:G.W,h:G.H,els:[...G.els,['rect',8,8,W*c,H*c,{w:1.6}]]},alt:`a floor drawn as a ${W} by ${H} grid of squares`}},
  r=>{const h=ri(r,2,4),two=r()<.5,T=ri(r,2,5),B=T+(two?2*h:h),c=18,G=g56_cg(0,B+2,0,h+2,c,{pad:8}),V=two?[[1,1],[1+B,1],[1+h+T,1+h],[1+h,1+h]]:[[1,1],[1+B,1],[1+T,1+h],[1,1+h]],A=(B+T)*h/2;
    return{q:'This shape will be tiled with triangle tiles, each half of one grid square (cut along a diagonal). How many triangle tiles are needed? Explain.',a:`The area is (${B} + ${T}) × ${h} ÷ 2 = ${g56_n(A)} squares, and each tile is half a square: ${g56_n(A)} × 2 = ${2*A} tiles.`,
     fig:{w:G.W,h:G.H,els:[...G.els,['poly',V.map(p=>G.P(...p)),{fill:'#ddd',w:1.4}]]},alt:`a 4-sided shape on a grid with a bottom side of ${B} squares, a top side of ${T} squares and a height of ${h} squares; ${two?'both slanted sides go':'the slanted side goes'} along square diagonals`}}]
});

/* ====================== m6-1-256 translation, reflection, rotation ====================== */
const g56_TRI=[[[0,0],[2,0],[0,1]],[[0,0],[3,0],[0,2]],[[0,0],[1,0],[0,3]],[[0,0],[2,0],[0,3]],[[0,0],[3,0],[1,2]]];
const g56_tr=(r)=>{const T=pick(r,g56_TRI),o=[ri(r,1,2),ri(r,1,2)];return T.map(p=>[p[0]+o[0],p[1]+o[1]])};
const g56_xf={ry:p=>[-p[0],p[1]],rx:p=>[p[0],-p[1]],h:p=>[-p[0],-p[1]],cw:p=>[p[1],-p[0]],ccw:p=>[-p[1],p[0]]};
function g56_two(V,I,o){o=o||{};const G=g56_cg(-5,5,-5,5,16,{axes:1,nums:1}),c1=g56_cen(V.map(p=>G.P(...p))),els=[...G.els,['poly',V.map(p=>G.P(...p)),{fill:'#bbb',w:1.4}],['text',c1[0],c1[1]+4,'A',{size:9,bold:true,anchor:'middle'}]];
  if(I){const c2=g56_cen(I.map(p=>G.P(...p)));els.push(['poly',I.map(p=>G.P(...p)),{fill:'#eee',w:1.4,dash:!!o.dash}],['text',c2[0],c2[1]+4,'B',{size:9,bold:true,anchor:'middle'}])}
  if(o.lab){const c=c1;V.forEach((p,i)=>els.push(g56_vl(G.P(...p),c,o.lab[i],7,{size:8,bold:true})))}return{w:G.W,h:G.H,els}}
const g56_mv=(dx,dy)=>[dx?`${Math.abs(dx)} unit${Math.abs(dx)>1?'s':''} ${dx>0?'right':'left'}`:'',dy?`${Math.abs(dy)} unit${Math.abs(dy)>1?'s':''} ${dy>0?'up':'down'}`:''].filter(Boolean).join(' and ');
const g56_vs=(V,L)=>V.map((p,i)=>`${L?L[i]:''}${g56_pt(p)}`).join(', ');
FIGSK('m6-1-256',{
 F:[r=>{const V=g56_tr(r),s=r()<.5?[1,1]:[-1,1],V2=V.map(p=>[p[0]*s[0],p[1]]),k=pick(r,['slide','flip','turn']);let I;
    if(k==='slide'){const t=pick(r,[[-5,-4],[-4,-5],[0,-5],[-5,0],[-4,-4]]).map((v,i)=>i===0?v*s[0]:v);I=V2.map(p=>[p[0]+t[0],p[1]+t[1]])}else if(k==='flip')I=V2.map(g56_xf[pick(r,['ry','rx'])]);else I=V2.map(g56_xf[pick(r,['h','cw','ccw'])]);
    const nm={slide:'a translation (slide)',flip:'a reflection (flip) over an axis',turn:'a rotation (turn) about the origin'};
    return{q:'Which transformation moves triangle A onto triangle B?',ok:nm[k],no:Object.keys(nm).filter(x=>x!==k).map(x=>nm[x]),fig:g56_two(V2,I),alt:`a coordinate grid with triangle A at ${g56_vs(V2)} and triangle B at ${g56_vs(I)}`}},
  r=>{let V,t,I;for(;;){const T=pick(r,g56_TRI),o=[ri(r,-5,2),ri(r,-5,2)];V=T.map(p=>[p[0]+o[0],p[1]+o[1]]);t=[ri(r,-6,6),ri(r,-6,6)];I=V.map(p=>[p[0]+t[0],p[1]+t[1]]);
      const inR=W=>W.every(p=>Math.abs(p[0])<=5&&Math.abs(p[1])<=5),bx=W=>[Math.min(...W.map(p=>p[0])),Math.max(...W.map(p=>p[0])),Math.min(...W.map(p=>p[1])),Math.max(...W.map(p=>p[1]))],a=bx(V),b=bx(I);
      if(inR(V)&&inR(I)&&(a[1]<b[0]||b[1]<a[0]||a[3]<b[2]||b[3]<a[2]))break}
    return{q:'Triangle B is a slide (translation) of triangle A. Describe the slide: how many units left or right, and how many up or down?',a:g56_mv(...t),fig:g56_two(V,I),alt:`a coordinate grid with triangle A at ${g56_vs(V)} and triangle B at ${g56_vs(I)}`}}],
 C:[r=>{const V=g56_tr(r).map(p=>r()<0?p:p),ax=pick(r,['ry','rx']),s=pick(r,[[1,1],[-1,1],[1,-1]]),V2=V.map(p=>[p[0]*s[0],p[1]*s[1]]),I=V2.map(g56_xf[ax]),L=['P','Q','R'];
    return{q:`Reflect triangle PQR over the ${ax==='ry'?'y-axis':'x-axis'}. What are the coordinates of P′, Q′ and R′?`,a:g56_vs(I,['P′','Q′','R′']),fig:g56_two(V2,null,{lab:L}),alt:`a coordinate grid from −5 to 5 with triangle ${g56_vs(V2,L)}`}},
  r=>{const V=g56_tr(r),s=pick(r,[[1,1],[-1,1],[1,-1],[-1,-1]]),V2=V.map(p=>[p[0]*s[0],p[1]*s[1]]),t=pick(r,['cw','ccw','h']),I=V2.map(g56_xf[t]),L=['P','Q','R'];
    return{q:`Rotate triangle PQR ${g56_T[t]} about the origin. What are the coordinates of P′, Q′ and R′?`,a:g56_vs(I,['P′','Q′','R′']),fig:g56_two(V2,null,{lab:L}),alt:`a coordinate grid from −5 to 5 with triangle ${g56_vs(V2,L)}`}}],
 E:[r=>{const T=pick(r,g56_TRI.slice(0,4)),o=[1,ri(r,1,2)],V=T.map(p=>[p[0]+o[0],p[1]+o[1]]),sl=pick(r,[[1,0],[0,1],[1,1],[2,0]]),ax=pick(r,['ry','rx']),t=pick(r,['cw','ccw']);
    const S1=V.map(p=>[p[0]+sl[0],p[1]+sl[1]]),S2=S1.map(g56_xf[ax]),S3=S2.map(g56_xf[t]),L=['P','Q','R'];
    return{q:`Do these in order to triangle PQR: (1) slide it ${g56_mv(...sl)}; (2) reflect it over the ${ax==='ry'?'y-axis':'x-axis'}; (3) rotate it ${g56_T[t]} about the origin. Give the coordinates after each step.`,
     a:`(1) ${g56_vs(S1)}; (2) ${g56_vs(S2)}; (3) ${g56_vs(S3,['P′','Q′','R′'])}`,fig:g56_two(V,null,{lab:L}),alt:`a coordinate grid from −5 to 5 with triangle ${g56_vs(V,L)}`}},
  r=>{const V=g56_tr(r),ax=pick(r,['ry','rx']),ok=r()<.45,R=V.map(g56_xf[ax]);let I=R;
    if(!ok){if(ax==='ry'){const xs=V.map(p=>p[0]),d=-(Math.min(...xs)+Math.max(...xs));I=V.map(p=>[p[0]+d,p[1]])}else{const ys=V.map(p=>p[1]),d=-(Math.min(...ys)+Math.max(...ys));I=V.map(p=>[p[0],p[1]+d])}}
    const who=pick(r,['Lea','Tomas','Ivy']),an=ax==='ry'?'y-axis':'x-axis';
    return{q:`${who} says triangle B (dashed) is the reflection of triangle A over the ${an}. Is ${who} right? Explain by checking the corners.`,a:ok?`Yes. Each corner of B is the same distance from the ${an} as its matching corner of A, on the other side: ${V.map((p,i)=>g56_pt(p)+' → '+g56_pt(R[i])).join(', ')}.`:`No. B faces the same way as A, so it is a slide, not a flip. The reflection over the ${an} would be at ${R.map(g56_pt).join(', ')}.`,
     fig:g56_two(V,I,{dash:1}),alt:`a coordinate grid with triangle A at ${g56_vs(V)} and dashed triangle B at ${g56_vs(I)}`}}]
});

/* ====================== m6-2-276 uses of percent ====================== */
const g56_g100=(p,x,y,c)=>{const els=[];for(let i=0;i<p;i++)els.push(['rect',x+(i%10)*c,y+Math.floor(i/10)*c,c,c,{fill:'#bbb',w:.3}]);els.push(['grid',x,y,10,10,c,{w:.5,color:'#666'}],['rect',x,y,10*c,10*c,{w:1.2}]);return els};
function g56_tag(x,y,item,P,d){const w=128,h=64,R=g56_r;return[['poly',[[x,y+h/2],[x+20,y],[x+w,y],[x+w,y+h],[x+20,y+h]],{fill:'#eee'}],['circle',x+15,y+h/2,3.5,{fill:'#fff'}],
  ['text',R(x+24+(w-24)/2),y+16,item,{size:9,anchor:'middle'}],['text',R(x+24+(w-24)/2),y+35,`₱${P}`,{size:13,bold:true,anchor:'middle'}],['text',R(x+24+(w-24)/2),y+54,`${d}% OFF`,{size:11,bold:true,anchor:'middle'}]]}
const g56_PD=r=>{let P,d;do{P=pick(r,[150,200,250,300,400,450,500,600,800,1000,1200,1500]);d=pick(r,[10,15,20,25,30,40,50])}while(P*d%100);return[P,d]};
FIGSK('m6-2-276',{
 F:[r=>{const p=ri(r,5,95),C=pick(r,[['A barangay garden has 100 equal plots. The shaded plots are planted with pechay.','What percent of the garden is planted?'],['A sari-sari store had 100 packs of noodles. The shaded squares show the packs sold.','What percent of the packs were sold?'],['100 learners were asked how they go to school. Each shaded square is a learner who walks.','What percent of the learners walk?']]);
    return{q:`${C[0]} ${C[1]} Write it also as a fraction.`,a:`${p}% = ${p}/100`,fig:{w:136,h:136,els:g56_g100(p,8,8,12)},alt:`a 10 by 10 grid of 100 squares with ${p} squares shaded`}},
  r=>{const n=pick(r,[4,5,10]),k=ri(r,1,n-1),pc=100*k/n,sw=Math.floor(150/n),els=[['rect',8,8,sw*n+8,46,{w:1.6}],['rect',sw*n+16,22,7,18,{fill:'#888'}]];for(let i=0;i<n;i++)els.push(['rect',12+i*sw,12,sw-3,38,{fill:i<k?'#888':'#fff',w:.6}]);
    return{q:`A phone battery shows ${n} equal bars. The dark bars show the charge left. What percent of the charge is left? Write it also as a fraction of a full charge.`,a:`${pc}% (${k}/${n} of a full charge)`,fig:{w:sw*n+32,h:62,els},alt:`a battery with ${n} equal bars; ${k} of them are dark`}}],
 C:[r=>{const [P,d]=g56_PD(r),item=pick(r,['School bag','Rubber shoes','Electric fan','Rice cooker','Uniform set']),x=P*d/100;
    return{q:'The price tag shows a discount. What amount is the percent taken from? How much is the discount, and what is the sale price?',a:`The ${d}% is taken from the original price, ₱${P}. Discount: ${d}% of ₱${P} = ₱${x}. Sale price: ₱${P} − ₱${x} = ₱${P-x}.`,fig:{w:146,h:74,els:g56_tag(8,5,item,P,d)},alt:`a price tag: ${item}, ₱${P}, ${d}% OFF`}},
  r=>{const n=pick(r,[10,20,25,50]),s=ri(r,Math.ceil(n*.4),n),who=pick(r,g56_NM),R=g56_r,els=[['rect',8,8,150,110,{fill:'#fff'}],['text',18,26,`Name: ${who}`,{size:9}],['text',18,40,'Math Quiz',{size:9,bold:true}]];
    for(let j=0;j<5;j++)els.push(['line',18,R(56+j*12),110,R(56+j*12),{w:.5,color:'#888'}]);els.push(['circle',128,76,22,{w:1.2}],['text',128,74,`${s}`,{size:11,bold:true,anchor:'middle'}],['line',114,78,142,78,{w:.8}],['text',128,91,`${n}`,{size:10,anchor:'middle'}]);
    return{q:`${who}’s quiz paper shows the score. What percent of the items did ${who} get right?`,a:`${s}/${n} = ${s*100/n}/100 = ${s*100/n}%`,fig:{w:166,h:126,els},alt:`a quiz paper for ${who} with the score ${s} out of ${n}`}}],
 E:[r=>{let n1,n2,a,b;do{n1=pick(r,[20,25,40,50]);n2=pick(r,[20,25,40,50]);a=ri(r,Math.ceil(n1*.5),n1-1);b=ri(r,Math.ceil(n2*.5),n2-1)}while(n1===n2||a*100%n1||b*100%n2||a*100/n1===b*100/n2);
    const pa=a*100/n1,pb=b*100/n2,T=g56_tab(6,6,['Class','Present','Learners'],[['Mabini',a,n1],['Rizal',b,n2]],[70,70,70]);
    return{q:'The table shows attendance in two classes on one day. Which class had the better attendance? Explain why percents help to compare.',a:`Mabini: ${a}/${n1} = ${pa}%; Rizal: ${b}/${n2} = ${pb}%. ${pa>pb?'Mabini':'Rizal'} had better attendance. The classes have different sizes, so percents (out of 100) compare the shares fairly${(a>b)!==(pa>pb)?'; the class with more learners present is not the one with the better attendance':''}.`,
     fig:{w:T.W+12,h:T.H+12,els:T.els},alt:`a table: Mabini class ${a} present out of ${n1} learners; Rizal class ${b} present out of ${n2} learners`}},
  r=>{let A,B,sa,sb;do{A=g56_PD(r);B=g56_PD(r);sa=A[0]-A[0]*A[1]/100;sb=B[0]-B[0]*B[1]/100}while(sa===sb||A[0]===B[0]||Math.abs(A[0]-B[0])>400);const item=pick(r,['Electric fan','School bag','Rubber shoes']);
    return{q:`The same ${item.toLowerCase()} is sold in Store A and Store B. Which store sells it for less after the discount? By how much?`,a:`Store A: ₱${A[0]} − ₱${A[0]*A[1]/100} = ₱${sa}. Store B: ₱${B[0]} − ₱${B[0]*B[1]/100} = ₱${sb}. Store ${sa<sb?'A':'B'} is cheaper by ₱${Math.abs(sa-sb)}.`,
     fig:{w:300,h:92,els:[['text',72,12,'Store A',{size:10,bold:true,anchor:'middle'}],['text',224,12,'Store B',{size:10,bold:true,anchor:'middle'}],...g56_tag(8,20,item,A[0],A[1]),...g56_tag(160,20,item,B[0],B[1])]},alt:`two price tags: Store A ${item} ₱${A[0]}, ${A[1]}% OFF; Store B ${item} ₱${B[0]}, ${B[1]}% OFF`}}]
});

/* ====================== m6-3-288 circles, radius and diameter ====================== */
const g56_cm=v=>`${g56_n(v)} cm`;
function g56_ruler(x,y,n,u,st){st=st||1;const els=[['rect',x,y,n*u+16,26,{fill:'#eee'}]];for(let i=0;i<=n;i++){els.push(['line',x+8+i*u,y,x+8+i*u,y+10,{w:.8}],['text',x+8+i*u,y+21,String(i*st),{size:8,anchor:'middle'}]);if(i<n)els.push(['line',x+8+(i+.5)*u,y,x+8+(i+.5)*u,y+5,{w:.5}])}return els}
FIGSK('m6-3-288',{
 F:[r=>{const rr=ri(r,2,15)/(r()<.3?2:1),giveR=r()<.6,R=50,els=[['circle',70,62,R],['dot',70,62,{r:2}]];
    if(giveR)els.push(['line',70,62,120,62,{w:1.2}],['text',95,57,g56_cm(rr),{size:9,anchor:'middle'}]);else els.push(['line',20,62,120,62,{w:1.2}],['text',70,57,g56_cm(2*rr),{size:9,anchor:'middle'}]);
    return{q:giveR?'The segment from the centre to the circle is labelled. What is the diameter of the circle?':'The segment through the centre, from one side of the circle to the other, is labelled. What is the radius of the circle?',a:giveR?`${g56_cm(2*rr)} (2 × ${g56_n(rr)})`:`${g56_cm(rr)} (${g56_n(2*rr)} ÷ 2)`,
     fig:{w:140,h:124,els},alt:giveR?`a circle with a segment from its centre to the circle labelled ${g56_cm(rr)}`:`a circle with a segment through its centre from side to side labelled ${g56_cm(2*rr)}`}},
  r=>{const L=shuf(r,['A','B','C','D','E','F','G']),a0=ri(r,0,11)*30,cx=80,cy=75,R=55,P=a=>[g56_r(cx+R*Math.sin(g56_rad(a))),g56_r(cy-R*Math.cos(g56_rad(a)))];
    const A=P(a0+ri(r,1,2)*40),B=P(a0+180),C=P(a0),D=P(a0+200+ri(r,0,2)*20),E=P(a0+290+ri(r,0,1)*20),c=[cx,cy];
    const els=[['circle',cx,cy,R],['dot',cx,cy,{r:2.2}],['text',cx+4,cy+12,'O',{size:10,bold:true}],['line',cx,cy,...A],['line',...B,...C],['line',...D,...E]];[[A,L[0]],[B,L[1]],[C,L[2]],[D,L[3]],[E,L[4]]].forEach(([p,l])=>els.push(g56_vl(p,c,l,9,{bold:true})));
    const t=pick(r,['radius','diameter','chord that is not a diameter']),seg={radius:`O${L[0]}`,diameter:[L[1],L[2]].sort().join(''),'chord that is not a diameter':[L[3],L[4]].sort().join('')},ok=seg[t];
    return{q:`O is the centre of the circle. Which segment is a ${t}?`,ok:`segment ${ok}`,no:Object.values(seg).filter(x=>x!==ok).map(x=>`segment ${x}`),fig:{w:170,h:150,els},
     alt:`a circle with centre O; segment O${L[0]} goes from the centre to the circle; segment ${L[1]}${L[2]} goes from the circle through O to the other side; segment ${L[3]}${L[4]} joins two points of the circle without passing through O`}}],
 C:[r=>{const r1=ri(r,2,6)/2,r2=r1+ri(r,2,6)/2,els=[['circle',90,90,40],['circle',90,90,80],['dot',90,90,{r:2}],['line',90,90,130,90,{w:1.1}],['line',90,90,90,10,{w:1.1}],['text',110,85,g56_cm(r1),{size:9,anchor:'middle'}],['text',94,40,g56_cm(r2),{size:9}]];
    return{q:'Two circles were drawn with compasses from the same centre. Their radii are labelled. What is the diameter of each circle? How much longer is the diameter of the big circle?',a:`Small: ${g56_cm(2*r1)}; big: ${g56_cm(2*r2)}; the big diameter is ${g56_cm(2*r2-2*r1)} longer.`,fig:{w:180,h:180,els},alt:`two circles with the same centre; the small one has radius ${g56_cm(r1)}, the big one radius ${g56_cm(r2)}`}},
  r=>{const d=ri(r,2,9)/(r()<.3?2:1),u=26,els=[...g56_ruler(10,80,10,u)],x0=18,x1=18+d*u,hx=(x0+x1)/2;els.push(['line',x0,80,hx,18,{w:1.6}],['line',x1,80,hx,18,{w:1.6}],['circle',hx,14,4,{fill:'#888'}],['poly',[[x1-3,72],[x1+3,72],[x1,80]],{fill:'#888'}],['text',x0-2,74,'point',{size:8,anchor:'end'}],['text',x1+5,70,'pencil',{size:8}]);
    return{q:'The compasses are opened on a ruler as shown (in cm). The point stays at the centre. What will be the radius and the diameter of the circle drawn?',a:`Radius ${g56_cm(d)}, diameter ${g56_cm(2*d)}`,fig:{w:296,h:112,els},alt:`a pair of compasses on a centimetre ruler: the point is at 0 and the pencil tip is at ${g56_n(d)}`}}],
 E:[r=>{const D=ri(r,4,10),right=r()<.5,open=right?D/2:D,u=24,who=pick(r,['Rina','Carlo','Elsa']),els=[...g56_ruler(10,80,10,u)],x0=18,x1=18+open*u,hx=(x0+x1)/2;els.push(['line',x0,80,hx,18,{w:1.6}],['line',x1,80,hx,18,{w:1.6}],['circle',hx,14,4,{fill:'#888'}]);
    return{q:`${who} wants to draw a circle with a diameter of ${D} cm. ${who} set the compasses as shown on the ruler. Is this correct? Explain.`,a:right?`Yes. The opening is ${g56_cm(open)}, which is the radius; the diameter will be 2 × ${g56_n(open)} = ${D} cm.`:`No. The opening of ${D} cm is the radius, so the diameter would be ${2*D} cm. The compasses should be opened to ${D} ÷ 2 = ${g56_cm(D/2)}.`,
     fig:{w:272,h:112,els},alt:`a pair of compasses on a centimetre ruler opened from 0 to ${g56_n(open)}`}},
  r=>{const n=pick(r,[2,3,4]),rr=ri(r,2,8)/(r()<.4?2:1),L=2*n*rr,R=Math.min(30,180/(2*n)),els=[['rect',10,10,2*n*R,2*R,{w:1.4}]];for(let i=0;i<n;i++)els.push(['circle',g56_r(10+R+2*i*R),10+R,g56_r(R),{fill:'#eee'}]);els.push(['text',g56_r(10+n*R),g56_r(2*R+24),`${g56_n(L)} cm`,{size:9,anchor:'middle'}]);
    return{q:`${n} equal circles fit exactly in a row inside a rectangle ${g56_n(L)} cm long, touching each other and the sides. What is the radius of each circle? How wide is the rectangle?`,a:`Each diameter is ${g56_n(L)} ÷ ${n} = ${g56_cm(2*rr)}, so the radius is ${g56_cm(rr)}. The rectangle is ${g56_cm(2*rr)} wide (one diameter).`,
     fig:{w:g56_r(20+2*n*R),h:g56_r(2*R+30),els},alt:`${n} equal circles in a row inside a rectangle ${g56_n(L)} cm long, touching each other and all sides`}}]
});

/* ====================== m6-3-290 circumference ====================== */
const g56_c1=d=>(Math.round(314*d/10)/10).toFixed(1);
FIGSK('m6-3-290',{
 F:[r=>{const C=ri(r,15,40),xs=118,xe=g56_r(118+C/5*30),els=[['circle',60,52,34,{w:1}],['circle',60,52,36.5,{w:2.4,color:'#888'}],['text',60,56,'lid',{size:9,anchor:'middle'}],...g56_ruler(110,60,8,30,5),['text',372,80,'cm',{size:8}],
      ['line',xs,54,xe,54,{w:2.6,color:'#888'}],['line',xe,46,xe,60,{w:1}],['text',xe,40,'end of string',{size:8,anchor:'middle'}]];
    return{q:'Ana wrapped a string once around a round lid, then laid the string straight along a ruler marked in cm. What did she measure, and how long is it?',a:`The circumference of the lid: ${C} cm`,fig:{w:384,h:96,els},alt:`a round lid with a string wrapped once around it, and the same string laid straight along a ruler from 0 to ${C} cm`}},
  r=>{const d=ri(r,3,15),c=Math.round(3.14*d);const no=[`about ${d} cm`,`about ${2*d} cm`,`about ${c*2} cm`].filter(x=>x!==`about ${c} cm`);
    return{q:'The circumference of a circle is a little more than 3 times its diameter. Which is the best estimate of the circumference of this circle?',ok:`about ${c} cm`,no,fig:{w:140,h:124,els:[['circle',70,62,50],['dot',70,62,{r:2}],['line',20,62,120,62,{w:1.2}],['text',70,57,`${d} cm`,{size:9,anchor:'middle'}]]},alt:`a circle with a diameter of ${d} cm`}}],
 C:[r=>{const d=ri(r,3,40);
    return{q:'Find the circumference of this circle. Use π ≈ 3.14 and round to the nearest tenth.',a:`C = π × d ≈ 3.14 × ${d} = ${g56_c1(d)} cm`,fig:{w:140,h:124,els:[['circle',70,62,50],['dot',70,62,{r:2}],['line',20,62,120,62,{w:1.2}],['text',70,57,`d = ${d} cm`,{size:9,anchor:'middle'}]]},alt:`a circle with a diameter of ${d} cm`}},
  r=>{const rr=ri(r,2,25);
    return{q:'Find the circumference of this circle. Use π ≈ 3.14 and round to the nearest tenth.',a:`C = 2 × π × r ≈ 2 × 3.14 × ${rr} = ${g56_c1(2*rr)} cm`,fig:{w:140,h:124,els:[['circle',70,62,50],['dot',70,62,{r:2}],['line',70,62,120,62,{w:1.2}],['text',95,57,`r = ${rr} cm`,{size:9,anchor:'middle'}]]},alt:`a circle with a radius of ${rr} cm`}},
  r=>{const d=ri(r,5,30),C=Math.round(31.4*d+ri(r,-3,3))/10,rat=(Math.round(C/d*100)/100).toFixed(2),obj=pick(r,['plate','lid','coin bank','clock']);
    return{q:`A learner measured a round ${obj}: diameter ${d} cm and circumference ${C} cm (by wrapping a string). Divide the circumference by the diameter and round to the nearest hundredth. How does it compare with 3.14?`,a:`${C} ÷ ${d} ≈ ${rat}. ${rat==='3.14'?'This is the same as 3.14 to the nearest hundredth.':'This is close to 3.14; measurements with string are never exact.'}`,fig:{w:140,h:124,els:[['circle',70,62,50],['circle',70,62,52.5,{w:2,color:'#888',dash:1}],['line',20,62,120,62,{w:1.2}],['text',70,57,`${d} cm`,{size:9,anchor:'middle'}]]},alt:`a round ${obj} with its diameter (${d} cm) drawn and a string wrapped around it (${C} cm)`}}],
 E:[r=>{const d=pick(r,[50,60,70,40,30,64]),N=ri(r,5,40),C=314*d/100,dist=Math.round(C*N*100)/100,R=g56_r;
    return{q:`A bicycle wheel has a diameter of ${d} cm. How far does the bicycle move when the wheel turns ${N} full times? Use π ≈ 3.14 and give the answer in metres.`,a:`One turn = circumference = 3.14 × ${d} = ${g56_n(C)} cm; ${N} turns = ${g56_n(dist)} cm = ${g56_n(dist/100)} m`,
     fig:{w:260,h:100,els:[['circle',50,50,36],['dot',50,50,{r:2}],['line',14,50,86,50,{w:1}],['text',50,45,`${d} cm`,{size:9,anchor:'middle'}],['line',10,88,250,88,{w:1}],['line',60,94,240,94,{w:1,arrow:'end'}],['text',150,82,`${N} turns`,{size:9,anchor:'middle'}]]},alt:`a wheel with a diameter of ${d} cm on the ground, with an arrow showing it rolling forward ${N} turns`}},
  r=>{const rr=ri(r,3,20),who=pick(r,['Jun','Gina','Hector']),w=(Math.round(314*rr/10)/10).toFixed(1);
    return{q:`${who} found the circumference of this circle like this: 3.14 × ${rr} = ${w} cm. Find the mistake and give the correct circumference (nearest tenth).`,a:`${who} multiplied by the radius instead of the diameter. The diameter is 2 × ${rr} = ${2*rr} cm, so C ≈ 3.14 × ${2*rr} = ${g56_c1(2*rr)} cm.`,fig:{w:140,h:124,els:[['circle',70,62,50],['dot',70,62,{r:2}],['line',70,62,120,62,{w:1.2}],['text',95,57,`${rr} cm`,{size:9,anchor:'middle'}]]},alt:`a circle with a radius of ${rr} cm`}}]
});

/* ====================== m6-3-293 area of a circle ====================== */
function g56_strip(x,y,R,lab){const n=8,th=360/n,w=2*R*Math.sin(g56_rad(th/2)),hc=R*Math.cos(g56_rad(th/2)),yb=y+R,els=[],F=['#ddd','#fff'];
  for(let i=0;i<4;i++)els.push(['sector',g56_r(x+w/2+i*w),g56_r(yb),R,-th/2,th/2,{fill:F[0],w:.8}]);for(let j=0;j<4;j++)els.push(['sector',g56_r(x+(j+1)*w),g56_r(yb-hc),R,180-th/2,180+th/2,{fill:F[1],w:.8}]);
  return{els,w:4.5*w,top:yb-R,yb}}
function g56_cut(cx,cy,R){const els=[];for(let i=0;i<8;i++)els.push(['sector',cx,cy,R,i*45,(i+1)*45,{fill:i%2?'#fff':'#ddd',w:.8}]);return els}
const g56_a2=rr=>g56_n(3.14*rr*rr);
FIGSK('m6-3-293',{
 F:[r=>{const rr=ri(r,2,12),S=g56_strip(130,14,46),els=[...g56_cut(56,60,46),['line',56,60,102,60,{w:1.4}],['text',56,120,`r = ${rr} cm`,{size:9,anchor:'middle'}],...S.els,['line',g56_r(130+S.w+12),g56_r(S.yb),g56_r(130+S.w+12),g56_r(S.yb-46*Math.cos(g56_rad(22.5))),{w:1,arrow:'both'}],['text',g56_r(130+S.w+16),g56_r(S.yb-20),'height ?',{size:9}]];
    return{q:'A circle was cut into 8 equal pieces, which were placed tip-up and tip-down to make a strip that looks almost like a parallelogram. About how tall is the strip?',ok:`about ${rr} cm (the radius)`,no:[`about ${2*rr} cm (the diameter)`,`about ${g56_n(3.14*rr)} cm (half the circumference)`],fig:{w:g56_r(130+S.w+70),h:126,els},alt:`a circle of radius ${rr} cm cut into 8 equal pieces, and the same pieces arranged tip-up and tip-down in a row as a strip; the height of the strip is marked ?`}},
  r=>{const rr=ri(r,2,12),S=g56_strip(130,14,46),els=[...g56_cut(56,60,46),['line',56,60,102,60,{w:1.4}],['text',56,120,`r = ${rr} cm`,{size:9,anchor:'middle'}],...S.els,['line',130,g56_r(S.yb+10),g56_r(130+S.w),g56_r(S.yb+10),{w:1,arrow:'both'}],['text',g56_r(130+S.w/2),g56_r(S.yb+22),'length ?',{size:9,anchor:'middle'}]];
    return{q:'A circle was cut into 8 equal pieces and rearranged into a strip. Half of the curved edges are on the top and half on the bottom. About how long is the strip? Use π ≈ 3.14.',ok:`about ${g56_n(3.14*rr)} cm (half the circumference)`,no:[`about ${g56_n(6.28*rr)} cm (the whole circumference)`,`about ${rr} cm (the radius)`,`about ${2*rr} cm (the diameter)`],fig:{w:g56_r(130+S.w+20),h:132,els},alt:`a circle of radius ${rr} cm cut into 8 equal pieces, and the same pieces arranged tip-up and tip-down in a strip; the length of the strip is marked ?`}}],
 C:[r=>{const rr=ri(r,2,15);
    return{q:'Find the area of this circle. Use A = πr² with π ≈ 3.14.',a:`A ≈ 3.14 × ${rr} × ${rr} = ${g56_a2(rr)} cm²`,fig:{w:140,h:124,els:[['circle',70,62,50,{fill:'#eee'}],['dot',70,62,{r:2}],['line',70,62,120,62,{w:1.2}],['text',95,57,`${rr} cm`,{size:9,anchor:'middle'}]]},alt:`a circle with a radius of ${rr} cm`}},
  r=>{const d=ri(r,3,24),A=(Math.round(785*d*d/100)/10).toFixed(1);
    return{q:'Find the area of this circle. Use A = πr² with π ≈ 3.14, and round to the nearest tenth.',a:`r = ${d} ÷ 2 = ${g56_n(d/2)} cm; A ≈ 3.14 × ${g56_n(d/2)} × ${g56_n(d/2)} = ${A} cm²`,fig:{w:140,h:124,els:[['circle',70,62,50,{fill:'#eee'}],['dot',70,62,{r:2}],['line',20,62,120,62,{w:1.2}],['text',70,57,`${d} cm`,{size:9,anchor:'middle'}]]},alt:`a circle with a diameter of ${d} cm`}}],
 E:[r=>{const rr=ri(r,2,12),S=g56_strip(130,14,46),els=[...g56_cut(56,60,46),['line',56,60,102,60,{w:1.4}],['text',56,120,`r = ${rr} cm`,{size:9,anchor:'middle'}],...S.els];
    return{q:`Use the strip made from the circle’s pieces to explain why the area of a circle is π × r × r. Then find the area of this circle (π ≈ 3.14).`,a:`Rearranging does not change the area. With more and more pieces the strip becomes a rectangle about half the circumference long (π × r) and r tall, so A = π × r × r = πr². Here A ≈ 3.14 × ${rr} × ${rr} = ${g56_a2(rr)} cm².`,fig:{w:g56_r(130+S.w+20),h:126,els},alt:`a circle of radius ${rr} cm cut into 8 equal pieces, and the pieces rearranged tip-up and tip-down into a strip`}},
  r=>{const rr=ri(r,3,12),who=pick(r,['Lea','Marco','Tess']),e=pick(r,['d','c']),wrong=e==='d'?g56_n(3.14*2*rr*2*rr):g56_n(2*3.14*rr);
    return{q:`${who} found the area of this circle like this: ${e==='d'?`3.14 × ${2*rr} × ${2*rr}`:`2 × 3.14 × ${rr}`} = ${wrong} cm². Find the mistake and give the correct area (π ≈ 3.14).`,a:`${e==='d'?`${who} used the diameter (${2*rr} cm) instead of the radius (${rr} cm).`:`${who} found the circumference (2πr), not the area.`} Area = 3.14 × ${rr} × ${rr} = ${g56_a2(rr)} cm².`,fig:{w:140,h:124,els:[['circle',70,62,50,{fill:'#eee'}],['dot',70,62,{r:2}],['line',70,62,120,62,{w:1.2}],['text',95,57,`${rr} cm`,{size:9,anchor:'middle'}]]},alt:`a circle with a radius of ${rr} cm`}}]
});
