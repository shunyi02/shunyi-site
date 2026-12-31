import sys;sys.path.insert(0,'/tmp/w/r')
from lib import *
import time
W,H,S,OUT=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
s=reset(W,H,S,0);random.seed(4)
wall=mat('wall',.16,.75,bump=(9,.25));trim=mat('trim',.42,.38,bump=(30,.08));gold=mat('gold',.5,.28,metal=1,bump=(40,.05));vel=mat('vel',.1,.85,sheen=1,bump=(160,.25));cur=mat('cur',.13,.8,sheen=.9,bump=(140,.15));wood=mat('wood',.045,.32,coat=.5,bump=(14,.06));carpet=mat('carpet',.05,.95,sheen=.4,bump=(220,.6));ceil=mat('ceil',.12,.85)
SY=22;SW=10.4;SH=5.85;SZ=5.15
def fz(y):return max(0,(13-y))*.075
# shell
mesh('floor',[(-9,-6,fz(-6)),(9,-6,fz(-6)),(9,13,0),(-9,13,0),(9,26,0),(-9,26,0)],[(0,1,2,3),(3,2,4,5)],carpet)
box('back',(0,26,6),(20,.3,14),wall);box('ceil',(0,10,11.2),(20,34,.3),ceil)
for x in(-1,1):
    box('w',(x*9.1,10,5),(.3,34,14),wall)
    box('dado',(x*8.9,10,1.35),(.14,34,.1),trim,.02);box('corn',(x*8.8,10,9.7),(.5,34,.35),trim,.06);box('corn2',(x*8.6,10,10.15),(.9,34,.3),trim,.06)
    for i in range(8):
        y=-3+i*3.3
        for k in(-.36,-.12,.12,.36):cyl('fl',(x*8.9,y+k,5.5),.13,8.2,trim,seg=24)
        box('cap',(x*8.8,y,9.35),(.5,1.15,.28),trim,.04);box('base',(x*8.8,y,1.0),(.5,1.15,.75),trim,.04)
        if i<7:
            yy=y+1.65
            box('panel',(x*8.94,yy,5.4),(.08,1.7,5.6),wall,.03)
            cyl('sc',(x*8.72,yy,5.2),.2,.5,gold,seg=32,r2=.26);cyl('sc2',(x*8.72,yy,4.86),.09,.22,gold,seg=32,r2=.2)
            for up,e in((1,420),(-1,150)):light('SPOT',(x*8.62,yy,5.2+up*.34),(x*8.8,yy,5.2+up*5),e,.09,spot_size=1.75,spot_blend=.9)
for i in range(9):box('beam',(0,-4+i*3.3,10.95),(17.4,.35,.45),ceil,.05)
# proscenium: stepped frames
for i,(a,d) in enumerate(((7.9,20.2),(7.3,20.6),(6.75,21.0))):
    top=9.6-i*.42;w=.6
    for x in(-1,1):box('pr',(x*(a),d,top/2),(w,.45,top),trim if i%2==0 else gold,.05)
    box('pt',(0,d,top+.1),(a*2+w,.45,.5),trim if i%2==0 else gold,.05)
box('stage',(0,20.6,.55),(17.6,3.6,1.1),wood,.04);box('lip',(0,18.78,1.06),(17.6,.12,.14),gold,.03)
# curtains
def curtain(x0,x1,z0,z1,y,n,amp):
    v=[];f=[];N=360;M=14
    for j in range(M+1):
        for i in range(N+1):
            u=i/N;t=j/M;x=x0+(x1-x0)*u;ph=u*n*2*math.pi
            v.append((x+.05*math.sin(ph*2+t),y+amp*(math.sin(ph+.5*math.sin(t*2.2+u*9))+.35*math.sin(ph*2.3+1+t))*(1-.25*t),z0+(z1-z0)*t))
    for j in range(M):
        for i in range(N):a=j*(N+1)+i;f.append((a,a+1,a+N+2,a+N+1))
    return mesh('cu',v,f,cur,True)
curtain(-6.7,-5.15,1.1,9,21.5,9,.16);curtain(5.15,6.7,1.1,9,21.5,9,.16)
v=[];f=[];N=400
for j in range(7):
    for i in range(N+1):
        u=i/N;t=j/6;x=-6.7+13.4*u;dr=.35*abs(math.sin(u*math.pi*7));v.append((x,21.2+.1*math.sin(u*230)*(1-.3*t),9-t*(.75-dr*.6)))
for j in range(6):
    for i in range(N):a=j*(N+1)+i;f.append((a,a+1,a+N+2,a+N+1))
mesh('val',v,f,cur,True)
# screen
mb=mat('mask',.01,.95);box('mask',(0,22.3,SZ),(12.4,.1,8),mb)
scr=bpy.data.materials.new('scr');scr.use_nodes=True;t=scr.node_tree;t.nodes.clear();em=t.nodes.new('ShaderNodeEmission');o=t.nodes.new('ShaderNodeOutputMaterial');t.links.new(em.outputs[0],o.inputs[0]);em.inputs[1].default_value=0
box('screen',(0,SY,SZ),(SW,.04,SH),scr)
# seats
def seatmesh():
    v=[];f=[];N=18;M=16
    for side in(0,1):
        for j in range(M+1):
            for i in range(N+1):
                u=i/N*2-1;t=j/M;top=.0
                hw=.27*(1-.10*t**3);x=u*hw;arch=.07*(1-u*u)
                z=.38+t*(.62+arch);cush=.055*(1-abs(u)**3)*(1-abs(2*t-1)**3)
                y=(.045+ (cush if side==0 else cush*.35))*(1 if side==0 else -1)-t*.12*-1
                v.append((x,y,z))
    K=(N+1)*(M+1)
    for s_ in(0,1):
        for j in range(M):
            for i in range(N):
                a=s_*K+j*(N+1)+i;q=(a,a+1,a+N+2,a+N+1);f.append(q if s_ else q[::-1])
    edge=[i for i in range(N+1)]+[j*(N+1)+N for j in range(1,M+1)]+[M*(N+1)+i for i in range(N-1,-1,-1)]+[j*(N+1) for j in range(M-1,0,-1)]
    for i in range(len(edge)):a,b=edge[i],edge[(i+1)%len(edge)];f.append((a,b,b+K,a+K))
    return v,f
v,f=seatmesh();proto=mesh('seat',v,f,vel,True);proto.data.normals_split_custom_set if 0 else None
sub=proto.modifiers.new('s','SUBSURF');sub.levels=sub.render_levels=1
cu=box('cush',(0,.27,.46),(.5,.46,.13),vel,.05,4);arm=box('arm',(.29,.2,.66),(.065,.46,.05),wood,.02);leg=box('leg',(.29,.14,.33),(.045,.36,.62),mat('iron',.08,.4,metal=1),.015)
parts=[proto,cu,arm,leg]
def put(x,y,lean=0):
    for p in parts:
        o=bpy.data.objects.new('i',p.data);bpy.context.scene.collection.objects.link(o)
        for m in p.modifiers:
            n=o.modifiers.new(m.name,m.type)
            for a in(('width','segments') if m.type=='BEVEL' else ('levels','render_levels')):setattr(n,a,getattr(m,a))
        o.location=(x+p.location.x,y+p.location.y,fz(y)+p.location.z);o.rotation_euler=(lean*(p is proto),0,0)
for r in range(16):
    y=1.6+r*1.02
    for c in range(-13,14):
        x=c*.6+(.3 if r%2 else 0)
        if abs(x)>7.9 or abs(abs(x)-4.7)<.62:continue
        put(x,y,random.uniform(-.015,.015))
for p in parts:p.hide_render=True
# aisle lights
for x in(-1,1):
    for r in range(0,16,2):light('POINT',(x*4.7,1.6+r*1.02,fz(1.6+r*1.02)+.12),None,5,.03)
# beam: glowing dust, no scattering, so no noise
ap=Vector((-5.2,-1.5,8.9));y1=SY-.05
mv=[tuple(ap+Vector((a*.06,0,b*.04))) for a,b in((-1,-1),(1,-1),(1,1),(-1,1))]+[(a*SW/2,y1,SZ+b*SH/2) for a,b in((-1,-1),(1,-1),(1,1),(-1,1))]
bm=bpy.data.materials.new('beam');bm.use_nodes=True;t=bm.node_tree;t.nodes.clear();o=t.nodes.new('ShaderNodeOutputMaterial');e=t.nodes.new('ShaderNodeEmission');t.links.new(e.outputs[0],o.inputs['Volume'])
g=t.nodes.new('ShaderNodeNewGeometry');sb=t.nodes.new('ShaderNodeVectorMath');sb.operation='SUBTRACT';sb.inputs[1].default_value=ap;t.links.new(g.outputs['Position'],sb.inputs[0])
sp=t.nodes.new('ShaderNodeSeparateXYZ');t.links.new(sb.outputs[0],sp.inputs[0])
# streaks: noise on direction (x/y, z/y), so they fan out from the lens
dx=t.nodes.new('ShaderNodeMath');dx.operation='DIVIDE';dz=t.nodes.new('ShaderNodeMath');dz.operation='DIVIDE'
for n,k in((dx,0),(dz,2)):t.links.new(sp.outputs[k],n.inputs[0]);t.links.new(sp.outputs[1],n.inputs[1])
cb=t.nodes.new('ShaderNodeCombineXYZ');t.links.new(dx.outputs[0],cb.inputs[0]);t.links.new(dz.outputs[0],cb.inputs[1])
ns=t.nodes.new('ShaderNodeTexNoise');ns.inputs['Scale'].default_value=34;ns.inputs['Detail'].default_value=3;t.links.new(cb.outputs[0],ns.inputs['Vector'])
mr=t.nodes.new('ShaderNodeMapRange');mr.inputs[1].default_value=.35;mr.inputs[2].default_value=.68;mr.inputs[3].default_value=.25;mr.inputs[4].default_value=1.5;t.links.new(ns.outputs[0],mr.inputs[0])
dv=t.nodes.new('ShaderNodeMath');dv.operation='DIVIDE';t.links.new(mr.outputs[0],dv.inputs[0]);ad=t.nodes.new('ShaderNodeMath');ad.operation='ADD';ad.inputs[1].default_value=2.2;t.links.new(sp.outputs[1],ad.inputs[0]);t.links.new(ad.outputs[0],dv.inputs[1])
ml=t.nodes.new('ShaderNodeMath');ml.operation='MULTIPLY';ml.inputs[1].default_value=.3;t.links.new(dv.outputs[0],ml.inputs[0]);t.links.new(ml.outputs[0],e.inputs[1])
beam=mesh('beamv',mv,[(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],bm)
C=cam((0,-2.6,3.55),lens=27,rot=(math.pi/2,0,0),shift_y=.035)
from bpy_extras.object_utils import world_to_camera_view as wc
bpy.context.view_layer.update()
print('RECT',[tuple(round(k,5) for k in wc(s,C,Vector((a*SW/2,SY-.02,SZ+b*SH/2)))[:2]) for a,b in((-1,1),(1,-1))])
for m in sys.argv[5].split(','):
    on=m=='on';em.inputs[1].default_value=2.6 if on else 0;beam.hide_render=not on
    for l in bpy.data.lights:
        l['e']=l.get('e',l.energy);l.energy=0 if on else l['e']
    t0=time.time();shot(f'{OUT}_{m}.png');print(m,time.time()-t0)
