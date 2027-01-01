/* Builds dist/filipino.js from src/filipino/*.js: Grades 2–10 Filipino (competencies in dist/grade2-curriculum.js … dist/grade10-curriculum.js)
   and Grade 1 Language and Reading and Literacy, written in Filipino (competencies in dist/grade1-curriculum.js).  Usage (repository root): node tools/build-filipino.js */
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
const rdCur=f=>{const cur=fs.readFileSync(path.join(root,'dist',f),'utf8');return eval('('+cur.slice(cur.indexOf('=')+1).replace(/;\s*(window[\s\S]*)?$/,'')+')')};
const G1=rdCur('grade1-curriculum.js');
/* Grade 1: rules on the competency text -> bank key, [text, tag] or {k: task kind}.  a/b/i = the term's texts. */
const tail=l=>/school/i.test(l.split('—').pop())?'paaralan':/community/i.test(l.split('—').pop())?'komunidad':'pam';
const LANG=[[/^Talk about one’s personal/,l=>K('fil_g1_kar_'+tail(l))],[/Respond to teacher/,'g1panuto'],[/Ask and respond to questions/,'g1tanong'],[/Make requests/,'g1pakiusap'],[/Offer information/,'g1impo'],[/Communicate needs/,'g1kailangan'],[/Clarify information/,'g1linaw'],[/Seek help/,'g1tulong'],[/take turns/,'g1salitan'],
 [/simple and appropriate personal greetings/,'g1bati'],[/terms of address/,'g1tawag'],[/respond appropriately to greetings/,'g1tugon'],[/^Share confidently/,K('fil_g1_ibahagi')],[/^Express ideas using a variety of symbols/,l=>K('fil_g1_guhit_'+tail(l))],
 [/naming words/,'g1ngalan'],[/action words/,'g1kilos'],[/describing words/,'g1larawan'],[/high-frequency and content-specific/,l=>'g1sal'+tail(l)],[/compare and contrast/,'g1hambing'],[/cause and effect/,'g1sanhi'],[/time words/,'g1panahon'],[/group oral language/,K('fil_g1_sabayan')],
 [/^Notice the features/,'g1wika'],[/difference between statements/,'g1pahayag'],[/change of tones/,'g1tono'],[/spoken at home/,K('fil_g1_wika_bahay')],[/Share words and phrases/,K('fil_g1_salita_wika')],[/local names of streets/,K('fil_g1_pangalan_lugar')],[/local terms for food/,K('fil_g1_pagkain')],
 [/^View and listen to a range of texts for enjoyment/,R('a','aliw')],[/icons and symbols/,'g1simbolo'],[/View or listen to spoken texts/,R('b','detalye')],[/variety of purposes/,'g1layunin'],[/interesting or entertaining/,R('b','aliw')],[/Express personal preferences/,K('fil_g1_gusto')],[/^Give reason/,K('fil_g1_pili_aklat')],[/^Record and report/,K('fil_g1_ulat')],
 [/^Draw and discuss.*Note and describe main points/,R('b','elem')],[/^Draw and discuss.*Sequence/,R('b','sunod')],[/^Draw and discuss.*Infer/,R('a','damdamin')],[/^Draw and discuss.*Predict/,R('b','wakas')],[/^Draw and discuss.*Relate/,R('a','ugnay')],
 [/^Note and report main points/,R('a','pangunahin')],[/^Sequence up to/,R('a','sunod')],[/^Relate ideas or events/,R('b','ugnay')],[/^Use own words in retelling/,R('a','buod')]];
const READ=[[/^Chant rhymes/,K('fil_g1_tula')],[/^Segment/,'g1pantig'],[/^Identify rhyming/,'g1tugma'],[/^Say two or three words that rhyme/,'g1tugma2'],[/^Identify initial sounds/,'g1unatunog'],[/^Produce the sound/,'g1tunogletra'],[/^Identify the letters/,'g1letra'],[/^Isolate sounds/,'g1unahuli'],[/^Substitute/,'g1palit'],[/^Sound out/,'g1basasalita'],
 [/^Use vocabulary referring/,'g1talasalitaan'],[/words that label/,'g1uringalan'],[/words that describe/,'g1urilarawan'],[/^Read high-frequency/,'g1hfw'],[/^Read content-specific/,'g1nilalaman'],[/^Write words legibly/,K('fil_g1_sulat_salita')],[/environmental print/,'g1karatula'],[/parts of the book/,'g1aklat'],[/eye movement/,'g1mata'],[/^Read sentences with appropriate speed/,K('fil_g1_basa_pangungusap')],
 [/stories.*Note important details/,R('a','elem')],[/stories.*Sequence events/,R('b','sunod')],[/stories.*Infer/,R('a','damdamin')],[/stories.*Predict/,R('b','wakas')],[/stories.*Relate story/,R('a','ugnay')],[/stories.*cause and effect/,R('b','sanhi')],[/stories.*problem and solution in stories/,R('a','sulsol')],
 [/informational.*Note significant/,R('i','detalye')],[/informational.*problem and solution/,R('i','sulsol')],[/^Narrate one’s personal/,l=>K('fil_g1_kar_'+tail(l))],[/^Use own words in retelling/,K('fil_g1_muling_kuwento')],[/^Express ideas about/,l=>K('fil_g1_idea_'+tail(l))],[/^Respond creatively/,K('fil_g1_malikhain')]];
/* Grade 3 Filipino: rules on the competency text (t = term). Texts: ta/tb = narrative, tc/td = informational. */
const G3=rdCur('grade3-curriculum.js').Filipino;
const G3R=[[/sight words/,'g3sight'],[/Natutukoy (ang )?nang wasto ang mga salitang madalas gamitin/,'g3hfw'],[/^Nagagamit ang mga salita na high frequency tungkol sa/,'g3hfwbansa'],[/^Nagagamit ang mga salitang may tiyak na tuong pangnilalaman/,'g3nilalaman'],
 [/dinaglat/,'g3dinaglat'],[/pamatlig/,'g3pamatlig'],[/salitang naglalarawan · ngalan/,'g3panguri'],[/salitang naglalarawan · sa paraan/,'g3pangabay'],[/salitang kilos/,'g3pandiwa'],[/pang-ukol/,'g3pangatnig2'],[/pangatnig \/ pang-angkop$/,'g3pangatnig'],
 [/^Nababasa nang wasto ang mga natutuhang salita/,'g3basa'],[/^Naisusulat nang maayos/,'g3baybay'],[/salitang-ugat/,'g3ugat'],[/denotasyon/,'g3deno'],[/magkasingkahulugan/,'g3kasing'],[/simuno/,'g3simuno'],[/tambalang pangungusap$/,'g3tambalan'],[/^Natutukoy ang hugnayang/,'g3hugnayan'],
 [/^Natutukoy ang mga pananda.*pagpapaliwanag/,'g3pananda3'],[/^Natutukoy ang mga pananda/,'g3pananda'],[/^Nababasa nang may tatas/,K('fil_g3_tatas')],
 [/naratibo.*elemento/,R('a','elem')],[/naratibo.*damdamin/,R('b','damdamin')],[/naratibo.*katangian/,R('a','katangian')],[/naratibo.*suliranin at solusyon/,R('b','sulsol')],[/naratibo.*pagkakasunod-sunod/,R('a','sunod')],[/naratibo.*sanhi at bunga/,R('b','sanhi')],[/naratibo.*posibleng wakas/,R('a','wakas')],[/naratibo.*Nakabubuod/,R('b','buod')],[/naratibo.*sariling karanasan/,R('a','ugnay')],[/naratibo.*nagsasalaysay/,R('b','salaysay')],[/naratibo.*mensahe/,R('a','mensahe')],
 [/impormatibo.*mahahalagang detalye/,R('c','detalye')],[/impormatibo.*suliranin at solusyon/,R('d','sulsol')],[/impormatibo.*naglalahad/,R('c','lahad')],[/impormatibo.*mahahalagang impormasyon/,R('c','paksa')],[/impormatibo.*nais ipabatid/,R('d','awtor')],[/impormatibo.*huwaran/,R('c','huwaran')],[/impormatibo.*kongklusyon/,R('d','kongklusyon')],[/impormatibo.*mensahe/,R('d','mensahe')],
 [/^Nagagamit ang magagalang na pananalita/,K('fil_g3_usap')],[/sa pagbuo ng maikling talata$/,K('fil_g3_talata_salita')],[/naglalarawan ng karanasan.*sarili at bansa/,(l,t)=>K('fil_g3_lar_bansa'+(t>1?t:''))],[/naglalarawan ng karanasan.*tiyak na paksang/,(l,t)=>K('fil_g3_lar_paksa'+(t>1?t:''))],
 [/reaksiyon sa mga pangyayari/,K('fil_g3_reak_pangyayari')],[/reaksiyon sa mga suliranin/,K('fil_g3_reak_suliranin')],[/reaksiyon sa mga tema/,K('fil_g3_reak_tema')],[/reaksiyon sa paksa/,K('fil_g3_reak_paksa')],[/^Nakabubuod ng tekstong naratibo/,K('fil_g3_buod')],[/^Nakapagpapahayag ng idea batay sa huwaran/,K('fil_g3_huwaran')]];
/* Grades 4–6 Filipino: rules on the competency text (g = grade, t = term, sec = section). Texts: u{g}{t}n, u{g}{t}i. */
const TAY={41:'u4onoma',42:'u4ason',43:'u4simili',51:'u5meta',52:'u5ironiya',53:'u5hyper',61:'u6kasabihan',62:'u6salawikain',63:'u6idyoma'};
const UR=[[/^Nauunawaan ang tekstong naratibo/,R('n','unawa')],[/^Natutukoy ang tayutay|^Nasusuri ang kahulugan ng mga (kasabihan|salawikain|matalinghaga)/,(l,g,t)=>TAY[''+g+t]],[/^Naiuugnay ang (kaisipan|mga pangyayari)/,R('n','ugnay')],[/^Nauunawaan ang tekstong impormatibo/,R('i','impo')],
 [/^Nasusuri ang layon ng teksto/,(l,g)=>`u${g}layon`],[/denotasyon at konotasyong/,(l,g)=>`u${g}deno`],[/^Nagagamit ang angkop na diksiyon/,(l,g)=>`u${g}dik`],[/hugnayang pangungusap/,'u4hugnayan'],[/langkapang pangungusap/,'u5langkapan'],[/walang paksa/,'u6walangpaksa'],
 [/bahagi ng panalita/,(l,g,t)=>`u${g}p${t}`],[/pangkalahatang kayarian ng teksto/,(l,g)=>`u${g}kay`],[/^Nakabubuo ng tekstong may mga panandang/,(l,g,t)=>K(`fil_u_pan${g}${t}`)],[/iba’t ibang sitwasyon:/,(l,g)=>K(`fil_u_usap${g}`)],[/di-berbal/,(l,g)=>`u${g}dibe`],
 [/^Nagagamit ang angkop na wika/,(l,g,t)=>K(`fil_u_oka${g}${t}`)],[/transaksiyonal na teksto/,(l,g,t)=>K(`fil_u_lih${g}${t}`)],[/pormularyo/,(l,g,t)=>K(`fil_u_form${g}${t}`)],[/bahagi ng aklat/,'u4aklat'],[/pangkalahatang sanggunian/,'u5sanggunian'],[/silid-aklatan|card catalog/,'u6aklatan'],
 [/^Nagagamit ang mga angkop na elemento at simbolong kultural|^Nakabubuo ng tekstong biswal/,K('fil_u_bis43')],[/^Nakabubuo ng pahayag sa tekstong multimedia/,K('fil_u_mm53')],[/^Nagagamit ang disenyo ng tekstong multimedia|^Nakabubuo ng tekstong multimedia/,K('fil_u_mm63')],
 [/./,(l,g,t,sec)=>/Panonood/.test(sec)?{4:'u4biswal',5:'u5multi',6:'u6multi'}[g]:null]];
const dir=path.join(root,'src/filipino');
const files=fs.readdirSync(dir).filter(f=>/\.js$/.test(f)).sort();
const body=files.map(f=>'/* ---- '+f+' ---- */\n'+fs.readFileSync(path.join(dir,f),'utf8')).join('\n');
/* load the sources in a sandbox and check that every competency has content */
const sb={LESSONX:{},RUB:{},TK:{},TKRUB:{},FAMINFO:{},PASS:[],SK:{e_task:{pool:()=>[],g:()=>null,rubric:()=>null}},toItem:(r,e)=>e,pick:(r,a)=>a[0],W:x=>x};vm.createContext(sb);
vm.runInContext(body+';this.__={B,TX,XB,XT,XK};',sb);
const {B,TX,XB,XT,XK}=sb.__;let bad=0;const err=(...a)=>{console.error(...a);bad++};
const STRAND=s=>String(s).replace(/Pag- aaral/,'Pag-aaral').replace(/\s*\([^)]*\)\s*$/,'');
/* Grades 7–10 Filipino: one rule table per grade, [pattern on the label, target] in order */
const JV=/^Nasusuri ang mga tekstong biswal batay/,JB=/^Naibabahagi/,JKS=/^Naiisa-isa ang mahahalagang pangyayari sa kaligirang/,JPN=/^Nasusuri ang mga detalye ng teksto/;
const JR={7:{1:[[JKS,'jk71'],[JPN,'jp71'],[/^Nauunawaan ang tekstong ekspositori/,R('j71e','akad')],[/batay sa estruktura nito/,'js71'],[JV,'jv'],[/^Nakabubuo ng sanaysay/,K('fil_j_mm71')],[JB,K('fil_j_bahagi')]],
  2:[[JKS,'jk72'],[JPN,'jp72'],[/^Nauunawaan ang tekstong ekspositori/,R('j72e','akad')],[/tekstong pampahayagan \(balita\)/,'js72'],[JV,'jv'],[/^Nakabubuo ng sanaysay/,K('fil_j_mm72')],[JB,K('fil_j_bahagi')]],
  3:[[JKS,'jk73'],[JPN,'jp73'],[/tekstong biswal na makikita sa Ibong Adarna/,'jv7'],[/puppet shadow play/,K('fil_j_sul73')],[JB,K('fil_j_bahagi')]]},
 8:{1:[[JKS,'jk81'],[JPN,'jp81'],[/^Nauunawaan ang tekstong persweysib/,R('j81e','akad')],[/tekstong persweysib batay sa estruktura/,'js81'],[JV,'jv'],[/^Nakabubuo ng burador ng sanaysay/,K('fil_j_mm81')],[JB,K('fil_j_bahagi')]],
  2:[[JKS,'jk82'],[JPN,'jp82'],[/^Nauunawaan ang tekstong persweysib/,R('j82e','akad')],[/\(editoryal\)/,'js82'],[JV,'jv'],[/^Nakabubuo ng pinal na sanaysay/,K('fil_j_mm82')],[JB,K('fil_j_bahagi')]],
  3:[[JKS,'jk83'],[/kaugnay na impormasyon hinggil sa Obrang Maestra/,'jp83a'],[JPN,'jp83b'],[/tekstong biswal na makikita sa Florante/,'jv8'],[/spoken word poetry na nagtatampok/,K('fil_j_sul83')],[JB,K('fil_j_bahagi')]]},
 9:{1:[[JKS,'jk91'],[JPN,'jp91'],[/^Nauunawaan ang tekstong argumentatibo/,R('j91e','akad')],[/tekstong argumentatibo batay sa estruktura/,'js91'],[JV,'jv'],[/pabalat ng graphic novel hango/,K('fil_j_mm91')],[JB,K('fil_j_bahagi')]],
  2:[[JKS,'jk92'],[JPN,'jp92'],[/^Nasusuri ang mga katangian ng Korespondensiya/,'js92'],[JV,'jv'],[/^Nakabubuo ng isang korespondensiya/,K('fil_j_sul92')],[JB,K('fil_j_bahagi')]],
  3:[[JKS,'jk93'],[JPN,'jp93'],[/tekstong biswal na makikita sa Noli/,'jv9'],[/^Nakabubuo ng video trailer/,K('fil_j_mm93')],[JB,K('fil_j_bahagi')]]},
 10:{1:[[JKS,'jk101'],[JPN,'jp101'],[/tekstong biswal na makikita sa El Fili/,'jv10'],[/^Nakabubuo ng documentary/,K('fil_j_mm101')],[JB,K('fil_j_bahagi')]],
  2:[[JKS,'jk102'],[JPN,'jp102'],[/^Nauunawaan ang mahahalagang impormasyon sa isang pananaliksik/,'js102'],[JV,'jv'],[/^Nakabubuo ng biswal na representasyon/,K('fil_j_mm102')],[JB,K('fil_j_bahagi')]],
  3:[[/kritikal na pagtingin sa isang komunidad/,'js103'],[/^Nasusuri ang isang abstrak/,R('j103e','akad')],[/^Nakabubuo ng panukalang pananaliksik/,K('fil_j_sul103')],[JV,'jv'],[/konseptuwal na balangkas na nagpapakita/,K('fil_j_mm103a')],[/^Nakabubuo ng isang poster presentation/,K('fil_j_mm103b')],[JB,K('fil_j_bahagi')]]}};
const BOWF={};const comps=[],extra={},used={bank:new Set(),text:new Set(),kind:new Set()};
function add(base,mm,label,basaSk,taskFam){const id=base.id;let x;
  if(typeof mm==='string'){const b=B[mm];if(!b){err('no bank',mm,id);return}used.bank.add(mm);
    for(const L of ['F','C','E'])if(!(b[L]||[]).length)err('empty level',mm,L);
    if((b.F||[]).length<8)err('Foundation bank too small',mm);
    comps.push(Object.assign(base,{sk:'fil_'+mm}));x=XB[mm]}
  else if(Array.isArray(mm)){const X=TX[mm[0]];if(!X){err('no text',mm[0],id);return}used.text.add(mm[0]);
    if(mm[1]==='sunod'&&!(X.events||[]).length)err('no events',mm[0]);
    if(X.qs.filter(q=>q.t===mm[1]).length<2)err('fewer than 2 focus questions',id,mm[0],mm[1]);
    const want=/impormatibo|informational/.test(label)?'impormatibo':'naratibo';if(X.type!==want)err('text type mismatch',id,mm[0]);
    comps.push(Object.assign(base,{sk:basaSk,cfg:{text:mm[0],tag:mm[1]}}));x=XT[mm[1]]}
  else{used.kind.add(mm.k);if((sb.TK[mm.k]||[]).length<5)err('task cards missing',mm.k,id);if(!sb.RUB[sb.TKRUB[mm.k]])err('rubric missing',mm.k);
    comps.push(Object.assign(base,{sk:'e_task',cfg:{kind:mm.k},fam:/^fil_[uj]_(bis|mm)/.test(mm.k)?'fil_biswal':/^fil_j_bah/.test(mm.k)?'fil_bahagi':taskFam}));x=XK[mm.k]}
  if(!x||x.length!==4||x.some(s=>!s))err('lesson extras missing',id,JSON.stringify(mm));else extra[id]={act:x[0],dq:x[1],tip:x[2],hw:x[3]}}
const tidy=s=>s.replace(/Pag- aaral/g,'Pag-aaral').replace(/pag- iisa/g,'pag-iisa').replace(/pang- ugnay/g,'pang-ugnay').replace(/pagsusunod- sunod/g,'pagsusunod-sunod').replace(/Katinig- /g,'Katinig-').replace(/Patinig- /g,'Patinig-').replace(/\(\s+/g,'(').replace(/\(([a-i])\)\s*(?=\S)/g,'($1) ').replace(/\s+/g,' ').trim();
/* Grade 1 (the order below is the order in the competency list of Classroom tools) */
[['Language','l1',LANG,'k','fil_kinig'],['Reading and Literacy','r1',READ,'r','fil_basa1']].forEach(([subj,pre,RULES,tp,sk])=>{
  [1,2,3].forEach(t=>G1[subj].terms[t-1].forEach((c,i)=>{const rule=RULES.find(r=>r[0].test(c.label));if(!rule){err('Grade 1: no rule for',subj,t,i,c.label);return}
    let mm=typeof rule[1]==='function'?rule[1](c.label):rule[1];if(Array.isArray(mm))mm=[tp+t+mm[0],mm[1]];
    add({id:`${pre}-${t}-${i}`,subj,g:1,t,w:String(c.section).replace(/\s*\([^)]*\)\s*$/,''),title:tidy(c.label).replace(/three \(3\) key events/,'three (3) key events').replace(/up to key three/,'up to three'),fil:1},mm,c.label,sk,'g1_gawa')}))});
/* Grade 3 Filipino */
[1,2,3].forEach(t=>G3.terms[t-1].forEach((c,i)=>{const label=tidy(c.label);const rule=G3R.find(r=>r[0].test(label));if(!rule){err('Grade 3: no rule for',t,i,label);return}
  let mm=typeof rule[1]==='function'?rule[1](label,t):rule[1];if(Array.isArray(mm))mm=['t'+mm[0]+t,mm[1]];
  if(Array.isArray(mm)&&mm[1]==='sunod'){const n=(TX[mm[0]].events||[]).length,want={1:[5,6],2:[6,6],3:[6,7]}[t];if(n<want[0]||n>want[1])err('Grade 3 Term',t,'needs',want.join('–'),'events but',mm[0],'has',n)}
  add({id:`f3-${t}-${i}`,subj:'Filipino',g:3,t,w:STRAND(c.section),title:label.replace(/Natutukoy ang nang wasto/,'Natutukoy nang wasto').replace(/\(b\) konotasyon/,'/ (b) konotasyon').replace(/sa bansa —/,'sa bansa) —').replace(/balita,ulat/,'balita, ulat').replace(/paglalarawan \(b\) pagsusunod/,'paglalarawan / (b) pagsusunod')},mm,c.label,'fil_basa','fil_sulat')}));
/* Grades 4–6 Filipino */
[4,5,6].forEach(g=>{const U=rdCur('grade'+g+'-curriculum.js').Filipino;BOWF[g]=U.source;
  [1,2,3].forEach(t=>U.terms[t-1].forEach((c,i)=>{const label=tidy(c.label).replace(/Napagsusunod- sunod/,'Napagsusunod-sunod').replace(/\(\(eksposisyon/,'(eksposisyon').replace(/paumanihin/,'paumanhin').replace(/Survery/,'Survey').replace(/pag-iisa-paglalarawan/,'pag-iisa-isa-paglalarawan');
    const rule=UR.find(r=>r[0].test(label));let mm=rule&&(typeof rule[1]==='function'?rule[1](label,g,t,String(c.section)):rule[1]);if(!mm){err('Grades 4–6: no rule for',g,t,i,label.slice(0,70));return}
    if(Array.isArray(mm))mm=['u'+g+t+mm[0],mm[1]];
    if(Array.isArray(mm)&&mm[1]==='unawa'&&t===1){const n=(TX[mm[0]].events||[]).length;if(n<g+2)err('Grade',g,'Term 1 needs at least',g+2,'events but',mm[0],'has',n)}
    add({id:`f${g}-${t}-${i}`,subj:'Filipino',g,t,w:String(c.section).replace(/\s*\([^)]*\)?\s*$/,'').replace(/Pakikinigat/,'Pakikinig at').replace(/Panonoodat/,'Panonood at'),title:label},mm,/naratibo/.test(label.split('·')[0])?'naratibo':/impormatibo/.test(label.split('·')[0])?'impormatibo':'naratibo','fil_basa','fil_sulat')}))});
/* Grades 7–10 Filipino */
[7,8,9,10].forEach(g=>{const U=rdCur('grade'+g+'-curriculum.js').Filipino;BOWF[g]=U.source;
  [1,2,3].forEach(t=>{const hit=new Set();U.terms[t-1].forEach((c,i)=>{const full=tidy(c.label).replace(/larawang- diwa/g,'larawang-diwa').replace(/,\s*$/,'.');
    /* very long labels: keep the competency and its content list; the lettered sub-competencies stay in the linked Budget of Work */
    const [head,...rest]=full.split(' · ');const items=rest.join(' · ').split(' / ').filter(x=>x&&!/^\([a-z]\)/.test(x));
    const cut=x=>x.replace(/\s*\((katulad|gaya) ng [^()]*(\([^()]*\)[^()]*)*\)/g,'').trim(),join=(h,a)=>h+' · '+a.map(x=>x.replace(/\.$/,'')).join(' / ');
    const label=full.length<=420?full:(h=>!items.length?h:join(h,items).length<=420?join(h,items):join(h,items.map(cut)).length<=420?join(h,items.map(cut)):h)(head.replace(/:\s*$/,'.'));
    const rule=JR[g][t].find(r=>r[0].test(label));
    if(!rule){err('Grades 7–10: no rule for',g,t,i,label.slice(0,70));return}hit.add(rule);
    add({id:`f${g}-${t}-${i}`,subj:'Filipino',g,t,w:String(c.section).replace(/\s*\([^)]*\)?\s*$/,'').replace(/Tekstong nasusulat/,'Tekstong Nasusulat'),title:label},rule[1],'impormatibo','fil_basa','fil_sulat')});
    JR[g][t].forEach(r=>{if(!hit.has(r))err('Grades 7–10: rule never used',g,t,String(r[0]))})})});
/* Araling Panlipunan, Grades 4–10 (written in Filipino): one bank per competency, key a{grade}{term}_{index} */
const BOWAP={};
[4,5,6,7,8,9,10].forEach(g=>{if(!B['a'+g+'1_0'])return;const U=rdCur('grade'+g+'-curriculum.js')['Araling Panlipunan'];BOWAP[g]=U.source;
  [1,2,3].forEach(t=>U.terms[t-1].forEach((c,i)=>{const key='a'+g+t+'_'+i;
    const label=tidy(c.label).replace(/pag-usbing/,'pag-usbong').replace(/matatapos ang Ikalawang/,'matapos ang Ikalawang').replace(/patakrang/,'patakarang').replace(/pang- ekonomiyang/,'pang-ekonomiyang').replace(/Timog- Silangang/g,'Timog-Silangang').replace(/iba’t-ibang/g,'iba’t ibang').replace(/kontemporanyong/,'kontemporaneong').replace(/ganap ng kalayaan/,'ganap na kalayaan');
    add({id:`ap${g}-${t}-${i}`,subj:'Araling Panlipunan',g,t,w:String(c.section),title:label,fil:1},key,'','fil_basa','fil_sulat')}))});
/* GMRC, Grades 1–6 (written in Filipino): one bank per competency, key g{grade}{term}_{index} */
const BOWGM={};
[1,2,3,4,5,6].forEach(g=>{if(!B['g'+g+'1_0'])return;const U=rdCur('grade'+g+'-curriculum.js').GMRC;BOWGM[g]=U.source;
  [1,2,3].forEach(t=>U.terms[t-1].forEach((c,i)=>{const full=tidy(c.label).replace(/pamamamagitan/,'pamamagitan').replace(/mapagpasalamat pamamagitan/,'mapagpasalamat sa pamamagitan').replace(/pagkikilahok/,'pakikilahok').replace(/mapakibangan/,'mapakinabangan').replace(/natatangap/,'natatanggap').replace(/mga mga/,'mga').replace(/sitwasiyon/,'situwasyon').replace(/pag- /g,'pag-').replace(/pakikipag- ugnayan/g,'pakikipag-ugnayan').replace(/kapuwa- bata/g,'kapuwa-bata').replace(/pook- dalanginan/g,'pook-dalanginan').replace(/batas- pangkapaligiran/,'batas-pangkapaligiran').replace(/pananampalataya,pagbabahagi/,'pananampalataya, pagbabahagi').replace(/pakikiisa mga/,'pakikiisa sa mga');
    const head=full.split(' · ')[0];const title=full.length<=420?full:head;
    add({id:`gm${g}-${t}-${i}`,subj:'GMRC',g,t,w:String(c.section),title,fil:1},'g'+g+t+'_'+i,'','fil_basa','fil_sulat')}))});
/* Values Education, Grades 7–10 (written in Filipino): one bank per competency, key v{grade}{term}_{index} */
const BOWVE={};
[7,8,9,10].forEach(g=>{if(!B['v'+g+'1_0'])return;const U=rdCur('grade'+g+'-curriculum.js')['Values Education'];BOWVE[g]=U.source;
  [1,2,3].forEach(t=>U.terms[t-1].forEach((c,i)=>{const full=tidy(c.label).replace(/pagsasa- alang-alang/g,'pagsasaalang-alang').replace(/pakika(?:pa)?g- ugnayan/g,'pakikipag-ugnayan').replace(/([A-Za-zñ])- ([a-zñ])/g,'$1-$2');
    const head=full.split(' · ')[0];const title=full.length<=420?full:head;
    add({id:`ve${g}-${t}-${i}`,subj:'Values Education',g,t,w:String(c.section),title,fil:1},'v'+g+t+'_'+i,'','fil_basa','fil_sulat')}))});
/* Makabansa, Grades 1–3 (written in Filipino): one bank per competency, key m{grade}{term}_{index} */
const BOWMK={};
[1,2,3].forEach(g=>{if(!B['m'+g+'1_0'])return;const U=rdCur('grade'+g+'-curriculum.js').Makabansa;BOWMK[g]=U.source;
  [1,2,3].forEach(t=>U.terms[t-1].forEach((c,i)=>{const title=tidy(c.label).replace(/iba’t-ibang/g,'iba’t ibang').replace(/\bdoctor\b/,'doktor');
    add({id:`mk${g}-${t}-${i}`,subj:'Makabansa',g,t,w:String(c.section),title,fil:1},'m'+g+t+'_'+i,'','fil_basa','fil_sulat')}))});
/* Mabisang Komunikasyon, Grade 11 (written in Filipino): one bank per competency, key k11{term}_{index} */
const BOWMB={};
[11].forEach(g=>{if(!B['k'+g+'1_0'])return;const U=rdCur('grade'+g+'-curriculum.js')['Mabisang Komunikasyon'];BOWMB[g]=U.source;
  const STR=[[/^Pagbibigay-kahulugan/,'Pagbibigay-kahulugan'],[/^Mabisang pakikilahok/,'Pakikilahok'],[/^Malinaw at maayos/,'Pagpapahayag'],[/^Pagninilay/,'Pagninilay']];
  [1,2,3].forEach(t=>U.terms[t-1].forEach((c,i)=>{const parts=tidy(c.label).split(' — ');const s=STR.find(x=>x[0].test(parts[0]));if(!s)err('Mabisang Komunikasyon: unknown strand',parts[0]);
    const title=parts.slice(1).join(' — ').replace(/\[\.$/,'.').replace(/\[\.?\s*$/,'');
    add({id:`mb${g}-${t}-${i}`,subj:'Mabisang Komunikasyon',g,t,w:s?s[1]:'',title,fil:1},'k'+g+t+'_'+i,'','fil_basa','fil_sulat')}))});
/* Pag-aaral ng Kasaysayan at Lipunang Pilipino, Grade 11 (written in Filipino): key p11{term}_{index}, Araling Panlipunan families */
const BOWPK={};const PKS='Pag-aaral ng Kasaysayan at Lipunang Pilipino';
[11].forEach(g=>{if(!B['p'+g+'1_0'])return;const U=rdCur('grade'+g+'-curriculum.js')[PKS];BOWPK[g]=U.source;
  [1,2,3].forEach(t=>U.terms[t-1].forEach((c,i)=>{const title=tidy(c.label);
    add({id:`pk${g}-${t}-${i}`,subj:PKS,g,t,w:String(c.section),title,fil:1},'p'+g+t+'_'+i,'','fil_basa','fil_sulat')}))});
/* EPP, Grades 4–5 (written in Filipino): AFA/FCS/IA key e{grade}{term}_{index}, ICT key c{grade}{term}_{index} */
const BOWEPP={};
[4,5].forEach(g=>{if(!B['e'+g+'1_0'])return;const C=rdCur('grade'+g+'-curriculum.js');const U=C['EPP: AFA / FCS / IA'],I=C['EPP: ICT'];BOWEPP[g]=U.source;
  const fix=x=>tidy(x).replace(/iba’t-ibang/g,'iba’t ibang').replace(/NAkapipili/,'Nakapipili').replace(/Naipalliwanag/,'Naipaliliwanag').replace(/pamamaraanng/,'pamamaraan ng').replace(/Naakagagawa/,'Nakagagawa').replace(/sapamayanan/,'sa pamayanan').replace(/\bsa sa\b/g,'sa').replace(/local na ordinansa/,'lokal na ordinansa').replace(/pamaraan/,'pamamaraan').replace(/^Pagkukumpuni ng/,'Nakapagkukumpuni ng');
  const SW=['Agrikultura','Family and Consumer Science','Industrial Arts'];
  [1,2,3].forEach(t=>{U.terms[t-1].forEach((c,i)=>add({id:`ep${g}-${t}-${i}`,subj:'EPP',g,t,w:SW[t-1],title:fix(c.label),fil:1},'e'+g+t+'_'+i,'','fil_basa','fil_sulat'));
    I.terms[t-1].forEach((c,i)=>add({id:`ei${g}-${t}-${i}`,subj:'EPP',g,t,w:'ICT',title:fix(c.label),fil:1},'c'+g+t+'_'+i,'','fil_basa','fil_sulat'))})});
/* Grade 2 Filipino */
[1,2,3].forEach(t=>{const T=FIL.terms[t-1];if(T.length!==MAP[t].length)err('Term',t,'has',T.length,'competencies but the map has',MAP[t].length);
  T.forEach((c,i)=>add({id:`f2-${t}-${i}`,subj:'Filipino',g:2,t,w:STRAND(c.section),title:tidy(c.label)},MAP[t][i],c.label,'fil_basa','fil_sulat'))});
for(const k in B)if(!used.bank.has(k))err('unused bank',k);
for(const k in TX)if(!used.text.has(k))err('unused text',k);
for(const k in sb.TK)if(/^fil_/.test(k)&&!used.kind.has(k))err('unused task kind',k);
for(const f of new Set(Object.values(B).map(b=>b.fam).concat(['fil_basa','fil_sulat','g1_kinig','g1_basa','g1_gawa'])))if(!sb.FAMINFO[f])err('family missing',f);
// Multiple-choice balance check (tools/mcq-check.js), switched on per subject once its wrong options were rewritten.
const MCQ_SUBJ={'Values Education':/^v\d+_\d/,'GMRC':/^g\d+_\d/,'Mabisang Komunikasyon':/^k11\d_\d/,'PKLP':/^p11\d_\d/,'EPP':/^[ec][45]\d_\d/,'Makabansa':/^m\d+_\d/,'Araling Panlipunan':/^a\d+_\d/};const MCQ_SUM=[];
for(const [name,re] of Object.entries(MCQ_SUBJ)){const sub={};for(const k in B)if(re.test(k))sub[k]=B[k];const r=require('./mcq-check.js').mcqCheck(sub,{name});r.problems.forEach(p=>err(p));MCQ_SUM.push(r.summary.replace(/^/,name+': '))}
if(bad)process.exit(1);
/* Split: the banks of one grade go to dist/banks/fil-{grade}.js. Everything else is plain data, so filipino.js holds only the engine,
   the task code (50-sulat.js), the texts, tasks, rubrics and families, and the few banks used in several grades. */
const gr={};comps.forEach(c=>{const k=/^fil_(.+)$/.exec(c.sk);if(k&&B[k[1]])(gr[k[1]]=gr[k[1]]||new Set()).add(c.g)});
const move={},stay={};for(const k in B)(gr[k]&&gr[k].size===1?move:stay)[k]=B[k];
const stubs=require('./bank-split.js').split('fil',{banks:move,extras:extra,gradeOf:k=>[...gr[k]][0],gradeOfExtra:id=>comps.find(c=>c.id===id).g,store:'B'});
const src=f=>'/* ---- '+f+' ---- */\n'+fs.readFileSync(path.join(dir,f),'utf8');
const coreBody=src('00-engine.js')+'\n'+src('50-sulat.js')+'\n'+['RUB','TK','TKRUB','FAMINFO'].map(k=>'Object.assign('+k+','+JSON.stringify(sb[k])+');').join('\n')+'\nObject.assign(TX,'+JSON.stringify(TX)+');';
const moreStay=stay;
let out='/* GENERATED by tools/build-filipino.js from src/filipino/, dist/grade1-curriculum.js … dist/grade10-curriculum.js. Edit the sources, then rebuild. */\n'+
 '/* Grades 2–10 Filipino, and Grade 1 Language and Reading and Literacy in Filipino (MATATAG Curriculum, DepEd Three-Term Budget of Work). All texts and items are original GuroPrep content. Most item banks are in dist/banks/fil-{grade}.js (see bank-loader.js). */\n'+
 '{\n'+coreBody+'\nObject.assign(B,'+JSON.stringify(moreStay)+');\n'+stubs+'regFil();\n}\n'+
 'const FIL_COMPS='+JSON.stringify(comps)+';\n'+
 'const BOW_FIL='+JSON.stringify({'Filipino':Object.assign({2:FIL.source,3:G3.source},BOWF),'Language':{1:G1.Language.source},'Reading and Literacy':{1:G1['Reading and Literacy'].source},'Araling Panlipunan':BOWAP,'GMRC':BOWGM,'Values Education':BOWVE,'Makabansa':BOWMK,'Mabisang Komunikasyon':BOWMB,[PKS]:BOWPK,'EPP':BOWEPP})+';\n';
/* the kept files must give their banks exactly as before (nothing added by a file that was left out) */
{const s3={LESSONX:{},RUB:{},TK:{},TKRUB:{},FAMINFO:{},PASS:[],SK:{e_task:{pool:()=>[],g:()=>null,rubric:()=>null}},toItem:(r,e)=>e,pick:(r,a)=>a[0],W:x=>x,GPB:{index:(store,pre,heads,fl)=>{for(const f in fl)for(const h in fl[f].b)for(const k of fl[f].b[h])store[k]={moved:1}}}};
 vm.createContext(s3);vm.runInContext(out.replace('\nregFil();\n}','\nthis.__B=B;}'),s3);
 for(const k in B){const g=s3.__B[k];if(!g||!g.moved&&JSON.stringify(g)!==JSON.stringify(B[k])){console.error('split: bank differs',k);process.exit(1)}}
 if(JSON.stringify([s3.TK,s3.RUB,s3.TKRUB,s3.FAMINFO])!==JSON.stringify([sb.TK,sb.RUB,sb.TKRUB,sb.FAMINFO])){console.error('split: tasks or families differ');process.exit(1)}}
/* rubric titles added in later source files go into the one RUBT list (without them the plan printed "undefined") */
{const dirF=path.join(root,'src/filipino'),T={};for(const f of fs.readdirSync(dirF).filter(f=>/\.js$/.test(f)))for(const m of fs.readFileSync(path.join(dirF,f),'utf8').matchAll(/(?:const RUBT=|Object\.assign\(RUBT,)(\{[^}]*\})/g))Object.assign(T,vm.runInNewContext('('+m[1]+')'));
 if(!/const RUBT=\{[^}]*\};/.test(out))throw new Error('RUBT not found');out=out.replace(/const RUBT=\{[^}]*\};/,'const RUBT='+JSON.stringify(T)+';')}
fs.writeFileSync(path.join(root,'dist/filipino.js'),out);
const n=(s,k)=>comps.filter(c=>c.subj===s&&k(c)).length;
for(const s of ['Language','Reading and Literacy','Filipino','Araling Panlipunan','GMRC','Values Education','Makabansa','Mabisang Komunikasyon',PKS,'EPP'])for(const g of s==='Filipino'?[2,3,4,5,6,7,8,9,10]:s==='Language'||s==='Reading and Literacy'?[1]:Object.keys(s==='GMRC'?BOWGM:s==='Values Education'?BOWVE:s==='Makabansa'?BOWMK:s==='Mabisang Komunikasyon'?BOWMB:s===PKS?BOWPK:s==='EPP'?BOWEPP:BOWAP).map(Number))console.log('Grade '+g+' '+s+':',n(s,c=>c.g===g),'competencies (banks',n(s,c=>c.g===g&&/^fil_(?!basa|kinig)/.test(c.sk))+', texts',n(s,c=>c.g===g&&/^fil_(basa|kinig)/.test(c.sk))+', tasks',n(s,c=>c.g===g&&c.sk==='e_task')+')');
MCQ_SUM.forEach(x=>console.log(x));console.log('dist/filipino.js:',Object.keys(B).length,'banks,',Object.values(B).reduce((s,b)=>s+b.F.length+b.C.length+b.E.length,0),'items,',Object.keys(TX).length,'texts,',Object.values(TX).reduce((s,x)=>s+x.qs.length,0),'questions,',Object.keys(sb.TK).filter(k=>/^fil_/.test(k)).length,'task kinds,',out.length,'bytes');
