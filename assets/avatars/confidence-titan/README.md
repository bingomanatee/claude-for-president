# Confidence Titan

Simplified, poseable 3D version of the steampunk Trump-parody avatar.
Built and rendered in Blender 5.1.2. Geometry and materials are included;
no image textures, add-ons, or external files are required.

Open `avatar.blend`. The scene includes studio lights and a portrait camera.
Use the timeline markers for three example poses:

- Frame 1: Welcome.
- Frame 40: Explain.
- Frame 80: Wave.

In Object Mode, move the two `CTRL_hand_` objects to position the wrists.
Select `CONFIDENCE_TITAN_RIG` and enter Pose Mode to rotate the head,
spine, legs, or hands. Arms use two-bone IK. The mechanical parts move
as rigid pieces; the cape and tie follow the torso.

For a custom pose, start at frame 1 and turn off Auto Keying. Clear the
controls' animation if the pose should persist when changing frames.
The IK controls use world coordinates; move them with the rig when
repositioning the whole character. Parts do not automatically avoid collisions.

The design keeps the exaggerated gold comb-over, pursed lips, tiny hands,
long red tie, cream armor, brass mechanisms, and cape. Ornate machinery
was reduced to simple gears, gauges, pistons, and rounded armor panels.
There are no facial shape keys or cloth simulations.

From the Claude repository root, rebuild with:

```sh
blender --background --python assets/avatars/build_avatars.py -- \
  --character titan --output assets/avatars/confidence-titan
```

Rebuilding replaces the model and both previews. Save custom poses elsewhere.
The source design is
`assets/candidate-concepts/confidence-titan-steampunk-v3.png`.
