# The shots that join the scenes: "curtain" (trophies -> lobby), "push" (lobby -> The Agents poster), "table" (poster -> page on the table)
import sys,textwrap;sys.path.insert(0,'/tmp/w/r');A=sys.argv[:]
KIND,W,H,S,NF=A[1],int(A[2]),int(A[3]),int(A[4]),int(A[5]);only=[int(x) for x in A[6].split(',')] if len(A)>6 else range(NF)
src=open('/tmp/w/r/clips.py').read();sys.argv=['x','none',str(W),str(H),str(S),'2']
pre,rest=src.split("if K=='awards':\n",1);aw,rest=rest.split("elif K=='lobby':\n",1);lo=rest.split("\nelse:\n",1)[0]
ONLY=only;FN=NF;exec(pre);import time;only=ONLY;NF=FN
ded=textwrap.dedent
def lerp(a,b,m):return a+(b-a)*m
if KIND=='curtain':
    exec(ded(aw));award=frame;cu=bpy.data.objects['cu'];C1=C
    import bmesh
    bm_=bmesh.new();bm_.from_mesh(cu.data);bmesh.ops.delete(bm_,geom=[q for q in bm_.faces if min(v.co.x for v in q.verts)<0<=max(v.co.x for v in q.verts)],context='FACES');bm_.to_mesh(cu.data);bm_.free()
    X0=[v.co.x for v in cu.data.vertices]
    for v in bpy.data.objects['fl'].data.vertices:
        if v.co.y>0:v.co.y=2.05
    AL,AR,AG=L[:],R[:],G[:];AA=[l for l in bpy.context.scene.objects if l.type=='LIGHT' and l not in AL+AR];ae=[l.data.energy for l in AA];st_=star
    old=set(bpy.context.scene.objects);exec(ded(lo));C.data.lens=33;OX,OY=.5,5.35;big=None
    for o in bpy.context.scene.objects:
        if o not in old and not o.parent:
            o.location.x+=OX;o.location.y+=OY
            if o.type=='LIGHT':
                o.visible_camera=False
                if o.data.size==4:big=o
            if o.name.startswith('fl') and o.type=='MESH' and len(o.data.vertices)==8:o.location.z-=.003
    be=big.data.energy;s.camera=C1;C=C1;award(1);P0=C1.location.copy();f0=C1.data.dof.focus_distance;le=[l.data.energy for l in AL+AR];gs=AG[0].data.materials[0].node_tree.nodes['Emission'].inputs[1].default_value
    d=C1.matrix_world.to_quaternion()@Vector((0,0,-1));bpy.context.view_layer.update();d=C1.matrix_world.to_quaternion()@Vector((0,0,-1));A0=P0+d*((OY-P0.y)/d.y);P1=Vector((0,OY-2.75,1.72));A1=Vector((.16+OX,OY,1.9))
    def frame(t):
        g=2.3*ez(t/.6);m=ez((t-.08)/.92);k=1-ez((t-.45)/.35)
        for v,x in zip(cu.data.vertices,X0):v.co.x=(-6+(x+6)*(6-g)/6) if x<0 else (6-(6-x)*(6-g)/6)
        cu.data.update();cu.visible_shadow=t<.6
        C1.location=P0.lerp(P1,m);aim(C1,A0.lerp(A1,m));C1.data.lens=lerp(42,33,m);C1.data.dof.aperture_fstop=lerp(2.2,22,m**2);C1.data.dof.focus_distance=lerp(f0,3.2,m)
        for l,e in zip(AL+AR,le):l.data.energy=e*k
        for l,e in zip(AA,ae):l.data.energy=e*k
        for q in AG:q.hide_render=k<.05;q.data.materials[0].node_tree.nodes['Emission'].inputs[1].default_value=gs*k
        big.data.energy=be*ez((t-.35)/.5)
elif KIND=='push':
    exec(ded(lo));lob=frame;lob(1);P0=C.location.copy();bpy.context.view_layer.update();d=C.matrix_world.to_quaternion()@Vector((0,0,-1));A0=P0+d*(-P0.y/d.y)
    P1=Vector((X[2],-.975,2.143));A1=Vector((X[2],0,2.143))
    def frame(t):
        m=ez(t);n=ez(t*1.25);p=P0.lerp(P1,m);p.x=lerp(P0.x,P1.x,n);C.location=p;a=A0.lerp(A1,n);aim(C,a)
else:
    t_=open('/tmp/w/r/still.py').read();fn=t_[t_.index('def agents():'):t_.index('def trading():')];exec(fn);random.seed(5);agents();C=s.camera
    o=sheet('pg',.29,.38,imgmat('pg','/tmp/w/r/tx_page0.png'),None,2);o.location=(0,-.85,.7705)
    P0=Vector((0,-5.3,4.0));A0=Vector((0,.1,1.02));P1=Vector((.02,-1.375,1.345));A1=Vector((.008,-.87,.77))
    def frame(t):
        m=ez(t);C.location=P0.lerp(P1,m);aim(C,A0.lerp(A1,min(1,m*1.15)));C.data.lens=lerp(53.9,40,m)
for i in only:
    frame(i/(NF-1));t0=time.time();shot(f'/tmp/w/r/L{KIND}_{i:03}.png');print(KIND,i,round(time.time()-t0,1),flush=True)
