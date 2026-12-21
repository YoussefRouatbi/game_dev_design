import { Lesson } from '../types';

export const LESSONS_PART_2: Lesson[] = [
  {
    id: 'finite-state-machines',
    slug: 'finite-state-machines',
    title: 'Finite State Machines',
    shortTitle: 'State Machines',
    description: 'Eliminate tangled boolean flags by modeling character AI and animation as explicit states & transitions.',
    categoryId: 'ai',
    difficulty: 'Beginner',
    durationMin: 12,
    simulationKey: 'state-machine',
    keywords: ['fsm', 'state machine', 'transition', 'idle', 'animation', 'enemy ai', 'events'],
    mathConcepts: ['directed graph', 'transition table'],
    objectives: [
      'Spot why messy if/else boolean flags cause impossible character states.',
      'Design states, events, and legal transition rules cleanly.',
      'Implement a reusable FSM pattern usable for enemies, UI, and animation controllers.',
    ],
    intro: {
      what: 'A Finite State Machine (FSM) is a model containing a finite set of states, exactly one active state at a time, and explicit rules for transitioning between them.',
      why: 'Booleans like isJumping && isFalling && isRunning quickly create impossible bugs. An FSM makes invalid combinations structurally impossible.',
      how: 'When an event arrives (e.g. JUMP or LAND), look up whether the active state defines a transition for that event. If so, run exit(), switch state, and run enter().',
    },
    steps: [
      { title: 'Define States', description: 'List mutually exclusive behaviors: Idle, Walking, Running, Jumping, Falling.', keyTakeaway: 'Exactly one state is active per tick.' },
      { title: 'Define Transitions', description: 'Map (currentState, event) → nextState. Unlisted events are safely ignored.', keyTakeaway: 'Prevents double-jumping or sprinting mid-air.' },
      { title: 'Run Lifecycle Hooks', description: 'Trigger animations onEnter(), update movement onUpdate(), and clean up particles onExit().', keyTakeaway: 'Keeps code modular and easy to debug.' },
    ],
    formulas: [
      { label: 'Transition Function', latex: '\\delta : S \\times \\Sigma \\rightarrow S', explanation: 'Given current state S and input event Σ, δ deterministically chooses the next state.' },
    ],
    codeExamples: [
      {
        language: 'javascript',
        label: 'JavaScript',
        filename: 'fsm.js',
        code: `const transitions = {
  idle: { MOVE: 'walking', JUMP: 'jumping' },
  walking: { STOP: 'idle', SPRINT: 'running', JUMP: 'jumping' },
  running: { STOP: 'idle', RELEASE_SPRINT: 'walking', JUMP: 'jumping' },
  jumping: { APEX: 'falling' },
  falling: { LAND: 'idle' },
};

function send(state, event) {
  return transitions[state]?.[event] ?? state;
}`,
        highlights: [{ lines: '10', note: 'Invalid events harmlessly stay in the current state.' }],
      },
      {
        language: 'csharp',
        label: 'C#',
        filename: 'StateMachine.cs',
        code: `enum State { Idle, Walking, Jumping, Falling }
State current = State.Idle;

void OnEvent(string ev) {
  current = (current, ev) switch {
    (State.Idle, "MOVE") => State.Walking,
    (State.Walking, "JUMP") => State.Jumping,
    (State.Jumping, "APEX") => State.Falling,
    (State.Falling, "LAND") => State.Idle,
    _ => current
  };
}`,
        highlights: [{ lines: '5-11', note: 'Modern C# pattern matching makes state tables crystal clear.' }],
      },
    ],
    jsPlaygroundCode: `const table = {
  idle: { MOVE: 'walking', JUMP: 'jumping' },
  walking: { JUMP: 'jumping', STOP: 'idle' },
  jumping: { APEX: 'falling' },
  falling: { LAND: 'idle' },
};
let state = 'idle';
['MOVE', 'JUMP', 'SPRINT', 'APEX', 'LAND'].forEach((ev) => {
  const next = table[state]?.[ev] ?? state;
  console.log(\`\${state} --[\${ev}]--> \${next}\`);
  state = next;
});`,
    commonMistakes: [
      { mistake: 'Letting every state know about every other state in a giant nested switch statement.', fix: 'Encapsulate each state as its own object with onEnter/onUpdate/onExit.' },
    ],
    challenge: {
      title: 'Complete a Full Sprint-Jump Cycle',
      description: 'Trigger events to move from Idle → Walking → Running → Jumping → Falling → Idle.',
      goal: 'Verify that invalid events like LAND during Walking are safely ignored.',
      hints: ['Use the highlighted blue buttons in order: MOVE, SPRINT, JUMP, APEX, LAND.'],
      successCriteria: 'Transition log records the complete cycle back to Idle.',
    },
    realWorldExamples: ['Unity Animator Controller and Godot AnimationTree are visual finite state machines under the hood.'],
  },
  {
    id: 'ecs',
    slug: 'ecs',
    title: 'Entity Component System',
    shortTitle: 'ECS',
    description: 'Compose flexible game objects from pure data components processed by cache-friendly systems.',
    categoryId: 'fundamentals',
    difficulty: 'Intermediate',
    durationMin: 16,
    simulationKey: 'ecs',
    keywords: ['ecs', 'entity', 'component', 'system', 'composition', 'data-oriented', 'archetype'],
    mathConcepts: ['set intersection', 'cache locality'],
    objectives: [
      'Separate identity (Entity), data (Component), and behavior (System).',
      'Explain why ECS scales better than deep OOP inheritance hierarchies.',
      'Query entities by component archetype masks.',
    ],
    intro: {
      what: 'ECS (Entity Component System) replaces deep class inheritance (Character → Enemy → FlyingEnemy → ShootyFlyingEnemy) with flat composition.',
      why: 'Adding a new hybrid object (like a walking coin or destructible cloud) simply mixes components — zero refactored base classes. Packing identical components tightly in memory also supercharges CPU cache speed.',
      how: 'An Entity is just an integer ID. Components are pure data structs attached to that ID. Systems loop strictly over entities possessing the exact components they need.',
    },
    steps: [
      { title: 'Entities are IDs', description: 'Player, Enemy, and Coin hold no logic of their own — they are numeric handles.', keyTakeaway: 'Ultra-lightweight creation and destruction.' },
      { title: 'Components are Pure Data', description: 'Transform holds (x,y), Velocity holds (vx,vy), Health holds (hp).', keyTakeaway: 'No methods or complex coupling inside components.' },
      { title: 'Systems Filter Archetypes', description: 'MovementSystem iterates only over entities matching (Transform ∧ Velocity).', keyTakeaway: 'Tight contiguous arrays maximize CPU cache hits.' },
    ],
    formulas: [
      { label: 'System Query Set', latex: 'Q(S) = \\{\, e \\in E \\mid R_S \\subseteq C(e) \\,\\}', explanation: 'A system processes every entity e whose components contain all required components R_S.' },
    ],
    codeExamples: [
      {
        language: 'javascript',
        label: 'JavaScript',
        filename: 'ecs.js',
        code: `function movementSystem(world, dt) {
  for (const e of world.query('Transform', 'Velocity')) {
    const t = world.get(e, 'Transform');
    const v = world.get(e, 'Velocity');
    t.x += v.vx * dt;
    t.y += v.vy * dt;
  }
}`,
        highlights: [{ lines: '2', note: 'System automatically picks up new entity types without code changes.' }],
      },
      {
        language: 'cpp',
        label: 'C++ (EnTT-style)',
        filename: 'ecs.cpp',
        code: `void movementSystem(entt::registry& reg, float dt) {
  auto view = reg.view<Transform, Velocity>();
  for (auto [entity, tr, vel] : view.each()) {
    tr.pos += vel.vec * dt;
  }
}`,
        highlights: [{ lines: '2', note: 'EnTT iterates densely packed component pools for near-peak memory bandwidth.' }],
      },
    ],
    jsPlaygroundCode: `const entities = [
  { name: 'Player', Transform: { x: 0 }, Velocity: { vx: 5 }, Health: { hp: 100 } },
  { name: 'Coin', Transform: { x: 10 } },
  { name: 'Arrow', Transform: { x: 2 }, Velocity: { vx: 40 } },
];
const moving = entities.filter((e) => e.Transform && e.Velocity);
moving.forEach((e) => { e.Transform.x += e.Velocity.vx; });
console.log('Processed:', moving.map((e) => \`\${e.name}@\${e.Transform.x}\`));`,
    commonMistakes: [
      { mistake: 'Calling cross-entity methods inside components, which re-introduces tight OOP coupling.', fix: 'Keep components pure data and communicate via events or systems.' },
    ],
    challenge: {
      title: 'Make the Coin Move!',
      description: 'In the ECS matrix, enable the Velocity component on the Coin entity while MovementSystem is selected.',
      goal: 'Notice the Coin immediately switches from SKIP to RUN without editing any system code.',
      hints: ['Click the Velocity cell on the Coin row.'],
      successCriteria: 'Matched Entities increases and Coin shows RUN.',
    },
    realWorldExamples: ['Bevy (Rust), Unity DOTS, Overwatch, and Minecraft Bedrock all leverage ECS for massive performance.'],
  },
  {
    id: 'raycasting',
    slug: 'raycasting',
    title: 'Raycasting',
    shortTitle: 'Raycasting',
    description: 'Cast interactive rays against walls to measure exact hit distance, contact point, and surface normal.',
    categoryId: 'physics',
    difficulty: 'Intermediate',
    durationMin: 15,
    simulationKey: 'raycasting',
    keywords: ['raycast', 'intersection', 'normal', 'line of sight', 'hitscan', 'laser'],
    mathConcepts: ['parametric ray', 'cross product', 'normal vector'],
    objectives: [
      'Represent a ray parametrically using origin O, unit direction D, and distance t.',
      'Solve ray-vs-segment intersections and pick the closest hit.',
      'Extract surface normals for laser reflections and bullet decals.',
    ],
    intro: {
      what: 'Raycasting shoots an invisible mathematical ray from an origin point along a direction to detect the very first object it touches.',
      why: 'It powers hitscan weapons, enemy line-of-sight checks, platformer ground sensors, mouse picking in 3D editors, and laser sights.',
      how: 'Parameterize any point along the ray as P(t) = O + t·D for t ≥ 0. Solve for the intersection parameter against every scene segment and return the hit with the smallest valid t.',
    },
    steps: [
      { title: 'Define Origin & Unit Direction', description: 'Normalize the direction vector so t equals exact pixel/world distance.', keyTakeaway: 'Normalize D before intersecting.' },
      { title: 'Test Against Segments', description: 'Use 2D line intersection math to solve for segment parameter s ∈ [0,1] and ray parameter u ∈ [0,1].', keyTakeaway: 'Parallel lines have denominator ≈ 0.' },
      { title: 'Orient Surface Normal', description: 'Flip the perpendicular normal so it always faces back toward the incoming ray.', keyTakeaway: 'Ensures dot(normal, rayDir) < 0.' },
    ],
    formulas: [
      { label: 'Parametric Ray Equation', latex: 'P(t) = \\vec{O} + t \\cdot \\hat{D}, \\qquad t \\in [0, L]', explanation: 'Evaluates any point at distance t along the normalized beam.' },
      { label: 'Reflection Vector', latex: '\\vec{R} = \\hat{D} - 2(\\hat{D} \\cdot \\hat{N})\\hat{N}', explanation: 'Uses the hit normal to bounce lasers, bullets, or light rays cleanly.' },
    ],
    codeExamples: [
      {
        language: 'javascript',
        label: 'JavaScript',
        filename: 'raycast.js',
        code: `function raySegment(o, d, len, s) {
  const x1 = s.x1, y1 = s.y1, x2 = s.x2, y2 = s.y2;
  const x3 = o.x, y3 = o.y, x4 = o.x + d.x * len, y4 = o.y + d.y * len;
  const denom = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
  if (Math.abs(denom) < 1e-6) return null;

  const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / denom;
  const u = -((x1 - x2) * (y1 - y3) - (y1 - y2) * (x1 - x3)) / denom;
  if (t >= 0 && t <= 1 && u >= 0 && u <= 1) {
    return { dist: u * len, x: x3 + u * (x4 - x3), y: y3 + u * (y4 - y3) };
  }
  return null;
}`,
        highlights: [{ lines: '5', note: 'Parallel ray and wall avoid division by zero.' }],
      },
      {
        language: 'csharp',
        label: 'C# (Unity)',
        filename: 'RayDemo.cs',
        code: `if (Physics.Raycast(cam.position, cam.forward, out RaycastHit hit, 100f)) {
  Debug.Log($"Hit {hit.collider.name} at {hit.distance}m, normal={hit.normal}");
}`,
        highlights: [{ lines: '1', note: 'Engines accelerate ray queries using BVH/spatial trees.' }],
      },
    ],
    jsPlaygroundCode: `// Reflect an incoming ray off a horizontal floor normal (0, -1)
const d = { x: 0.707, y: 0.707 };
const n = { x: 0, y: -1 };
const dotDN = d.x * n.x + d.y * n.y;
const r = { x: d.x - 2 * dotDN * n.x, y: d.y - 2 * dotDN * n.y };
console.log('Reflected direction:', r);`,
    commonMistakes: [
      { mistake: 'Forgetting to specify layer masks so a player’s ray hits their own collider first.', fix: 'Exclude self or assign physics collision layers.' },
    ],
    challenge: {
      title: 'Measure a Grazing Shot',
      description: 'Drag the ray origin and shorten Ray Length until the status switches cleanly between HIT and MISS.',
      goal: 'Visualize ray clamping at max distance L.',
      hints: ['Click anywhere on the canvas to aim the beam at an obstacle, then reduce Ray Length.'],
      successCriteria: 'Status switches from HIT to MISS when length drops below hit distance.',
    },
    realWorldExamples: ['Wolfenstein 3D rendered its entire 3D world using 2D raycasting columns at 70 FPS on 1992 CPUs.'],
  },
  {
    id: 'particle-systems',
    slug: 'particle-systems',
    title: 'Particle Systems',
    shortTitle: 'Particles',
    description: 'Create fire, smoke, rain, snow, and explosions from hundreds of lightweight fading sprites.',
    categoryId: 'graphics',
    difficulty: 'Beginner',
    durationMin: 11,
    simulationKey: 'particles',
    keywords: ['particle', 'emitter', 'fire', 'smoke', 'rain', 'explosion', 'vfx', 'additive blending'],
    mathConcepts: ['lifetime decay', 'polar velocity', 'additive blend'],
    objectives: [
      'Tune emission rate, lifetime, gravity, velocity, and spread angle.',
      'Understand how additive blending turns overlapping sprites into glowing fire.',
      'Reuse particle slots via object pooling to prevent frame stutters.',
    ],
    intro: {
      what: 'A particle system emits dozens or thousands of tiny, short-lived sprites with randomized positions, velocities, sizes, and colors.',
      why: 'Fluids, explosions, sparks, weather, and magic spells are nearly impossible to animate by hand. Simple per-particle physics rules create lush organic VFX.',
      how: 'An emitter accumulates emissionRate × dt to spawn particles into a fixed pool. Each frame updates life, velocity, gravity, alpha fade, and renders surviving particles.',
    },
    steps: [
      { title: 'Emit on a Schedule', description: 'Convert emission rate (particles/sec) into spawns each frame with randomized angle spread.', keyTakeaway: 'Keep spawn count capped to protect frame budgets.' },
      { title: 'Age & Fade', description: 'Subtract dt from life and compute normalized alpha = life / maxLife to shrink or fade particles smoothly.', keyTakeaway: 'Color-over-lifetime turns yellow sparks into red embers.' },
      { title: 'Blend Mode Choice', description: 'Use additive blending ("lighter") for glowing fire/magic and normal alpha blending for smoke.', keyTakeaway: 'Additive sums brightness where particles overlap.' },
    ],
    formulas: [
      { label: 'Normalized Life Alpha', latex: '\\alpha(t) = \\operatorname{clamp}\\left(\\frac{\\text{life}}{\\text{maxLife}},\\; 0,\\; 1\\right)', explanation: 'Drives opacity, scale curves, and color gradients over each particle’s lifespan.' },
    ],
    codeExamples: [
      {
        language: 'javascript',
        label: 'JavaScript',
        filename: 'particles.js',
        code: `function updateParticles(list, gravity, dt) {
  for (let i = list.length - 1; i >= 0; i--) {
    const p = list[i];
    p.vy += gravity * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
    if (p.life <= 0) list.splice(i, 1);
  }
}`,
        highlights: [{ lines: '2', note: 'Iterate backwards so removing dead particles never skips the next index.' }],
      },
      {
        language: 'cpp',
        label: 'C++',
        filename: 'particle.hpp',
        code: `struct Particle {
  Vec2 pos, vel;
  float life, maxLife, size;
};
// Swap-with-last keeps removal O(1) and avoids memory fragmentation.`,
        highlights: [{ lines: '5', note: 'Swap-and-pop is much faster than shifting array elements.' }],
      },
    ],
    jsPlaygroundCode: `// Sample a burst of 6 particles with random spread
for (let i = 0; i < 6; i++) {
  const angle = Math.random() * Math.PI * 2;
  const speed = 100 + Math.random() * 80;
  console.log(\`P\${i}: vx=\${(Math.cos(angle)*speed).toFixed(1)}, vy=\${(Math.sin(angle)*speed).toFixed(1)}\`);
}`,
    commonMistakes: [
      { mistake: 'Allocating new heap objects for thousands of particles every second (causes GC spikes).', fix: 'Pre-allocate a fixed-size pool and recycle dead slots.' },
    ],
    challenge: {
      title: 'Design a Rising Spark Fountain',
      description: 'Start from Fire, increase Gravity to +220 px/s², and raise Velocity to 260 px/s.',
      goal: 'Turn flames into glowing sparks that shoot upward and arc back down.',
      hints: ['Keep Spread around 40–60° for a fountain shape.'],
      successCriteria: 'Particles launch upward then curve downward smoothly.',
    },
    realWorldExamples: ['Unreal Niagara and Unity VFX Graph offload millions of particles straight onto GPU compute shaders.'],
  },
  {
    id: 'procedural-terrain',
    slug: 'procedural-terrain',
    title: 'Procedural Terrain',
    shortTitle: 'Procedural Terrain',
    description: 'Layer octaves of seeded Perlin noise (fBm) to craft reproducible islands, valleys, and biomes.',
    categoryId: 'procedural',
    difficulty: 'Intermediate',
    durationMin: 16,
    simulationKey: 'terrain',
    keywords: ['perlin noise', 'fbm', 'octaves', 'persistence', 'lacunarity', 'seed', 'biomes', 'terrain'],
    mathConcepts: ['gradient noise', 'fractal brownian motion', 'PRNG'],
    objectives: [
      'Explain why coherent gradient noise looks natural compared to pure white noise.',
      'Control terrain roughness with octaves, persistence, and lacunarity.',
      'Map normalized elevation heightmaps into water, sand, grass, rock, and snow biomes.',
    ],
    intro: {
      what: 'Procedural terrain uses deterministic math functions (like Perlin noise) to generate vast landscapes on the fly from a single integer seed.',
      why: 'Hand-sculpting infinite worlds is impossible, and storing massive raw maps eats gigabytes. A seed reproduces the exact same world everywhere.',
      how: 'Stack multiple layers (octaves) of Perlin noise. Each octave multiplies frequency by lacunarity (finer bumps) and amplitude by persistence (smaller bumps).',
    },
    steps: [
      { title: 'Seeded Permutation', description: 'Initialize a deterministic PRNG with the seed so identical seeds yield identical continents.', keyTakeaway: 'Great for sharing map seeds between players.' },
      { title: 'Layer fBm Octaves', description: 'Combine low-frequency mountains with high-frequency ridges and pebbles.', keyTakeaway: 'Persistence controls roughness; lacunarity controls detail zoom.' },
      { title: 'Assign Biome Thresholds', description: 'Color pixels by elevation: deep ocean < 0.34, sand < 0.49, forest < 0.65, snow ≥ 0.78.', keyTakeaway: 'Add moisture noise for deserts vs rainforests.' },
    ],
    formulas: [
      { label: 'Fractal Brownian Motion (fBm)', latex: 'H(x,y) = \\sum_{i=0}^{O-1} p^i \\cdot \\text{noise}(l^i \\cdot f \\cdot x,\\; l^i \\cdot f \\cdot y)', explanation: 'O = octaves, p = persistence, l = lacunarity, f = base frequency.' },
    ],
    codeExamples: [
      {
        language: 'javascript',
        label: 'JavaScript',
        filename: 'fbm.js',
        code: `function fbm(noise2D, x, y, octaves = 4, persistence = 0.5, lacunarity = 2, freq = 0.02) {
  let sum = 0, amp = 1, max = 0;
  for (let i = 0; i < octaves; i++) {
    sum += noise2D(x * freq, y * freq) * amp;
    max += amp;
    amp *= persistence;
    freq *= lacunarity;
  }
  return sum / max;
}`,
        highlights: [{ lines: '9', note: 'Dividing by max normalizes output cleanly into [0, 1].' }],
      },
      {
        language: 'gdscript',
        label: 'GDScript',
        filename: 'terrain.gd',
        code: `var noise := FastNoiseLite.new()
noise.seed = 42
noise.noise_type = FastNoiseLite.TYPE_PERLIN
noise.fractal_octaves = 4
var height := noise.get_noise_2d(x, y)`,
        highlights: [{ lines: '1-4', note: 'Godot ships a fast C++ FastNoiseLite resource out of the box.' }],
      },
    ],
    jsPlaygroundCode: `// Compare how persistence shapes octave weights
function showWeights(octaves, persistence) {
  let amp = 1, list = [];
  for (let i = 0; i < octaves; i++) {
    list.push(amp.toFixed(2));
    amp *= persistence;
  }
  console.log(\`persistence=\${persistence}: [\${list.join(', ')}]\`);
}
showWeights(5, 0.35);
showWeights(5, 0.50);
showWeights(5, 0.75);`,
    commonMistakes: [
      { mistake: 'Using Math.random() per pixel (creates unplayable TV static instead of hills).', fix: 'Use coherent gradient noise like Perlin or Simplex.' },
    ],
    challenge: {
      title: 'Sculpt Jagged Alpine Peaks',
      description: 'Set Octaves to 6, Persistence to 0.70, and toggle between Biomes and Height.',
      goal: 'Observe the cross-section profile sharpen dramatically with high persistence.',
      hints: ['Raise Amplitude to 1.3 to create more snow-capped peaks and deeper oceans.'],
      successCriteria: 'Cross-section shows crisp multi-scale mountain ridges.',
    },
    realWorldExamples: ['Minecraft, Terraria, and No Man’s Sky build entire playable worlds from seeded noise pipelines.'],
  },
  {
    id: 'rendering-pipeline',
    slug: 'rendering-pipeline',
    title: 'Rendering Pipeline',
    shortTitle: 'Rendering Pipeline',
    description: 'Trace a 3D triangle step by step from object vertices through rasterization into framebuffer pixels.',
    categoryId: 'graphics',
    difficulty: 'Advanced',
    durationMin: 18,
    simulationKey: 'rendering-pipeline',
    keywords: ['rendering pipeline', 'rasterization', 'vertex shader', 'fragment shader', 'depth buffer', 'z-buffer', 'clipping'],
    mathConcepts: ['MVP matrix', 'barycentric coordinates', 'perspective division'],
    objectives: [
      'List the major programmable and fixed-function GPU pipeline stages.',
      'Explain how rasterization selects pixel fragments inside a triangle.',
      'Understand how barycentric coordinates smoothly blend colors and UVs.',
    ],
    intro: {
      what: 'The rendering pipeline is the assembly line inside every GPU that converts 3D vertex meshes into a flat 2D grid of colored screen pixels.',
      why: 'Understanding the pipeline explains why vertex count, overdraw, transparency sorting, and shaders affect frame rates.',
      how: 'Vertices pass through the Vertex Shader (MVP projection), Clipping removes off-screen pieces, Rasterization finds covered pixels, the Fragment Shader computes pixel color, and the Depth Test keeps only the closest surface.',
    },
    steps: [
      { title: 'Vertex Shader', description: 'Transform 3D positions into clip space using Model × View × Projection matrices.', keyTakeaway: 'Runs once per vertex.' },
      { title: 'Clipping', description: 'Trim triangles outside the camera frustum cube [-1, 1].', keyTakeaway: 'Skips wasted work behind the camera.' },
      { title: 'Rasterization', description: 'Evaluate triangle edge functions for each pixel center inside the bounding box.', keyTakeaway: 'Produces candidate fragments.' },
      { title: 'Fragment Shader & Depth Test', description: 'Interpolate attributes via barycentric weights, shade color, and keep closest Z values.', keyTakeaway: 'Runs millions of times per frame.' },
    ],
    formulas: [
      { label: 'MVP Projection', latex: 'v_{\\text{clip}} = P \\cdot V \\cdot M \\cdot v_{\\text{local}}', explanation: 'Moves a vertex from object space → world → camera → clip space.' },
    ],
    codeExamples: [
      {
        language: 'javascript',
        label: 'GLSL (Conceptual)',
        filename: 'shader.glsl',
        code: `// Vertex Shader
void main() {
  vColor = aColor;
  gl_Position = uProjection * uView * uModel * vec4(aPos, 1.0);
}

// Fragment Shader
void main() {
  FragColor = vec4(vColor, 1.0);
}`,
        highlights: [{ lines: '4', note: 'MVP matrix transforms local vertices into clip space.' }],
      },
    ],
    jsPlaygroundCode: `// Edge function used by GPU rasterizers to test point inside triangle
const edge = (a, b, p) => (p.x - a.x) * (b.y - a.y) - (p.y - a.y) * (b.x - a.x);
const v0 = { x: 0.5, y: 0.1 }, v1 = { x: 0.1, y: 0.9 }, v2 = { x: 0.9, y: 0.9 };
const p = { x: 0.5, y: 0.5 };
const w0 = edge(v1, v2, p), w1 = edge(v2, v0, p), w2 = edge(v0, v1, p);
console.log({ w0: +w0.toFixed(2), w1: +w1.toFixed(2), w2: +w2.toFixed(2), inside: w0 >= 0 && w1 >= 0 && w2 >= 0 });`,
    commonMistakes: [
      { mistake: 'Drawing transparent objects before opaque ones (breaks depth buffer occlusion).', fix: 'Render opaque geometry front-to-back, then transparent back-to-front.' },
    ],
    challenge: {
      title: 'Inspect Barycentric Shading',
      description: 'Pause on Stage 4 (Rasterization) and Stage 5 (Fragment Shader), then rotate the triangle.',
      goal: 'See how discrete pixel coverage and interpolated colors update smoothly.',
      hints: ['Drag the "Model Rotation Y" slider while paused on Fragment Shader.'],
      successCriteria: 'Observe Covered Fragments change dynamically as the triangle rotates.',
    },
    realWorldExamples: ['DirectX 12, Vulkan, Metal, and WebGPU expose this exact pipeline with programmable shader stages.'],
  },
  {
    id: 'spatial-partitioning',
    slug: 'spatial-partitioning',
    title: 'Spatial Partitioning',
    shortTitle: 'Spatial Partitioning',
    description: 'Slash O(n²) collision checks down by 90%+ using Uniform Grids and Dynamic Quadtrees.',
    categoryId: 'performance',
    difficulty: 'Advanced',
    durationMin: 16,
    simulationKey: 'spatial-partitioning',
    keywords: ['quadtree', 'uniform grid', 'spatial partitioning', 'broad phase', 'performance', 'optimization', 'o(n2)'],
    mathConcepts: ['quadratic growth', 'recursive subdivision'],
    objectives: [
      'Measure why brute-force collision checks explode at O(n²) as object counts grow.',
      'Compare fixed Uniform Grids with adaptive Quadtrees.',
      'Choose the right spatial structure for dense vs sparse scenes.',
    ],
    intro: {
      what: 'Spatial partitioning divides your game world into smaller regions so objects only test collisions with nearby neighbors instead of everyone in the level.',
      why: 'With 200 bullets, brute force runs 19,900 checks every single frame. With 2,000 bullets it hits nearly 2 million checks!',
      how: 'A Uniform Grid hashes objects into equal square cells. A Quadtree recursively splits crowded quadrants into 4 smaller boxes, keeping sparse regions lightweight.',
    },
    steps: [
      { title: 'Observe Quadratic Explosion', description: 'Raise object count in Brute Force mode and watch pairs climb as n(n−1)/2.', keyTakeaway: 'Doubling objects quadruples collision work.' },
      { title: 'Bucket with Uniform Grid', description: 'Hash (x, y) into integer grid cells and check only objects in the same cell.', keyTakeaway: 'Fastest when all objects have similar sizes.' },
      { title: 'Subdivide with Quadtree', description: 'Split a quadrant whenever it exceeds capacity (e.g. 4 items).', keyTakeaway: 'Ideal for clustered worlds with large open spaces.' },
    ],
    formulas: [
      { label: 'Brute Force Pair Count', latex: 'C_{\\text{brute}} = \\frac{N(N - 1)}{2} \\in O(N^2)', explanation: 'Grows quadratically with every additional entity.' },
    ],
    codeExamples: [
      {
        language: 'javascript',
        label: 'JavaScript',
        filename: 'grid.js',
        code: `function buildSpatialGrid(items, cellSize) {
  const map = new Map();
  for (const item of items) {
    const key = \`\${Math.floor(item.x / cellSize)},\${Math.floor(item.y / cellSize)}\`;
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(item);
  }
  return map;
}`,
        highlights: [{ lines: '4', note: 'Spatial hash maps 2D world coordinates directly to an integer bucket key.' }],
      },
    ],
    jsPlaygroundCode: `for (const n of [20, 50, 100, 250, 1000]) {
  const pairs = (n * (n - 1)) / 2;
  console.log(\`N=\${String(n).padStart(4)} -> Brute force checks: \${pairs.toLocaleString()}\`);
}`,
    commonMistakes: [
      { mistake: 'Rebuilding a deep quadtree unnecessarily for mostly static walls.', fix: 'Keep static and dynamic geometry in separate trees.' },
    ],
    challenge: {
      title: 'Achieve 90%+ Check Reduction',
      description: 'Push Object Count to 140 and switch between Brute Force, Uniform Grid, and Quadtree.',
      goal: 'Measure the exact savings in collision checks.',
      hints: ['Check the green Reduction readout on the bottom bar.'],
      successCriteria: 'Reduction readout exceeds 90% with N ≥ 120.',
    },
    realWorldExamples: ['3D open-world engines extend Quadtrees into Octrees (8 child cubes) and Bounding Volume Hierarchies (BVH).'],
  },
];
