/* ===================== GPFIG: simple figures drawn by code =====================
   A figure is {w, h, els:[...]} in points (1 pt = 1/72 inch). Elements:
     ['line', x1,y1, x2,y2, o]        o.w line width, o.dash, o.arrow:'end'|'both', o.color
     ['poly', [[x,y],...], o]          closed polygon; o.fill (e.g. '#ccc'), o.open:true for a polyline
     ['rect', x,y, w,h, o]             o.fill
     ['circle', cx,cy, r, o]           o.fill
     ['sector', cx,cy, r, a0,a1, o]    pie slice; angles in degrees, clockwise from 12 o'clock; o.fill
     ['arc', cx,cy, r, a0,a1, o]       arc only (same angles)
     ['text', x,y, 'string', o]        o.size (default 10), o.anchor:'start'|'middle'|'end', o.bold; y is the baseline
     ['grid', x,y, cols,rows, cell, o] light square grid
     ['dot', x,y, o]                   o.r (default 2.2)
   Colours: black lines; fills are greys ('#eee' light … '#888' dark) so figures print well in black and white.
   Renderers: GPFIG.svg(fig, scale) for the screen, GPFIG.pdf(doc, fig, x, y, maxW) for jsPDF,
   GPFIG.png(fig, scale) (canvas, for Word), GPFIG.docx(fig, n) → {xml, rel, path, b64}. */
const GPFIG=(()=>{
  const rad=a=>(a-90)*Math.PI/180, pt=(cx,cy,r,a)=>[cx+r*Math.cos(rad(a)),cy+r*Math.sin(rad(a))];
  const arcPts=(cx,cy,r,a0,a1)=>{const n=Math.max(6,Math.ceil(Math.abs(a1-a0)/6)),o=[];for(let i=0;i<=n;i++)o.push(pt(cx,cy,r,a0+(a1-a0)*i/n));return o};
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const head=(x1,y1,x2,y2,s)=>{const a=Math.atan2(y2-y1,x2-x1),L=6*s,W=3*s;return[[x2,y2],[x2-L*Math.cos(a)+W*Math.sin(a),y2-L*Math.sin(a)-W*Math.cos(a)],[x2-L*Math.cos(a)-W*Math.sin(a),y2-L*Math.sin(a)+W*Math.cos(a)]]};
  /* turn every element into simple paths: {pts, closed, fill, w, dash, color} or text {t,...} */
  function flat(f){const out=[];
    for(const e of f.els||[]){const k=e[0];
      if(k==='line'){const [,x1,y1,x2,y2,o={}]=e;out.push({pts:[[x1,y1],[x2,y2]],o});if(o.arrow){out.push({pts:head(x1,y1,x2,y2,1),closed:1,o:{fill:o.color||'#000',w:.1}});if(o.arrow==='both')out.push({pts:head(x2,y2,x1,y1,1),closed:1,o:{fill:o.color||'#000',w:.1}})}}
      else if(k==='poly'){const [,p,o={}]=e;out.push({pts:p,closed:!o.open,o})}
      else if(k==='rect'){const [,x,y,w,h,o={}]=e;out.push({pts:[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],closed:1,o})}
      else if(k==='circle'){const [,cx,cy,r,o={}]=e;out.push({circle:[cx,cy,r],o})}
      else if(k==='sector'){const [,cx,cy,r,a0,a1,o={}]=e;out.push({pts:[[cx,cy],...arcPts(cx,cy,r,a0,a1)],closed:1,o})}
      else if(k==='arc'){const [,cx,cy,r,a0,a1,o={}]=e;out.push({pts:arcPts(cx,cy,r,a0,a1),o})}
      else if(k==='grid'){const [,x,y,c,rw,s,o={}]=e;const g=Object.assign({w:.4,color:'#999'},o);for(let i=0;i<=c;i++)out.push({pts:[[x+i*s,y],[x+i*s,y+rw*s]],o:g});for(let j=0;j<=rw;j++)out.push({pts:[[x,y+j*s],[x+c*s,y+j*s]],o:g})}
      else if(k==='dot'){const [,x,y,o={}]=e;out.push({circle:[x,y,o.r||2.2],o:Object.assign({fill:o.color||'#000'},o)})}
      else if(k==='text'){const [,x,y,t,o={}]=e;out.push({text:[x,y,String(t)],o})}}
    return out}
  /* real extent (lines, shapes and estimated text widths) so labels outside f.w × f.h are not cut off */
  function box(f){let x0=0,y0=0,x1=f.w,y1=f.h;const grow=(x,y)=>{if(x<x0)x0=x;if(y<y0)y0=y;if(x>x1)x1=x;if(y>y1)y1=y};
    for(const p of flat(f)){if(p.text){const [x,y,t]=p.text,o=p.o||{},sz=o.size||10,tw=String(t).length*sz*.56;const a=o.anchor==='middle'?tw/2:o.anchor==='end'?tw:0;grow(x-a-2,y-sz-1);grow(x-a+tw+2,y+3)}
      else if(p.circle){const [cx,cy,r]=p.circle;grow(cx-r-1,cy-r-1);grow(cx+r+1,cy+r+1)}else p.pts.forEach(q=>{grow(q[0]-1,q[1]-1);grow(q[0]+1,q[1]+1)})}
    return{x0,y0,w:x1-x0,h:y1-y0}}
  function size(f){const b=box(f);return{w:b.w,h:b.h}}
  function svg(f,s){s=s||1.4;const B=box(f),W=B.w*s,H=B.h*s,parts=[];
    for(const p of flat(f)){const o=p.o||{},st=`stroke="${o.color||'#000'}" stroke-width="${(o.w||1.1)*s}"${o.dash?` stroke-dasharray="${4*s} ${3*s}"`:''}`;
      if(p.text){const [x,y,t]=p.text;parts.push(`<text x="${x*s}" y="${y*s}" font-family="Arial,Helvetica,sans-serif" font-size="${(o.size||10)*s}" text-anchor="${o.anchor||'start'}"${o.bold?' font-weight="700"':''} fill="${o.color||'#000'}">${esc(t)}</text>`)}
      else if(p.circle){const [cx,cy,r]=p.circle;parts.push(`<circle cx="${cx*s}" cy="${cy*s}" r="${r*s}" fill="${o.fill||'none'}" ${st}/>`)}
      else{const d=p.pts.map((q,i)=>(i?'L':'M')+(q[0]*s).toFixed(1)+' '+(q[1]*s).toFixed(1)).join(' ')+(p.closed?' Z':'');parts.push(`<path d="${d}" fill="${p.closed&&o.fill?o.fill:'none'}" ${st} stroke-linejoin="round"/>`)}}
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="${B.x0*s} ${B.y0*s} ${W} ${H}" role="img" aria-label="${esc(f.alt||'figure')}">${parts.join('')}</svg>`}
  const gray=c=>{if(!c||c==='none')return null;const m=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(c);if(!m)return [0,0,0];let h=m[1];if(h.length===3)h=h.split('').map(x=>x+x).join('');return[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]};
  /* jsPDF: draws at (x,y), scaled down to maxW if wider; returns the height used */
  function pdf(doc,f,x,y,maxW){const B=box(f),s=Math.min(1,(maxW||B.w)/B.w);const X=v=>x+(v-B.x0)*s,Y=v=>y+(v-B.y0)*s;
    for(const p of flat(f)){const o=p.o||{};const sc=gray(o.color)||[0,0,0];doc.setDrawColor(sc[0],sc[1],sc[2]);doc.setLineWidth((o.w||1.1)*s);doc.setLineDashPattern(o.dash?[4*s,3*s]:[],0);
      const fc=gray(o.fill);if(fc)doc.setFillColor(fc[0],fc[1],fc[2]);
      if(p.text){const [tx,ty,t]=p.text;doc.setFontSize((o.size||10)*s);doc.setTextColor(sc[0],sc[1],sc[2]);if(typeof PF==='function')doc.setFont(PF(),o.bold?'bold':'normal');const str=typeof safe==='function'?safe(t):t;const tw=doc.getTextWidth(str);doc.text(str,X(tx)-(o.anchor==='middle'?tw/2:o.anchor==='end'?tw:0),Y(ty));doc.setTextColor(0,0,0)}
      else if(p.circle){const [cx,cy,r]=p.circle;doc.circle(X(cx),Y(cy),r*s,fc?'FD':'S')}
      else{const P=p.pts;const d=[];for(let i=1;i<P.length;i++)d.push([(P[i][0]-P[i-1][0])*s,(P[i][1]-P[i-1][1])*s]);doc.lines(d,X(P[0][0]),Y(P[0][1]),[1,1],p.closed&&fc?'FD':'S',!!p.closed)}}
    doc.setLineDashPattern([],0);doc.setDrawColor(0,0,0);doc.setLineWidth(1);return B.h*s}
  function png(f,s){s=s||3;const B=box(f),c=document.createElement('canvas');c.width=Math.ceil(B.w*s);c.height=Math.ceil(B.h*s);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.lineJoin='round';g.translate(-B.x0*s,-B.y0*s);
    for(const p of flat(f)){const o=p.o||{};g.strokeStyle=o.color||'#000';g.lineWidth=(o.w||1.1)*s;g.setLineDash(o.dash?[4*s,3*s]:[]);
      if(p.text){const [x,y,t]=p.text;g.font=`${o.bold?'bold ':''}${(o.size||10)*s}px Arial, Helvetica, sans-serif`;g.textAlign=o.anchor==='middle'?'center':o.anchor==='end'?'right':'left';g.fillStyle=o.color||'#000';g.fillText(t,x*s,y*s);continue}
      g.beginPath();if(p.circle){const [cx,cy,r]=p.circle;g.arc(cx*s,cy*s,r*s,0,2*Math.PI)}else{p.pts.forEach((q,i)=>i?g.lineTo(q[0]*s,q[1]*s):g.moveTo(q[0]*s,q[1]*s));if(p.closed)g.closePath()}
      if((p.closed||p.circle)&&o.fill&&o.fill!=='none'){g.fillStyle=o.fill;g.fill()}g.stroke()}
    return{data:c.toDataURL('image/png').split(',')[1],w:B.w,h:B.h}}
  /* Word: an inline picture paragraph; the caller adds rel to word/_rels/document.xml.rels and the file to the zip */
  function docx(f,n,maxW){const im=png(f,3),s=Math.min(1,(maxW||im.w)/im.w),cx=Math.round(im.w*s*12700),cy=Math.round(im.h*s*12700),id='rIdFig'+n;
    const xml=`<w:p><w:pPr><w:spacing w:before="60" w:after="60"/><w:ind w:left="360"/></w:pPr><w:r><w:drawing><wp:inline xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${1000+n}" name="Figure ${n}" descr="${esc(f.alt||'figure')}"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${1000+n}" name="fig${n}.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${id}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`;
    return{xml,rel:`<Relationship Id="${id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/fig${n}.png"/>`,path:`word/media/fig${n}.png`,b64:im.data}}
  /* add pictures to a JSZip made by a GuroPrep Word builder (document.xml.rels and [Content_Types].xml are rewritten) */
  async function addToZip(z,figs){if(!figs.length)return;const rp='word/_rels/document.xml.rels',ct='[Content_Types].xml';
    let rels=await z.file(rp).async('string'),types=await z.file(ct).async('string');
    rels=rels.replace('</Relationships>',figs.map(f=>f.rel).join('')+'</Relationships>');
    if(!/Extension="png"/.test(types))types=types.replace('<Default Extension="xml"','<Default Extension="png" ContentType="image/png"/><Default Extension="xml"');
    z.file(rp,rels);z.file(ct,types);figs.forEach(f=>z.file(f.path,f.b64,{base64:true}))}
  return{svg,pdf,png,docx,addToZip,flat,size}})();
if(typeof window!=='undefined')window.GPFIG=GPFIG;
