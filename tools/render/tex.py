from playwright.sync_api import sync_playwright
import base64,random
random.seed(3)
F=base64.b64encode(open('/tmp/w/f/package/files/outfit-latin-wght-normal.woff2','rb').read()).decode();TW=base64.b64encode(open('/tmp/w/r/tw.ttf','rb').read()).decode()
CSS="<style>@font-face{font-family:Outfit;font-weight:100 900;src:url(data:font/woff2;base64,%s)}@font-face{font-family:TW;src:url(data:font/ttf;base64,%s)}*{box-sizing:border-box;margin:0}body{font-family:Outfit;color:#111}</style>"%(F,TW)
mark=base64.b64encode(open('/home/claude/shunyi-site/assets/berita-mark.svg','rb').read()).decode()
col=lambda n:''.join('<i style="display:block;height:5px;margin:0 0 7px;background:#555;width:%d%%"></i>'%(random.randint(86,100) if k%7 else random.randint(40,70)) for k in range(n))
news='<div style="background:#d9d9d6;width:900px;height:1200px;padding:44px"><div style="font-weight:700;font-size:150px;letter-spacing:-8px;text-align:center;line-height:1">Berita</div><div style="border-top:6px solid;border-bottom:2px solid;display:flex;justify-content:space-between;font-size:22px;padding:6px 0;margin:16px 0 20px"><span>Morning edition</span><span>Your watchlist</span></div><div style="font-weight:600;font-size:66px;line-height:1;letter-spacing:-2px">What moved, and why</div><div style="display:flex;gap:26px;margin-top:24px"><div style="flex:1.7"><img src="data:image/svg+xml;base64,%s" style="width:100%%;filter:grayscale(1);background:#bdbdba;display:block;padding:20px 20px 0"></div><div style="flex:1">%s</div></div><div style="display:flex;gap:26px;margin-top:24px"><div style="flex:1">%s</div><div style="flex:1">%s</div><div style="flex:1">%s</div></div></div>'%(mark,col(40),col(24),col(24),col(24))
v=300;ca='';
for i in range(26):
    o=v;v=max(110,min(420,v+random.randint(-52,40)));t,b=min(o,v),max(o,v);up=v<o;x=40+i*31
    ca+='<rect x="%d" y="%d" width="2" height="%d" fill="#ddd"/><rect x="%d" y="%d" width="20" height="%d" fill="%s" stroke="#eee" stroke-width="2"/>'%(x+9,t-18,b-t+36,x,t,max(6,b-t),'#eee' if up else '#111')
crt='<div style="background:#080808;width:900px;height:680px;color:#eee;padding:26px;font-family:TW;font-size:27px"><div style="display:flex;justify-content:space-between"><span>US MARKET</span><span>PAPER TRADING</span></div><svg width="850" height="500">%s</svg><div style="display:flex;justify-content:space-between"><span>SCAN</span><span>RATE</span><span>SIZE</span><span>BUY / WAIT_</span></div></div>'%ca
def small(t):return '<div style="background:#d5d5d2;width:700px;height:460px;padding:34px"><div style="font-weight:700;font-size:150px;line-height:1;letter-spacing:-6px;border-bottom:5px solid;padding-bottom:14px">%s</div><div style="display:flex;gap:22px;margin-top:22px"><div style="flex:1">%s</div><div style="flex:1">%s</div></div></div>'%(t,col(17),col(17))
P=[('1  Plan',['Scope and milestones','Timeline','Who signs off']),('2  Requirements and design',['How the business runs today','The gaps','The data model']),('3  Build and test',['Modules built','Tested by agents','UAT with real users']),('4  Go-live and adoption',['Cutover plan','Team training','Support after launch'])]
def page(t,l):return '<div style="background:#e2e2df;width:760px;height:1000px;padding:70px 64px;font-family:TW"><div style="font-size:39px;border-bottom:3px solid #222;padding-bottom:20px;white-space:nowrap">%s</div>%s<div style="margin-top:44px;opacity:.75">%s</div></div>'%(t,''.join('<div style="font-size:34px;margin-top:38px;display:flex;gap:20px"><span style="width:30px;height:30px;border:3px solid #222;flex:none"></span>%s</div>'%x for x in l),col(14))
stamp='<div style="width:900px;height:360px;display:grid;place-items:center"><div style="border:16px solid #000;border-radius:26px;padding:16px 44px;font-weight:700;font-size:138px;letter-spacing:4px;line-height:1.1">APPROVED</div></div>'
J={'news':(news,900,1200),'crt':(crt,900,680),'stamp':(stamp,900,360)}
for t in('US','MY','SG'):J['s'+t]=(small(t),700,460)
for i,(t,l) in enumerate(P):J['page%d'%i]=(page(t,l),760,1000)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for k,(h,w,H) in J.items():
        g=b.new_page(viewport={'width':w,'height':H});g.set_content(CSS+h);g.wait_for_timeout(200);g.screenshot(path=f'/tmp/w/r/tx_{k}.png',omit_background=k=='stamp');g.close()
    b.close()
