from playwright.sync_api import sync_playwright
import base64,subprocess
F=base64.b64encode(open('/tmp/w/f/package/files/outfit-latin-wght-normal.woff2','rb').read()).decode()
P=[('berita','Berita','Your stocks, explained in two minutes a day','Shipped, live',210,'50% 30%',1.12),('surat','Surat','A project tool shaped by how I deliver projects','MVP, live',236,'50% 45%',1.0),('agents','The Agents','AI agents build. A person approves.','In daily use',134,'50% 40%',1.0),('trading','After the Open','A trading bot with nothing real to lose','Paper trading only',107,'50% 30%',1.0),('digest','Three Markets','One email, every morning','US, MY and SG',100,'50% 42%',1.0),('advisory','The Forecast','A neural network looks at Malaysian shares','Final year project, 2024',112,'50% 42%',1.0)]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=b.new_page(viewport={'width':800,'height':1200})
    for k,t,s,c,z,pos,sc in P:
        im=base64.b64encode(open(f'/tmp/w/r/gr_{k}.png','rb').read()).decode()
        g.set_content(f'''<style>@font-face{{font-family:Outfit;font-weight:100 900;src:url(data:font/woff2;base64,{F})}}*{{box-sizing:border-box;margin:0}}body{{background:#e9e9e6;padding:26px;font-family:Outfit;color:#f4f4f2}}
        .a{{position:relative;height:1148px;background:#060606;overflow:hidden}}.i{{position:absolute;inset:0 0 190px;background:url(data:image/png;base64,{im}) {pos}/cover;transform:scale({sc})}}.v{{position:absolute;inset:0;background:linear-gradient(#0600 48%,#060606cc 72%,#060606 84%)}}
        .t{{position:absolute;left:44px;right:44px;bottom:54px;text-align:center}}h1{{font-weight:700;font-size:{z}px;line-height:.92;letter-spacing:-.05em;white-space:nowrap}}p{{font-size:32px;margin-top:26px;font-weight:400;line-height:1.25}}small{{display:block;margin-top:26px;padding-top:20px;border-top:2px solid #777;font-size:24px;color:#c4c4c0}}</style>
        <div class="a"><div class="i"></div><div class="v"></div><div class="t"><h1>{t}</h1><p>{s}</p><small>{c}</small></div></div>''')
        g.wait_for_timeout(250);g.screenshot(path=f'/tmp/w/r/po_{k}.png');subprocess.run(['convert',f'/tmp/w/r/po_{k}.png','-colorspace','Gray','-quality','80',f'/home/claude/shunyi-site/assets/film/poster-{k}.webp'])
    b.close()
