"""Render the campaign's transparent portrait states from the shipped GLBs.

blender -b --factory-startup -P art/render-cat-portraits.py -- CAST_DIR OUT_DIR
Optional trailing arguments restrict the run to individual states, e.g. mentor-note.
"""
import math
import runpy
import sys
from pathlib import Path

import bpy
from mathutils import Vector

args = sys.argv[sys.argv.index('--') + 1:]
cast_dir, output_dir = map(Path, args[:2])
only = set(args[2:])
output_dir.mkdir(parents=True, exist_ok=True)
rad = math.radians
roles = runpy.run_path(str(Path(__file__).with_name("cat-expressions.py")))["EXPRESSIONS"]



def xyz(x, forward, height):
    return Vector((x, -forward, height))


def material(name, color, metallic=0, roughness=.5):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    p = mat.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value = (*color, 1)
    p.inputs['Metallic'].default_value = metallic
    p.inputs['Roughness'].default_value = roughness
    return mat


def tube(points, radius, mat):
    path = bpy.data.curves.new('Stroke', 'CURVE')
    path.dimensions = '3D'
    path.bevel_depth = radius
    path.bevel_resolution = 3
    path.use_fill_caps = True
    spline = path.splines.new('POLY')
    spline.points.add(len(points) - 1)
    for p, co in zip(spline.points, points):
        p.co = (*co, 1)
    obj = bpy.data.objects.new('Stroke', path)
    bpy.context.collection.objects.link(obj)
    path.materials.append(mat)
    return obj


def plate(name, xz, forward, thickness, mat, bevel=.006):
    count = len(xz)
    verts = [xyz(x, d, z) for d in (forward, forward-thickness) for x, z in xz]
    faces = [list(range(count)), list(reversed(range(count, 2*count)))]
    faces.extend((i, i+count, (i+1)%count+count, (i+1)%count) for i in range(count))
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    mesh.materials.append(mat)
    if bevel:
        mod = obj.modifiers.new('Soft edge', 'BEVEL')
        mod.width, mod.segments = bevel, 3
        obj.modifiers.new('Corner normals', 'WEIGHTED_NORMAL')
    return obj


def ellipsoid(name, p, scale, mat):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=14, location=p)
    obj = bpy.context.object
    obj.name = name
    obj.scale = scale
    bpy.ops.object.shade_smooth()
    obj.data.materials.append(mat)
    return obj


def glint(x, z, radius, mat, d=.4):
    angles = [i*math.pi/4 for i in range(8)]
    xz = [(x+math.cos(a)*radius*(.72 if i%2 == 0 else .25),
           z+math.sin(a)*radius*(1 if i%2 == 0 else .25)) for i, a in enumerate(angles)]
    plate('Four-point glint', xz, d, .006, mat, .003)


def medal(x, z, d, radius, metal, inset, pitch=0):
    center = xyz(x, d, z)
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=radius, depth=radius*.19,
        location=center, rotation=(rad(90-pitch), 0, 0))
    obj = bpy.context.object
    obj.name = 'Trade token'
    obj.data.materials.append(metal)
    mod = obj.modifiers.new('Struck edge', 'BEVEL')
    mod.width, mod.segments = radius*.045, 2
    axis = obj.rotation_euler.to_quaternion()
    def on_face(u,v):
        return center + axis @ Vector((u,v,radius*.108))
    rim = [on_face(radius*.80*math.cos(i*math.tau/48), radius*.80*math.sin(i*math.tau/48)) for i in range(49)]
    tube(rim, radius*.035, inset)
    mark = [on_face(radius*.40*math.cos(i*math.pi/4)*(1 if i%2 == 0 else .36),
             radius*.51*math.sin(i*math.pi/4)*(1 if i%2 == 0 else .36)) for i in range(9)]
    tube(mark, radius*.037, inset)


def prop_spanner(mat):
    profile=[(-.060,.022),(-.083,.076),(-.068,.119),(-.051,.139),(-.043,.071),
             (-.009,.049),(.027,.077),(.032,.137),(.063,.113),(.075,.066),
             (.050,.020),(.022,-.002),(.020,-.235),(.006,-.255),(-.016,-.255),(-.032,-.235),(-.029,-.005)]
    angle=rad(-70)
    points=[(-.14+1.35*(x*math.cos(angle)-z*math.sin(angle)),
             .18+1.35*(x*math.sin(angle)+z*math.cos(angle))) for x,z in profile]
    plate('Spanner', points, .46, .027, mat)


def mentor_arm(side, target, elbow_hint):
    # Bend the exported continuous sleeve and glove around an analytical two-link chain.
    suffix = 'L' if side == 1 else 'R'
    mesh = bpy.data.objects['Arm_'+suffix+' surface']
    shoulder = xyz(side*.338,0,1.652)
    elbow = xyz(side*.410,.016,1.31)
    hand = xyz(side*.390,.079,.94)
    lower, upper = hand-elbow, elbow-shoulder
    dest = target-shoulder
    length = min(dest.length, upper.length + lower.length-.001)
    axis = dest.normalized()
    pole = elbow_hint-shoulder
    pole = (pole-axis*pole.dot(axis)).normalized()
    along = (upper.length**2 - lower.length**2 + length**2)/(2*length)
    new_elbow = shoulder + along*axis + math.sqrt(max(0,upper.length**2-along**2))*pole
    new_hand = shoulder+axis*length
    rot_upper = upper.rotation_difference(new_elbow-shoulder)
    rot_lower = lower.rotation_difference(new_hand-new_elbow)
    world, local = mesh.matrix_world.copy(), mesh.matrix_world.inverted()
    for vertex in mesh.data.vertices:
        point = world @ vertex.co
        t = max(0, min(1, (.075 + elbow.z - point.z)/.15))
        t = t*t*(3-2*t)
        above = shoulder + rot_upper @ (point-shoulder)
        below = new_elbow + rot_lower @ (point-elbow)
        vertex.co = local @ above.lerp(below,t)
    mesh.data.update()


def pose(role,state):
    # The exact production GLB sculpts are used for every expression portrait.
    patches = [obj for obj in bpy.context.scene.objects if obj.get('catFacePart')]
    if len(patches) != 3:
        raise ValueError(f'{role} requires two sculpted eyes and a mouth')
    for obj in patches:
        for key in list(obj.data.shape_keys.key_blocks)[1:]:
            key.value = float(key.name == state)
    head = bpy.data.objects['Head']
    left, right = [bpy.data.objects['Arm_'+s] for s in ('L','R')]
    for pivot in (head, left, right):
        pivot.rotation_mode = 'XYZ'
    gold=material('Token gold',(.92,.48,.055),.55,.3)
    bright=material('Minted highlights',(1,.80,.34),.24,.36)
    pale=material('Pale vapor',(.80,.93,.91),0,.60)
    if role == 'mentor':
        moves={
            'normal':(1,-2,-6), 'shock':(-5,-8,5), 'sigh':(9,13,-14),
            'pleased':(-4,-5,8), 'note':(8,1,5), 'tie':(4,-7,-8),
            'scrutinize':(7,10,-10), 'warn':(-6,-4,7), 'recall':(-8,10,12),
            'concern':(8,-10,-8), 'proud':(-8,-4,4), 'farewell':(6,10,4)}
        head.rotation_euler=tuple(map(rad,moves[state]))
        if state in ('warn','farewell'):
            mentor_arm(1,xyz(.5,.25,1.83 if state=='warn' else 2.02),xyz(.73,.08,1.32))
        if state=='recall':
            mentor_arm(-1,xyz(-.22,.26,1.90),xyz(-.57,.15,1.37))
        if state=='proud':
            mentor_arm(1,xyz(-.04,.26,1.47),xyz(.55,.14,1.32))
        if state=='concern':
            mentor_arm(-1,xyz(-.14,.27,1.39),xyz(-.49,.13,1.27))
        if state=='shock':
            mentor_arm(-1,xyz(-.61,.21,1.98),xyz(-.75,.04,1.52))
            for i in range(3):
                x,z=.47+i*.06,2.65-i*.055
                tube([xyz(x,.15,z),xyz(x+.050+i*.006,.15,z+.09-i*.025)],.015,bright)
        if state=='sigh':
            for i,(x,z) in enumerate([(-.52,2.17),(-.59,2.16),(-.64,2.20)]):
                ellipsoid('Breath',xyz(x,.14,z),(.053-i*.006,.032,.029+i*.007),pale)
        if state=='pleased':
            glint(.52,2.60,.087,bright);glint(.59,2.45,.045,bright)
        if state=='tie':
            mentor_arm(-1,xyz(-.016,.23,1.63),xyz(-.49,.21,1.33))
        if state=='note':
            for s in [-1,1]:
                mentor_arm(s,xyz(s*.22,.34,1.35),xyz(s*.47,.10,1.32))
            leather=material('Notebook leather',(.21,.095,.046),.06,.55)
            paper=material('Ivory pages',(.87,.77,.55),0,.9)
            plate('Case', [(-.26,1.26),(.24,1.26),(.25,1.53),(-.25,1.54)],.347,.037,leather)
            plate('Paper', [(-.237,1.29),(.223,1.29),(.226,1.514),(-.233,1.521)],.354,.006,paper)
            for i in range(3):
                tube([xyz(-.195,.362,1.458-i*.047),xyz(.128-i*.046,.362,1.460-i*.047)],.005,leather)
        return
    root=bpy.data.objects.new('Portrait pose',None)
    bpy.context.collection.objects.link(root)
    for obj in [head,left,right]:
        obj.parent=root
    if role == 'rookie':
        # The wet-to-dry loop changes the jelly volume. Keep the same facial material.
        configs={
          'wet':((.99,1,1.00),(1,-4,-8),(.01,-.05)),
          'thirst':((1.07,1,.82),(7,6,-12),(.035,-.04)),
          'dry': ((1.14, 1.02, .68), (3, -2, 3), (.0, -.11)),
          'woozy':((1.02,1,.93),(5,17,11),(-.105,.00)),
          'listen':((.97,1,1.05),(-2,-10,14),(-.02,-.072)),
          'happy':((.95,1,1.07),(-4,8,-7),(.00,-.073)),
          'curious':((.96,1,1.06),(-2,-6,12),(.02,-.08)),
          'startled':((.89,.98,1.10),(-8,3,-9),(.00,-.05)),
          'resolve':((1.03,1,.96),(3,-3,-4),(.0,-.02)),
          'relief':((1.07,.99,.91),(2,8,6),(-.08,-.03)),
          'doubt':((.99,1,1.01),(7,-12,9),(.03,-.05)),
          'panic':((.92,1,1.02),(-8,18,-10),(-.08,.0))}
        root.scale,orient,(x,z)=configs[state]
        root.rotation_euler=tuple(map(rad,orient))
        root.location.x,root.location.z=x,z
        if state in ('startled','panic'):
            left.rotation_euler.y, right.rotation_euler.y = rad(-76), rad(60)
        if state in ('curious','doubt'):
            right.rotation_euler.y=rad(49)
        if state=='resolve':
            left.location.y-=.09
            right.location.y-=.09
        if state == 'dry':
            root.location.z = .12
        if state=='happy':
            for s,arm in [(1,left),(-1,right)]: arm.rotation_euler.y=rad(-s*48)
            glint(.48,.85,.065,bright);glint(-.53,.70,.044,pale)
        if state=='wet':
            for x,z,k in [(-.47,.68,.025),(.49,.30,.018)]:
                ellipsoid('Condensed water',xyz(x,.08,z),(k,k,k*1.5),pale)
        if state=='listen':
            left.rotation_euler.y=rad(-65)
            for k in [0,1]:
                tube([xyz(.47+.052*k+.046*math.cos(t),.16,.62+.08*math.sin(t))
                      for t in [-.9+i*1.8/12 for i in range(13)]],.008,pale)
        if state=='woozy':
            for x,z,k in [(-.40,.98,.037),(-.54,.87,.028),(.40,.98,.030)]:
                glint(x,z,k,bright)
        return
    moves={
       'repair':(10,6,-3), 'smug':(-3,-10,14), 'sales':(-6,-4,-5),
       'count':(10,6,6), 'serious':(5,-4,-9), 'cheer':(-6,8,-8),
       'appraise':(6,11,-10),'bargain':(0,-10,10),'diagnose':(10,-3,5),
       'idea':(-9,-8,-3),'overload':(7,16,-9),'victory':(-7,7,9)}
    root.rotation_euler=tuple(map(rad,moves[state]))
    if state in ('repair','diagnose'):
        prop_spanner(material('Spanner steel',(.58,.69,.75),.64,.28))
    if state in ('count', 'sales', 'repair'):
        for s,arm in [(1,left),(-1,right)]:
            arm.location.x = s*(.215 if state=='sales' else .26)
            arm.location.y = -.30
            arm.location.z = .175
            arm.rotation_euler.y = rad(s*63)
    if state=='count':
        for x,count in [(-.22,4),(.02,2)]:
            for i in range(count): medal(x,.052+i*.026,.41,.091,gold,bright,67)
        medal(.18,.18,.41,.092,gold,bright,12)
    if state=='sales':
        medal(.022,.20,.46,.144,gold,bright,-4)
        for x,z in [(-.23,.20),(.27,.26)]:glint(x,z,.035,bright)
    if state in ('cheer','victory'):
        for s,arm in [(1,left),(-1,right)]:
            arm.rotation_euler.y=rad(-s*80)
            arm.location.x+=s*.10
            arm.location.z+=.17
            arm.location.y-=.015
        for x,z,k in [(-.50,.73,.067),(.52,.76,.055),(.49,.58,.031)]:glint(x,z,k,bright)
    if state in ('appraise','bargain'):
        medal(-.23,.20,.43,.10,gold,bright,8)
        right.rotation_euler.y=rad(56)
    if state=='idea':
        left.rotation_euler.y=rad(-68)
        glint(.49,.89,.056,bright)
    if state=='overload':
        left.rotation_euler.y=rad(-63)
        right.rotation_euler.y=rad(36)
    if state=='smug':
        glint(-.46,.76,.077,bright)
        left.rotation_euler.y=rad(-44)
    if state=='serious':right.rotation_euler.y=rad(34)


def point_light(name,location,target,power,size,tint):
    data=bpy.data.lights.new(name,'AREA')
    data.energy,data.shape,data.size,data.color=power,'DISK',size,tint
    obj=bpy.data.objects.new(name,data)
    bpy.context.collection.objects.link(obj)
    obj.location=location
    obj.rotation_euler=(target-obj.location).to_track_quat('-Z','Y').to_euler()


def render(role,state):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(cast_dir/(role+'.glb')))
    bpy.context.view_layer.update()
    pose(role,state)
    scene=bpy.context.scene
    scene.world=bpy.data.worlds.new('Studio ambient')
    scene.world.use_nodes=True
    bg=scene.world.node_tree.nodes['Background']
    bg.inputs['Color'].default_value=(.80,.87,1,1)
    bg.inputs['Strength'].default_value=.36
    target_height, frame_height = {
        'mentor': (2.060, 1.98),
        'tech': (.455, 1.37),
        'rookie': (.535, 1.45),
    }[role]
    target = xyz(0, 0, target_height)
    if role == 'rookie' and state in ('startled', 'panic'):
        target.z += .045
        frame_height += .10
    if role == 'tech' and state == 'victory':
        target.x += .045
        frame_height += .10
    point_light('Softbox',xyz(-2.3,3.8,5.4),target,230,3,(1,.91,.83))
    point_light('Cool fill',xyz(2.8,2.4,2.6),target,90,3.5,(.73,.84,1))
    point_light('Rim',xyz(.72,-2.9,3.6),target,260,2,(.82,1,.92))
    data=bpy.data.cameras.new('Portrait')
    cam=bpy.data.objects.new('Portrait',data)
    bpy.context.collection.objects.link(cam)
    # Mentor has a full body in 3-D. Follow the established bust crop in dialogue.
    cam.location=target+xyz(.095,4,.22)
    cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
    data.type='ORTHO'
    data.ortho_scale = frame_height
    scene.camera=cam
    scene.render.engine='CYCLES'
    devices = bpy.context.preferences.addons['cycles'].preferences
    for backend in ('OPTIX', 'CUDA'):
        try:
            devices.compute_device_type = backend
            devices.get_devices()
        except (RuntimeError, TypeError):
            continue
        selected = [device for device in devices.devices if device.type == backend]
        if selected:
            for device in devices.devices:
                device.use = device in selected
            scene.cycles.device = 'GPU'
            break
    scene.cycles.samples=64
    scene.cycles.use_denoising=True
    scene.render.film_transparent=True
    scene.render.resolution_x=scene.render.resolution_y=384
    scene.render.resolution_percentage=100
    scene.render.image_settings.file_format='WEBP'
    scene.render.image_settings.color_mode='RGBA'
    scene.render.image_settings.quality=96
    scene.view_settings.view_transform = 'Khronos PBR Neutral'
    scene.view_settings.exposure = -.17
    scene.render.filepath=str(output_dir/(role+'-'+state+'.webp'))
    bpy.ops.render.render(write_still=True)


for role,states in roles.items():
    for state in states:
        if not only or role+'-'+state in only:
            render(role,state)
