"""Build original, simplified, rigged campaign avatars in Blender."""

import argparse
import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector


def material(name, color, metal=0, transmission=0, emission=0):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1)
    mat.use_nodes = True
    node = mat.node_tree.nodes.get('Principled BSDF')
    node.inputs['Base Color'].default_value = (*color, 1)
    node.inputs['Metallic'].default_value = metal
    node.inputs['Roughness'].default_value = .24
    node.inputs['Transmission Weight'].default_value = transmission
    node.inputs['IOR'].default_value = 1.46
    node.inputs['Coat Weight'].default_value = .35
    node.inputs['Emission Color'].default_value = (*color, 1)
    node.inputs['Emission Strength'].default_value = emission
    return mat


def finish(obj, name, mat):
    obj.name = name
    obj.data.materials.append(mat)
    if obj.type == 'MESH':
        for poly in obj.data.polygons:
            poly.use_smooth = True
    return obj


def sphere(name, pos, scale, mat):
    bpy.ops.mesh.primitive_uv_sphere_add(
        segments=24, ring_count=12, location=pos,
    )
    obj = bpy.context.object
    obj.scale = scale
    return finish(obj, name, mat)


def box(name, pos, scale, mat, bevel=.06):
    bpy.ops.mesh.primitive_cube_add(size=1, location=pos)
    obj = bpy.context.object
    obj.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    modifier = obj.modifiers.new('Rounded manufactured edges', 'BEVEL')
    modifier.width = bevel
    modifier.segments = 3
    obj.modifiers.new('Weighted panel normals', 'WEIGHTED_NORMAL')
    return finish(obj, name, mat)


def rod(name, a, b, radius, mat, end_radius=None):
    a, b = Vector(a), Vector(b)
    bpy.ops.mesh.primitive_cone_add(
        vertices=16, radius1=radius,
        radius2=radius if end_radius is None else end_radius,
        depth=(b - a).length, location=(a + b) / 2,
    )
    obj = bpy.context.object
    obj.rotation_mode = 'QUATERNION'
    obj.rotation_quaternion = (b - a).to_track_quat('Z', 'Y')
    return finish(obj, name, mat)


def ring(name, pos, radius, thickness, mat):
    bpy.ops.mesh.primitive_torus_add(
        major_segments=32, minor_segments=8,
        location=pos, major_radius=radius, minor_radius=thickness,
        rotation=(math.pi / 2, 0, 0),
    )
    return finish(bpy.context.object, name, mat)


def tube(name, points, radius, mat):
    curve = bpy.data.curves.new(name, 'CURVE')
    curve.dimensions = '3D'
    curve.bevel_depth = radius
    curve.bevel_resolution = 3
    spline = curve.splines.new('BEZIER')
    spline.bezier_points.add(len(points) - 1)
    for point, coordinate in zip(spline.bezier_points, points):
        point.co = coordinate
        point.handle_left_type = 'AUTO'
        point.handle_right_type = 'AUTO'
    obj = bpy.data.objects.new(name, curve)
    bpy.context.collection.objects.link(obj)
    return finish(obj, name, mat)


class Rig:
    def __init__(self, name):
        arm = bpy.data.armatures.new(name)
        self.obj = bpy.data.objects.new(name, arm)
        bpy.context.collection.objects.link(self.obj)
        self.obj.show_in_front = True
        self.obj.display_type = 'WIRE'
        self.bones = []
        self.bindings = []
        self.targets = []

    def bone(self, name, a, b, parent=None):
        self.bones.append((name, a, b, parent))
        return name

    def bind(self, obj, bone):
        self.bindings.append((obj, bone))
        return obj

    def build(self):
        bpy.context.view_layer.objects.active = self.obj
        self.obj.select_set(True)
        bpy.ops.object.mode_set(mode='EDIT')
        for name, a, b, parent in self.bones:
            bone = self.obj.data.edit_bones.new(name)
            bone.head, bone.tail = a, b
            if parent:
                bone.parent = self.obj.data.edit_bones[parent]
        bpy.ops.object.mode_set(mode='OBJECT')
        for obj, bone in self.bindings:
            if obj.type == 'CURVE':
                bpy.ops.object.select_all(action='DESELECT')
                obj.select_set(True)
                bpy.context.view_layer.objects.active = obj
                bpy.ops.object.convert(target='MESH')
            group = obj.vertex_groups.new(name=bone)
            group.add(list(range(len(obj.data.vertices))), 1, 'REPLACE')
            modifier = obj.modifiers.new('Poseable rigid mechanism', 'ARMATURE')
            modifier.object = self.obj
            obj.parent = self.obj
        for bone in self.obj.pose.bones:
            bone.rotation_mode = 'XYZ'
        self.obj['instructions'] = (
            'Pose bones directly. Move CTRL empties for arm IK. '
            'Frames 1 / 40 / 80 contain saved example poses.'
        )

    def ik(self, bone, point, count, name):
        target = bpy.data.objects.new('CTRL_' + name, None)
        bpy.context.collection.objects.link(target)
        target.empty_display_type = 'SPHERE'
        target.empty_display_size = .18
        target.location = point
        target.hide_render = True
        target['instructions'] = 'Move this control to pose this arm.'
        constraint = self.obj.pose.bones[bone].constraints.new('IK')
        constraint.target = target
        constraint.chain_count = count
        constraint.iterations = 100
        self.targets.append(target)
        return target

    def poses(self, octopus=False):
        scene = bpy.context.scene
        scene.frame_start, scene.frame_end = 1, 80
        for index, target in enumerate(self.targets):
            start = target.location.copy()
            for frame in (1, 40, 80):
                target.location = start
                if frame == 40 and index < 2:
                    target.location.x += (-.35 if index == 0 else .35)
                    target.location.z += .5
                    target.location.y -= .3
                if frame == 80 and index == 0:
                    target.location.z += .85
                    target.location.x += .1
                target.keyframe_insert(data_path='location', frame=frame)
        head = self.obj.pose.bones['head']
        for frame, angle in ((1, 0), (40, -.12), (80, .15)):
            head.rotation_euler.z = angle
            head.keyframe_insert(data_path='rotation_euler', frame=frame)
        for frame, name in ((1, 'Welcome'), (40, 'Explain'), (80, 'Wave')):
            scene.timeline_markers.new(name, frame=frame)
        scene.frame_set(1)


def poly(name, vertices, faces, mat):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return finish(obj, name, mat)


def tie(rig, bone, z, width, length, y, mat):
    verts = [(-width, y, z), (width, y, z),
             (width * .7, y - .03, z - length * .8),
             (0, y - .06, z - length),
             (-width * .7, y - .03, z - length * .8)]
    obj = poly('Long red tie', verts, [(0, 1, 2, 3, 4)], mat)
    solid = obj.modifiers.new('Tie thickness', 'SOLIDIFY')
    solid.thickness = .05
    rig.bind(obj, bone)
    rig.bind(box('Tie knot', (0, y, z + .08),
                 (width * 1.6, .13, .2), mat), bone)


def octopus(m):
    rig = Rig('PUBLIC_OCTOPUS_RIG')
    root = rig.bone('root', (0, 0, 2.7), (0, 0, 3.2))
    head = rig.bone('head', (0, 0, 3.8), (0, 0, 5.7), root)
    rig.bind(sphere('Navy tailored torso', (0, 0, 3.35),
                    (.78, .5, .9), m['navy']), root)
    for side in (-1, 1):
        lapel = box('Cream lapel', (side * .28, -.47, 3.8),
                    (.22, .1, .72), m['white'])
        lapel.rotation_euler.y = side * -.3
        rig.bind(lapel, root)
    rig.bind(sphere('Translucent jewel mantle', (0, .05, 5.05),
                    (.76, .59, 1.05), m['teal']), head)
    rig.bind(box('Visible head circuit board', (0, -.08, 5.35),
                 (.94, .12, .87), m['board']), head)
    rig.bind(box('Large neural processor', (0, -.18, 5.4),
                 (.46, .09, .42), m['dark']), head)
    for i in range(7):
        x = -.22 + i * .073
        for z in (5.12, 5.68):
            rig.bind(box('Processor contact', (x, -.21, z),
                         (.025, .04, .1), m['gold']), head)
    for x in (-.36, -.12, .12, .36):
        rig.bind(tube('Visible data trace',
                      [(x, -.17, 5.0), (x, -.17, 5.15),
                       (x * .5, -.18, 5.26)], .013, m['green']), head)
    rig.bind(sphere('Manufactured face', (0, -.36, 4.58),
                    (.64, .32, .5), m['white']), head)
    for side in (-1, 1):
        x = side * .31
        rig.bind(sphere('Camera optic housing', (x, -.61, 4.7),
                        (.25, .14, .25), m['dark']), head)
        rig.bind(ring('Green aperture ring', (x, -.75, 4.7),
                      .17, .025, m['green']), head)
        rig.bind(sphere('Optical lens', (x, -.76, 4.7),
                        (.12, .04, .12), m['lens']), head)
        rig.bind(sphere('Lens highlight', (x - .035, -.805, 4.76),
                        (.035, .012, .035), m['white']), head)
    rig.bind(tube('Friendly mouth seam',
                  [(-.15, -.68, 4.4), (0, -.71, 4.36),
                   (.15, -.68, 4.4)], .023, m['dark']), head)
    rig.bind(box('Torso processor bezel', (0, -.5, 3.36),
                 (.53, .12, .55), m['silver']), root)
    rig.bind(box('Torso processor', (0, -.58, 3.36),
                 (.4, .07, .42), m['board']), root)
    for i in range(3):
        rig.bind(box('Torso logic indicator', (0, -.63, 3.24 + i * .12),
                     (.24, .03, .025), m['green']), root)
    tie(rig, root, 4.0, .12, .46, -.64, m['red'])
    # Eight independent segmented arms; first pair are conversational arms.
    paths = []
    for index in range(8):
        side = -1 if index % 2 == 0 else 1
        layer = index // 2
        points = []
        for j in range(11):
            t = j / 10
            if layer == 0:
                x = side * (.55 + 1.9 * t)
                z = 3.7 - .45 * math.sin(math.pi * t) + .7 * t
                y = -.05 - .35 * t
            else:
                x = side * (.55 + (1.35 + .2 * layer) *
                            math.sin(t * math.pi * .77))
                z = 3.05 - (2.6 - .12 * layer) * t
                y = .12 + (layer - 2) * .45 - .3 * math.sin(t * math.pi)
            points.append(Vector((x, y, z)))
        paths.append(points)
        parent = root
        for j, (a, b) in enumerate(zip(points, points[1:])):
            bone = rig.bone(f'arm_{index + 1:02}_{j + 1:02}', a, b, parent)
            radius = .19 * (1 - .58 * j / 10)
            rig.bind(rod('Clear teal arm housing', a, b,
                         radius, m['teal'], radius * .95), bone)
            rig.bind(rod('Visible internal actuator', a, b,
                         radius * .42, m['silver']), bone)
            rig.bind(sphere('White servo joint', a,
                            (radius, radius, radius), m['white']), bone)
            mid = (a + b) / 2
            pad = mid + Vector((0, -radius, 0))
            rig.bind(sphere('Electronic contact pad', pad,
                            (radius * .57, .045, radius * .57),
                            m['green']), bone)
            parent = bone
        rig.bind(sphere('Rounded tentacle terminal', points[-1],
                        (.085, .085, .085), m['teal']), parent)
    rig.build()
    for index, points in enumerate(paths):
        rig.ik(f'arm_{index + 1:02}_10', points[-1], 10,
               f'tentacle_{index + 1:02}')
    return rig


def gear(rig, bone, name, pos, radius, m):
    rig.bind(ring(name + ' rim', pos, radius * .78,
                  radius * .12, m['gold']), bone)
    for i in range(12):
        a = i * math.tau / 12
        x, y, z = pos
        tooth = box(name + ' tooth',
                    (x + radius * math.cos(a), y,
                     z + radius * math.sin(a)),
                    (radius * .26, .10, radius * .25), m['gold'], .015)
        tooth.rotation_euler.y = -a
        rig.bind(tooth, bone)
    rig.bind(sphere(name + ' hub', pos,
                    (radius * .24, .08, radius * .24), m['gold']), bone)
    for i in range(5):
        a = i * math.tau / 5
        end = Vector(pos) + Vector((math.cos(a), 0, math.sin(a))) * radius
        rig.bind(rod(name + ' spoke', pos, end, .025, m['gold']), bone)


def titan(m):
    rig = Rig('CONFIDENCE_TITAN_RIG')
    root = rig.bone('root', (0, 0, 1.8), (0, 0, 2.5))
    spine = rig.bone('spine', (0, 0, 2.5), (0, 0, 4.15), root)
    head = rig.bone('head', (0, 0, 4.15), (0, 0, 5.7), spine)
    rig.bind(sphere('Broad dark mechanical chassis', (0, 0, 3.35),
                    (1, .52, 1.05), m['dark']), spine)
    for side in (-1, 1):
        rig.bind(sphere('Cream heroic chest plate', (side * .48, -.31, 3.85),
                        (.5, .3, .43), m['ivory']), spine)
        rig.bind(sphere('Brass shoulder', (side * 1.04, 0, 3.95),
                        (.38, .39, .38), m['gold']), spine)
        for i in range(3):
            rig.bind(rod('Shoulder steam stack',
                         (side * (.75 + i * .13), .23, 3.95),
                         (side * (.75 + i * .13), .23, 4.5 - i * .09),
                         .065, m['gold']), spine)
        for i in range(2):
            gear(rig, spine, 'Visible chest clockwork',
                 (side * .44, -.53, 3.1 + i * .42), .22, m)
        rig.bind(ring('Shoulder pressure gauge', (side * .76, -.52, 4.0),
                      .17, .035, m['gold']), spine)
        rig.bind(sphere('Gauge face', (side * .76, -.51, 4.0),
                        (.15, .035, .15), m['white']), spine)
        rig.bind(rod('Gauge needle', (side * .76, -.56, 4.0),
                     (side * .76 + .07, -.56, 4.08), .012, m['red']), spine)
    rig.bind(box('Waist belt', (0, -.03, 2.55),
                 (1.65, 1.03, .23), m['gold']), root)
    tie(rig, spine, 4.18, .19, 1.92, -.71, m['red'])
    rig.bind(sphere('Cream manufactured head', (0, -.02, 4.95),
                    (.63, .49, .7), m['ivory']), head)
    for side in (-1, 1):
        rig.bind(sphere('Broad caricature jowl', (side * .3, -.35, 4.72),
                        (.33, .29, .3), m['ivory']), head)
        x = side * .26
        rig.bind(sphere('Mechanical eye socket', (x, -.45, 5.12),
                        (.19, .09, .14), m['dark']), head)
        rig.bind(ring('Brass camera iris', (x, -.54, 5.12),
                      .095, .025, m['gold']), head)
        rig.bind(sphere('Red optic', (x, -.57, 5.12),
                        (.055, .025, .055), m['orange']), head)
        brow = box('Squinting gilded eyebrow', (x, -.54, 5.29),
                   (.38, .12, .1), m['hair'], .025)
        brow.rotation_euler.y = side * -.13
        rig.bind(brow, head)
        rig.bind(sphere('Mechanical ear', (side * .61, 0, 4.98),
                        (.11, .18, .2), m['gold']), head)
    rig.bind(sphere('Caricature nose', (0, -.55, 4.98),
                    (.16, .23, .21), m['ivory']), head)
    rig.bind(sphere('Pursed upper lip', (0, -.61, 4.72),
                    (.16, .09, .055), m['copper']), head)
    rig.bind(sphere('Pursed lower lip', (0, -.6, 4.65),
                    (.14, .08, .045), m['copper']), head)
    for i in range(8):
        y = -.35 + i * .10
        rig.bind(tube('Swept golden comb-over',
                      [(-.62, y, 5.43), (-.35, y - .05, 5.75),
                       (.25, y, 5.82), (.78, y + .02, 5.75),
                       (.89, y, 5.9)], .085, m['hair']), head)
    # A simple rigid cape makes the figure easy to pose without simulation.
    cape = poly('Crimson ceremonial cape',
                [(-1.05, .4, 4.1), (1.05, .4, 4.1),
                 (1.45, .66, .42), (.6, .83, .24),
                 (-.6, .83, .24), (-1.45, .66, .42)],
                [(0, 1, 2, 3, 4, 5)], m['red'])
    cape.modifiers.new('Cape thickness', 'SOLIDIFY').thickness = .06
    rig.bind(cape, spine)
    ends = []
    for side, label in ((-1, 'L'), (1, 'R')):
        a = Vector((side * 1.04, 0, 3.95))
        b = Vector((side * 1.43, -.05, 3.24))
        c = Vector((side * 1.85, -.62, 3.8 if side == -1 else 2.88))
        upper = rig.bone('upper_arm_' + label, a, b, spine)
        lower = rig.bone('forearm_' + label, b, c, upper)
        hand = rig.bone('hand_' + label, c,
                        c + Vector((side * .2, 0, .12)), lower)
        for bone, start, end in ((upper, a, b), (lower, b, c)):
            rig.bind(rod('Arm piston', start, end, .17, m['gold']), bone)
            mid = (start + end) / 2
            rig.bind(sphere('Cream arm armor', mid,
                            (.27, .22, .30), m['ivory']), bone)
            rig.bind(sphere('Exposed arm joint', start,
                            (.21, .21, .21), m['dark']), bone)
        palm = c + Vector((side * .13, 0, .04))
        rig.bind(sphere('Comically small robotic palm', palm,
                        (.14, .09, .13), m['ivory']), hand)
        for i in range(4):
            tip = palm + Vector((side * (.14 + .03 * i),
                                 -.06 + i * .04, .14))
            rig.bind(rod('Tiny articulated finger', palm, tip,
                         .027, m['gold']), hand)
        ends.append((lower, c, label))
        hip = Vector((side * .43, 0, 2.5))
        knee = Vector((side * .51, -.04, 1.4))
        ankle = Vector((side * .56, 0, .36))
        thigh = rig.bone('thigh_' + label, hip, knee, root)
        shin = rig.bone('shin_' + label, knee, ankle, thigh)
        foot = rig.bone('foot_' + label, ankle,
                        ankle + Vector((0, -.4, 0)), shin)
        for bone, start, end in ((thigh, hip, knee), (shin, knee, ankle)):
            rig.bind(rod('Leg piston', start, end, .17, m['gold']), bone)
            mid = (start + end) / 2
            rig.bind(sphere('Cream leg armor', mid,
                            (.3, .25, .43), m['ivory']), bone)
            rig.bind(sphere('Exposed leg joint', start,
                            (.22, .23, .22), m['dark']), bone)
        rig.bind(box('Brass boot', (side * .56, -.18, .25),
                     (.58, .85, .38), m['gold']), foot)
    rig.build()
    for bone, point, label in ends:
        rig.ik(bone, point, 2, 'hand_' + label)
    return rig


def stage():
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = 32
    scene.cycles.use_denoising = True
    scene.render.resolution_x = 880
    scene.render.resolution_y = 1100
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = 'PNG'
    scene.world.color = (.055, .055, .055)
    scene.view_settings.view_transform = 'AgX'
    floor_mat = material('Studio midnight', (.025, .035, .055))
    box('Studio floor', (0, 0, -.15), (200, 200, .2), floor_mat)
    for name, pos, energy, size, color in (
        ('Softbox key', (4, -7, 9), 1600, 5, (1, .87, .7)),
        ('Cool fill', (-5, -3, 5), 1100, 4, (.5, .75, 1)),
        ('Rim', (2, 4, 8), 2200, 4, (.6, .85, 1)),
    ):
        data = bpy.data.lights.new(name, 'AREA')
        data.energy, data.shape, data.size, data.color = (
            energy, 'DISK', size, color,
        )
        obj = bpy.data.objects.new(name, data)
        scene.collection.objects.link(obj)
        obj.location = pos
        obj.rotation_euler = (Vector((0, 0, 3)) - obj.location).to_track_quat(
            '-Z', 'Y',
        ).to_euler()
    data = bpy.data.cameras.new('Portrait camera')
    camera = bpy.data.objects.new('Portrait camera', data)
    scene.collection.objects.link(camera)
    camera.location = (8, -17, 9)
    camera.rotation_euler = (
        Vector((0, 0, 3)) - camera.location
    ).to_track_quat('-Z', 'Y').to_euler()
    data.type, data.ortho_scale = 'ORTHO', 7.6
    scene.camera = camera
    for area in bpy.context.screen.areas:
        if area.type == 'VIEW_3D':
            area.spaces.active.region_3d.view_perspective = 'CAMERA'


def main():
    args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    parser = argparse.ArgumentParser()
    parser.add_argument(
        '--character', choices=['octopus', 'titan'], required=True,
    )
    parser.add_argument('--output', type=Path, required=True)
    options = parser.parse_args(args)
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete(use_global=False)
    m = {
        'board': material('Circuit board', (.015, .12, .07), .25),
        'copper': material('Copper lips', (.37, .13, .06), .5),
        'dark': material('Graphite mechanisms', (.025, .035, .045), .65),
        'gold': material('Clockwork brass', (.65, .34, .075), .8),
        'green': material('Green logic lights', (.02, .9, .3), .2, emission=2),
        'hair': material('Gilded comb-over', (.9, .5, .08), .72),
        'ivory': material('Ivory enamel armor', (.82, .76, .6), .25),
        'lens': material('Optical camera glass', (.015, .09, .08), .5),
        'navy': material('Navy campaign jacket', (.025, .045, .1), .05),
        'orange': material('Crimson optics', (1, .055, .008), emission=2),
        'red': material('Crimson tie and cape', (.48, .008, .018)),
        'silver': material('Aluminum chassis', (.6, .69, .72), .75),
        'teal': material('Jewel teal polycarbonate', (.015, .55, .65),
                         .05, transmission=.72),
        'white': material('Milky white engineering polymer', (.8, .87, .85)),
    }
    rig = octopus(m) if options.character == 'octopus' else titan(m)
    rig.poses(octopus=options.character == 'octopus')
    stage()
    output = options.output.resolve()
    output.mkdir(parents=True, exist_ok=True)
    bpy.context.scene['character'] = options.character
    bpy.context.scene['design'] = 'Simplified original campaign avatar'
    bpy.context.scene['pose_frames'] = '1 Welcome; 40 Explain; 80 Wave'
    bpy.ops.object.select_all(action='DESELECT')
    rig.obj.select_set(True)
    bpy.context.view_layer.objects.active = rig.obj
    bpy.ops.wm.save_as_mainfile(filepath=str(output / 'avatar.blend'))
    for frame, filename in ((1, 'preview.png'), (80, 'pose-preview.png')):
        bpy.context.scene.frame_set(frame)
        bpy.context.scene.render.filepath = str(output / filename)
        bpy.ops.render.render(write_still=True)
    bpy.context.scene.frame_set(1)
    print('AVATAR_COMPLETE', output)


if __name__ == '__main__':
    main()
