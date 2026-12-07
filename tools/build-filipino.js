/* Builds dist/filipino-g2.js (Grade 2 Filipino, MATATAG) from src/filipino/*.js and the competencies
   in dist/grade2-curriculum.js.  Usage (repository root): node tools/build-filipino.js */
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.join(__dirname,'..');
const cur=fs.readFileSync(path.join(root,'dist/grade2-curriculum.js'),'utf8');
const C=eval('('+cur.slice(cur.indexOf('=')+1).replace(/;\s*(window[\s\S]*)?$/,'')+')');
const FIL=C.Filipino;
/* competency (term-index) -> bank key, [reading text, focus tag], or {k: task kind} */
const R=(text,tag)=>[text,tag],K=k=>({k});
const MAP={
 1:['alpabeto','tugma','pantig','patkat','dipklas','bigkas','kayarian1','sight','dipklas','hfw','hfw1','nilalaman','nilalaman_gamit','pangngalan1','panghalip1','panguri','pandiwa','pantukoy',K('fil_kabit'),'pangungusap','uri1','bantas1','bati1','pananda1',
   R('n1','elem'),R('n1','damdamin'),R('n2','katangian'),R('n2','sulsol'),R('n1','sunod'),R('n2','sanhi'),R('n1','wakas'),
   R('i1','detalye'),R('i2','sulsol'),R('i1','lahad'),R('i1','paksa'),R('i2','awtor'),R('i1','huwaran'),
   K('fil_sal_pamilya'),K('fil_sal_paksa'),K('fil_reak_tauhan'),K('fil_reak_paksa')],
 2:['tugma','pantig','patkat','kayarian2','sight','dipklas','hfw','hfw2','nilalaman','nilalaman_gamit','pangngalan2','panghalip2','panguri','pandiwa','pantukoy',K('fil_kabit'),'pangungusap','uri2','bantas2','letra','bati2','pananda2',
   R('n3','elem'),R('n4','damdamin'),R('n3','katangian'),R('n4','sulsol'),R('n3','sunod'),R('n4','sanhi'),R('n3','wakas'),R('n4','ugnay'),
   R('i3','detalye'),R('i4','sulsol'),R('i3','lahad'),R('i4','paksa'),R('i3','awtor'),R('i4','huwaran'),R('i3','kongklusyon'),
   K('fil_usap'),K('fil_sal_komunidad'),K('fil_sal_paksa'),K('fil_reak_tauhan'),K('fil_reak_paksa')],
 3:['tugma','dipklas','kayarian2','sight','dipklas','hfw','hfw3','nilalaman','nilalaman_gamit','pangngalan3','panghalip3','panguri','pandiwa','pantukoy','kasalungat',K('fil_kabit'),'uri3','bantas3','simuno','letra','bati3','pananda2',
   R('n5','elem'),R('n6','damdamin'),R('n5','katangian'),R('n6','sulsol'),R('n5','sunod'),R('n6','sanhi'),R('n5','wakas'),R('n6','buod'),R('n5','ugnay'),R('n6','salaysay'),R('n5','mensahe'),
   R('i5','detalye'),R('i6','sulsol'),R('i5','lahad'),R('i6','paksa'),R('i5','awtor'),R('i5','huwaran'),R('i6','kongklusyon'),R('i6','mensahe'),
   K('fil_usap_akad'),K('fil_talata_sarili'),K('fil_talata_paksa'),K('fil_reak_paksa'),K('fil_huwaran'),K('fil_buod')]};
const dir=path.join(root,'src/filipino');
const files=fs.readdirSync(dir).filter(f=>/\.js$/.test(f)).sort();
const body=files.map(f=>'/* ---- '+f+' ---- */\n'+fs.readFileSync(path.join(dir,f),'utf8')).join('\n');
/* load the sources in a sandbox and check that every competency has content */
const sb={LESSONX:{},RUB:{},TK:{},TKRUB:{},FAMINFO:{},PASS:[],SK:{e_task:{pool:()=>[],g:()=>null,rubric:()=>null}},toItem:(r,e)=>e,pick:(r,a)=>a[0],W:x=>x};vm.createContext(sb);
vm.runInContext(body+';this.__={B,TX,XB,XT,XK};',sb);
const {B,TX,XB,XT,XK}=sb.__;let bad=0;const err=(...a)=>{console.error(...a);bad++};
const STRAND=s=>String(s).replace(/Pag- aaral/,'Pag-aaral').replace(/\s*\([^)]*\)\s*$/,'');
const comps=[],extra={};
[1,2,3].forEach(t=>{const T=FIL.terms[t-1];if(T.length!==MAP[t].length)err('Term',t,'has',T.length,'competencies but the map has',MAP[t].length);
  T.forEach((c,i)=>{const mm=MAP[t][i];const id=`f2-${t}-${i}`;
    const title=c.label.replace(/Pag- aaral/g,'Pag-aaral').replace(/pag- iisa/g,'pag-iisa').replace(/pang- ugnay/g,'pang-ugnay').replace(/pagsusunod- sunod/g,'pagsusunod-sunod').replace(/Katinig- /g,'Katinig-').replace(/Patinig- /g,'Patinig-').replace(/\(\s+/g,'(').replace(/\(([a-i])\)\s*(?=\S)/g,'($1) ').replace(/\s+/g,' ').trim();
    const base={id,subj:'Filipino',g:2,t,w:STRAND(c.section),title};let x;
    if(typeof mm==='string'){const b=B[mm];if(!b){err('no bank',mm);return}
      for(const L of ['F','C','E'])if(!(b[L]||[]).length)err('empty level',mm,L);
      if((b.F||[]).length<8)err('Foundation bank too small',mm);
      comps.push(Object.assign(base,{sk:'fil_'+mm}));x=XB[mm]}
    else if(Array.isArray(mm)){const X=TX[mm[0]];if(!X){err('no text',mm[0]);return}
      if(mm[1]==='sunod'){if(!(X.events||[]).length)err('no events',mm[0])}
      else for(const L of ['F','C','E'])if(X.qs.filter(q=>q.t===mm[1]).length<2)err('fewer than 2 focus questions',mm[0],mm[1]);
      const want=/impormatibo/.test(c.label)?'impormatibo':'naratibo';if(X.type!==want)err('text type mismatch',id,mm[0]);
      comps.push(Object.assign(base,{sk:'fil_basa',cfg:{text:mm[0],tag:mm[1]}}));x=XT[mm[1]]}
    else{if(!(sb.TK[mm.k]||[]).length>=5)err('task cards missing',mm.k);if(!sb.RUB[sb.TKRUB[mm.k]])err('rubric missing',mm.k);
      comps.push(Object.assign(base,{sk:'e_task',cfg:{kind:mm.k},fam:'fil_sulat'}));x=XK[mm.k]}
    if(!x||x.length!==4||x.some(s=>!s))err('lesson extras missing',id,JSON.stringify(mm));else extra[id]={act:x[0],dq:x[1],tip:x[2],hw:x[3]}})});
for(const f of new Set(Object.values(B).map(b=>b.fam).concat(['fil_basa','fil_sulat'])))if(!sb.FAMINFO[f])err('family missing',f);
if(bad)process.exit(1);
const out='/* GENERATED by tools/build-filipino.js from src/filipino/ and dist/grade2-curriculum.js. Edit the sources, then rebuild. */\n'+
 '/* Grade 2 Filipino (MATATAG Curriculum, DepEd Three-Term Budget of Work). All texts and items are original GuroPrep content. */\n'+
 '{\n'+body+'\n}\n'+
 'const FIL_COMPS='+JSON.stringify(comps)+';\n'+
 'if(typeof LESSONX!==\'undefined\')Object.assign(LESSONX,'+JSON.stringify(extra)+');\n'+
 'const BOW_FIL='+JSON.stringify({2:FIL.source})+';\n';
fs.writeFileSync(path.join(root,'dist/filipino-g2.js'),out);
const n=k=>comps.filter(c=>k(c)).length;
console.log('dist/filipino-g2.js:',comps.length,'competencies (banks',n(c=>/^fil_(?!basa)/.test(c.sk))+', reading',n(c=>c.sk==='fil_basa')+', tasks',n(c=>c.sk==='e_task')+'),',Object.keys(B).length,'banks,',Object.values(B).reduce((s,b)=>s+b.F.length+b.C.length+b.E.length,0),'items,',Object.keys(TX).length,'texts,',Object.values(TX).reduce((s,x)=>s+x.qs.length,0),'questions,',out.length,'bytes');
