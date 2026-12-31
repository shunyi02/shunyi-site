import sys;sys.path.insert(0,'/tmp/w/r')
from lib import *
import time
W,H,S,OUT=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4];frames=int(sys.argv[5]) if len(sys.argv)>5 else 1
s=reset(W,H,S,0);random.seed(2)
body=mat('body',.035,.42,metal=.2,coat=.35,bump=(260,.18));steel=mat('steel',.62,.27,metal=1);dark=mat('dark',.13,.32,metal=1);brass=mat('brass',.5,.22,metal=1,bump=(50,.05));wall=mat('wall',.05,.9,bump=(7,.5));film=mat('film',.012,.14,coat=.8);glass=mat('glass',.02,.03,coat=1);table=mat('table',.05,.35,coat=.4,bump=(12,.1))
# room: projector runs along +x, camera looks +y
box('wall',(0,2.6,1),(16,.1,9),wall);box('tab',(0,.2,-1.02),(16,3,.12),table,.02)
# body
box('b1',(-.12,0,-.1),(1.25,.62,.95),body,.05,5);box('b2',(-.62,0,-.02),(.62,.74,1.12),body,.07,5);box('base',(-.2,0,-.72),(1.7,.72,.2),body,.05,5);box('foot',(-.2,0,-.88),(1.8,.8,.12),dark,.03)
# door panel with trim, latch, screws
box('door',(-.05,-.325,-.08),(.78,.04,.74),body,.03,4);box('doort',(-.05,-.318,-.08),(.83,.03,.79),steel,.03,4)
for x in(-.38,.28):
    for z in(-.4,.24):cyl('scw',(x,-.35,z),.018,.02,steel,'Y',24,.004)
cyl('knob',(.2,-.38,-.1),.055,.09,steel,'Y',48,.01);cyl('knob2',(-.3,-.38,-.3),.075,.07,dark,'Y',48,.012);box('plate',(-.1,-.35,.13),(.3,.012,.09),brass,.006)
# lamp house vents: slots that glow
gl=mat('glow',1,.5,emit=5.5)
box('lampin',(-.66,-.372,.12),(.4,.006,.34),gl)
for i in range(9):box('v',(-.66,-.385,-.05+i*.043),(.46,.035,.02),body,.006,2)
for x in(-.9,-.42):box('vf',(x,-.385,.12),(.03,.04,.42),steel,.008)
cyl('chim',(-.66,0,.66),.13,.34,body,seg=64,bev=.02);cyl('chimc',(-.66,0,.86),.17,.05,steel,seg=64,bev=.012)
for i in range(4):cyl('ring',(-.66,0,.58+i*.06),.138,.014,steel,seg=64,bev=.004)
# lens barrel along +x
for x,r,h,m in((.6,.2,.12,dark),(.72,.155,.2,steel),(.86,.17,.05,dark),(.95,.14,.16,steel),(1.07,.165,.1,dark)):cyl('ln',(x,-.06,.08),r,h,m,'X',72,.01)
for i in range(40):
    a=i*2*math.pi/40;k=box('kn',(1.07,-.06+.166*math.cos(a),.08+.166*math.sin(a)),(.09,.01,.01),dark);k.rotation_euler=(a,0,0)
le=mat('lens',1,.1,emit=70);cyl('le',(1.118,-.06,.08),.118,.012,le,'X',64)
# rollers and sprockets
for x,z,r in((.16,.44,.055),(.42,.5,.045),(-.2,.46,.045),(.42,-.32,.05)):
    cyl('ro',(x,-.4,z),r,.1,steel,'Y',48,.006);cyl('ro1',(x,-.455,z),r*1.35,.012,dark,'Y',48,.003);cyl('ro2',(x,-.345,z),r*1.35,.012,dark,'Y',48,.003)
# reel arms
def arm(a,b,m,w=.05):
    a,b=Vector(a),Vector(b);d=b-a;o=box('arm',(a+b)/2,(d.length,.05,w*2),m,.02);o.rotation_euler=(0,-math.atan2(d.z,d.x),0);return o
A=(-.42,-.25,1.5);B=(.98,-.25,1.3);arm((-.35,-.05,.4),(A[0],-.05,A[2]),dark);arm((.3,-.05,.35),(B[0],-.05,B[2]),dark)
def reel(c,R,fill):
    piv=link(bpy.data.objects.new('p',None));piv.location=c
    def add(o):o.parent=piv;return o
    n=5;seg=240
    for y in(-.062,.062):
        # plate with 5 rounded windows
        cu=bpy.data.curves.new('pl','CURVE');cu.dimensions='2D';cu.fill_mode='BOTH';cu.extrude=.006;cu.bevel_depth=.004;cu.bevel_resolution=2
        def loop(pts):
            sp=cu.splines.new('POLY');sp.points.add(len(pts)-1);sp.use_cyclic_u=True
            for p,q in zip(sp.points,pts):p.co=(q[0],q[1],0,1)
        loop([(R*math.cos(2*math.pi*i/seg),R*math.sin(2*math.pi*i/seg)) for i in range(seg)])
        for k in range(n):
            a0=2*math.pi*k/n;hw=.44;pts=[];ri,ro=R*.34,R*.84
            M=14
            for i in range(M+1):t=-1+2*i/M;pts.append((ro-(R*.09)*abs(t)**6,a0+t*hw))
            for i in range(M+1):t=1-2*i/M;pts.append((ri+(R*.06)*abs(t)**6,a0+t*hw*.72))
            loop([(r*math.cos(a),r*math.sin(a)) for r,a in pts][::-1])
        loop([(.03*math.cos(2*math.pi*i/40),.03*math.sin(2*math.pi*i/40)) for i in range(40)])
        o=link(bpy.data.objects.new('pl',cu),steel);o.rotation_euler=(math.pi/2,0,0);o.location=(0,y,0);add(o)
        # rolled rim
        import bmesh
        me=bpy.data.meshes.new('rim');v=[];f=[];N=160;K=12
        for i in range(N):
            for j in range(K):a=2*math.pi*i/N;b=2*math.pi*j/K;r=R+.011*math.cos(b);v.append((r*math.cos(a),y+.011*math.sin(b),r*math.sin(a)))
        for i in range(N):
            for j in range(K):f.append((i*K+j,((i+1)%N)*K+j,((i+1)%N)*K+(j+1)%K,i*K+(j+1)%K))
        me.from_pydata(v,[],f)
        for p in me.polygons:p.use_smooth=True
        add(link(bpy.data.objects.new('rim',me),steel))
    # wound film: thin rings
    q=.13
    while q<fill:
        o=cyl('f',(0,0,0),q,.098+random.uniform(-.004,.004),film,'Y',128);add(o);q+=.012
    add(cyl('hub',(0,0,0),.085,.17,steel,'Y',64,.01));add(cyl('hub2',(0,-.1,0),.045,.05,brass,'Y',6,.004))
    for k in range(5):a=2*math.pi*(k+.5)/5;add(cyl('rv',(R*.24*math.cos(a),-.072,R*.24*math.sin(a)),.011,.012,brass,'Y',20,.003))
    return piv
r1=reel(A,.62,.44);r2=reel(B,.54,.27)
# film path (thin strips)
def strip(pts,w=.09):
    v=[];f=[]
    for p in pts:v+=[(p[0],-.4-w/2,p[1]),(p[0],-.4+w/2,p[1])]
    for i in range(len(pts)-1):a=2*i;f.append((a,a+1,a+3,a+2))
    o=mesh('st',v,f,film,True);so=o.modifiers.new('s','SOLIDIFY');so.thickness=.004
import numpy as np
def bez(p0,p1,p2,p3,n=30):return [tuple((1-t)**3*np.array(p0)+3*(1-t)**2*t*np.array(p1)+3*(1-t)*t*t*np.array(p2)+t**3*np.array(p3)) for t in np.linspace(0,1,n)]
strip(bez((-.02,1.32),(.05,1.0),(.14,.7),(.105,.44)));strip(bez((.105,.44),(.12,.3),(.3,.36),(.28,.0)));strip(bez((.47,.5),(.62,.75),(.86,.85),(.74,1.2)))
# light
light('AREA',(-2.6,-1.6,3.0),(-.2,0,.6),65,1.1);light('AREA',(1.4,2.2,3.0),(.1,0,.9),150,.8);light('AREA',(-2.8,1.9,1.4),(-.3,0,.6),70,.7);light('AREA',(0,-4,-.4),(0,0,.2),5,2.5)
light('AREA',(-1.6,-4.6,3.4),(0,0,1.2),90,2.6);light('AREA',(3.2,-3.4,3.6),(.6,0,1.2),40,1.6)
light('SPOT',(1.13,-.06,.08),(5,-.06,.3),260,.1,spot_size=.5,spot_blend=.4)
# beam cone, glowing dust
bm=bpy.data.materials.new('beam');bm.use_nodes=True;t=bm.node_tree;t.nodes.clear();o=t.nodes.new('ShaderNodeOutputMaterial');e=t.nodes.new('ShaderNodeEmission');t.links.new(e.outputs[0],o.inputs['Volume'])
g=t.nodes.new('ShaderNodeNewGeometry');mp=t.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(.35,3,3);t.links.new(g.outputs['Position'],mp.inputs[0]);ns=t.nodes.new('ShaderNodeTexNoise');ns.inputs['Scale'].default_value=2.4;ns.inputs['Detail'].default_value=5;t.links.new(mp.outputs[0],ns.inputs['Vector'])
mr=t.nodes.new('ShaderNodeMapRange');mr.inputs[1].default_value=.32;mr.inputs[2].default_value=.7;mr.inputs[3].default_value=.35;mr.inputs[4].default_value=1.5;t.links.new(ns.outputs[0],mr.inputs[0]);t.links.new(mr.outputs[0],e.inputs[1])
cone=cyl('cone',(3.1,-.06,.2),.115,3.95,bm,'X',64,0,.62);cone.rotation_euler=(0,math.pi/2-.055,0)
C=cam((1.95,-5.6,1.15),(.52,0,.66),lens=39);C.data.dof.use_dof=True;C.data.dof.focus_distance=(Vector((.9,-.1,.4))-C.location).length;C.data.dof.aperture_fstop=1.6
s.render.film_transparent=False
if frames>1:
    ems=[(m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'],v) for m,v in((gl,5.5),(le,70))]
    spot=[l for l in bpy.data.lights if l.type=='SPOT'][0];pw=spot.energy
    for a,v in ems:a.default_value=0
    spot.energy=0;cone.hide_render=True;shot(OUT+'off.png')
    for a,v in ems:a.default_value=v
    spot.energy=pw;cone.hide_render=False
for i in range(frames):
    r1.rotation_euler=(0,-2*math.pi/5*i/frames,0);r2.rotation_euler=(0,-2*math.pi/5*i/frames,0)
    t0=time.time();shot(f'{OUT}{i:02}.png');print(i,time.time()-t0)
