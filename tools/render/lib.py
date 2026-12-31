import bpy,math,random
from mathutils import Vector
def reset(w,h,spp,exposure=0):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene;s.render.engine='CYCLES';c=s.cycles;c.device='CPU';c.samples=spp;c.use_adaptive_sampling=True;c.adaptive_threshold=.03
    c.use_denoising=True;c.max_bounces=5;c.diffuse_bounces=3;c.glossy_bounces=3;c.volume_bounces=0;c.sample_clamp_indirect=3;c.caustics_reflective=c.caustics_refractive=False
    s.render.resolution_x=w;s.render.resolution_y=h;s.render.resolution_percentage=100;s.view_settings.exposure=exposure;s.render.use_persistent_data=True
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True
    b=w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground')
    b.inputs[0].default_value=(0,0,0,1);b.inputs[1].default_value=0
    return s
def mat(n,col,rough=.5,metal=0,sheen=0,coat=0,bump=None,emit=None):
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;p=t.nodes['Principled BSDF'];p.inputs['Base Color'].default_value=(*([col]*3 if isinstance(col,(int,float)) else col),1)
    p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal;p.inputs['Sheen Weight'].default_value=sheen;p.inputs['Coat Weight'].default_value=coat
    if emit: p.inputs['Emission Color'].default_value=(1,1,1,1);p.inputs['Emission Strength'].default_value=emit
    if bump:
        x=t.nodes.new('ShaderNodeTexNoise');x.inputs['Scale'].default_value=bump[0];x.inputs['Detail'].default_value=6;b=t.nodes.new('ShaderNodeBump');b.inputs['Strength'].default_value=bump[1];b.inputs['Distance'].default_value=.02
        g=t.nodes.new('ShaderNodeTexCoord');t.links.new(g.outputs['Object'],x.inputs['Vector']);t.links.new(x.outputs[0],b.inputs['Height']);t.links.new(b.outputs[0],p.inputs['Normal'])
        r=t.nodes.new('ShaderNodeMapRange');r.inputs[3].default_value=max(.05,rough-.12);r.inputs[4].default_value=min(1,rough+.15);t.links.new(x.outputs[0],r.inputs[0]);t.links.new(r.outputs[0],p.inputs['Roughness'])
    return m
def link(o,m=None):
    bpy.context.scene.collection.objects.link(o)
    if m:o.data.materials.append(m)
    return o
def mesh(n,v,f,m,smooth=False):
    d=bpy.data.meshes.new(n);d.from_pydata(v,[],f);d.update()
    if smooth:
        for p in d.polygons:p.use_smooth=True
    return link(bpy.data.objects.new(n,d),m)
def box(n,c,s,m,bev=0,seg=3):
    x,y,z=[k/2 for k in s];v=[(a*x,b*y,d*z) for a in(-1,1) for b in(-1,1) for d in(-1,1)]
    o=mesh(n,v,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],m);o.location=c
    if bev:
        b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=seg
        for p in o.data.polygons:p.use_smooth=True
    return o
def cyl(n,c,r,h,m,axis='Z',seg=64,bev=0,r2=None):
    r2=r if r2 is None else r2;v=[];f=[]
    for z,q in((-h/2,r),(h/2,r2)):
        for i in range(seg):a=2*math.pi*i/seg;v.append((q*math.cos(a),q*math.sin(a),z))
    for i in range(seg):j=(i+1)%seg;f.append((i,j,seg+j,seg+i))
    f+=[tuple(range(seg))[::-1],tuple(range(seg,2*seg))]
    o=mesh(n,v,f,m);o.location=c;o.rotation_euler={'Z':(0,0,0),'Y':(-math.pi/2,0,0),'X':(0,math.pi/2,0)}[axis]
    for p in o.data.polygons:p.use_smooth=len(p.vertices)==4
    if bev:b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=3;b.limit_method='ANGLE'
    return o
def light(kind,loc,to,e,size=.3,col=(1,1,1),**k):
    d=bpy.data.lights.new('l',kind);d.energy=e;d.color=col
    if kind=='AREA':d.size=size
    elif kind in('SPOT','POINT'):d.shadow_soft_size=size
    for a,b in k.items():setattr(d,a,b)
    o=link(bpy.data.objects.new('l',d));o.location=loc
    if to:o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    return o
def cam(loc,to=None,lens=35,rot=None,**k):
    d=bpy.data.cameras.new('c');d.lens=lens
    for a,b in k.items():setattr(d,a,b)
    o=link(bpy.data.objects.new('c',d));o.location=loc;o.rotation_euler=rot or (Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler();bpy.context.scene.camera=o
    return o
def shot(path):
    s=bpy.context.scene;s.render.image_settings.file_format='PNG';s.render.filepath=path;bpy.ops.render.render(write_still=True)
def lathe(n,pts,m,seg=96,loc=(0,0,0)):
    v=[];f=[];K=len(pts)
    for i in range(seg):
        a=2*math.pi*i/seg
        for r,z in pts:v.append((r*math.cos(a),r*math.sin(a),z))
    for i in range(seg):
        for k in range(K-1):f.append((i*K+k,((i+1)%seg)*K+k,((i+1)%seg)*K+k+1,i*K+k+1))
    o=mesh(n,v,f,m,True);o.location=loc;return o
def smooth(pts,n=6):
    out=[]
    for i in range(len(pts)-1):
        p0=pts[max(0,i-1)];p1=pts[i];p2=pts[i+1];p3=pts[min(len(pts)-1,i+2)]
        for k in range(n):
            t=k/n;out.append(tuple(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3) for a,b,c,d in zip(p0,p1,p2,p3)))
    return out+[pts[-1]]
def imgmat(n,path,rough=.8,emit=0,coat=0):
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;p=t.nodes['Principled BSDF'];i=t.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(path,check_existing=True)
    t.links.new(i.outputs[0],p.inputs['Base Color']);p.inputs['Roughness'].default_value=rough;p.inputs['Coat Weight'].default_value=coat
    if emit:t.links.new(i.outputs[0],p.inputs['Emission Color']);p.inputs['Emission Strength'].default_value=emit
    return m
def sheet(n,w,h,m,bend=None,N=30,thick=0):
    v=[];f=[];uv=[]
    for j in range(N+1):
        for i in range(N+1):
            u,t=i/N,j/N;x,y=(u-.5)*w,(t-.5)*h;v.append((x,y,bend(u,t) if bend else 0));uv.append((u,t))
    for j in range(N):
        for i in range(N):a=j*(N+1)+i;f.append((a,a+1,a+N+2,a+N+1))
    o=mesh(n,v,f,m,True);l=o.data.uv_layers.new()
    for p in o.data.polygons:
        for li in p.loop_indices:l.data[li].uv=uv[o.data.loops[li].vertex_index]
    if thick:s=o.modifiers.new('s','SOLIDIFY');s.thickness=thick;s.offset=-1
    return o
def text(body,loc,size,m,par=None,rot=(0,0,0),font=None,align='CENTER',ex=0):
    c=bpy.data.curves.new('t','FONT');c.body=body;c.size=size;c.align_x=align;c.extrude=ex
    if font:c.font=bpy.data.fonts.load(font,check_existing=True)
    o=link(bpy.data.objects.new('t',c),m);o.location=loc;o.rotation_euler=rot;o.parent=par;return o
def woodmat(n,lo,hi,rough=.5,scale=(.9,16,1),coat=0):
    m=mat(n,.07,rough,coat=coat);t=m.node_tree;p=t.nodes['Principled BSDF'];tc=t.nodes.new('ShaderNodeTexCoord');mp=t.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=scale;x=t.nodes.new('ShaderNodeTexNoise');x.inputs['Scale'].default_value=3.4;x.inputs['Detail'].default_value=9;x.inputs['Distortion'].default_value=.6;r=t.nodes.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=.32;e[0].color=(lo,lo,lo,1);e[1].position=.72;e[1].color=(hi,hi,hi,1)
    t.links.new(tc.outputs['Object'],mp.inputs[0]);t.links.new(mp.outputs[0],x.inputs['Vector']);t.links.new(x.outputs[0],r.inputs[0]);t.links.new(r.outputs[0],p.inputs['Base Color']);return m
def glow(n,v,f,k,scale=(.5,.5,3)):
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;t.nodes.clear();o=t.nodes.new('ShaderNodeOutputMaterial');e=t.nodes.new('ShaderNodeEmission');e.inputs[1].default_value=k;t.links.new(e.outputs[0],o.inputs['Volume']);return mesh(n,v,f,m)
