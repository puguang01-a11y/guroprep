/* EXAMPLES for writers (two competencies). Copy the style, not the content. */

/* small reusable helpers you may define at the top of YOUR file (names must be unique: prefix them with your group, e.g. g12_) */
const ex_reg=(cx,cy,R,n,rot)=>Array.from({length:n},(_,i)=>{const a=(rot+360*i/n-90)*Math.PI/180;return[+(cx+R*Math.cos(a)).toFixed(1),+(cy+R*Math.sin(a)).toFixed(1)]});

FIGSK('m1-1-0',{   /* Identify simple 2-dimensional shapes (triangle, rectangle, square) of different size and in different orientations */
 F:[r=>{const k=pick(r,['triangle','square','rectangle']),rot=ri(r,0,3)*30,R=ri(r,28,42);
    const pts=k==='triangle'?ex_reg(70,55,R,3,rot):k==='square'?ex_reg(70,55,R,4,45+rot):[[30,35],[110,35],[110,75],[30,75]];
    return{q:'What is the name of this shape?',ok:k,no:['triangle','square','rectangle','circle'].filter(x=>x!==k).slice(0,3),
      fig:{w:140,h:105,els:[['poly',pts,{fill:'#ddd'}]]},alt:`a ${k}${rot&&k!=='rectangle'?' turned on its side':''}`}}],
 C:[r=>{const n=ri(r,2,4),m=ri(r,1,3),els=[];let x=12;const sh=shuf(r,[...Array(n).fill('t'),...Array(m).fill('s')]);
    sh.forEach((k,i)=>{const R=ri(r,14,20),cx=x+R,cy=40;els.push(['poly',k==='t'?ex_reg(cx,cy,R,3,ri(r,0,5)*20):ex_reg(cx,cy,R,4,45+ri(r,0,2)*20),{fill:'#eee'}]);x+=2*R+8});
    return{q:'How many triangles are there?',a:String(n),fig:{w:Math.max(120,x+4),h:80,els},alt:`a row of ${n} triangles and ${m} squares of different sizes, some turned`}}],
 E:[r=>{const w=ri(r,3,6),h=ri(r,1,2)===1?w:ri(r,2,4);const s=14,els=[['rect',20,15,w*s,h*s,{fill:'#ddd'}],['text',20+w*s/2,15+h*s+14,`${w} units`,{anchor:'middle',size:9}],['text',20+w*s+6,15+h*s/2+3,`${h} units`,{size:9}]];
    const sq=w===h;return{q:'Is this shape a square or a rectangle that is not a square? Explain.',a:sq?`Square: all four sides are ${w} units long.`:`A rectangle that is not a square: the sides are ${w} units and ${h} units, so they are not all equal.`,
      fig:{w:20+w*s+60,h:15+h*s+24,els},alt:`a four-sided shape with square corners, ${w} units long and ${h} units wide`}}]
});

FIGSK('m6-3-298',{   /* Construct a pie graph using appropriate tools */
 F:[r=>{const parts=shuf(r,[['Walk',ri(r,2,5)],['Jeepney',ri(r,2,5)],['Tricycle',ri(r,1,4)]]);const tot=parts.reduce((s,p)=>s+p[1],0);let a=0;const els=[],fills=['#ddd','#aaa','#fff'];
    parts.forEach((p,i)=>{const b=a+360*p[1]/tot;els.push(['sector',70,70,55,a,b,{fill:fills[i]}]);const m=(a+b)/2,tx=70+70*Math.sin(m*Math.PI/180),ty=70-70*Math.cos(m*Math.PI/180)+3;els.push(['text',tx,ty,p[0],{size:9,anchor:tx<70?'end':'start'}]);a=b});
    const big=parts.slice().sort((x,y)=>y[1]-x[1]);if(big[0][1]===big[1][1])big[0][1]++;
    return{q:'The pie graph shows how learners go to school. Which way do the most learners use?',ok:big[0][0],no:parts.map(p=>p[0]).filter(x=>x!==big[0][0]).concat(['Bicycle']),
      fig:{w:200,h:145,els},alt:'a pie graph: '+parts.map(p=>`${p[0]} ${Math.round(100*p[1]/tot)}%`).join(', ')}}],
 C:[r=>{const tot=pick(r,[20,40,60]),pc=pick(r,[25,50,10,20]),els=[['sector',60,60,50,0,pc*3.6,{fill:'#aaa'}],['sector',60,60,50,pc*3.6,360,{fill:'#eee'}],['text',125,50,`Rice: ${pc}%`,{size:9}],['text',125,66,`Other food: ${100-pc}%`,{size:9}]];
    return{q:`${tot} learners were asked about their favorite lunch. How many chose rice meals?`,a:`${pc}% of ${tot} = ${tot*pc/100}`,fig:{w:210,h:120,els},alt:`a pie graph: Rice ${pc}%, Other food ${100-pc}%`}}],
 E:[r=>{const a=pick(r,[90,180,120]),b=pick(r,[60,90]),c=360-a-b;return{q:`A pie graph has three parts with central angles ${a}°, ${b}° and ${c}°. What percent of the whole is the smallest part?`,a:`${Math.min(a,b,c)}° ÷ 360° × 100 = ${+(100*Math.min(a,b,c)/360).toFixed(1)}%`,
    fig:{w:140,h:130,els:[['sector',65,65,55,0,a,{fill:'#ddd'}],['sector',65,65,55,a,a+b,{fill:'#aaa'}],['sector',65,65,55,a+b,360,{fill:'#fff'}]]},alt:`a circle cut into three sectors of ${a}°, ${b}° and ${c}°`}}]
});
