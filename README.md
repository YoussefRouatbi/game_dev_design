HEAD
# GameDev Lab

An interactive educational platform that teaches **how and why game engines work internally** through real-time visual simulations, mathematical visualizations (KaTeX), multi-language code examples, interactive quizzes, and hands-on experiments.

> 100% client-side — no backend, API keys, paid services, or database required.

## Interactive Labs Included (14 Complete Lessons)

1. **The Game Loop** — Animated `Input → Update → Physics → Render → Display` pipeline with fixed vs. variable timestep comparison and frame-time budget graph.
2. **Delta Time** — Side-by-side race showing frame-dependent vs. delta-time movement, FPS throttling, lag spike injection, and clamping.
3. **Vectors & Dot Product** — Draggable vector endpoints with addition, subtraction, magnitude, normalization, dot product, angle, and projection.
4. **Linear Interpolation (Lerp)** — Easing curves (`Linear`, `Ease In`, `Ease Out`, `Smoothstep`, `Ease Out Back`) plotted live alongside motion.
5. **AABB & Circle Collision** — Draggable `AABB vs AABB`, `Circle vs Circle`, and `Circle vs AABB` tests with contact points, normals, penetration depth, and MTV resolution.
6. **Gravity & 2D Physics** — Rigid body sandbox with gravity, mass, restitution, friction, drag-and-throw, and projectile launcher.
7. **A* Pathfinding** — Editable grid with walls, start/goal placement, step-by-step playback, G/H/F scores, and heuristic switching.
8. **Finite State Machines** — Interactive state graph (`Idle`, `Walking`, `Running`, `Jumping`, `Falling`) with event triggers and transition log.
9. **Entity Component System (ECS)** — Live Entity × Component matrix with toggleable components and system query highlighting.
10. **Raycasting** — Interactive 2D ray-vs-segment scene with draggable origin, angle, length, random walls, hit distance, and surface normals.
11. **Particle Systems** — Real-time emitter with `Fire`, `Smoke`, `Rain`, `Snow`, and `Explosion` presets.
12. **Procedural Terrain** — Seeded 2D Perlin noise + fractal Brownian motion (fBm) heightmap, cross-section profile, and biome coloring.
13. **Rendering Pipeline** — Step-by-step visualization transforming a 3D triangle into rasterized, barycentric-shaded framebuffer pixels.
14. **Spatial Partitioning** — Live collision check comparison between Brute Force, Uniform Grid, and Dynamic Quadtree.

## Tech Stack

- React 18, TypeScript, Vite, Tailwind CSS
- React Router, Framer Motion, Lucide React
- HTML Canvas API & SVG simulations
- Zustand + LocalStorage persistence
- KaTeX mathematical typography
- Sandboxed Web Worker for running JavaScript snippets

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Deploy to Vercel

1. Push this repository to GitHub, GitLab, or Bitbucket.
2. Import the repository in [Vercel](https://vercel.com/new).
3. Framework preset is automatically detected as **Vite**.
4. Build command: `npm run build` • Output directory: `dist`.
5. `vercel.json` is included so client-side routes work on refresh.

# game_dev_design
4badc4776c662370e4c9d568af10ac57ade580e7
