"""Prints the competencies of Mathematics, English, MAPEH and Science (Grades 1-10) as JSON, read from dist/classroom-tools.html in Chrome."""
import json,sys,subprocess,time,os
from playwright.sync_api import sync_playwright
root=os.path.join(os.path.dirname(__file__),'..','dist')
srv=subprocess.Popen([sys.executable,'-m','http.server','8799'],cwd=root,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
try:
    with sync_playwright() as p:
        exe='/usr/bin/google-chrome';b=p.chromium.launch(executable_path=exe if os.path.exists(exe) else None,args=['--no-sandbox']);pg=b.new_context(service_workers='block').new_page()
        pg.goto('http://localhost:8799/classroom-tools.html')
        print(json.dumps(pg.evaluate("ALL.filter(c=>c.g<=10&&['Mathematics','English','MAPEH','Science'].includes(c.subj)&&c.sk).map(c=>({id:c.id,g:c.g,s:c.subj,t:c.t,title:c.title,sk:c.sk,cfg:c.cfg||null}))")))
finally: srv.kill()
