# BodyQuest system module spec

Every organ system is one ES module in `src/systems/<id>.js`. The engine imports it,
calls `build()` on each part, and wires up picking, highlighting, learning and quizzes.

## Coordinate system

- Units are roughly meters. y is up. y = 0 is the floor; the body is about 1.75 tall.
- +x is the body's anatomical LEFT (the viewer's right when facing the front).
  So the heart sits at small positive x and the liver at negative x.
- +z is anterior (out of the chest toward the camera). The spine sits near z = -0.06.
- Use the `BODY` landmark constants from `./helpers.js` wherever one exists.
  Do not invent your own coordinates for a landmark that BODY already defines.

## Module contract

```js
import * as THREE from 'three'
import {
  BODY, v3, organMaterial, sphereMesh, ellipsoidMesh, tubeMesh,
  capsuleMesh, latheMesh, torusMesh, coneMesh, place, group,
} from './helpers.js'

export default {
  id: 'cardiovascular',          // exactly the id you were given
  name: 'Cardiovascular System',
  tagline: 'one line shown in the UI',
  color: '#e63946',              // UI accent for this system (panel + highlight)
  order: 2,
  parts: [
    {
      id: 'heart',               // kebab-case, stable, exactly as given
      name: 'Heart',
      build() {                  // MUST return a THREE.Object3D positioned in body space
        const heart = ellipsoidMesh(0.048, 0.062, 0.045, '#c0392b')
        place(heart, BODY.heart.x, BODY.heart.y, BODY.heart.z, { z: -0.35 })
        return group(heart)
      },
      info: {
        function: '2-3 plain sentences on what it does and why it matters.',
        facts: ['fact 1', 'fact 2', 'fact 3'],
        bioengineering: '2-3 sentences linking this part to real bioengineering work.',
      },
      quiz: [
        { question: '...?', choices: ['a', 'b', 'c', 'd'], answer: 0, explain: 'One sentence.' },
        { question: '...?', choices: ['a', 'b', 'c', 'd'], answer: 2, explain: 'One sentence.' },
      ],
    },
  ],
}
```

## Helper API (src/systems/helpers.js)

- `BODY` — landmark constants (head, brain, neckBase/neckTop, shoulders, elbows,
  wrists, chest, heart, lungL/lungR, diaphragmY, abdomen, stomach, liver, pancreas,
  kidneyL/kidneyR, pelvis, bladder, spineZ, spineTopY, spineBottomY, hips, knees, ankles).
  Side suffixes are anatomical: `lungR` is the body's right lung (negative x).
- `v3(p)` — {x,y,z} or Vector3 in, new Vector3 out.
- `organMaterial(color, {roughness, metalness, flatShading})` — standard organ material.
- `sphereMesh(r, color, opts)` — opts pass through to SphereGeometry
  (widthSegments, heightSegments, phiStart, phiLength, thetaStart, thetaLength).
- `ellipsoidMesh(rx, ry, rz, color, opts)` — unit sphere scaled to the radii.
- `tubeMesh(points, radius, color, opts)` — smooth CatmullRom tube through an array
  of {x,y,z} points. opts: tubularSegments, radialSegments, tension.
- `capsuleMesh(p1, p2, radius, color, opts)` — capsule between two points.
- `latheMesh(profile, color, opts)` — profile = [[radius, y], ...] revolved around the
  local y axis. Built at the origin; position it with place().
- `torusMesh(R, r, color, arc, opts)` — ring or arc; lies in the local XY plane,
  so rotate it (e.g. rotation.x = Math.PI / 2) to lay it flat.
- `coneMesh(r, h, color, opts)`.
- `place(obj, x, y, z, {x, y, z})` — position plus optional Euler rotation in radians; returns obj.
- `group(...children)` — new THREE.Group containing the children.

## Geometry rules

- Build everything from the helpers above. No MeshBasicMaterial, Points, Lines, or textures.
- Every mesh keeps its own material (the helpers already do this). Never share one
  material instance across parts; the engine mutates materials for highlighting.
- Stylized but recognizable: a clean educational illustration, not a medical scan.
- Use natural organ colors per part. The system `color` is only the UI accent.
- Keep torso organs inside the body envelope: roughly |x| < 0.18, 0.85 < y < 1.45,
  |z| < 0.13. Limb structures follow the limb landmarks. Nothing below y = 0.
- Paired structures (lungs as two parts is the exception; kidneys, limbs, vessel
  pairs) belong to ONE part containing both sides unless the part list says otherwise.
- Keep it light: under ~40 meshes per system, modest segment counts
  (tubes at most 64 tubular segments).
- `build()` must be synchronous and deterministic, and must not touch the scene,
  lights, camera, or DOM.

## Content rules

The player is an adult beginner, a former software engineer who wants to move
into bioengineering.

- `info.function`: 2-3 short sentences, plain language.
- `info.facts`: exactly 3 short facts. Only well-established figures
  (e.g. "the heart beats about 100,000 times a day"). Nothing obscure or contested.
- `info.bioengineering`: 2-3 sentences tying the part to real bioengineering:
  implants, prosthetics, tissue engineering, dialysis, stents, neural interfaces,
  lab-grown organs, biosensors.
- `quiz`: exactly 2 MCQs per part. 4 choices, one clearly correct (`answer` = its
  index), plausible but wrong distractors, `explain` = 1 sentence.
- Tone: concrete, friendly, no hype, no medical advice, NO em dashes anywhere.

## Verify before you finish

From the project root run:

```
node --input-type=module --check < src/systems/<id>.js
```

and fix any syntax errors before returning.
