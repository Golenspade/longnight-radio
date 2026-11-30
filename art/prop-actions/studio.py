"""Shared first-person RX-07 workbench. Blender 5.3, Z up; camera looks towards +Y."""
import math
import os
from pathlib import Path

import bpy
from mathutils import Vector


def linear(c):
    return c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4


def color(value):
    if isinstance(value, str):
        value = value.lstrip('#')
        return tuple(linear(int(value[i:i + 2], 16) / 255) for i in (0, 2, 4)) + (1,)
    return tuple(value) if len(value) == 4 else (*value, 1)


def material(name, tint, rough=.43, metal=0, emission=0):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.diffuse_color = color(tint)
    m.use_nodes = True
    shader = m.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value = color(tint)
    shader.inputs['Roughness'].default_value = rough
    shader.inputs['Metallic'].default_value = metal
    if emission:
        shader.inputs['Emission Color'].default_value = color(tint)
        shader.inputs['Emission Strength'].default_value = emission
    return m


def empty(name, loc=(0, 0, 0)):
    ob = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(ob)
    ob.location = loc
    ob.empty_display_size = .09
    return ob


def finish(ob, name, m):
    ob.name = name
    ob.data.materials.append(m)
    return ob


def box(name, loc, dims, m, bevel=.015):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    ob = finish(bpy.context.object, name, m)
    ob.dimensions = dims
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        mod = ob.modifiers.new('Radiused machined edges', 'BEVEL')
        mod.width = bevel
        mod.segments = 3
        mod = ob.modifiers.new('Machined face normals', 'WEIGHTED_NORMAL')
    return ob


def uv(name, loc, scale, m, segments=24):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments, ring_count=max(8,segments//2), location=loc)
    ob = finish(bpy.context.object, name, m)
    ob.scale = scale
    for poly in ob.data.polygons: poly.use_smooth = True
    return ob


def rod(name, a, b, radius, m, vertices=24):
    va, vb = Vector(a), Vector(b)
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=(vb-va).length, location=(va+vb)*.5)
    ob = finish(bpy.context.object, name, m)
    ob.rotation_euler = (vb-va).to_track_quat('Z', 'Y').to_euler()
    for poly in ob.data.polygons: poly.use_smooth = len(poly.vertices) == 4
    return ob


def path(name, pts, radius, m, resolution=4):
    cu = bpy.data.curves.new(name,'CURVE')
    cu.dimensions='3D'
    cu.resolution_u=resolution
    cu.bevel_depth=radius
    cu.bevel_resolution=3
    cu.use_fill_caps=True
    spline=cu.splines.new('BEZIER')
    spline.bezier_points.add(len(pts)-1)
    for bp, xyz in zip(spline.bezier_points,pts):
        bp.co=xyz
        bp.handle_left_type=bp.handle_right_type='AUTO'
    ob=bpy.data.objects.new(name,cu)
    bpy.context.collection.objects.link(ob)
    ob.data.materials.append(m)
    return ob


def text_label(name, words, loc, size, m, rot=(0,0,0), align='LEFT'):
    cu=bpy.data.curves.new(name,'FONT')
    cu.body=words
    cu.size=size
    cu.align_x=align
    cu.space_character=1.16
    ob=bpy.data.objects.new(name,cu)
    bpy.context.collection.objects.link(ob)
    ob.location=loc
    ob.rotation_euler=rot
    cu.materials.append(m)
    return ob


def pose(ob, frame, loc=None, rot=None, scale=None):
    for key, value in [('location',loc),('rotation_euler',rot),('scale',scale)]:
        if value is None: continue
        if key=='scale' and isinstance(value,(float,int)): value=(value,)*3
        setattr(ob,key,value)
        ob.keyframe_insert(data_path=key,frame=frame)
    return ob


def aim(ob, target):
    ob.rotation_euler=(Vector(target)-ob.location).to_track_quat('-Z','Y').to_euler()


def _area(name, loc, target, power, hue, size):
    data=bpy.data.lights.new(name,'AREA')
    data.energy=power
    data.color=hue
    data.shape='DISK'
    data.size=size
    ob=bpy.data.objects.new(name,data)
    bpy.context.collection.objects.link(ob)
    ob.location=loc
    aim(ob,target)


def _workbench():
    steel=material('Desaturated petrol steel','394e51',.53,.47)
    rubber=material('Graphite service mat','354a4c',.78,.09)
    bevel=material('Bench piping, aged nickel','77898a',.35,.58)
    recess=material('Instrument sockets','172b30',.52,.2)
    casing=material('Oxide green apparatus','3e5e60',.52,.39)
    ink=material('Silkscreen pale seafoam','91a9a0',.72)
    teal=material('Phosphor green','76d3b3',.35,.05,.8)
    amber=material('Amber pilot lamp','e0a363',.34,.14,.8)
    # Etched work surface, inset panel seam and a vise-free central field.
    box('Powder-coated worktop',(0,.1,-.14),(10,7,.24),steel,.075)
    box('Recessed carbon work surface',(0,-.25,-.036),(5.9,3.94,.07),rubber,.09)
    tree=rubber.node_tree
    tex=tree.nodes.new('ShaderNodeTexNoise');tex.inputs['Scale'].default_value=275
    tex.inputs['Detail'].default_value=2
    bump=tree.nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.22;bump.inputs['Distance'].default_value=.003
    tree.links.new(tex.outputs['Fac'],bump.inputs['Height'])
    tree.links.new(bump.outputs['Normal'],tree.nodes.get('Principled BSDF').inputs['Normal'])
    for side in (-1,1):
        box('Inlay on bench', (side*2.1,.10,.001),(.014,3.18,.002),bevel,.001)
        for i in range(27):
            y=-1.40+i*.115
            box('Scale index',(side*(2.06-.018*(i%5==0)),y,.001),(.058+.038*(i%5==0),.005,.002),ink,0)
        for sy in (-1.52,1.54):
            rod('Countersunk fastener',(side*2.37,sy,-.004),(side*2.37,sy,.009),.045,bevel)
            item=box('Cut screw slot',(side*2.37,sy,.010),(.051,.009,.003),recess,0)
            item.rotation_euler.z=.55
    text_label('Workbench identification','RX / 07',(-2.02,-1.48,.008),.118,ink)
    text_label('Workbench scale','SERVICE  DECK',(1.41,-1.5,.008),.064,ink)
    # The radio cabinet is set well behind the handling area; only its instruments
    # and edge are visible above the rear of the desk.
    box('Observatory rear pressure wall',(0,3.05,1.6),(11,.2,4.6),recess,.08)
    box('Cast radio receiver chassis',(0,2.29,.40),(7.9,.78,.81),casing,.115)
    box('Horizontal panel gasket',(0,1.881,.44),(7.57,.035,.57),recess,.045)
    for x in (-2.40,2.40):
        box('Analogue instrument bezel',(x,1.852,.45),(1.04,.09,.42),steel,.05)
        box('Smoked phosphor glass',(x,1.793,.45),(.92,.03,.31),recess,.024)
        line=[(x-.418+i*.024,1.772,.451+.066*math.sin(i*.65)*(.30+.70*math.sin(i*.145)**2)) for i in range(36)]
        path('Signal on phosphor glass',line,.0075,teal)
        for i in range(9):
            box('VFD tick',(x-.375+i*.091,1.771,.345),(.003,.002,.020),ink,0)
    for x in (-1.32,1.32):
        for i in range(3):
            rod('Detented tuning knob',(x+.15*(i-1),1.775,.53),(x+.15*(i-1),1.865,.53),.061,steel)
            uv('Power indicator',(x+.119*(i-1),1.852,.304),(.023,.012,.023),teal if i<2 else amber,12)
    for i in range(15):
        box('Amplifier louver',(-.55+i*.077,1.846,.46),(.040,.04,.222),steel,.008)
    box('Rear utility light channel',(0,2.91,1.29),(8,.09,.07),steel,.012)
    for cx in (-2,2):
        box('Diffused wall strip',(cx,2.853,1.285),(3.55,.03,.025),teal,.006)
    for x in (-3.5,-1.5,1.5,3.5):
        box('Pressurised rear wall seam',(x,2.93,1.94),(.028,.035,2.0),steel,.004)


def setup(frames, fps=24):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene=bpy.context.scene
    scene.render.engine='CYCLES' if os.getenv('ACTION_ENGINE') in {'CYCLES','OPTIX'} else 'BLENDER_EEVEE'
    if scene.render.engine=='CYCLES':
        scene.cycles.samples=int(os.getenv('ACTION_SAMPLES','6'))
        scene.cycles.use_denoising=True
        preferences=bpy.context.preferences.addons['cycles'].preferences
        try:
            preferences.compute_device_type='OPTIX';preferences.get_devices()
            for device in preferences.devices: device.use=device.type=='OPTIX'
            if any(d.use for d in preferences.devices):scene.cycles.device='GPU'
        except (ValueError,RuntimeError):pass
    elif hasattr(scene,'eevee'):
        scene.eevee.taa_render_samples=int(os.getenv('ACTION_SAMPLES','16'))
        if hasattr(scene.eevee,'use_raytracing'): scene.eevee.use_raytracing=False
    scene.render.resolution_x=int(os.getenv('ACTION_WIDTH','960'));scene.render.resolution_y=round(scene.render.resolution_x*9/16)
    scene.render.resolution_percentage=100;scene.render.fps=fps;scene.frame_start=1;scene.frame_end=frames
    scene.render.film_transparent=False;scene.view_settings.view_transform='AgX'
    scene.world=bpy.data.worlds.new('Observatory reflected light')
    scene.world.use_nodes=True
    bg=scene.world.node_tree.nodes.get('Background');bg.inputs['Color'].default_value=(.31,.41,.45,1);bg.inputs['Strength'].default_value=.46
    _workbench()
    _area('Overhead diffused inspection lamp',(-2,-2.5,4.7),(0,0,.5),390,(.89,.96,1),3.2)
    _area('Warm light from console right',(2.9,-1,2.5),(0,0,.7),145,(1,.85,.65),2.3)
    _area('Rear top ribbon',(1.0,2.0,3.2),(0,0,.72),380,(.51,.83,1),2.5)
    cam=bpy.data.cameras.new('Operator optics • 42 mm')
    observer=bpy.data.objects.new('First person | station operator',cam)
    bpy.context.collection.objects.link(observer)
    observer.location=(0,-4.5,2.45)
    aim(observer,(0,0,.67))
    cam.lens=42;cam.clip_start=.025;scene.camera=observer
    bpy.context.preferences.filepaths.save_version=0
    return scene


def load_prop(filepath,name,size=1.5,center=(0,0,.78)):
    filepath=Path(filepath)
    if filepath.suffix.lower()=='.blend':
        with bpy.data.libraries.load(str(filepath), link=False) as (src,dst):
            dst.objects=src.objects
        obs=[o for o in dst.objects if o and o.type in {'MESH','CURVE','FONT','EMPTY','SURFACE'}]
        for ob in obs: bpy.context.collection.objects.link(ob)
    else:
        before=set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(filepath))
        obs=list(set(bpy.data.objects)-before)
    bpy.context.view_layer.update()
    bounds=[o.matrix_world@Vector(c) for o in obs if o.type in {'MESH','CURVE','FONT','SURFACE'} for c in o.bound_box]
    low=Vector(tuple(min(p[i] for p in bounds) for i in range(3)))
    high=Vector(tuple(max(p[i] for p in bounds) for i in range(3)))
    offset=(low+high)*.5
    root=empty(name);arm=empty(name+' • centered original coordinates');arm.parent=root
    arm.location=-offset
    for ob in obs:
        if not ob.parent:ob.parent=arm
    factor=size/max(high-low)
    root.location=center;root.scale=(factor,)*3
    bpy.context.view_layer.update()
    return root,obs


def tentacle(name, poses, radius=.095):
    """Animate a tapered muscular arm with an inset seafoam ventral stripe."""
    n=len(poses[0][1])
    if n<4 or any(len(x)!=n for _,x in poses):raise ValueError('Tentacle poses need matching splines, at least 4 points')
    skin=material('Cosmic cat • deep sea-green chromatophores','338b83',.36,.055)
    skin.node_tree.nodes.get('Principled BSDF').inputs['Subsurface Weight'].default_value=.07
    stripe=material('Cosmic cat • mint ventral stripe','8bc7ad',.44,.025)
    tail=[1.54-(i/(n-1))**1.7*1.48 for i in range(n)]
    def animate(label, mat, depth, inset):
        cu=bpy.data.curves.new(label,'CURVE')
        cu.dimensions='3D';cu.resolution_u=16;cu.bevel_depth=depth;cu.bevel_resolution=4;cu.use_fill_caps=True
        spline=cu.splines.new('NURBS')
        spline.points.add(n-1);spline.order_u=4;spline.use_endpoint_u=True;spline.resolution_u=16
        ob=bpy.data.objects.new(label,cu);bpy.context.collection.objects.link(ob);cu.materials.append(mat)
        for k,ps in poses:
            for i,(bp,xyz) in enumerate(zip(spline.points,ps)):
                normal=Vector((0,-.86,.43))*inset*radius*tail[i]
                point=Vector(xyz)+normal
                bp.co=(*point,1);bp.radius=tail[i]
                bp.keyframe_insert('co',frame=k)
        return ob
    arm=animate(name,skin,radius,0)
    animate(name+' • ventral ridge',stripe,radius*.20,.93)
    return arm


def save_clip(outdir,key,frames):
    out=Path(outdir).resolve();sc=bpy.context.scene;sc.frame_start=1;sc.frame_end=frames;sc.frame_set(1)
    blend_dir=out/'blends';blend_dir.mkdir(parents=True,exist_ok=True)
    frame_dir=out/'frames'/key;frame_dir.mkdir(parents=True,exist_ok=True)
    sc.render.image_settings.file_format='JPEG';sc.render.image_settings.quality=94;sc.render.image_settings.color_mode='RGB'
    sc.render.filepath='//../frames/'+key+'/frame-'
    # Once relocated, the editable scene renders into a sibling frames/<id> folder.
    sc['clip_id']=key;sc['duration_frames']=frames
    bpy.ops.wm.save_as_mainfile(filepath=str(blend_dir/(key+'.blend')),compress=True)
    if os.getenv('ACTION_RENDER','1')=='0':return
    sc.render.filepath=str(frame_dir/'frame-')
    preview=os.getenv('ACTION_FRAMES')
    if preview:
        for f in map(int,preview.split(',')):
            sc.frame_set(f);sc.render.filepath=str(frame_dir/f'frame-{f:04d}.jpg');bpy.ops.render.render(write_still=True)
    else:bpy.ops.render.render(animation=True)
