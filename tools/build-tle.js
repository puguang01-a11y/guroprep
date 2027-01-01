/* Builds dist/tle.js (TLE item banks, Grades 6–8) from src/tle/*.js and the competencies in dist/grade{N}-curriculum.js.
   Keys: 'grade-term-index' for "TLE: AFA / FCS / IA" (term 1 Agri-Fishery Arts, 2 Family and Consumer Science, 3 Industrial Arts)
   and 'grade-ict-term-index' for "TLE: ICT".
   Usage (repository root): node tools/build-tle.js */
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.join(__dirname,'..');
const rd=f=>{const s=fs.readFileSync(path.join(root,'dist',f),'utf8');return eval('('+s.slice(s.indexOf('=')+1).replace(/;\s*(window[\s\S]*)?$/,'')+')')};
const dir=path.join(root,'src/tle');
const files=fs.readdirSync(dir).filter(f=>/\.js$/.test(f)).sort();
const body=files.map(f=>'/* ---- '+f+' ---- */\n'+fs.readFileSync(path.join(dir,f),'utf8')).join('\n');
const sb={FAMINFO:{}};vm.createContext(sb);vm.runInContext('const M={},LX={};'+body+';this.__M=M;this.__LX=LX;',sb);
const M=sb.__M,LX=sb.__LX;let bad=0;const comps=[],BOW={};
const STR=['Agri-Fishery Arts','Family and Consumer Science','Industrial Arts'];
/* Lesson family per competency, so the opening, modelling and group work fit what is taught. */
const FAMOF=(g,t,i,ict)=>ict?'tle_ict':g===6?['tle_fish','tle_home','tle_make'][t-1]:g===7?['tle_agri','tle_hosp','tle_serv'][t-1]:
  t===1?(i<=15?'tle_fish':'tle_proc'):t===2?(i<=8?'tle_beauty':'tle_sew'):'tle_serv';
const FAMS=['tle_fish','tle_agri','tle_proc','tle_home','tle_hosp','tle_beauty','tle_sew','tle_make','tle_serv','tle_ict'];
/* Source labels that need fixing: one Filipino label in an English subject, and topic-only labels in Grade 8 ICT. */
const FIX={'6-ict-2-1':'Create presentation documents.',
 '8-ict-1-5':'Explain the basic concepts of software.','8-ict-1-6':'Describe system software and its functions.','8-ict-1-7':'Describe application software and its uses.',
 '8-ict-1-8':'Identify multimedia, graphics and web software and their uses.','8-ict-1-9':'Install and update software safely.',
 '8-ict-2-1':'Explain the basic concepts of graphic design.','8-ict-2-2':'Use basic graphic design tools.','8-ict-2-3':'Perform basic graphic production skills.',
 '8-ict-2-4':'Work with text and typography in graphic designs.','8-ict-2-5':'Import and edit images.','8-ict-2-6':'Apply filters and effects to graphics.',
 '8-ict-2-7':'Use advanced graphic elements.','8-ict-2-8':'Plan and prepare a final graphic project.','8-ict-2-9':'Produce a final graphic project.',
 '8-ict-2-10':'Present, reflect on and critique graphic projects.',
 '8-ict-3-1':'Explain the basic concepts of video editing.','8-ict-3-2':'Explore the video editing interface.','8-ict-3-3':'Perform basic editing: cutting and trimming.',
 '8-ict-3-4':'Add transitions and effects to videos.','8-ict-3-5':'Refine edits with precise cutting and trimming techniques.','8-ict-3-6':'Add and adjust audio in videos.',
 '8-ict-3-7':'Apply advanced video editing techniques.','8-ict-3-8':'Create a storyboard and plan a video.','8-ict-3-9':'Edit a final video project.',
 '8-ict-3-10':'Export and share videos responsibly.'};
const clean=l=>l.replace(/\s+/g,' ').replace(/RA\. /g,'RA ').replace(/Republic Act No (\d)/,'Republic Act No. $1').replace(/^./,m=>m.toUpperCase()).trim().replace(/([^.])$/,'$1.');
for(const g of [6,7,8]){
  const C=rd(`grade${g}-curriculum.js`);BOW[g]={};
  for(const [sub,pre] of [['TLE: AFA / FCS / IA',''],['TLE: ICT','ict-']]){const U=C[sub];if(!U){console.error('missing',g,sub);bad++;continue}
    BOW[g][pre?'ict':'afa']=U.source;
    U.terms.forEach((T,ti)=>T.forEach((c,i)=>{const k=`${g}-${pre}${ti+1}-${i}`;if(!M[k]){console.error('TLE: no bank for',k,c.label.slice(0,60));bad++;return}
      for(const L of ['F','C','E'])if(!(M[k][L]||[]).length){console.error('empty level',k,L);bad++}
      if(M[k].F.length<8){console.error('Foundation needs 8 items',k);bad++}
      for(const L of ['F','C','E'])for(const it of M[k][L]||[])if(Array.isArray(it)?it.length!==5||it.some(x=>typeof x!=='string'||!x.trim()):typeof it!=='string'||!/\|./.test(it)){console.error('bad item',k,L,JSON.stringify(it).slice(0,80));bad++}
      const w=pre?'ICT':STR[ti],fam=FAMOF(g,ti+1,i,!!pre);
      const x=LX[k];if(!x||['act','dq','tip','hw'].some(f=>typeof x[f]!=='string'||x[f].trim().length<15)){console.error('TLE: lesson extras (act, dq, tip, hw) missing or too short for',k);bad++}
      comps.push({id:`tl${k}`,subj:'TLE',g,t:ti+1,w,title:FIX[k]||clean(c.label),sk:'je_bank',cfg:{key:'tle_'+k},fam})}));}
  for(const k in M)if(k.startsWith(g+'-')&&!comps.some(c=>c.cfg.key==='tle_'+k)){console.error('TLE: bank without competency',k);bad++}
  for(const k in LX)if(k.startsWith(g+'-')&&!M[k]){console.error('TLE: lesson extras without competency',k);bad++}}
for(const f of FAMS)if(!sb.FAMINFO[f]){console.error('missing family',f);bad++}
const MC=require('./mcq-check.js').mcqCheck(M,{name:'TLE'});for(const p of MC.problems){console.error(p);bad++}
if(bad)process.exit(1);
/* items and lesson extras go to dist/banks/tle-{grade}.js (see dist/bank-loader.js) */
const EX={};for(const k in LX)EX['tl'+k]=LX[k];
const stubs=require('./bank-split.js').split('tle',{banks:M,extras:EX,gradeOf:k=>+k.split('-')[0],gradeOfExtra:k=>+k.slice(2).split('-')[0],store:'JEB',pre:'tle_'});
const out='/* GENERATED by tools/build-tle.js from src/tle/ and dist/grade{N}-curriculum.js. Edit the sources, then rebuild. */\n'+
 '{\n'+fs.readFileSync(path.join(dir,'families.js'),'utf8')+'\n'+stubs+'}\n'+
 'const TLE_COMPS='+JSON.stringify(comps)+';\nconst BOW_TLE='+JSON.stringify(BOW)+';\n';
fs.writeFileSync(path.join(root,'dist/tle.js'),out);
const by={};comps.forEach(c=>{by[c.g]=(by[c.g]||0)+1});
const items=Object.values(M).reduce((n,b)=>n+b.F.length+b.C.length+b.E.length,0);
console.log(MC.summary);console.log('dist/tle.js:',Object.entries(by).map(([g,n])=>`Grade ${g} ${n}`).join(', '),'competencies,',items,'items,',out.length,'bytes');
