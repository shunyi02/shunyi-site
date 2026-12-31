import sys;sys.path.insert(0,'/tmp/w/r')
from lib import *
import time
K,W,H,S,NF=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]);only=[int(x) for x in sys.argv[6].split(',')] if len(sys.argv)>6 else range(NF)
s=reset(W,H,S,0);random.seed(7)
def ez(u):u=max(0,min(1,u));return u*u*(3-2*u)
def aim(c,p):c.rotation_euler=(Vector(p)-c.location).to_track_quat('-Z','Y').to_euler()
def pleats(x0,x1,z0,z1,y,n,amp,m):
    v=[];f=[];N=int(n*26);M=8
    for j in range(M+1):
        for i in range(N+1):
            u=i/N;t=j/M;ph=u*n*2*math.pi;v.append((x0+(x1-x0)*u+.03*math.sin(ph*2+t),y+amp*(math.sin(ph+.5*math.sin(t*2+u*9))+.35*math.sin(ph*2.3+1+t)),z0+(z1-z0)*t))
    for j in range(M):
        for i in range(N):a=j*(N+1)+i;f.append((a,a+1,a+N+2,a+N+1))
    return mesh('cu',v,f,m,True)
O5,O6='/tmp/w/r/o500.ttf','/tmp/w/r/o600.ttf'
if K=='awards':
    vel=mat('vel',.055,.85,sheen=.8,bump=(140,.2));st=mat('st',.72,.16,metal=1);go=mat('go',.6,.2,metal=1);blk=mat('blk',.02,.18,coat=1);ink=mat('ink',.015,.5);pl=mat('pl',.75,.45,metal=.35)
    pleats(-6,6,-.2,6,2.0,26,.13,vel);box('fl',(0,0,-.05),(14,8,.1),mat('fl',.03,.16,coat=.6))
    def ped(x,h,a,b):
        box('p',(x,0,h/2),(.86,.86,h),blk,.02);box('p1',(x,0,h+.03),(.98,.98,.06),blk,.015)
        box('q',(x,-.435,h-.24),(.66,.012,.28),pl,.004);text(a,(x,-.446,h-.215),.088,ink,None,(math.pi/2,0,0),O6);text(b,(x,-.446,h-.325),.05,ink,None,(math.pi/2,0,0),O5)
        return h+.06
    h=ped(-.95,1.0,'2nd Runner Up','BRIDGE3 Hackathon, 2024')
    lathe('base',[(0,0),(.27,0),(.27,.12),(.24,.15),(0,.15)],blk,96,(-.95,0,h))
    cupP=smooth([(0,.15),(.17,.15),(.175,.18),(.09,.22),(.045,.3),(.075,.36),(.045,.42),(.06,.47),(.2,.56),(.3,.74),(.335,.98),(.35,1.12),(.375,1.16)],7)+smooth([(.36,1.165),(.325,1.1),(.31,.98),(.27,.76),(.17,.6),(0,.54)],6)
    lathe('cup',cupP,st,128,(-.95,0,h))
    for sg in(-1,1):
        v=[];f=[];N=40;KK=12;pts=smooth([(.32,1.06),(.42,1.12),(.53,1.06),(.55,.9),(.46,.75),(.33,.68),(.27,.70)],8)
        for (px,pz) in pts:
            for j in range(KK):b=2*math.pi*j/KK;v.append((sg*(px+.0)+.0,.024*math.sin(b),pz+.0));v[-1]=(sg*(px+.02*math.cos(b)),.024*math.sin(b),pz+.02*math.cos(b))
        for i in range(len(pts)-1):
            for j in range(KK):q=(i*KK+j,i*KK+(j+1)%KK,(i+1)*KK+(j+1)%KK,(i+1)*KK+j);f.append(q if sg>0 else q[::-1])
        o=mesh('hd',v,f,st,True);o.location=(-.95,0,h)
    h2=ped(.95,.8,'Top 13 Finalist','Alibaba Cloud AI Hackathon, 2025')
    lathe('b',[(0,0),(.25,0),(.25,.1),(.22,.13),(0,.13)],blk,96,(.95,0,h2));lathe('stem',smooth([(.12,.13),(.05,.18),(.035,.3),(.06,.36),(.03,.42)],6),go,64,(.95,0,h2))
    # a faceted star
    v=[(0,-.09,0),(0,.09,0)];f=[]
    for i in range(10):a=math.pi/2+i*math.pi/5;r=.36 if i%2==0 else .15;v.append((r*math.cos(a),0,r*math.sin(a)))
    for i in range(10):f+=[(0,2+i,2+(i+1)%10),(1,2+(i+1)%10,2+i)]
    star=mesh('star',v,f,go);star.location=(.95,0,h2+.74)
    light('AREA',(-4,-3.5,3),(0,0,1.2),40,2.5);light('AREA',(4,-3,2),(0,0,1),22,2)
    L=[light('SPOT',(x*1.5,-2.2,5.2),(x,0,1.4),0,.12,spot_size=.42,spot_blend=.6) for x in(-.95,.95)];R=[light('AREA',(x*2.4,1.5,3.6),(x,0,1.5),0,.6) for x in(-.95,.95)]
    # light shafts
    G=[]
    for x in(-.95,.95):
        g=glow('g',[(0.05*math.cos(2*math.pi*i/40),.05*math.sin(2*math.pi*i/40),0) for i in range(40)]+[(1.05*math.cos(2*math.pi*i/40),1.05*math.sin(2*math.pi*i/40),-5.7) for i in range(40)],[(i,(i+1)%40,40+(i+1)%40,40+i)[::-1] for i in range(40)]+[tuple(range(40)),tuple(range(40,80))[::-1]],.03)
        a,b=Vector((x*1.5,-2.2,5.2)),Vector((x,0,1.4));g.location=a;g.rotation_euler=(b-a).to_track_quat('-Z','Y').to_euler();G.append(g)
    C=cam((0,-6,1.7),(0,0,1.4),lens=42);C.data.dof.use_dof=True;C.data.dof.aperture_fstop=2.2
    def frame(T):
        k=[ez((T-.02)/.14),ez((T-.48)/.14)]
        for i in(0,1):L[i].data.energy=520*k[i];R[i].data.energy=70*k[i]+3;G[i].hide_render=k[i]<.02;G[i].data.materials[0].node_tree.nodes['Emission'].inputs[1].default_value=.03*k[i]
        a=ez((T-.36)/.34);out=ez((T-.74)/.24);x=-.95+1.9*a;x=x*(1-out)
        d=3.75+.25*math.sin(T*6)+1.3*out;C.location=(x+(-.75+1.5*a)*(1-out),-d,1.62-.12*a);aim(C,(x,0,1.4-.2*a-.02*out));C.data.dof.focus_distance=d;star.rotation_euler.z=-.9+T*1.6
elif K=='lobby':
    wl=mat('wl',.11,.8,bump=(8,.2));tr=mat('tr',.3,.3,bump=(30,.05));wd=woodmat('wd',.02,.1,.3,(16,.9,1),.3);br=mat('br',.6,.22,metal=1);fr=mat('fr',.03,.25,coat=.8);rope=mat('rope',.06,.85,sheen=1);car=mat('car',.05,.95,sheen=.4,bump=(120,.7))
    N=['berita','surat','agents','trading','digest','advisory'];P=1.95;X=[i*P for i in range(6)];x0,x1=-5,15;cx=(x0+x1)/2;L_=x1-x0
    box('fl',(cx,-2,-.05),(L_,8,.1),car);box('w',(cx,.1,2.2),(L_,.2,4.6),wl);box('wn',(cx,-.02,.42),(L_,.08,.84),wd);box('r1',(cx,-.05,.88),(L_,.14,.07),tr,.02);box('sk',(cx,-.05,.09),(L_,.12,.18),fr,.02);box('cr',(cx,-.1,3.62),(L_,.3,.16),tr,.04);box('cr2',(cx,-.2,3.8),(L_,.5,.14),tr,.04)
    for i in range(-3,9):
        xx=(i-.5)*P
        for d in(-.13,0,.13):cyl('fl',(xx+d,-.02,2.2),.06,2.75,tr,seg=20)
        box('pn',(xx+P/2,-.065,.45),(1.45,.03,.5),wd,.015)
    for i,n in enumerate(N):
        x=X[i];w,h=1.12,1.68
        o=sheet('ps',w,h,imgmat('p'+n,f'/home/claude/shunyi-site/assets/film/poster-{n}.webp',.55,.10),None,2);o.rotation_euler=(math.pi/2,0,0);o.location=(x,-.045,2.02)
        gl=mat('gl',1,.03);gl.node_tree.nodes['Principled BSDF'].inputs['Transmission Weight'].default_value=1;gl.node_tree.nodes['Principled BSDF'].inputs['IOR'].default_value=1.05
        for a,b,c,d in((x-w/2-.045,2.02,.09,h+.18),(x+w/2+.045,2.02,.09,h+.18),(x,2.02+h/2+.045,w+.18,.09),(x,2.02-h/2-.045,w+.18,.09)):box('f',(a,-.07,b),(c,.1,d),fr,.018);
        for a,b,c,d in((x-w/2,2.02,.014,h),(x+w/2,2.02,.014,h),(x,2.02+h/2,w,.014),(x,2.02-h/2,w,.014)):box('fi',(a,-.075,b),(c,.1,d),br,.004)
        cyl('lt',(x,-.36,3.2),.045,.75,br,'X',32,.01);cyl('la',(x,-.2,3.16),.014,.34,br,'Y',12)
        light('AREA',(x,-.62,3.15),(x,-.02,1.95),26,.7,spread=2.3)
    for i in range(-2,7):
        x=(i+.5)*P-.2;y=-1.35;lathe('sb',smooth([(0,.0),(.17,0),(.17,.03),(.05,.06),(.026,.1)],5),br,48,(x,y,0));cyl('sp',(x,y,.5),.024,.86,br);lathe('st',smooth([(.024,.93),(.05,.95),(.055,.99),(.03,1.03),(0,1.045)],6),br,48,(x,y,0))
        v=[];f=[];M=40;KK=12
        for a in range(M+1):
            u=a/M;xx=x+P*u;z=.9-.26*(1-(2*u-1)**2)
            for j in range(KK):b=2*math.pi*j/KK;v.append((xx,y+.028*math.cos(b),z+.028*math.sin(b)))
        for a in range(M):
            for j in range(KK):f.append((a*KK+j,(a+1)*KK+j,(a+1)*KK+(j+1)%KK,a*KK+(j+1)%KK))
        mesh('ro',v,f,rope,True)
    light('AREA',(cx,-5,4.5),(cx,0,1.5),40,4)
    C=cam((0,-3,1.8),(0,0,1.9),lens=33)
    def frame(T):
        # a slow walk along the wall that lingers at each poster, then steps back
        out=ez((T-.84)/.16);q=min(1,T/.84)*5;i=min(4,int(q));u=q-i;x=X[0]+P*(i+u-.62*math.sin(2*math.pi*u)/(2*math.pi))
        x=x*(1-out)+(X[5]-2.3)*out;C.location=(x-.5*(1-out)-.9*out,-2.75-1.7*out,1.72);aim(C,(x+.16*(1-out)+.35*out,0,1.9))
else:
    wd=woodmat('wd',.018,.1,.5);box('t',(0,0,-.05),(16,8,.1),wd);dk=mat('dk',.035,.3,coat=.4);wo=woodmat('wo',.03,.12,.3,(6,1,1),.5);rb=mat('rb',.03,.7);br=mat('br',.6,.22,metal=1)
    X=[-2.67,-.89,.89,2.67];ST=[]
    for i,x in enumerate(X):
        for k in(1,0):
            m=imgmat('p%d'%i,f'/tmp/w/r/tx_page{i}.png') if k==0 else mat('u',.6,.85);o=sheet('p',1.5,1.974,m,lambda u,t:.012+.012*math.sin(u*4+i)+.02*max(0,u*t-.7)*2,24,.006);o.location=(x+.02*k,-.015*k,.004+.016*(1-k));o.rotation_euler.z=(-.05,.035,-.03,.05)[i]+.05*k
        # ink mark: the stamp picture as a see-through sheet
        m=bpy.data.materials.new('sm');m.use_nodes=True;t=m.node_tree;p=t.nodes['Principled BSDF'];p.inputs['Base Color'].default_value=(.02,.02,.02,1);im=t.nodes.new('ShaderNodeTexImage');im.image=bpy.data.images.load('/tmp/w/r/tx_stamp.png',check_existing=True);ns=t.nodes.new('ShaderNodeTexNoise');ns.inputs['Scale'].default_value=16;ns.inputs['Detail'].default_value=8;mr=t.nodes.new('ShaderNodeMapRange');mr.inputs[1].default_value=.36;mr.inputs[2].default_value=.46;mr.inputs[3].default_value=.25;mu=t.nodes.new('ShaderNodeMath');mu.operation='MULTIPLY';t.links.new(ns.outputs[0],mr.inputs[0]);t.links.new(mr.outputs[0],mu.inputs[0]);t.links.new(im.outputs[1],mu.inputs[1]);t.links.new(mu.outputs[0],p.inputs['Alpha'])
        o=sheet('st',1.12,.448,m,None,2);o.location=(x+.12,-.52,.062);o.rotation_euler.z=(.2,.12,.22,.16)[i];ST.append(o)
    stp=link(bpy.data.objects.new('stp',None))
    for o in(box('a',(0,0,.045),(1.16,.48,.05),rb,.01),box('b',(0,0,.15),(1.2,.52,.17),wo,.03),lathe('c',smooth([(.0,.22),(.2,.22),(.19,.27),(.085,.34),(.07,.5),(.12,.66),(.17,.78),(.15,.9),(.07,.95),(0,.955)],7),dk,64),cyl('d',(0,0,.25),.2,.04,br,bev=.008)):o.parent=stp
    pad=box('pd',(0,1.75,.09),(1.5,.9,.16),dk,.04);box('pi',(0,1.75,.15),(1.3,.7,.08),mat('pi',.012,.55,bump=(60,.4)),.02)
    light('AREA',(-2.6,2.2,2.6),(0,0,0),0,.8);kx=[light('AREA',(-2.4,2.0,2.5),(0,0,0),110,.8),light('SPOT',(-1.0,2.4,3.6),(0,-.1,0),380,.12,spot_size=.95,spot_blend=.8),light('AREA',(3.2,-1.8,3.2),(0,0,0),16,2.4)];kb=[k.location.copy() for k in kx]
    for l in bpy.context.scene.objects:
        if l.type=='LIGHT':l.visible_glossy=False
    C=cam((0,-2.6,3),(0,0,0),lens=40);C.data.dof.use_dof=True;C.data.dof.aperture_fstop=1.6
    def frame(T):
        out=ez((T-.86)/.14);q=min(3.999,T/.86*4);i=int(q);u=q-i;mv=ez((u-.76)/.24) if i<3 else 0
        x=X[i]+(X[min(3,i+1)]-X[i])*mv
        down=ez((u-.12)/.2)*(1-ez((u-.42)/.22));a=(.2,.12,.22,.16)[i]
        for j,o in enumerate(ST):o.hide_render=not(j<i or(j==i and u>.33))
        sx=X[i]+.12+(X[min(3,i+1)]-X[i])*mv;stp.location=(sx,-.52+.25*(1-down),.03+1.05*(1-down)+.0);stp.rotation_euler=(.35*(1-down),-.18*(1-down),a);stp.hide_render=out>.6
        stp.location.z+=1.6*out
        x=x*(1-out);C.location=(x+.12-.1*u*(1-out),-2.75-2.7*out,3.0+3.1*out);aim(C,(x+.04*(1-out),-.12*(1-out)-.1*out,.12));C.data.dof.focus_distance=(C.location-Vector((x,-.3,.05))).length
        for k,b in zip(kx,kb):k.location=(b.x+x,b.y,b.z+1.2*out)
        kx[0].data.energy=110+520*out;kx[1].data.energy=380+1500*out;kx[1].data.spot_size=.95+.75*out
for i in only:
    frame(max(0,i)/(NF-1))
    if i<0:C.location=(2.0,-4.3,1.75);aim(C,(2.75,0,1.95))
    t0=time.time();shot(f'/tmp/w/r/{K}_{i:03}.png');print(K,i,round(time.time()-t0,1),flush=True)
