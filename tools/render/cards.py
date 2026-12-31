import sys;sys.path.insert(0,'/tmp/w/r')
from lib import *
import time,os
W,H,S,OUT,NF=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4],int(sys.argv[5]);only=[int(x) for x in sys.argv[6].split(',')] if len(sys.argv)>6 else range(NF)
s=reset(W,H,S,0);random.seed(11)
wood=mat('wood',.07,.55);t=wood.node_tree;p=t.nodes['Principled BSDF'];tc=t.nodes.new('ShaderNodeTexCoord');mp=t.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(.9,16,1);n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=3.4;n.inputs['Detail'].default_value=9;n.inputs['Distortion'].default_value=.6;r=t.nodes.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.32;r.color_ramp.elements[0].color=(.018,.018,.018,1);r.color_ramp.elements[1].position=.72;r.color_ramp.elements[1].color=(.13,.13,.13,1)
t.links.new(tc.outputs['Object'],mp.inputs[0]);t.links.new(mp.outputs[0],n.inputs['Vector']);t.links.new(n.outputs[0],r.inputs[0]);t.links.new(r.outputs[0],p.inputs['Base Color'])
box('desk',(0,0,-.05),(12,8,.1),wood)
paper=[mat('pa%d'%i,c,.8,bump=(40,.04)) for i,c in enumerate((.78,.7,.62))];ink=mat('ink',.03,.7);line=mat('line',.3,.8);red=mat('hl',.45,.8)
fnt=bpy.data.fonts.load('/tmp/w/r/tw.ttf') if os.path.exists('/tmp/w/r/tw.ttf') else None
def text(body,x,y,z,size,par,m):
    c=bpy.data.curves.new('t','FONT');c.body=body;c.size=size;c.font=fnt or c.font;o=link(bpy.data.objects.new('t',c),m);o.location=(x,y,z);o.parent=par;return o
CW,CH=1.05,.66
def card(i,title,sub):
    N=14;v=[];f=[];c1,c2=random.uniform(-.018,.03),random.uniform(-.012,.02)
    for j in range(N+1):
        for k in range(N+1):u=k/N*2-1;w=j/N*2-1;v.append((u*CW/2,w*CH/2,0))
    for j in range(N):
        for k in range(N):a=j*(N+1)+k;f.append((a,a+1,a+N+2,a+N+1))
    o=mesh('card',v,f,paper[i%3],True);so=o.modifiers.new('s','SOLIDIFY');so.thickness=.006;so.offset=-1
    for pl in o.data.polygons:pl.use_smooth=False
    z=.0016
    text(title,-CW*.44,CH*.21,z,.105,o,ink)
    for q in range(3 if i%2 else 4):
        y=CH*.06-q*.105;m=mesh('l',[(-CW*.44,y-.0025,z),(CW*.44,y-.0025,z),(CW*.44,y+.0005,z),(-CW*.44,y+.0005,z)],[(0,1,2,3)],line);m.parent=o
    text(sub,-CW*.44,CH*.065,z,.066,o,ink)
    b=mesh('h',[(CW*.40,-CH*.4,z),(CW*.44,-CH*.4,z),(CW*.44,CH*.4,z),(CW*.40,CH*.4,z)],[(0,1,2,3)],line);b.parent=o
    return o
D=[('Acclaim Systems','Digital Systems Engineer'),('Plover Trip','Product Specialist'),('Onnet Consulting','Software Developer')]
G=['Requirements','Process map','Data model','Data import','Build','Testing','Rollout','Training','Onboarding','Supplier APIs','Travel news AI','Support','RAG chatbot','Python modules','Customising','UAT']
items=[]
for i in range(27):
    col=i%3;lvl=i//3
    if lvl==8:t_,u_=D[col]
    else:t_=G[(i*5)%len(G)];u_='Record %03d'%(41+i*17)
    o=card(i,t_,u_);a=random.uniform(0,6.28);
    P0=Vector((random.uniform(-2.1,2.1),random.uniform(-1.15,1.2),.01+.0085*i));R0=(random.uniform(-.03,.03),random.uniform(-.03,.03),random.uniform(-1.5,1.5))
    if lvl==8:P0.x=(-1.5,.15,1.55)[col];P0.y=(.35,-.55,.5)[col];R0=(.02,-.02,(-.5,.32,.62)[col])
    P1=Vector(((col-1)*1.4+random.uniform(-.008,.008),random.uniform(-.008,.008),.01+.0085*lvl));R1=(0,0,random.uniform(-.012,.012))
    items.append((o,P0,R0,P1,R1,lvl,col))
light('AREA',(-2.8,1.9,2.6),(0,0,0),120,.9);light('AREA',(3.4,-1.5,3.4),(0,0,0),18,2.5)
light('SPOT',(-1.2,2.6,3.4),(.1,0,0),420,.12,spot_size=.95,spot_blend=.8)
for l in bpy.context.scene.objects:
    if l.type=='LIGHT':l.visible_glossy=False
C=cam((0,-3.5,3.5),(0,-.02,0),lens=42);C.data.dof.use_dof=True;C.data.dof.focus_distance=(C.location-Vector((0,.05,0))).length;C.data.dof.aperture_fstop=1.1
def ez(u):u=max(0,min(1,u));return u*u*u*(u*(u*6-15)+10)
for i in only:
    T=i/(NF-1)
    for k,(o,P0,R0,P1,R1,lvl,col) in enumerate(items):
        st=.10+.055*lvl+.018*col;u=ez((T-st)/.30);p=P0.lerp(P1,u);p.z+=.42*math.sin(math.pi*u)*(1 if u<1 else 0)*(.6+.4*(lvl/8))
        o.location=p;o.rotation_euler=[a+(b-a)*u for a,b in zip(R0,R1)];o.rotation_euler.x+=.22*math.sin(math.pi*u)
    C.location=Vector((.35-.35*T,-3.6+.15*T,3.65-.25*T));C.rotation_euler=(Vector((0,-.02,0))-C.location).to_track_quat('-Z','Y').to_euler()
    t0=time.time();shot(f'{OUT}{i:03}.png');print(i,round(time.time()-t0,1),flush=True)
