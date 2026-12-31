import sys;sys.path.insert(0,'/tmp/w/r')
from lib import *
import time
W,H,S=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]);T='/tmp/w/r/tx_'
def soft():
    for l in bpy.context.scene.objects:
        if l.type=='LIGHT':l.visible_glossy=False
def cup(loc,cer,cof):
    pts=smooth([(.0,.02),(.2,.02),(.23,.0),(.26,.03),(.36,.2),(.42,.42),(.44,.56)],5)+[(.425,.565)]+smooth([(.41,.54),(.39,.42),(.33,.2),(.22,.06),(0,.05)],5)
    lathe('cup',pts,cer,96,(loc[0],loc[1],loc[2]+.07));lathe('cof',[(0,.47),(.395,.47)],cof,96,(loc[0],loc[1],loc[2]+.07))
    lathe('sau',smooth([(0,.03),(.3,.03),(.5,.06),(.7,.12),(.72,.125),(.7,.1),(.5,.03),(.3,0),(0,0)],5),cer,96,loc)
    v=[];f=[];N=26;K=12
    for i in range(N+1):
        a=-1.35+2.7*i/N;cx,cz=.40+.2*math.cos(a),.33+.17*math.sin(a)
        for j in range(K):b=2*math.pi*j/K;r=.033;v.append((cx+r*math.cos(b)*math.cos(a),r*1.3*math.sin(b),cz+r*math.cos(b)*math.sin(a)))
    for i in range(N):
        for j in range(K):f.append((i*K+j,i*K+(j+1)%K,(i+1)*K+(j+1)%K,(i+1)*K+j))
    o=mesh('hd',v,f,cer,True);o.location=(loc[0],loc[1],loc[2]+.07);o.rotation_euler.z=-.5
def berita():
    box('t',(0,0,-.05),(12,12,.1),woodmat('w',.015,.09))
    m=imgmat('n',T+'news.png');o=sheet('p',1.8,2.4,m,lambda u,t:.05+.05*math.sin(u*3.1)+.03*math.sin(t*5+u*2)+.10*max(0,.12-abs(t-.02))*4,60,.012);o.rotation_euler.z=.16;o.location=(0,.02,0)
    o=sheet('p2',1.8,2.4,m,lambda u,t:.02+.02*math.sin(u*4),20,.03);o.rotation_euler.z=.02;o.location=(.12,-.05,0)
    light('AREA',(-2.6,1.8,2.2),(0,0,0),95,.5);light('AREA',(3,-2,3),(0,0,0),10,2);cam((.12,-2.15,3.5),(.03,.1,0),lens=40,)
def surat():
    box('t',(0,0,-.05),(12,12,.1),woodmat('w',.012,.07));pa=mat('pa',.62,.85,bump=(60,.12));p2=mat('p2',.5,.85,bump=(60,.12));wax=mat('wax',.05,.22,coat=.6,bump=(7,.35))
    for k,(a,x,y) in enumerate(((-.5,-.25,.35),(.42,.3,.1),(.12,0,-.1))):
        z=.03+k*.035;o=box('e',(x,y,z),(2.1,1.35,.02),pa if k!=1 else p2,.008);o.rotation_euler.z=a
        for pts,h in((((-1.05,-.675),(1.05,-.675),(0,.02)),.016),(((-1.05,.675),(1.05,.675),(0,-.16)),.026)):
            f=mesh('fl',[(q[0]*.995,q[1]*.995,h) for q in pts],[(0,1,2)] if pts[0][1]<0 else [(2,1,0)],pa if k!=1 else p2);so=f.modifiers.new('s','SOLIDIFY');so.thickness=.01;f.location=(x,y,z);f.rotation_euler.z=a
        if k==2:
            R=Vector((x+math.sin(a)*.12,y-math.cos(a)*.12,z+.03));v=smooth([(0,.035),(.15,.035),(.17,.06),(.2,.062),(.235,.04),(.25,0)],5);s=lathe('wx',v,wax,64,R)
            for q in s.data.vertices:an=math.atan2(q.co.y,q.co.x);k_=1+.07*math.sin(an*3+1)+.05*math.sin(an*5);q.co.x*=k_;q.co.y*=k_
            text('S',(R.x-.005,R.y-.085,R.z+.036),.25,wax,None,(0,0,a),'/tmp/w/r/o600.ttf',ex=.012)
    light('AREA',(-2.2,2.0,1.5),(0,0,0),70,.35);light('AREA',(2.5,-2,3),(0,0,0),7,2);cam((.05,-2.0,2.9),(0,-.02,0),lens=42)
def agents():
    box('fl',(0,0,-.05),(20,20,.1),mat('f',.06,.35,bump=(5,.05)));tb=woodmat('tb',.03,.14,.3,coat=.3);dk=mat('dk',.03,.4,coat=.3);pp=mat('pp',.7,.8)
    lathe('top',[(0,.76),(1.28,.76),(1.3,.745),(1.3,.72),(1.27,.7),(0,.7)],tb);lathe('lg',smooth([(.5,0),(.48,.04),(.12,.1),(.1,.4),(.16,.7)],5),dk)
    for i in range(6):
        a=i*math.pi/3+math.pi/6;e=link(bpy.data.objects.new('e',None));e.location=(math.cos(a)*1.62,math.sin(a)*1.62,0);e.rotation_euler.z=a-math.pi/2
        P=[box('s',(0,0,.46),(.5,.48,.06),dk,.025)]+[box('l',(x,y,.22),(.045,.045,.46),dk,.01) for x in(-.21,.21) for y in(-.2,.2)]+[box('b',(x,.23,.72),(.045,.04,.56),dk,.012) for x in(-.21,.21)]+[box('r',(0,.235,.9),(.46,.035,.22),dk,.015)]
        for q in P:q.parent=e
        o=box('pp',(math.cos(a)*.85,math.sin(a)*.85,.765),(.28,.36,.006),pp);o.rotation_euler.z=a-math.pi/2
    lathe('sh',smooth([(.05,2.75),(.12,2.7),(.42,2.5),(.44,2.47)],6),mat('sh',.05,.3,metal=1));lathe('bl',smooth([(0,2.6),(.1,2.56),(.12,2.5),(0,2.42)],5),mat('bl',1,.5,emit=30));cyl('co',(0,0,3.6),.012,1.8,dk)
    light('SPOT',(0,0,2.45),(0,0,0),620,.12,spot_size=1.75,spot_blend=.5);light('AREA',(4,4,3),(0,0,.6),25,1)
    N=48;v=[(.4*math.cos(2*math.pi*i/N),.4*math.sin(2*math.pi*i/N),2.47) for i in range(N)]+[(2.5*math.cos(2*math.pi*i/N),2.5*math.sin(2*math.pi*i/N),0.01) for i in range(N)];glow('g',v,[(i,(i+1)%N,N+(i+1)%N,N+i) for i in range(N)]+[tuple(range(N))[::-1],tuple(range(N,2*N))],.022)
    cam((0,-5.3,4.0),(0,.1,1.02),lens=38)
def trading():
    box('d',(0,0,-.05),(10,4,.1),woodmat('w',.015,.07,.35));box('w',(0,2.4,2),(12,.1,6),mat('wl',.05,.9,bump=(6,.4)));bd=mat('bd',.16,.5,bump=(200,.15));dk=mat('dk',.03,.4)
    box('c',(0,.55,1.05),(2.0,1.3,1.75),bd,.09,5);box('c2',(0,1.2,1.0),(1.5,.9,1.3),bd,.12,4);box('bz',(0,-.12,1.12),(1.78,.08,1.36),dk,.05,4);box('ft',(0,.4,.08),(1.3,1.0,.18),bd,.04)
    s=sheet('sc',1.56,1.18,imgmat('sc',T+'crt.png',.2,3.2,1),lambda u,t:.06*(1-((u-.5)*2)**2)*(1-((t-.5)*2)**2),30);s.rotation_euler=(math.pi/2,0,0);s.location=(0,-.165,1.13)
    for x in(.62,.76):cyl('k',(x,-.13,.32),.035,.06,dk,'Y',32,.006)
    box('kb',(0,-1.05,.05),(1.7,.6,.09),bd,.03)
    for r in range(4):
        for c in range(13):box('ky',(-.74+c*.123,-1.24+r*.125,.115),(.1,.1,.05),dk,.015,2)
    light('AREA',(-2.6,.2,3.2),(0,.3,1),26,.6);light('AREA',(2.4,1.9,2.6),(0,.6,1.2),30,.4);light('AREA',(0,-1.2,1.2),(0,-1.2,0),9,1);cam((.55,-4.4,2.0),(.02,0,.86),lens=44)
def digest():
    box('t',(0,0,-.05),(12,12,.1),woodmat('w',.02,.12,.45));cup((.5,.86,0),mat('ce',.75,.18,coat=.5),mat('cf',.012,.06,coat=1))
    for i,(k,x,y,a) in enumerate((('SG',.3,-.2,-.12),('MY',.02,-.55,.05),('US',-.3,-.98,.16))):
        o=sheet('n',1.5,.98,imgmat(k,T+'s'+k+'.png'),lambda u,t:.03+.03*math.sin(u*3.1)+.02*math.sin(t*4),30,.05);o.location=(x,y,.03+i*.05);o.rotation_euler.z=a
    light('AREA',(-2.4,2.2,1.9),(0,0,0),75,.45);light('AREA',(3,-2,3),(0,0,0),9,2);soft();cam((0,-3.1,3.3),(.08,-.06,.1),lens=41)
def advisory():
    box('f',(0,0,-.05),(16,16,.1),woodmat('w',.02,.1,.35));wl=mat('wl',.12,.9,bump=(6,.3));br=mat('br',.55,.2,metal=1);dk=mat('dk',.04,.35,coat=.3)
    for c,s in(((-3.0,3,2.5),(3.6,.3,7)),((3.4,3,2.5),(3.4,.3,7)),((.25,3,-.1),(3.0,.3,1.9)),((.25,3,5.6),(3.0,.3,2.2))):box('w',c,s,wl)
    for x in(-1.2,-.2,.7,1.7):box('m',(x,2.95,2.7),(.06,.1,3.9),dk)
    for z in(.9,2.1,3.3,4.45):box('m',(.25,2.95,z),(2.9,.1,.06),dk)
    sky=mat('sky',1,1,emit=.9);box('sk',(0,6,3),(14,.1,12),sky)
    e=link(bpy.data.objects.new('e',None));e.location=(-.1,.1,1.72);e.rotation_euler=(-.0,-.42,1.02)
    for x,r,l in((.0,.13,1.1),(.62,.15,.2),(.95,.16,.55),(1.25,.19,.12),(-.62,.1,.35),(-.82,.115,.05),(-.95,.075,.25),(-1.09,.09,.05)):cyl('b',(x,0,0),r,l,br if l>.14 else dk,'X',72,.008).parent=e
    cyl('hub',(-.1,.1,1.52),.07,.3,dk);cyl('hb',(-.1,.1,1.4),.13,.08,br,bev=.01)
    for i in range(3):
        a=i*2.094+.5;p=Vector((-.1,.1,1.4));q=Vector((-.1+math.cos(a)*.75,.1+math.sin(a)*.75,0));d=q-p;o=cyl('l',(p+q)/2,.035,d.length,dk,'Z',24,0,.026);o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
    light('AREA',(1.6,5.4,5.4),(0,0,.4),900,.5);light('AREA',(-3,-3,3),(0,0,1.4),45,1.6)
    cam((.5,-4.9,1.75),(.1,.2,1.72),lens=40)
for k in sys.argv[4].split(','):
    s=reset(W,H,S,0);random.seed(5);globals()[k]();t0=time.time();shot(f'/tmp/w/r/st_{k}.png');print(k,round(time.time()-t0),flush=True)
