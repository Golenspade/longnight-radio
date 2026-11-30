"""Six first-person consumption clips. Blender -b -P goods.py -- NATIVE_BLEND_DIR OUT [IDs...].

The split source .blend files are built by art/props/goods/build.py and
art/props/story/build.py. Output projects keep the original meshes, motion rigs and materials.
"""
import math
import random
import sys
from pathlib import Path

import bpy
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
import studio as s

D = math.radians
TAU = math.tau
SIZES = {'electrolyte':96,'virtual-b':84,'ice-fu':84,'verdict-chart':90,'lotus-sticks':98,'friends-chu':96}


def product(key,size,center):
    root,objects=s.load_prop(SOURCES/(key+'.blend'),key+' | operator handling rig',size,center)
    return root,root.children[0],objects


def local_group(name, parent, objects, origin):
    group=s.empty(name)
    group.parent=parent
    group.location=origin
    bpy.context.view_layer.update()
    for obj in objects:
        mw=obj.matrix_world.copy()
        obj.parent=group
        obj.matrix_world=mw
    bpy.context.view_layer.update()
    return group


def sample(obj,point,frame):
    bpy.context.scene.frame_set(frame)
    return tuple(obj.matrix_world@Vector(point))


def transforms(obj,keys):
    size=obj.scale.copy()
    for frame,xyz,angles,factor in keys:
        s.pose(obj,frame,xyz,tuple(D(a) for a in angles),tuple(v*factor for v in size))


def hand(name,side,targets,rad=.092):
    """The taper wraps toward an explicitly sampled point on a moving original mesh."""
    poses=[]
    for f,point in targets:
        x,y,z=point
        ps=[(side*1.82,-2.38,.10),(side*1.32,-1.66,.23),
            (x+side*.58,min(y-.47,-.38),max(.14,z-.27)),
            (x+side*.32,y-.26,z-.11),(x+side*.16,y-.10,z+.005),
            (x+side*.071,y-.031,z+.025),(x,y,z)]
        poses.append((f,ps))
    return s.tentacle(name,poses,rad)


def off(side):return (side*2.1,-1.40,.05)


def attach(ob,parent):
    ob.parent=parent
    return ob


def dim(ob,frames,scale):
    for f,mul in frames:
        s.pose(ob,f,scale=tuple(v*mul for v in scale))


def liquid_stream(anchor,mouth,start,end,kind):
    water=s.material('Cool liquid | '+kind,'8bdfdf' if kind=='water' else 'c5df67',.13,.18)
    shader=water.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Transmission Weight'].default_value=.16
    shader.inputs['Alpha'].default_value=.78
    cu=bpy.data.curves.new('Pouring liquid continuous arc','CURVE')
    cu.dimensions='3D';cu.resolution_u=14;cu.bevel_depth=.028 if kind=='water' else .024;cu.bevel_resolution=4;cu.use_fill_caps=True
    spline=cu.splines.new('NURBS');spline.points.add(4);spline.order_u=4;spline.use_endpoint_u=True
    jet=bpy.data.objects.new('Actual pour from drinking aperture',cu)
    bpy.context.collection.objects.link(jet);cu.materials.append(water)
    for k in range(start-1,end+3):
        lip=Vector(sample(anchor,mouth,k))
        amt=max(.001,min(1,(k-start+1)/4,(end-k+1)/4))
        for i,bp in enumerate(spline.points):
            t=i/4
            pos=lip+Vector(((-.041+.013*math.sin(k*.23))*t,-.48*t,-.15*t-.25*t*t))*amt
            bp.co=(*pos,1);bp.radius=(1.06-.53*t)*amt
            bp.keyframe_insert('co',frame=k);bp.keyframe_insert('radius',frame=k)
    dim(jet,[(1,.001),(start-1,.001),(start,1),(end-1,1),(end+1,.001)],(1,1,1))
    rng=random.Random(start*13)
    for i in range(7):
        f=start+3+i*(end-start-7)//7
        lip=Vector(sample(anchor,mouth,f))
        jitter=Vector((rng.uniform(-.08,.08),rng.uniform(-.20,-.13),rng.uniform(-.14,-.07)))
        drop=s.uv('Separated pour droplets',lip,(1,1,1),water,12)
        dims=(.014,.016,.025)
        for n,pt,fac in [(f-1,lip,.001),(f,lip,1),(f+4,lip+jitter,1),(f+9,lip+jitter*2+Vector((0,-.12,-.21)),.008)]:
            s.pose(drop,n,pt,scale=tuple(val*fac for val in dims))


def floor_and_follow():
    """The near edge of the authored service table is y=-3.4; the lower deck is z=-1.14."""
    deck=s.material('Walkway graphite floor paint','586769',.73,.24)
    channels=s.material('Recessed expansion joints','25383a',.78,.25)
    safety=s.material('Faded safety brass paint','cead56',.69,.09)
    frame=s.material('Worktop frame black iron','35484a',.55,.48)
    s.box('Walkway beneath the bench',(0,-4.70,-1.22),(11,6,.16),channels,.02)
    for row in range(3):
        for col in range(7):
            x=col*1.12-3.36+(row%2)*.21; y=-3.36-row*.92
            s.box('Non-slip steel deck plate',(x,y,-1.164),(1.102,.902,.043),deck,.012)
            for a,b in ((-.485,-.38),(.485,.38)):
                s.rod('Floor bolt',(x+a,y+b,-1.146),(x+a,y+b,-1.139),.019,frame,8)
    for i in range(-12,13):
        stripe=s.box('Worn angled caution dash',(i*.26,-3.38,-1.139),(.093,.28,.003),safety,.002)
        stripe.rotation_euler.z=-.56
    for x in (-1.42,1.45):
        s.box('Station bench leg',(x,-3.18,-.66),(.14,.18,1.07),frame,.02)
        s.box('Bench mounting shoe',(x,-3.18,-1.095),(.25,.31,.08),frame,.025)
    s.box('Bench front apron',(0,-3.28,-.235),(9,.11,.30),frame,.02)
    s._area('Low spill from walkway',(-1.3,-5.3,1.45),(0,-3.86,-1.1),68,(.83,.92,1),2.1)
    camera=bpy.context.scene.camera
    for f,point,target,lens in [(1,(0,-4.5,2.45),(0,0,.67),42),(63,(0,-4.5,2.45),(0,0,.67),42),
        (67,(0,-4.67,2.21),(-.04,-1.21,.77),40),(73,(0,-4.92,1.93),(-.07,-3.12,.44),37),
        (78,(-.02,-5.07,1.74),(-.19,-3.69,-.28),37),(84,(-.03,-5.17,1.65),(-.29,-3.90,-.82),38),
        (90,(-.03,-5.14,1.68),(-.33,-3.91,-.76),38),(96,(-.04,-5.14,1.66),(-.38,-3.94,-.80),38)]:
        camera.location=point;s.aim(camera,target)
        s.pose(camera,f,point,camera.rotation_euler.copy());camera.data.lens=lens;camera.data.keyframe_insert('lens',frame=f)


def electrolyte():
    floor_and_follow()
    root,anchor,parts=product('electrolyte',1.53,(-.02,.02,.77))
    cap=local_group('Separate screw cap and stamped crown',anchor,
        [o for o in parts if o.name.startswith(('Fluted screw cap','Closure stamping','Closure top','Minted cap monogram'))],(0,0,.95))
    for f,loc,rz in [(1,(0,0,.95),0),(12,(0,0,.95),0),(18,(0,0,.985),-83),(24,(0,0,1.02),-196),(29,(.17,0,1.24),-245),(34,(.56,-.02,1.16),-264)]:
        s.pose(cap,f,loc,(0,0,D(rz)))
    # Once free, the cap stays on the worktop while the bottle moves toward the operator.
    cap_flight=s.empty('Released cap in station coordinates')
    bpy.context.scene.frame_set(33);bpy.context.view_layer.update()
    held=cap.matrix_world.copy()
    # World-space constraint takes over the cocked, freed cover without a spatial discontinuity.
    cap_flight.matrix_world=held
    constraint=cap.constraints.new('COPY_TRANSFORMS');constraint.target=cap_flight
    constraint.influence=0;constraint.keyframe_insert('influence',frame=32)
    constraint.influence=1;constraint.keyframe_insert('influence',frame=33)
    for f,loc,rot in [(33,held.translation,held.to_euler()),(39,(.78,.01,.79),(D(18),D(25),D(32))),
                      (47,(.91,.18,.10),(D(1),D(4),D(72))),(50,(.95,.20,.16),(D(9),D(15),D(84))),(55,(.98,.22,.085),(0,0,D(90)))]:
        s.pose(cap_flight,f,loc,rot)
    neck=s.material('Open shaded PET neck','28474a',.28)
    attach(s.uv('Revealed dark mouth of bottle',(0,0,.902),(.165,.165,.007),neck),anchor)
    ring=s.material('Thick inner PET lip','b7e6df',.2,.14)
    for i in range(3):
        pts=[(.177*math.cos(TAU*j/40),.177*math.sin(TAU*j/40),.875+i*.018+.009*j/40) for j in range(41)]
        attach(s.path('Exposed bottle screw thread',pts,.005,ring),anchor)
    transforms(root,[(1,(-.04,.01,.77),(0,-3,-4),1),(12,(-.04,.01,.77),(0,-3,-4),1),(24,(-.05,.02,.78),(0,-1,2),1),
        (31,(-.05,.02,.84),(1,-2,0),1),(38,(-.12,-.52,1.01),(30,-5,-4),1),(45,(-.14,-1.48,1.56),(68,-8,0),1),
        (54,(-.05,-1.80,1.72),(98,-11,-3),1),(62,(.02,-1.68,1.64),(109,-9,-3),1),
        (69,(.10,-2.17,.99),(33,-17,-6),1),(73,(.06,-3.19,.57),(14,-34,-9),1),
        (77,(-.05,-3.63,.16),(11,-55,-17),1),(82,(-.24,-3.85,-.805),(2,-91,-14),1),
        (86,(-.31,-3.88,-.69),(-9,-82,-17),1),(89,(-.36,-3.91,-.798),(0,-90,-20),1),(96,(-.48,-3.96,-.808),(0,-90,-27),1)])
    liquid=next(o for o in parts if o.name.startswith('Electrolyte with curved'))
    for f,ratio in [(1,1),(40,1),(50,.71),(61,.13),(65,.015),(70,.001)]:
        s.pose(liquid,f,loc=(0,0,-.95*(1-ratio)),scale=(1,1,ratio))
    left=[(k,sample(anchor,(-.20,-.34,-.02),k)) for k in [1,12,24,31,38,45,54,62,69,73]]
    hand('Left tentacle cradles PET waist',-1,left+[(79,(-.77,-3.13,.40)),(86,(-1.35,-2.95,.60)),(96,off(-1))])
    targets=[(1,off(1)),(6,(.63,-.29,1.03))]
    targets += [(k,sample(cap,(.14,-.115,.085),k)) for k in [12,18,24,29,33]]
    hand('Right tentacle grips and unscrews',1,targets+[(39,(.77,-.06,.93)),(47,off(1)),(96,off(1))],.075)
    liquid_stream(anchor,(0,-.04,.91),40,63,'water')


def virtual_b():
    root,anchor,_=product('virtual-b',.74,(0,-.22,.77))
    toss=[(1,(-.04,-.36,.72),(48,-8,-11),1),(12,(-.03,-.28,.67),(35,-9,-10),1),
        (17,(-.09,-.24,.56),(46,-5,-7),1),(19,(-.08,-.17,.74),(39,-5,-8),1),
        (25,(-.04,-.04,1.16),(100,-6,-3),1),(31,(.01,.04,1.29),(173,-3,2),1),
        (37,(.06,.08,1.37),(232,1,5),1),(43,(.10,.065,1.28),(291,4,6),1),
        (48,(.12,.03,1.12),(344,4,5),1),(53,(.14,-.045,.95),(399,1,1),1),
        (56,(.14,-.055,.80),(399,0,0),1),(58,(.14,-.055,.78),(399,0,0),1.09),
        (63,(.14,-.055,.79),(410,0,0),.001)]
    transforms(root,[(f,loc,(rx-45,ry,rz),size) for f,loc,(rx,ry,rz),size in toss])
    pts=[(1,(-.18,-.40,.58)),(12,(-.16,-.34,.52)),(17,(-.19,-.33,.43)),(19,(-.17,-.27,.67)),(24,(-.18,-.18,.92)),(32,(-.30,-.35,.67)),(49,(-.20,-.33,.46)),(58,(.01,-.21,.57)),(75,off(-1)),(84,off(-1))]
    hand('Coin balanced on a flicking tentacle',-1,pts,.105)
    gold=s.material('Newly credited gold','f7cf68',.26,.68,.10)
    edge=s.material('Currency face highlight','fff0af',.22,.38,.18)
    rng=random.Random(228)
    for i in range(13):
        theta=i*2.4
        cx=.14+math.sin(theta)*(.15+.23*rng.random());cz=.81+math.cos(theta)*(.16+.2*rng.random())
        coin=s.empty('Payment token %02d'%i)
        disc=attach(s.rod('Coin blank',(0,-.025,0),(0,.025,0),.105,gold,36),coin)
        mark=attach(s.text_label('Stamped payment mark','B',(0,-.028,-.052),.144,edge,(math.pi/2,0,0),'CENTER'),coin)
        f=56+i%4
        for k,xyz,sc,angle in [(1,(.14,-.055,.80),.001,0),(f,(.14,-.055,.80),.001,0),
            (f+5,(cx,-.14+rng.uniform(-.13,.13),cz),.70+rng.random()*.32,theta),
            (f+10,(cx+(.13+.07*i),-.23,cz+.15),.75,theta+1),
            (72+i%5,(1.45,-1.02,.20+.02*i),.001,theta+2)]:
            s.pose(coin,k,xyz,(0,D(7*i),angle),sc)


def ice_fu():
    root,anchor,parts=product('ice-fu',1.32,(0,.04,.68))
    transforms(root,[(1,(0,.04,.67),(0,-2,-6),1),(8,(0,.04,.68),(0,-1,-4),1),
       (15,(0,.04,.67),(0,-2,-5),1),(23,(0,.04,.67),(0,-1,-4),1)])
    baseline=root.scale.x;center=root.location.copy()
    for f,xy,h,z in [(23,1,1,.67),(30,.99,.97,.65),(39,.94,.78,.53),(48,.82,.49,.345),
                    (55,.64,.25,.18),(61,.39,.080,.063),(65,.001,.001,.012)]:
        s.pose(root,f,loc=(0,.04,z),scale=(baseline*xy,baseline*xy,baseline*h))
    water=s.material('Pool of meltwater','69a6b1',.115,.27)
    stain=s.material('Caustic edge of pooling ice','9fdde2',.18,.16)
    rng=random.Random(3702)
    for i in range(10):
        angle=TAU*i/10
        x=.31*math.cos(angle);y=.20*math.sin(angle)
        puddle=s.uv('Coalescing rivulet',(x,y,.008),(1,1,1),water,32)
        shape=(.34+rng.random()*.14,.22+rng.random()*.13,.014+rng.random()*.006)
        dim(puddle,[(1,.001),(23+i%5,.001),(40,.33),(55,.83),(65,1),(70,1),(75,.59),(80,.001)],shape)
    for i in range(17):
        theta=rng.uniform(0,TAU)
        frame=34+i%15
        p=Vector((.43*math.cos(theta),.04+.40*math.sin(theta),rng.uniform(.17,.73)))
        drop=s.uv('Bead falls from thawing crystal',p,(1,1,1),stain,14);shape=(.018,.017,.035)
        s.pose(drop,1,p,scale=.0001);s.pose(drop,frame-1,p,scale=.0001)
        s.pose(drop,frame,p,scale=shape);s.pose(drop,frame+5,(p.x,p.y,.04),scale=shape)
        s.pose(drop,frame+7,(p.x,p.y,.014),scale=(.033,.032,.005));s.pose(drop,frame+10,(p.x,p.y,.014),scale=.0001)
    hand('Fingertip steadies ice then recoils',-1,[(1,(-.49,-.27,.33)),(8,(-.48,-.27,.35)),(15,(-.49,-.27,.33)),(22,(-.47,-.27,.35)),(28,(-.62,-.40,.42)),(40,off(-1)),(84,off(-1))],.080)


def verdict_chart():
    root,anchor,_=product('verdict-chart',1.64,(-.10,.15,.68))
    transforms(root,[(1,(-.09,.04,.64),(-41,-3,-4),1),(13,(-.09,.04,.67),(-29,-2,-4),1),
        (20,(-.09,.04,.67),(-29,-2,-4),1),(59,(-.09,.04,.67),(-29,-2,-4),1),
        (68,(-.12,.055,.64),(-39,-5,-6),1),(73,(-.17,.03,.75),(-36,-8,-12),1),
        (80,(-.98,-.31,.53),(-47,-20,-29),.92),(86,(-2.3,-1.12,.15),(-61,-37,-40),.24),(90,(-2.45,-1.31,.04),(-70,-39,-47),.001)])
    # Printed form 1050 × 1240, first of the three checkbox columns centered at x=789.
    # Endpoints follow all twelve original question rows.
    strike=[(.38+(.043 if i%2 else -.043),-.077,.55-i*.104) for i in range(13)]
    cu=bpy.data.curves.new('Fresh correction ink','CURVE');cu.dimensions='3D';cu.bevel_depth=.012;cu.bevel_resolution=3;cu.use_fill_caps=True
    sp=cu.splines.new('POLY');sp.points.add(len(strike)-1)
    for p,xyz in zip(sp.points,strike):p.co=(*xyz,1)
    ink=bpy.data.objects.new('Cross out first verdict column in real time',cu)
    bpy.context.collection.objects.link(ink);ink.parent=anchor
    cu.materials.append(s.material('Wet vermilion pencil mark','ab382f',.45))
    for i in range(13):
        cu.bevel_factor_end=i/12;cu.keyframe_insert('bevel_factor_end',frame=23+2.75*i)
    cu.bevel_factor_end=0;cu.keyframe_insert('bevel_factor_end',frame=1)
    # A steel-ferruled grease pencil; the animated empty sits on the actual graphite tip.
    body=s.material('Ochre pencil lacquer','d19c4f',.46)
    wood=s.material('Cut cedar','dcb787',.70)
    red=s.material('Vermilion grease core','a03431',.36)
    brass=s.material('Clipped brass ferrule','b58855',.34,.54)
    pencil=s.empty('Writing implement • nib tracking origin')
    for name,tip,end,r,mat,vertices in [('Graphite lead',0,.028,.011,red,12),('Tapered cedar',.023,.10,.026,wood,12),('Hexagonal barrel',.088,.62,.036,body,6),('Ferrule',.605,.655,.038,brass,32),('Red end cap',.653,.679,.032,red,24)]:
        if tip<=.023:
            bpy.ops.mesh.primitive_cone_add(vertices=24,radius1=.002 if tip==0 else .010,radius2=r,depth=end-tip,location=(0,0,(end+tip)/2))
            ob=s.finish(bpy.context.object,name,mat)
        else:ob=s.rod(name,(0,0,tip),(0,0,end),r,mat,vertices)
        attach(ob,pencil)
    keys=[(1,(1.30,-.66,.67)),(12,(.72,-.43,1.23)),(19,sample(anchor,strike[0],19))]
    keys.extend((23+2.75*i,sample(anchor,xyz,round(23+2.75*i))) for i,xyz in enumerate(strike))
    keys.extend([(59,sample(anchor,(.43,-.19,-.69),59)),(68,(.69,-.49,.73)),(83,off(1))])
    for f,xyz in keys:s.pose(pencil,f,xyz,(D(33),D(36),D(-9)))
    hand('Right tentacle grips the grease pencil',1,[(f,sample(pencil,(0,0,.31),round(f))) for f,xyz in keys],.078)
    hand('Left tentacle steadies paper and removes spent form',-1,[(f,sample(anchor,(-.55,-.07,-.21),f)) for f in [1,13,20,58,68,73,80]]+[(86,off(-1)),(90,off(-1))],.096)


def lotus_sticks():
    root,anchor,parts=product('lotus-sticks',1.44,(-.36,.04,.73))
    # Two complete biscuit shafts extend into the existing foil pocket; their original dipped ends
    # and flecks travel with their own shaft when separated from the carton.
    hand('Left tentacle against carton board',-1,[(1,(-.62,-.145,.51)),(36,(-.60,-.149,.54)),(62,(-.61,-.151,.52)),(91,(-.62,-.15,.51)),(98,(-.61,-.155,.50))])
    fingers=[(1,off(1)),(8,(.52,-.51,.91))]
    sticks=sorted([o for o in parts if o.name.startswith('Baked biscuit stick')],key=lambda o:o.location.x)
    for ix,grab,clear,bite in [(6,16,24,43),(3,52,59,84)]:
        stick=sticks[ix];cx,cy=stick.location.x,stick.location.y
        h=max(v.co.z for v in stick.data.vertices)
        end=attach(s.rod('Full baked handle inside carton',(cx,cy,-.69),(cx,cy,.371),.032,stick.data.materials[0],24),anchor)
        members=[stick,end]
        members.extend(o for o in parts if o.name.startswith('Chocolate-dipped tip') and abs(o.location.x-cx)<.001)
        members.extend(o for o in parts if o.name.startswith('Biscuit toasted fleck') and abs(o.location.x-cx)<.009)
        gripped=local_group('Biscuit pulled from liner %d'%ix,anchor,members,(cx,cy,h-.08))
        world=gripped.matrix_world.copy();gripped.parent=None;gripped.matrix_world=world
        pos=world.translation
        s.pose(gripped,1,pos,(0,0,0));s.pose(gripped,grab,pos,(0,0,0))
        arc=[(grab,pos,0,0),(grab+4,pos+Vector((.033,-.012,.12)),1,3),
            (clear,pos+Vector((.13,-.10,.39)),8,11),(clear+6,(.31,-.43,1.54),42,26),
            (bite-9,(.38,-1.24,1.33),71,38),(bite-4,(.23,-2.26,1.48),93,22),
            (bite-1,(.07,-3.33,1.85),99,4),(bite+1,(.025,-4.05,1.95),102,4)]
        for f,xyz,rx,ry in arc:s.pose(gripped,f,xyz,(D(rx),D(ry),D(-8)))
        scl=gripped.scale.copy();s.pose(gripped,bite-1,scale=scl);s.pose(gripped,bite+2,scale=tuple(v*.001 for v in scl))
        fingers.extend((f,sample(gripped,(0,-.036,.024),f)) for f,xyz,_,_ in arc if f<=bite-4)
        fingers.extend([(bite,(.38,-2.17,1.46)),(bite+4,(.43,-.95,1.0))])
    fingers.extend([(91,(.75,-.85,.69)),(98,off(1))])
    hand('Right tentacle extracts one biscuit at a time',1,sorted(fingers),.066)


def friends_chu():
    root,anchor,parts=product('friends-chu',1.33,(-.05,.03,.69))
    transforms(root,[(1,(-.05,.03,.69),(0,-3,-5),1),(13,(-.05,-.03,.76),(18,-4,-5),1),
        (19,(-.05,-.15,.81),(27,-4,-6),1),(25,(-.05,-.15,.81),(27,-4,-6),1),
        (30,(-.05,-.13,.83),(23,-6,-7),1),(40,(0,-.17,.82),(12,-3,-5),1),
        (48,(.025,-.43,.96),(20,-8,-6),1),(57,(.02,-1.28,1.47),(70,-8,-3),1),
        (66,(-.04,-1.78,1.65),(99,-9,0),1),(73,(-.04,-1.61,1.63),(109,-12,-3),1),
        (80,(.27,-.63,1.05),(46,-16,-15),1),(88,(1.08,-.29,.56),(36,-48,-22),.88),
        (93,(1.57,-.40,.35),(45,-77,-28),.36),(96,(1.78,-.47,.24),(55,-82,-33),.001)])
    # The story action specifies a directly unscrewed can: replace the catalogue's pull-tab
    # hardware with a resealable aluminium drinking spout on the same printed lime can.
    for ob in parts:
        if ob.name.startswith(('Punched aluminium pull tab','Tab rivet','Scored aperture','Deliberately opened')):
            ob.hide_render=True;ob.hide_viewport=True
    bright=s.material('Rolled aluminium mouth','c4d2cd',.30,.58)
    capmetal=s.material('Knurled aluminium closure','c7d7c9',.32,.49)
    green=s.material('Lime indexing enamel','7cab44',.39,.23)
    dark=s.material('Shadow in uncapped drink','293829',.29,.07)
    attach(s.rod('Spun neck collar',(0,0,.796),(0,0,.842),.242,bright,64),anchor)
    attach(s.rod('Raised beverage spout',(0,0,.833),(0,0,.965),.175,bright,64),anchor)
    attach(s.uv('Dark clear opening after cap comes off',(0,0,.968),(.144,.144,.006),dark,40),anchor)
    pts=[(.178*math.cos(t),.178*math.sin(t),.844+.101*t/(TAU*2)) for t in [TAU*2*i/90 for i in range(91)]]
    attach(s.path('Cut twin-turn screw thread',pts,.012,bright,3),anchor)
    rim=[(.161*math.cos(TAU*i/48),.161*math.sin(TAU*i/48),.967) for i in range(49)]
    attach(s.path('Rounded beverage lip',rim,.012,bright),anchor)
    cap=s.empty('Removable screw-cap');cap.parent=anchor;cap.location=(0,0,.889)
    profile=[(-.038,.188),(-.029,.210),(-.015,.216),(.102,.216),(.123,.207),(.133,.193)]
    n=216;verts=[];faces=[]
    for k,(z,r) in enumerate(profile):
        for i in range(n):
            a=TAU*i/n;rr=r+(.0046*math.cos(54*a) if k in (2,3) else 0)
            verts.append((rr*math.cos(a),rr*math.sin(a),z))
    for k in range(len(profile)-1):
        for i in range(n):
            j=(i+1)%n;faces.append((k*n+i,k*n+j,(k+1)*n+j,(k+1)*n+i))
    faces.append(tuple((len(profile)-1)*n+i for i in range(n)))
    me=bpy.data.meshes.new('Knurl tooling');me.from_pydata(verts,[],faces);me.update()
    ob=bpy.data.objects.new('Aluminium twist-off cap with 54 knurls',me)
    bpy.context.collection.objects.link(ob);ob.parent=cap;me.materials.append(capmetal)
    for poly in me.polygons:poly.use_smooth=len(poly.vertices)==4
    for j in range(2):
        arc=[(.157*math.cos(a),.157*math.sin(a),.135) for a in [(.3+j*3)+i*.032 for i in range(56)]]
        attach(s.path('Twist arrow in enamel',arc,.007,green,3),cap)
        a=(.3+j*3)+55*.032
        attach(s.path('Twist arrowhead',[(.169*math.cos(a-.10),.169*math.sin(a-.10),.136),
            (.157*math.cos(a+.035),.157*math.sin(a+.035),.136),(.143*math.cos(a-.10),.143*math.sin(a-.10),.136)],.0055,green),cap)
    attach(s.text_label('Cap orientation lettering','chu',(0,-.044,.135),.133,green,(0,0,-.20),'CENTER'),cap)
    attach(s.box('Indexed closure stripe',(0,-.214,.048),(.038,.009,.104),green,.002),cap)
    for f,xyz,az,fac in [(1,(0,0,.889),0,1),(12,(0,0,.889),0,1),(16,(0,0,.899),70,1),
        (20,(0,0,.928),350,1),(25,(0,0,.979),721,1),(28,(.14,-.008,1.16),761,1),
        (34,(.46,.005,1.29),788,1),(41,(.77,.12,.99),809,1),(48,(1.38,.13,.42),825,.46),(52,(1.56,.12,.27),835,.001)]:
        s.pose(cap,f,xyz,(0,0,D(az)),fac)
    left=[(k,sample(anchor,(-.19,-.29,-.11),k)) for k in [1,13,19,25,30,40,48,57,66,73,80,88]]
    hand('Left tentacle presents and pours the can',-1,left+[(96,off(-1))])
    right=[(1,off(1)),(8,(.63,-.44,.98))]
    for f,xyz in [(13,(.183,-.077,.94)),(16,(.161,-.128,.96)),(19,(.194,-.053,.975)),(22,(.158,-.139,.99)),
                  (25,(.191,-.063,1.058)),(28,(.284,-.090,1.215)),(34,(.622,-.067,1.355)),(41,(.936,.041,1.054))]:
        right.append((f,sample(anchor,xyz,f)))
    hand('Right tentacle rotates and lifts the metal closure',1,right+[(47,(.93,-.32,.68)),(55,off(1)),(96,off(1))],.071)
    bubble=s.material('Lime soda foam','d8ecc5',.20,.09)
    clear=s.material('Fizz highlights','d3eadf',.14,.24)
    rng=random.Random(1196)
    for i in range(34):
        f=26+i%17
        origin=Vector(sample(anchor,(rng.uniform(-.05,.05),-.023,.976),f))
        speed=Vector((rng.uniform(-.35,.35),rng.uniform(-.38,.08),rng.uniform(.22,.7)))
        d=rng.uniform(.012,.031)
        ob=s.uv('Carbonation bead',origin,(1,1,1),bubble if i%3 else clear,12)
        for step,mult in [(-1,.001),(0,.36),(3,1),(6,.88),(10,.003)]:
            tm=max(0,step)/7
            p=origin+speed*tm+Vector((0,0,-.28*tm*tm))
            s.pose(ob,f+step,p,scale=(d*mult,)*3)
    liquid_stream(anchor,(0,-.025,.977),50,73,'lime soda')


BUILDERS={'electrolyte':electrolyte,'virtual-b':virtual_b,'ice-fu':ice_fu,
          'verdict-chart':verdict_chart,'lotus-sticks':lotus_sticks,'friends-chu':friends_chu}
if __name__=='__main__':
    args=sys.argv[sys.argv.index('--')+1:]
    SOURCES=Path(args[0]).resolve();out=Path(args[1]).resolve()
    for key in args[2:] or BUILDERS:
        s.setup(SIZES[key]);BUILDERS[key]();s.save_clip(out,key,SIZES[key])
