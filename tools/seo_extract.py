"""Step 1 of the SEO build: load Classroom tools in headless Chrome and export one sample lesson
per ready competency (fixed seed, so the output is stable) to a JSON file.
Usage: python3 tools/seo_extract.py http://localhost:8765/classroom-tools.html /tmp/seo.json"""
import json, sys
from playwright.sync_api import sync_playwright
url, out = sys.argv[1], sys.argv[2]
JS = r'''()=>{
 const res=[];const realNow=Date.now;
 const hash=s=>{let h=7;for(const ch of s)h=(h*31+ch.charCodeAt(0))%999999937;return h};
 for(const c of ALL){
  if(!c.sk)continue;
  S.grade=String(c.g);S.subject=c.subj;S.term=c.t;S.compId=c.id;S.week='';S.duration=45;S.nq=10;S.approach='explicit';S.lang='en';S.place='';S.curOverride='';
  Date.now=()=>hash(c.id);let L;try{L=newLesson()}catch(e){Date.now=realNow;continue}Date.now=realNow;
  const q=it=>{try{const a=aOf(c,it);return{q:String(qOf(c,it)),a:String(a&&a.a!=null?a.a:'')}}catch(e){return null}};
  const items=lv=>(L.items[lv]||[]).map(q).filter(Boolean);
  res.push({id:c.id,g:c.g,t:c.t,w:String(c.w||''),subj:c.subj,label:subjLabel(c.subj,c.g),strand:c.strand||'',title:c.title,task:c.sk==='e_task',
    week:L.week||'',cur:L.cur,secs:L.secs,X:items('X'),F:items('F'),C:items('C'),E:items('E')});
 }
 return JSON.stringify(res)}'''
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome'); pg = b.new_page()
    pg.route('**/cdnjs.cloudflare.com/**', lambda r: r.abort())
    pg.goto(url); pg.wait_for_timeout(1000)
    data = json.loads(pg.evaluate(JS)); b.close()
json.dump(data, open(out, 'w'), ensure_ascii=False)
print(len(data), 'lessons exported')
