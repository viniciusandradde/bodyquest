# 🧬 BodyQuest

Learn the human body, system by system, in 3D. Rotate a stylized human body,
click any organ to learn what it does, then take quizzes to master each system
and level up from **Cell Novice** to **Future Bioengineer**.

**▶ Live demo: https://bodyquest-fable5.fly.dev/**

It runs entirely in the browser with no backend. Your progress is saved locally
in the browser, so every visitor gets their own independent run.

## What's inside

- **6 organ systems, 34 clickable parts**: skeletal, cardiovascular,
  respiratory, digestive, nervous, urinary.
- **Learn by clicking.** Click an organ and the camera flies in, everything
  else fades, and a card explains what it does, three key facts, and a
  bioengineering angle (pacemakers, dialysis, 3D-printed implants, neural
  interfaces, and so on).
- **Quizzes per system.** Learn every part of a system to unlock its quiz, which
  mixes multiple-choice questions with "find and click the organ" challenges in
  the 3D scene. Score 80% or more to master the system.
- **Progression.** Earn XP, climb levels, and track mastery. Everything is saved
  to `localStorage`.

## Tech stack

- [Three.js](https://threejs.org/) for the 3D scene (all geometry is generated
  in code, no external 3D model files).
- [Vite](https://vitejs.dev/) for the dev server and build.
- Plain JavaScript, HTML, and CSS. No framework.

## Getting started

You need [Node.js](https://nodejs.org/) 20 or newer (which includes npm).

```bash
# 1. install dependencies
npm install

# 2. start the dev server (hot reload)
npm run dev
```

Then open the URL Vite prints (usually http://localhost:5173).

### Other commands

```bash
npm run build     # production build into dist/
npm run preview   # serve the production build locally
```

## How to play

1. **Explore.** Drag to rotate, scroll to zoom. Use the side panel to show,
   hide, or focus a system.
2. **Learn.** Click any organ to open its card. Reading it earns XP and marks
   the part learned.
3. **Master.** Once every part of a system is learned, its quiz unlocks. Score
   80% or more to master it. Master all six systems to reach the top level.

Use the **Reset** button (top right) to wipe progress and start over.

## Project structure

```
index.html              # entry point
src/
  main.js               # wires engine + game + UI together
  engine.js             # Three.js scene, the glass body shell, picking, camera
  game.js               # XP, levels, quiz logic, localStorage save
  ui.js                 # panel, info cards, quiz flow, toasts, modals
  style.css             # all styling
  systems/
    SPEC.md             # the contract every system module follows
    helpers.js          # shared geometry helpers + body landmark coordinates
    index.js            # registers all systems
    skeletal.js         # one file per organ system
    cardiovascular.js
    respiratory.js
    digestive.js
    nervous.js
    urinary.js
```

## Adding or editing content

Each organ system is a single self-contained module in `src/systems/`. To add a
new system (for example muscular or endocrine) or edit an existing one, follow
the contract in [`src/systems/SPEC.md`](src/systems/SPEC.md): it defines the
coordinate system, the body landmarks, the geometry helpers, and the exact shape
of the learning content and quiz questions. Then add your module to the list in
`src/systems/index.js`.

## Deploying

The repo includes a `Dockerfile`, `nginx.conf`, and `fly.toml` that build the
static bundle and serve it with nginx. The live demo runs on
[Fly.io](https://fly.io/):

```bash
fly deploy
```

Any static host works too. Just run `npm run build` and serve the `dist/`
folder.

## License

[MIT](LICENSE). Free to use, fork, and share. Built as a personal project for
learning biology on the way toward bioengineering.
