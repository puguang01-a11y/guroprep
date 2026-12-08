/* Apply FIGSK: the competency keeps its hands-on task as item 1 of each worksheet level (p.hands),
   followed by figure items (generated, answers computed). Tests (test-builder.js) skip hands-on tasks.
   The exit ticket of the lesson plan stays empty for these competencies (noExit), since the plan prints text only. */
(function(){if(typeof COMPS==='undefined'||typeof SK==='undefined')return;
  for(const comp of COMPS){const L=FIGX[comp.id];if(!L)continue;const old=comp.sk&&SK[comp.sk];
    const task=lv=>{let t=null;try{t=old&&old.pool?old.pool(lv,comp.cfg||{})[0]:null}catch(e){}return t&&t.q?Object.assign({},t,{hands:1}):null};
    const mk=g=>r=>{const o=g(r)||{};if(o.ok!==undefined){const m=mcq(r,o.q,o.ok,o.no||[]);return{q:m.q,a:m.a,fig:o.fig||null,alt:o.alt||''}}return{q:o.q,a:o.a,fig:o.fig||null,alt:o.alt||''}};
    const skill='fig_'+comp.id;
    SK[skill]={fam:old&&old.fam||'geometry',instr:'Look at each figure. Answer the question.',f:[],ordered:true,noExit:true,noLine:false,
      work:p=>!!(p&&p.hands),
      pool:lv=>{const T=task(lv),gens=(L[lv]||[]).map(mk),P=[];for(let i=0;i<8;i++)gens.forEach(g=>P.push(g));return(T?[()=>({q:T.q,a:T.a,hands:1})]:[]).concat(P)},   /* a function, so toItem keeps the hands flag */
      t:p=>p.q,a:p=>W(p.a)};
    comp.sk=skill}})();
