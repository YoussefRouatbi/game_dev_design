import { Lesson } from '../types';

export const LESSONS_PART_1: Lesson[] = [
  {
    id: 'game-loop',
    slug: 'game-loop',
    title: 'The Game Loop',
    shortTitle: 'Game Loop',
    description: 'Understand the heartbeat of every engine: Input → Update → Physics → Render → Display.',
    categoryId: 'fundamentals',
    difficulty: 'Beginner',
    durationMin: 12,
    simulationKey: 'game-loop',
    keywords: ['loop', 'frame', 'fps', 'update', 'render', 'fixed timestep', 'accumulator', 'requestAnimationFrame'],
    mathConcepts: ['frame budget', 'frequency', 'period'],
    objectives: [
      'Identify the five core stages inside every real-time game loop.',
      'Calculate the millisecond budget for 30, 60, and 120 FPS targets.',
      'Contrast fixed-timestep physics updates with variable-timestep rendering.',
    ],
    intro: {
      what: 'The game loop is an infinite loop that keeps a game alive, reading player input, advancing world state, solving physics, and drawing a brand-new image dozens of times per second.',
      why: 'Unlike traditional apps that wait silently for a button click, games must update animations, AI, projectiles, and sound continuously even when the player touches nothing.',
      how: 'Each iteration measures elapsed time (delta time), steps simulation logic (often using a fixed accumulator for physics), renders the frame into a back buffer, and swaps buffers to the display.',
    },
    steps: [
      { title: 'Poll Input', description: 'Drain keyboard, mouse, and controller events since the last frame so input latency stays crisp.', keyTakeaway: 'Buffer events early so Update sees a consistent snapshot.' },
      { title: 'Update Logic', description: 'Run AI decisions, timers, character controllers, and state machines scaled by delta time.', keyTakeaway: 'Decouple gameplay logic from screen drawing.' },
      { title: 'Step Physics', description: 'Advance rigid bodies and resolve collisions using a fixed timestep accumulator (commonly 60Hz).', keyTakeaway: 'Deterministic physics prevents tunneling and jitter.' },
      { title: 'Render Scene', description: 'Cull invisible objects and issue draw commands to build the back framebuffer on the GPU.', keyTakeaway: 'Minimize draw calls and state switches.' },
      { title: 'Swap Buffers', description: 'Present the completed back buffer cleanly to the monitor to avoid mid-frame tearing.', keyTakeaway: 'Double buffering guarantees complete frames.' },
    ],
    formulas: [
      { label: 'Frame Budget', latex: 'T_{\\text{budget}} = \\frac{1000\\,\\text{ms}}{\\text{FPS}}', explanation: 'At 60 FPS you have only 16.67 ms to finish input, update, physics, and rendering.' },
      { label: 'Fixed Physics Accumulator', latex: '\\text{acc} \\leftarrow \\text{acc} + \\Delta t, \\quad \\text{while } \\text{acc} \\ge h:\\; \\text{step}(h),\\; \\text{acc} \\leftarrow \\text{acc} - h', explanation: 'Ensures physics always runs at identical step size h even when rendering slows down.' },
    ],
    codeExamples: [
      {
        language: 'javascript',
        label: 'JavaScript',
        filename: 'gameLoop.js',
        code: `let lastTime = performance.now();
let accumulator = 0;
const FIXED_DT = 1 / 60;

function tick(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;
  accumulator += dt;

  processInput();
  while (accumulator >= FIXED_DT) {
    updatePhysics(FIXED_DT);
    accumulator -= FIXED_DT;
  }
  render(accumulator / FIXED_DT);
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);`,
        highlights: [
          { lines: '6', note: 'Clamp dt to 50ms to prevent the "spiral of death" after lag spikes.' },
          { lines: '11-14', note: 'Step physics deterministically using a fixed 60Hz timestep.' },
          { lines: '15', note: 'Pass interpolation alpha for silky-smooth rendering between steps.' },
        ],
      },
      {
        language: 'cpp',
        label: 'C++',
        filename: 'game_loop.cpp',
        code: `const double FIXED_DT = 1.0 / 60.0;
double accumulator = 0.0;
auto prev = Clock::now();

while (engine.isRunning()) {
  auto now = Clock::now();
  double dt = std::min(elapsed(prev, now), 0.05);
  prev = now;
  accumulator += dt;

  pollInput();
  while (accumulator >= FIXED_DT) {
    stepPhysics(FIXED_DT);
    accumulator -= FIXED_DT;
  }
  render(accumulator / FIXED_DT);
}`,
        highlights: [
          { lines: '7', note: 'High-resolution steady clock prevents jumps when system time updates.' },
          { lines: '12-15', note: 'Fixed accumulator matches Glenn Fiedler’s "Fix Your Timestep!" pattern.' },
        ],
      },
      {
        language: 'csharp',
        label: 'C# (Unity-style)',
        filename: 'GameLoop.cs',
        code: `void FixedUpdate() {
  // Runs on a deterministic fixed interval (default 0.02s)
  rigidbody.AddForce(moveInput * moveForce);
}

void Update() {
  // Runs once per rendered frame
  float dt = Time.deltaTime;
  animator.SetFloat("Speed", velocity.magnitude);
  transform.Rotate(Vector3.up * turnSpeed * dt);
}`,
        highlights: [
          { lines: '1-4', note: 'Put forces and physics queries inside FixedUpdate.' },
          { lines: '6-11', note: 'Put input polling, camera smoothing, and visuals inside Update.' },
        ],
      },
      {
        language: 'gdscript',
        label: 'GDScript (Godot)',
        filename: 'player.gd',
        code: `func _physics_process(delta: float) -> void:
    # Deterministic tick (60 Hz default)
    velocity.y += gravity * delta
    move_and_slide()

func _process(delta: float) -> void:
    # Visual frame tick
    sprite.rotation += spin_speed * delta`,
        highlights: [
          { lines: '1-4', note: 'Godot automatically separates physics ticks from render frames.' },
        ],
      },
    ],
    jsPlaygroundCode: `// Simulate 5 frames of a fixed-timestep accumulator
const FIXED_DT = 1 / 60;
let accumulator = 0;
const frameDts = [0.016, 0.017, 0.034, 0.008, 0.025];

frameDts.forEach((dt, frame) => {
  accumulator += dt;
  let steps = 0;
  while (accumulator >= FIXED_DT) {
    accumulator -= FIXED_DT;
    steps++;
  }
  console.log(\`Frame \${frame + 1}: dt=\${(dt*1000).toFixed(1)}ms -> \${steps} physics step(s), leftover=\${(accumulator*1000).toFixed(1)}ms\`);
});`,
    commonMistakes: [
      { mistake: 'Putting physics inside a variable-rate Update() without clamping dt.', fix: 'Use a fixed timestep accumulator or engine physics callback.' },
      { mistake: 'Using an unthrottled while(true) loop that burns 100% CPU.', fix: 'Yield with requestAnimationFrame, VSync, or a precise frame pacer.' },
    ],
    challenge: {
      title: 'Push the Loop Over Budget',
      description: 'In the simulation above, raise Update Duration and Render Duration until the budget status turns red.',
      goal: 'Observe how effective FPS drops when total frame time exceeds 16.67 ms at 60 FPS.',
      hints: ['Set Target FPS to 60.', 'Raise Update Duration to 12 ms and Render Duration to 10 ms.'],
      successCriteria: 'The frame-time history bars turn rose/red above the dashed budget line.',
    },
    realWorldExamples: [
      'Unity splits the loop into FixedUpdate() for physics and Update() for rendering logic.',
      'Godot runs _physics_process(delta) at a steady 60 Hz and _process(delta) per display frame.',
    ],
  },
  {
    id: 'delta-time',
    slug: 'delta-time',
    title: 'Delta Time',
    shortTitle: 'Delta Time',
    description: 'Make movement, animations, and timers run identically at 30, 60, or 144 FPS.',
    categoryId: 'fundamentals',
    difficulty: 'Beginner',
    durationMin: 10,
    simulationKey: 'delta-time',
    keywords: ['delta time', 'dt', 'frame rate independence', 'fps', 'clamping', 'speed'],
    mathConcepts: ['rate of change', 'euler step', 'clamping'],
    objectives: [
      'Explain why adding raw pixels per frame breaks on different monitors.',
      'Convert per-frame movement values into units per second multiplied by dt.',
      'Protect games against extreme lag spikes using dt clamping.',
    ],
    intro: {
      what: 'Delta time (Δt or dt) is the elapsed time in seconds between the previous frame and the current frame.',
      why: 'A player on a 144 Hz gaming monitor sees more than twice as many frames per second as someone on a 60 Hz laptop. Without delta time, the 144 Hz player literally moves 2.4× faster.',
      how: 'Express every speed in units per second (e.g. 200 px/s) and multiply by dt each frame. Clamp dt to a safe maximum like 0.05 s so temporary freezes cannot teleport objects.',
    },
    steps: [
      { title: 'Measure Elapsed Time', description: 'Subtract the previous frame timestamp from the current timestamp and convert milliseconds to seconds.', keyTakeaway: 'At 60 FPS, dt ≈ 0.0167 seconds.' },
      { title: 'Clamp Extreme Spikes', description: 'If the user switches browser tabs, raw dt could be 5 seconds. Cap it with min(dt, 0.05).', keyTakeaway: 'Clamping stops tunneling bugs.' },
      { title: 'Multiply Rates by dt', description: 'Apply position += velocity * dt so total distance after 1 full second always equals velocity.', keyTakeaway: 'Think in units/second, never units/frame.' },
    ],
    formulas: [
      { label: 'Frame-Independent Position', latex: 'x_{t+1} = x_t + v \\cdot \\Delta t', explanation: 'If v = 180 px/s, after 1 second the entity travels 180 px regardless of FPS.' },
      { label: 'Safe Clamped Delta Time', latex: '\\Delta t_{\\text{safe}} = \\min(\\Delta t_{\\text{raw}},\\; 0.05)', explanation: 'Caps the largest single simulation jump to 50 ms (equivalent to 20 FPS).' },
    ],
    codeExamples: [
      {
        language: 'javascript',
        label: 'JavaScript',
        filename: 'deltaTime.js',
        code: `const speed = 220; // pixels per second
let x = 0;

function update(rawDt) {
  const dt = Math.min(rawDt, 0.05);
  x += speed * dt;
}`,
        highlights: [
          { lines: '1', note: 'Define speed in human-readable units per second.' },
          { lines: '5', note: 'Guard against tab-switch or GC pause spikes.' },
        ],
      },
      {
        language: 'python',
        label: 'Python (Pygame)',
        filename: 'delta_time.py',
        code: `clock = pygame.time.Clock()
speed = 220.0
x = 0.0

while running:
    dt = min(clock.tick(60) / 1000.0, 0.05)
    x += speed * dt`,
        highlights: [{ lines: '6', note: 'clock.tick() returns milliseconds, so divide by 1000.0.' }],
      },
      {
        language: 'csharp',
        label: 'C#',
        filename: 'Move.cs',
        code: `float speed = 6.0f; // meters per second
void Update() {
  float dt = Mathf.Min(Time.deltaTime, 0.05f);
  transform.position += transform.forward * speed * dt;
}`,
        highlights: [{ lines: '4', note: 'Always multiply continuous motion by Time.deltaTime.' }],
      },
    ],
    jsPlaygroundCode: `// Compare 30 FPS vs 120 FPS over 1 simulated second
function simulate(fps, speed = 200) {
  const dt = 1 / fps;
  let posWithDt = 0;
  let posWithoutDt = 0;
  for (let i = 0; i < fps; i++) {
    posWithDt += speed * dt;
    posWithoutDt += speed / 60; // mistakenly tuned for 60 FPS
  }
  console.log(\`\${fps} FPS -> with dt: \${posWithDt.toFixed(1)}px | without dt: \${posWithoutDt.toFixed(1)}px\`);
}
simulate(30);
simulate(60);
simulate(120);`,
    commonMistakes: [
      { mistake: 'Multiplying lerp factor directly by dt (lerp(a, b, 0.1 * dt)) for exponential smoothing.', fix: 'Use 1 - Math.exp(-k * dt) for exact frame-rate-independent damping.' },
    ],
    challenge: {
      title: 'Trigger a Lag Spike Teleport',
      description: 'Disable dt clamping in the simulation, then click "Inject 240ms Lag Spike".',
      goal: 'See why clamping dt is essential for preventing walls from being skipped.',
      hints: ['Toggle "dt Clamping" to OFF.', 'Press "Inject 240ms Lag Spike" and compare both lanes.'],
      successCriteria: 'You observe the green block jump sharply forward when clamping is disabled.',
    },
    realWorldExamples: ['Early console ports tied physics to 30 FPS — running them at 60 FPS doubled gravity and broke jumps!'],
  },
  {
    id: 'vectors',
    slug: 'vectors',
    title: 'Vectors & Dot Product',
    shortTitle: 'Vectors',
    description: 'Visualize magnitude, normalization, addition, dot product, angles, and projections interactively.',
    categoryId: 'math',
    difficulty: 'Beginner',
    durationMin: 15,
    simulationKey: 'vectors',
    keywords: ['vector', 'magnitude', 'normalize', 'dot product', 'angle', 'projection', 'direction'],
    mathConcepts: ['euclidean norm', 'unit vector', 'inner product', 'projection'],
    objectives: [
      'Interpret 2D vectors as both positions and displacements/velocities.',
      'Normalize vectors to isolate pure direction without changing speed.',
      'Use the dot product sign to tell whether an enemy is facing the player.',
    ],
    intro: {
      what: 'A vector stores direction and magnitude together as coordinates like (x, y) in 2D or (x, y, z) in 3D.',
      why: 'Positions, velocities, knockback impulses, camera forward directions, and light rays are all represented with vectors.',
      how: 'Adding vectors combines displacements tip-to-tail. Dividing by length normalizes a vector to unit length 1. Taking the dot product compares how strongly two directions align.',
    },
    steps: [
      { title: 'Measure Magnitude', description: 'Apply the Pythagorean theorem √(x² + y²) to find the length of any vector.', keyTakeaway: 'Use squared length when comparing distances to skip sqrt().' },
      { title: 'Normalize Direction', description: 'Divide each component by magnitude so diagonal movement has the exact same speed as horizontal movement.', keyTakeaway: 'Unit vectors always have length 1.' },
      { title: 'Compute Dot Product', description: 'Multiply matching components and add them. Positive means same direction, zero means 90°, negative means opposite.', keyTakeaway: 'Essential for FOV cones and diffuse lighting.' },
      { title: 'Project onto a Surface', description: 'Drop a perpendicular from vector A onto B to slide characters smoothly along walls.', keyTakeaway: 'Used inside wall-sliding and shadow math.' },
    ],
    formulas: [
      { label: 'Magnitude & Normalization', latex: '\\|\\vec{A}\\| = \\sqrt{A_x^2 + A_y^2}, \\qquad \\hat{A} = \\frac{\\vec{A}}{\\|\\vec{A}\\|}', explanation: 'Dividing by length preserves direction while forcing magnitude to 1.' },
      { label: 'Dot Product & Angle', latex: '\\vec{A} \\cdot \\vec{B} = A_x B_x + A_y B_y = \\|\\vec{A}\\|\\|\\vec{B}\\|\\cos\\theta', explanation: 'If both vectors are normalized, the dot product equals cos(θ) directly.' },
    ],
    codeExamples: [
      {
        language: 'javascript',
        label: 'JavaScript',
        filename: 'vec2.js',
        code: `const length = (v) => Math.hypot(v.x, v.y);
const dot = (a, b) => a.x * b.x + a.y * b.y;
const normalize = (v) => {
  const len = length(v);
  return len > 1e-6 ? { x: v.x / len, y: v.y / len } : { x: 0, y: 0 };
};

// Check if target is inside a 60° vision cone
const canSee = dot(enemyForward, normalize(toTarget)) > Math.cos(Math.PI / 6);`,
        highlights: [
          { lines: '5', note: 'Guard against dividing by zero when vector length is 0.' },
          { lines: '9', note: 'One dot product replaces expensive inverse trig for vision checks!' },
        ],
      },
      {
        language: 'cpp',
        label: 'C++',
        filename: 'vec2.hpp',
        code: `struct Vec2 {
  float x, y;
  float length() const { return std::hypot(x, y); }
  float dot(const Vec2& b) const { return x * b.x + y * b.y; }
  Vec2 normalized() const {
    float l = length();
    return l > 1e-6f ? Vec2{x / l, y / l} : Vec2{0, 0};
  }
};`,
        highlights: [{ lines: '4', note: 'Clean value-type struct avoids heap allocations in hot math code.' }],
      },
      {
        language: 'gdscript',
        label: 'GDScript',
        filename: 'aim.gd',
        code: `var to_player: Vector2 = (player.position - position).normalized()
var alignment: float = facing_dir.dot(to_player)
if alignment > 0.5:
    print("Player is in front within 60 degrees!")`,
        highlights: [{ lines: '2', note: 'Godot Vector2 includes built-in .normalized() and .dot().' }],
      },
    ],
    jsPlaygroundCode: `const dot = (a, b) => a.x * b.x + a.y * b.y;
const norm = (v) => {
  const l = Math.hypot(v.x, v.y);
  return { x: v.x / l, y: v.y / l };
};
const a = norm({ x: 3, y: 2 });
const b = norm({ x: 2, y: -1.5 });
const cosTheta = dot(a, b);
const deg = Math.acos(cosTheta) * (180 / Math.PI);
console.log('cos(theta):', cosTheta.toFixed(3), '| angle:', deg.toFixed(1) + '°');`,
    commonMistakes: [
      { mistake: 'Forgetting to guard against length == 0 before normalizing, which produces NaN positions.', fix: 'Check if len > 1e-6 before dividing.' },
    ],
    challenge: {
      title: 'Make Vectors Perpendicular',
      description: 'Drag vectors A and B until the Dot Product readout equals 0.00 (or angle θ ≈ 90°).',
      goal: 'Build geometric intuition for orthogonality.',
      hints: ['Try placing A at (2, 2) and B at (2, -2).'],
      successCriteria: 'Angle readout reaches 90.0° and dot product is 0.00.',
    },
    realWorldExamples: ['Lambertian diffuse lighting calculates max(dot(surfaceNormal, lightDir), 0) for every pixel in 3D games.'],
  },
  {
    id: 'lerp',
    slug: 'lerp',
    title: 'Linear Interpolation (Lerp)',
    shortTitle: 'Lerp & Easing',
    description: 'Smoothly blend positions, colors, cameras, and animations using linear and eased curves.',
    categoryId: 'math',
    difficulty: 'Beginner',
    durationMin: 11,
    simulationKey: 'lerp',
    keywords: ['lerp', 'interpolation', 'easing', 'smoothstep', 'animation', 'camera'],
    mathConcepts: ['convex combination', 'cubic smoothstep', 'easing curves'],
    objectives: [
      'Write the lerp formula from memory and predict intermediate values.',
      'Explain how easing curves reshape t before blending.',
      'Build silky camera follow and UI animations without jerky snaps.',
    ],
    intro: {
      what: 'Linear interpolation (lerp) finds a point a fraction t of the way between a start value A and an end value B.',
      why: 'Raw instant snapping looks robotic. Lerp powers smooth camera follow, health bar drains, color fades, and animation blending.',
      how: 'Compute A + (B − A) × t. When t = 0 you get A; when t = 1 you get B; when t = 0.5 you get the exact midpoint. Feed t through an easing function for acceleration or bounce.',
    },
    steps: [
      { title: 'Linear Blend', description: 'Advance at a constant rate across t ∈ [0, 1]. Notice the hollow cyan ring moves uniformly.', keyTakeaway: 'Constant speed looks mechanical on UI/cameras.' },
      { title: 'Shape with Easing', description: 'Square t for Ease In, invert it for Ease Out, or use Smoothstep 3t² − 2t³ for organic starts and stops.', keyTakeaway: 'Smoothstep has zero derivative at both ends.' },
      { title: 'Overshoot & Spring Feel', description: 'Allow f(t) to slightly exceed 1.0 (Ease Out Back) for snappy pop-in UI cards and juicy game feel.', keyTakeaway: 'Subtle overshoot adds personality.' },
    ],
    formulas: [
      { label: 'Linear Interpolation', latex: '\\operatorname{lerp}(A, B, t) = A + (B - A) \\cdot t', explanation: 'Precise form that guarantees returning exactly B when t = 1.' },
      { label: 'Smoothstep', latex: 'S(t) = 3t^2 - 2t^3, \\quad t \\in [0, 1]', explanation: 'Classic S-curve used across shaders, cameras, and animations.' },
    ],
    codeExamples: [
      {
        language: 'javascript',
        label: 'JavaScript',
        filename: 'lerp.js',
        code: `const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = (t) => t * t * (3 - 2 * t);

// Frame-rate-independent camera follow
function followCamera(cam, target, dt, sharpness = 8) {
  const alpha = 1 - Math.exp(-sharpness * dt);
  cam.x = lerp(cam.x, target.x, alpha);
  cam.y = lerp(cam.y, target.y, alpha);
}`,
        highlights: [{ lines: '6', note: 'Exponential decay guarantees identical camera feel at 30 Hz and 240 Hz.' }],
      },
      {
        language: 'csharp',
        label: 'C#',
        filename: 'LerpDemo.cs',
        code: `float t = Mathf.Clamp01(elapsed / duration);
float eased = t * t * (3f - 2f * t);
transform.position = Vector3.Lerp(startPos, endPos, eased);`,
        highlights: [{ lines: '2', note: 'Passing eased t into Vector3.Lerp works for any vector or color.' }],
      },
    ],
    jsPlaygroundCode: `const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = (t) => t * t * (3 - 2 * t);
for (let i = 0; i <= 4; i++) {
  const t = i / 4;
  console.log(\`t=\${t.toFixed(2)} | linear=\${lerp(0, 100, t).toFixed(1)} | smoothstep=\${lerp(0, 100, smoothstep(t)).toFixed(1)}\`);
}`,
    commonMistakes: [
      { mistake: 'Using lerp(pos, target, 0.1) inside Update() without delta time.', fix: 'Use alpha = 1 - Math.exp(-rate * dt).' },
    ],
    challenge: {
      title: 'Observe Overshoot',
      description: 'Switch the easing function to "Ease Out Back" and pause near t = 0.72.',
      goal: 'See how f(t) exceeds 1.0 before settling smoothly at B.',
      hints: ['Click "Ease Out Back" in the right panel and scrub the t slider between 0.6 and 0.9.'],
      successCriteria: 'Eased f(t) readout rises above 1.00.',
    },
    realWorldExamples: ['Shader functions in GLSL/HLSL call lerp mix() — one of the most heavily executed GPU instructions.'],
  },
  {
    id: 'aabb-collision',
    slug: 'aabb-collision',
    title: 'AABB & Circle Collision',
    shortTitle: 'Collision',
    description: 'Drag shapes to inspect overlap math, contact points, surface normals, and resolution vectors.',
    categoryId: 'physics',
    difficulty: 'Beginner',
    durationMin: 14,
    simulationKey: 'collision',
    keywords: ['aabb', 'collision', 'overlap', 'mtv', 'normal', 'circle', 'penetration'],
    mathConcepts: ['min/max bounds', 'separating axis', 'penetration depth'],
    objectives: [
      'Implement AABB vs AABB, Circle vs Circle, and Circle vs AABB overlap tests.',
      'Calculate the Minimum Translation Vector (MTV) to push overlapping shapes apart.',
      'Inspect contact points and surface normals during collisions.',
    ],
    intro: {
      what: 'An Axis-Aligned Bounding Box (AABB) is an unrotated rectangle whose edges stay parallel to the world X and Y axes.',
      why: 'Because edges never rotate, checking two AABBs takes just four comparisons — blazing fast for platformers, tilemaps, and broad-phase physics.',
      how: 'Two boxes overlap when they overlap on BOTH X and Y axes simultaneously. To resolve cleanly, compute the overlap on each axis and push outward along the smallest overlap.',
    },
    steps: [
      { title: 'Test X and Y Intervals', description: 'Compute half-widths and center distance |dx|. If |dx| < (wA + wB)/2 on both axes, they collide.', keyTakeaway: 'Separating on either axis proves no hit.' },
      { title: 'Find Minimum Penetration', description: 'Compare horizontal overlap px against vertical overlap py. The smaller value is the shallowest exit.', keyTakeaway: 'Prevents unnatural snapping across corners.' },
      { title: 'Apply Surface Normal', description: 'Multiply the exit unit normal by penetration depth to push Shape B just outside Shape A.', keyTakeaway: 'Circle vs AABB clamps center to box edges first.' },
    ],
    formulas: [
      { label: 'AABB Overlap Condition', latex: '|B_x - A_x| < \\frac{w_A + w_B}{2} \\quad \\land \\quad |B_y - A_y| < \\frac{h_A + h_B}{2}', explanation: 'Both axis projections must intersect for the rectangles to collide.' },
      { label: 'Circle-Circle Test', latex: '\\|\\vec{B} - \\vec{A}\\|^2 < (r_A + r_B)^2', explanation: 'Comparing squared distances avoids a costly square root.' },
    ],
    codeExamples: [
      {
        language: 'javascript',
        label: 'JavaScript',
        filename: 'aabb.js',
        code: `function aabbOverlap(a, b) {
  return (
    a.minX < b.maxX && a.maxX > b.minX &&
    a.minY < b.maxY && a.maxY > b.minY
  );
}

function circleVsRect(circle, rect) {
  const cx = Math.max(rect.minX, Math.min(circle.x, rect.maxX));
  const cy = Math.max(rect.minY, Math.min(circle.y, rect.maxY));
  const dx = circle.x - cx;
  const dy = circle.y - cy;
  return dx * dx + dy * dy < circle.r * circle.r;
}`,
        highlights: [
          { lines: '9-10', note: 'Closest point on the rectangle to the circle center.' },
          { lines: '13', note: 'Compare squared distance to radius squared for speed.' },
        ],
      },
      {
        language: 'cpp',
        label: 'C++',
        filename: 'aabb.hpp',
        code: `struct AABB { float minX, minY, maxX, maxY; };

bool intersects(const AABB& a, const AABB& b) {
  return a.minX < b.maxX && a.maxX > b.minX &&
         a.minY < b.maxY && a.maxY > b.minY;
}`,
        highlights: [{ lines: '4-5', note: 'Only four floating-point comparisons!' }],
      },
    ],
    jsPlaygroundCode: `const a = { minX: 0, minY: 0, maxX: 10, maxY: 10 };
const b = { minX: 7, minY: 4, maxX: 15, maxY: 12 };
const hit = a.minX < b.maxX && a.maxX > b.minX && a.minY < b.maxY && a.maxY > b.minY;
const overlapX = Math.min(a.maxX, b.maxX) - Math.max(a.minX, b.minX);
const overlapY = Math.min(a.maxY, b.maxY) - Math.max(a.minY, b.minY);
console.log({ hit, overlapX, overlapY, minAxis: overlapX < overlapY ? 'X' : 'Y' });`,
    commonMistakes: [
      { mistake: 'Using expensive mesh-vs-mesh collisions directly for every object pair.', fix: 'Filter pairs first with AABB broad-phase bounding boxes.' },
    ],
    challenge: {
      title: 'Switch the Exit Axis',
      description: 'Drag Shape B around Shape A with Resolution ON and watch the normal flip between horizontal and vertical.',
      goal: 'Understand how the minimum penetration axis smoothly determines push direction.',
      hints: ['Toggle "Enable Resolution" ON.', 'Slide Shape B slightly above Shape A, then past its right corner.'],
      successCriteria: 'Normal flips from (0, -1) to (1, 0).',
    },
    realWorldExamples: ['Box2D, PhysX, and Bullet all use AABB trees as their fast broad-phase filter.'],
  },
  {
    id: 'gravity-physics',
    slug: 'gravity-physics',
    title: 'Gravity & 2D Physics',
    shortTitle: 'Physics',
    description: 'Experiment with semi-implicit Euler integration, restitution, friction, mass, and impulse bounces.',
    categoryId: 'physics',
    difficulty: 'Intermediate',
    durationMin: 16,
    simulationKey: 'physics',
    keywords: ['gravity', 'physics', 'velocity', 'acceleration', 'restitution', 'friction', 'impulse', 'projectile'],
    mathConcepts: ['euler integration', 'elastic impulse', 'kinetic energy'],
    objectives: [
      'Apply gravity to velocity and velocity to position using semi-implicit Euler integration.',
      'Explain how restitution controls bounce elasticity and friction dampens tangential speed.',
      'Solve two-body collisions with conservation of momentum impulses.',
    ],
    intro: {
      what: 'A 2D physics simulation advances object velocities from forces (like gravity), moves positions, and resolves contacts with bounce impulses.',
      why: 'Realistic motion — falling jumps, bouncing grenades, stacking crates — gives game worlds tactile weight and believability.',
      how: 'Each fixed tick computes acceleration, updates velocity FIRST, then updates position (semi-implicit Euler). When bodies overlap, an impulse along the contact normal separates their velocities proportional to inverse mass.',
    },
    steps: [
      { title: 'Integrate Forces', description: 'Add gravity × dt to vertical velocity every physics step.', keyTakeaway: 'Updating velocity before position conserves energy far better than explicit Euler.' },
      { title: 'Advance Positions', description: 'Move each body by velocity × dt.', keyTakeaway: 'Double-check dt is small and clamped.' },
      { title: 'Impulse Resolution', description: 'Compute relative velocity along the normal and apply an equal-and-opposite impulse scaled by mass and restitution.', keyTakeaway: 'Heavier objects barely budge when hit by light ones.' },
    ],
    formulas: [
      { label: 'Semi-Implicit Euler', latex: 'v_{t+1} = v_t + g \\cdot \\Delta t, \\qquad p_{t+1} = p_t + v_{t+1} \\cdot \\Delta t', explanation: 'Standard workhorse integrator in games due to simplicity and stability.' },
      { label: 'Collision Impulse', latex: 'j = \\frac{-(1 + e)\\,(\\vec{v}_{rel} \\cdot \\hat{n})}{\\frac{1}{m_A} + \\frac{1}{m_B}}', explanation: 'e is restitution (0 = dead stop, 1 = elastic bounce).' },
    ],
    codeExamples: [
      {
        language: 'javascript',
        label: 'JavaScript',
        filename: 'physics.js',
        code: `function stepBody(b, gravity, dt) {
  b.vy += gravity * dt;      // 1. Accelerate velocity
  b.x += b.vx * dt;          // 2. Move with NEW velocity
  b.y += b.vy * dt;

  if (b.y + b.r > floorY) {
    b.y = floorY - b.r;
    b.vy = -Math.abs(b.vy) * b.restitution;
    b.vx *= Math.max(0, 1 - b.friction * dt * 8);
  }
}`,
        highlights: [{ lines: '2-4', note: 'Semi-implicit (symplectic) Euler keeps orbits and bounces stable.' }],
      },
      {
        language: 'gdscript',
        label: 'GDScript',
        filename: 'ball.gd',
        code: `extends CharacterBody2D
@export var gravity := 980.0
@export var bounce := 0.78

func _physics_process(delta):
    velocity.y += gravity * delta
    var collision = move_and_collide(velocity * delta)
    if collision:
        velocity = velocity.bounce(collision.get_normal()) * bounce`,
        highlights: [{ lines: '9', note: 'Vector reflection across the surface normal handles slanted walls cleanly.' }],
      },
    ],
    jsPlaygroundCode: `// Track a projectile arc over time
let x = 0, y = 0, vx = 180, vy = -260;
const g = 500, dt = 0.1;
for (let step = 1; step <= 11; step++) {
  vy += g * dt;
  x += vx * dt;
  y += vy * dt;
  console.log(\`t=\${(step*dt).toFixed(1)}s -> pos=(\${x.toFixed(0)}, \${y.toFixed(0)})\`);
}`,
    commonMistakes: [
      { mistake: 'Resolving bounce without pushing overlapping positions apart (objects sink and vibrate).', fix: 'Always separate position overlap alongside velocity impulse.' },
    ],
    challenge: {
      title: 'Zero-Gravity Chamber',
      description: 'Set Gravity to 0 and Restitution to 1.0, then launch 3 projectiles.',
      goal: 'Watch kinetic energy remain nearly constant across elastic collisions.',
      hints: ['Set Friction to 0 as well.'],
      successCriteria: 'Objects bounce indefinitely with steady Kinetic Energy readout.',
    },
    realWorldExamples: ['Celeste uses tuned asymmetric gravity (heavier while falling) to make jumps feel crisp and forgiving.'],
  },
  {
    id: 'a-star-pathfinding',
    slug: 'a-star-pathfinding',
    title: 'A* Pathfinding',
    shortTitle: 'A* Pathfinding',
    description: 'Draw obstacles and step through how A* balances known cost G(n) with heuristic H(n).',
    categoryId: 'ai',
    difficulty: 'Intermediate',
    durationMin: 18,
    simulationKey: 'pathfinding',
    keywords: ['a*', 'astar', 'pathfinding', 'heuristic', 'manhattan', 'dijkstra', 'open set', 'closed set'],
    mathConcepts: ['graph search', 'manhattan distance', 'admissible heuristic'],
    objectives: [
      'Differentiate between G (actual cost), H (estimated cost), and F = G + H.',
      'Explain why A* visits far fewer nodes than Dijkstra when guided by a good heuristic.',
      'Experiment with Manhattan, Euclidean, and Chebyshev heuristics on custom mazes.',
    ],
    intro: {
      what: 'A* (A-Star) is the gold-standard shortest-path algorithm for games, combining Dijkstra’s accuracy with smart directional guessing.',
      why: 'Exploring evenly in every direction wastes CPU when the goal is clearly north-east. A* steers exploration straight toward the target while still routing cleanly around walls.',
      how: 'Maintain an Open Set of frontier nodes. Always pop the node with the lowest F = G + H score, move it to the Closed Set, and relax its walkable neighbors.',
    },
    steps: [
      { title: 'Initialize Open Set', description: 'Place the start tile into the Open Set with G = 0 and H = distance to goal.', keyTakeaway: 'Every candidate node is scored by F = G + H.' },
      { title: 'Pick Lowest F Node', description: 'Expand the most promising frontier tile and mark it visited (Closed Set).', keyTakeaway: 'A min-heap/priority queue keeps this fast.' },
      { title: 'Relax Neighbors', description: 'If stepping through the current tile yields a smaller G cost, record the parent link and add to Open Set.', keyTakeaway: 'Keep track of cameFrom[] to reconstruct the path.' },
      { title: 'Backtrack Goal → Start', description: 'Once the goal is popped, follow cameFrom pointers backwards to reveal the optimal path.', keyTakeaway: 'Guarantees shortest path if H never overestimates.' },
    ],
    formulas: [
      { label: 'A* Evaluation Score', latex: 'f(n) = g(n) + h(n)', explanation: 'g(n) is cost from start; h(n) estimates remaining distance to goal.' },
      { label: 'Manhattan Heuristic', latex: 'h(n) = |x_n - x_g| + |y_n - y_g|', explanation: 'Exact lower bound for 4-directional grid movement.' },
    ],
    codeExamples: [
      {
        language: 'javascript',
        label: 'JavaScript',
        filename: 'astar.js',
        code: `function aStar(start, goal, neighbors, h) {
  const open = [start];
  const g = { [start]: 0 };
  const f = { [start]: h(start, goal) };
  const cameFrom = {};

  while (open.length > 0) {
    open.sort((a, b) => f[a] - f[b]);
    const current = open.shift();
    if (current === goal) return rebuildPath(cameFrom, current);

    for (const next of neighbors(current)) {
      const tentativeG = g[current] + 1;
      if (tentativeG < (g[next] ?? Infinity)) {
        cameFrom[next] = current;
        g[next] = tentativeG;
        f[next] = tentativeG + h(next, goal);
        if (!open.includes(next)) open.push(next);
      }
    }
  }
  return [];
}`,
        highlights: [
          { lines: '8-9', note: 'In production engines replace array sorting with a binary min-heap.' },
          { lines: '14-18', note: 'Only update a neighbor when we discover a genuinely shorter path.' },
        ],
      },
      {
        language: 'python',
        label: 'Python',
        filename: 'astar.py',
        code: `import heapq

def astar(start, goal, grid):
    pq = [(0, start)]
    g = {start: 0}
    came_from = {}
    while pq:
        _, cur = heapq.heappop(pq)
        if cur == goal:
            return rebuild(came_from, cur)
        for nxt in neighbors(cur, grid):
            ng = g[cur] + 1
            if ng < g.get(nxt, float('inf')):
                g[nxt] = ng
                f = ng + abs(nxt[0]-goal[0]) + abs(nxt[1]-goal[1])
                came_from[nxt] = cur
                heapq.heappush(pq, (f, nxt))`,
        highlights: [{ lines: '8', note: 'heapq gives O(log N) extraction of the lowest F-score node.' }],
      },
    ],
    jsPlaygroundCode: `const h = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
const start = { x: 0, y: 0 }, goal = { x: 5, y: 3 };
const sample = [{ x: 1, y: 0, g: 1 }, { x: 0, y: 1, g: 1 }, { x: 3, y: 2, g: 5 }];
sample.forEach((n) => {
  console.log(\`Node (\${n.x},\${n.y}): G=\${n.g}, H=\${h(n, goal)}, F=\${n.g + h(n, goal)}\`);
});`,
    commonMistakes: [
      { mistake: 'Using a heuristic that overestimates true cost when strict optimality is needed.', fix: 'Keep H ≤ actual remaining cost (admissible).' },
    ],
    challenge: {
      title: 'Compare Heuristics on a U-Trap',
      description: 'Draw a U-shaped wall blocking the straight line from S to G, then compare Manhattan vs Euclidean.',
      goal: 'See how heuristics differ in the number of closed (explored) nodes.',
      hints: ['Click "Jump End" after switching heuristics to compare Closed Nodes instantly.'],
      successCriteria: 'You inspect the difference in explored nodes between heuristics.',
    },
    realWorldExamples: ['StarCraft, Civilization, and RTS engines combine A* with hierarchical navigation meshes for thousands of units.'],
  },
];
