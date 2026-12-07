/* ===================== GuroPrep Filipino (Baitang 2, MATATAG): engine =====================
   B[key] = {instr, fam, F:[...], C:[...], E:[...]}   Grade 2 Filipino and Grade 1 Language / Reading and Literacy.  item: "tanong|sagot"  or  [tanong, tamang sagot, mali, mali]
   Foundation worksheets draw from F; Core from C + F; Extension from E + C.
   Globals used from classroom-tools.html: SK, FAMINFO, PASS, TK, TKRUB, RUB, toItem, pick, W. */
const B={};            /* item banks */
const TX={};           /* reading texts: TX[id]={title,text,type,events?,qs:[{t,L,q,a}|{t,L,q,ok,no}]} */
const fi=x=>typeof x==='string'?{q:x.slice(0,x.indexOf('|')).trim(),a:x.slice(x.indexOf('|')+1).trim()}:{q:x[0],ok:x[1],no:x.slice(2)};
function regFil(){
  for(const k in B){const b=B[k];
    SK['fil_'+k]={instr:b.instr,fam:b.fam,f:[],noLine:false,ordered:false,
      pool:L=>({F:['F'],C:['C','F'],E:['E','C']}[L]).flatMap(lv=>(b[lv]||[]).map(fi)),
      g:(r,L)=>toItem(r,pick(r,SK['fil_'+k].pool(L))),t:p=>p.q,a:p=>W(p.a)}}
  for(const id in TX){const T=TX[id];PASS.push({id:'fil_'+id,g:T.g||2,type:T.type,title:T.title,text:T.text,events:T.events||[],qs:[]})}
  /* one text per competency (cfg.text), questions for the competency's focus (cfg.tag) come first */
  const mkBasa=(name,instr,fam)=>{SK[name]={instr,fam,f:[],noLine:false,ordered:true,
    pool:(L,c)=>{const T=TX[c.text];if(!T)return[];const pid='fil_'+c.text;const lv={F:['F'],C:['F','C'],E:['C','E']}[L];const out=[];
      if((c.tag==='sunod'||c.tag===T.seqTag)&&T.events){const ev=T.events;out.push(r=>{const order=ev.map((e,i)=>i);for(let i=order.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
        return{pid,q:`Lagyan ng bilang 1–${ev.length} ang mga pangyayari ayon sa pagkakasunod-sunod: `+order.map((i,k)=>`(${'abcdefghij'[k]}) ${ev[i]}`).join('  '),a:ev.map((e,i)=>`(${'abcdefghij'[order.indexOf(i)]})`).join(', ')}})}
      const mk=q=>Object.assign({pid},q.ok!==undefined?{q:q.q,ok:q.ok,no:q.no}:{q:q.q,a:q.a});
      const focus=T.qs.filter(q=>q.t===c.tag);const fl=focus.filter(q=>lv.includes(q.L));
      (fl.length>=2?fl:focus).forEach(q=>out.push(mk(q)));
      T.qs.filter(q=>q.t!==c.tag&&lv.includes(q.L)).forEach(q=>out.push(mk(q)));
      /* short Foundation sets (upper-grade texts) borrow Core questions on the focus skill */
      if(L==='F'&&out.length<7)T.qs.filter(q=>q.t===c.tag&&q.L==='C'&&!fl.includes(q)&&fl.length>=2).forEach(q=>out.push(mk(q)));
      return out},
    g:(r,L,c)=>{const P=SK[name].pool(L,c);const e=P[Math.floor(r()*P.length)];const it=toItem(r,e);it.pid='fil_'+c.text;return it},
    t:p=>p.q,a:p=>W(p.a)}};
  mkBasa('fil_basa','Basahin ang teksto. Pagkatapos, sagutin ang mga tanong.','fil_basa');
  /* Grade 1: the teacher reads the text aloud */
  mkBasa('fil_kinig','Pakinggan ang tekstong babasahin ng guro. Pagkatapos, sagutin ang mga tanong.','g1_kinig');
  mkBasa('fil_basa1','Basahin ang teksto kasama ang guro. Pagkatapos, sagutin ang mga tanong.','g1_basa');
}
const q=(t,L,qq,a)=>({t,L,q:qq,a});const m=(t,L,qq,ok,...no)=>({t,L,q:qq,ok,no});
