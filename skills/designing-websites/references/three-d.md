# 3D parts and 3D worlds

## Decide how each thing is made, first

| Thing | Way that works | Way that fails |
|---|---|---|
| People, animals | A real body model with a skeleton: Blender with MakeHuman/MPFB, a licensed model, or the user's own | Bodies shaped by code. They look like toys, and tuning does not save them |
| Products | The maker's CAD or 3D file, simplified | Guessing the shape from one photo |
| Buildings, props | Simple geometry with real materials, bevelled edges, wear | Flat pictures on planes: they fail in every close-up |
| Surfaces | One shared set of materials, one light setup for all scenes | A new look in each scene |

Ask before downloading a model or installing a tool: name, source, size, licence. Record licences in `CREDITS.md`. Open downloaded Blender files with automatic scripts off.

## The sample scene

One scene with its hardest character or object, seen from the front, the side and close up. Show it before making the others. Check these by eye:

- Feet stay where they are planted. Hands touch what they hold. Someone in a boat sits.
- Sizes agree: nobody is a giant beside the crowd. Scale all three axes together.
- Things stand on something, water has a bed and an edge, weight tips a scale.
- Nothing passes through cloth, walls or people.

## A world (level 4)

- One canvas fixed behind the page. Real HTML text on top, one section per scene.
- Scroll gives each scene a value from 0 to 1. The scene is a pure function of it, so it works backwards and after a jump from the menu.
- One action for each sentence: what the text says is what happens.
- Give each scene its own ending: a different angle, close-up or change of light. Keep one thing constant through all of them, such as a character, an object or a direction.
- Slow is better. Leave each sentence readable for several seconds at a normal scroll.
- Test the change between every pair of scenes, and menu jumps into the middle. Most glitches live there.
- Autoplay moves the page slowly and stops at the first wheel, touch, key or link. Always show pause and mute. Browsers block sound until the first click, tap or key.
- Sound: licensed or generated in code, quiet, loaded after the first scene, off in a hidden tab. Remember a visitor's mute. You cannot judge it by ear, so ask the user to listen.
- Phones get the same story in lighter 3D: closer framing, text above or below the subject, fewer extras. Still pictures are for visitors without 3D.

## Speed

- First paint is a still picture and the text. The 3D arrives after it. The picture must match the first 3D frame, or the change shows.
- Load the first scene only. Prepare the next ones while the visitor rests, in pieces under 50 ms. Compile shaders and upload textures before a scene is shown.
- Pixel ratio at most 2, lower when frames are slow. Compressed models (meshopt or Draco) and textures (WebP or KTX2). Instances for crowds and bricks.
- Aim: under about 3 MB before the first scene shows, no pause over 100 ms while scrolling. Measure on a production build with nothing else running, and report the real numbers.
- Draw nothing when the canvas is off screen or the tab is hidden.

## Without 3D

No WebGL, reduced motion, a lost graphics context or a failed download all lead to the same page: every word, link and form, with still pictures taken from the scenes. Take those pictures again whenever a scene changes.
