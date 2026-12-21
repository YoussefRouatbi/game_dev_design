import React, { useEffect, useRef, useState } from 'react';
import { SimulationShell } from '../components/controls/SimulationShell';
import { Slider, Button } from '../components/ui/Primitives';
import { clamp, drawArrow, drawCanvasGrid } from '../utils/math';

interface Body {
  id: number;
  kind: 'ball' | 'box';
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  mass: number;
  color: string;
}

const PLATFORMS = [
  { x: 160, y: 245, w: 180, h: 16 },
  { x: 420, y: 185, w: 165, h: 16 },
];

const COLORS = ['#22d3ee', '#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#f43f5e'];

function createInitialBodies(): Body[] {
  return [
    { id: 1, kind: 'ball', x: 190, y: 70, vx: 95, vy: 0, r: 16, mass: 1.5, color: '#22d3ee' },
    { id: 2, kind: 'box', x: 320, y: 90, vx: -60, vy: 0, r: 18, mass: 2.2, color: '#8b5cf6' },
    { id: 3, kind: 'ball', x: 490, y: 65, vx: -85, vy: 0, r: 14, mass: 1, color: '#f59e0b' },
  ];
}

export function PhysicsSim() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [gravity, setGravity] = useState(650);
  const [restitution, setRestitution] = useState(0.78);
  const [friction, setFriction] = useState(0.18);
  const [launchSpeed, setLaunchSpeed] = useState(340);
  const [mass, setMass] = useState(1.5);
  const [speed, setSpeed] = useState(1);
  const [showGrid, setShowGrid] = useState(true);
  const [showDebug, setShowDebug] = useState(true);
  const [count, setCount] = useState(3);
  const [avgEnergy, setAvgEnergy] = useState(0);

  const bodiesRef = useRef<Body[]>(createInitialBodies());
  const nextIdRef = useRef(4);
  const dragRef = useRef<{ id: number; lastX: number; lastY: number; lastT: number } | null>(null);

  const W = 680;
  const H = 370;

  const spawn = (kind: 'ball' | 'box', x?: number, y?: number, vx?: number, vy?: number) => {
    const id = nextIdRef.current++;
    const color = COLORS[id % COLORS.length];
    bodiesRef.current.push({
      id,
      kind,
      x: x ?? 120 + Math.random() * 440,
      y: y ?? 50 + Math.random() * 60,
      vx: vx ?? (Math.random() - 0.5) * 240,
      vy: vy ?? -60,
      r: 12 + mass * 3.5,
      mass,
      color,
    });
    if (bodiesRef.current.length > 26) bodiesRef.current.shift();
    setCount(bodiesRef.current.length);
  };

  const launchProjectile = () => {
    const angle = -Math.PI / 5;
    spawn('ball', 46, H - 56, Math.cos(angle) * launchSpeed, Math.sin(angle) * launchSpeed);
  };

  const restart = () => {
    bodiesRef.current = createInitialBodies();
    setCount(3);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let last = performance.now();
    let energyTimer = 0;

    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.033) * speed;
      last = now;
      const bodies = bodiesRef.current;

      if (isPlaying) {
        for (const b of bodies) {
          if (dragRef.current?.id === b.id) continue;
          b.vy += gravity * dt;
          b.x += b.vx * dt;
          b.y += b.vy * dt;

          // Floor & walls
          if (b.y + b.r > H - 14) {
            b.y = H - 14 - b.r;
            b.vy = -Math.abs(b.vy) * restitution;
            if (Math.abs(b.vy) < 18) b.vy = 0;
            b.vx *= Math.max(0, 1 - friction * dt * 8);
          }
          if (b.y - b.r < 12) {
            b.y = 12 + b.r;
            b.vy = Math.abs(b.vy) * restitution;
          }
          if (b.x - b.r < 12) {
            b.x = 12 + b.r;
            b.vx = Math.abs(b.vx) * restitution;
          }
          if (b.x + b.r > W - 12) {
            b.x = W - 12 - b.r;
            b.vx = -Math.abs(b.vx) * restitution;
          }

          // Static platforms
          for (const p of PLATFORMS) {
            const cx = clamp(b.x, p.x, p.x + p.w);
            const cy = clamp(b.y, p.y, p.y + p.h);
            const ox = b.x - cx;
            const oy = b.y - cy;
            const d = Math.hypot(ox, oy);
            if (d < b.r && d > 0.001) {
              const nx = ox / d;
              const ny = oy / d;
              b.x += nx * (b.r - d);
              b.y += ny * (b.r - d);
              const vn = b.vx * nx + b.vy * ny;
              if (vn < 0) {
                b.vx -= (1 + restitution) * vn * nx;
                b.vy -= (1 + restitution) * vn * ny;
                if (ny < -0.5) b.vx *= Math.max(0, 1 - friction * dt * 10);
              }
            }
          }
        }

        // Body vs body elastic impulse
        for (let i = 0; i < bodies.length; i++) {
          for (let j = i + 1; j < bodies.length; j++) {
            const a = bodies[i];
            const b = bodies[j];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const dist = Math.hypot(dx, dy);
            const minD = a.r + b.r;
            if (dist < minD && dist > 0.001) {
              const nx = dx / dist;
              const ny = dy / dist;
              const overlap = minD - dist;
              const totalM = a.mass + b.mass;
              a.x -= nx * overlap * (b.mass / totalM);
              a.y -= ny * overlap * (b.mass / totalM);
              b.x += nx * overlap * (a.mass / totalM);
              b.y += ny * overlap * (a.mass / totalM);

              const rvx = b.vx - a.vx;
              const rvy = b.vy - a.vy;
              const velAlongN = rvx * nx + rvy * ny;
              if (velAlongN < 0) {
                const jImp = (-(1 + restitution) * velAlongN) / (1 / a.mass + 1 / b.mass);
                a.vx -= (jImp / a.mass) * nx;
                a.vy -= (jImp / a.mass) * ny;
                b.vx += (jImp / b.mass) * nx;
                b.vy += (jImp / b.mass) * ny;
              }
            }
          }
        }
      }

      energyTimer += dt;
      if (energyTimer > 0.2) {
        energyTimer = 0;
        const ke = bodies.reduce((acc, b) => acc + 0.5 * b.mass * (b.vx * b.vx + b.vy * b.vy) * 0.001, 0);
        setAvgEnergy(Math.round(ke));
      }

      // Render
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#070b14';
      ctx.fillRect(0, 0, W, H);
      if (showGrid) drawCanvasGrid(ctx, W, H, 32);

      // Floor
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, H - 14, W, 14);
      ctx.strokeStyle = 'rgba(56,189,248,0.4)';
      ctx.beginPath();
      ctx.moveTo(0, H - 14);
      ctx.lineTo(W, H - 14);
      ctx.stroke();

      // Static platforms
      for (const p of PLATFORMS) {
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.strokeStyle = 'rgba(148,163,184,0.45)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(p.x, p.y, p.w, p.h);
      }

      // Bodies
      for (const b of bodies) {
        ctx.save();
        ctx.fillStyle = `${b.color}33`;
        ctx.strokeStyle = b.color;
        ctx.lineWidth = 2;
        if (b.kind === 'ball') {
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.roundRect(b.x - b.r, b.y - b.r, b.r * 2, b.r * 2, 5);
          ctx.fill();
          ctx.stroke();
        }
        if (showDebug) {
          drawArrow(ctx, b.x, b.y, b.x + b.vx * 0.14, b.y + b.vy * 0.14, b.color, 1.5, 6);
        }
        ctx.restore();
      }

      // Hint
      ctx.fillStyle = 'rgba(148,163,184,0.6)';
      ctx.font = '11px JetBrains Mono, monospace';
      ctx.fillText('Drag & throw any body, or double-click to spawn a ball', 18, 26);

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, gravity, restitution, friction, speed, showGrid, showDebug]);

  const toCanvas = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
  };

  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = toCanvas(e);
    const hit = bodiesRef.current.find((b) => Math.hypot(pt.x - b.x, pt.y - b.y) <= b.r + 8);
    if (hit) {
      dragRef.current = { id: hit.id, lastX: pt.x, lastY: pt.y, lastT: performance.now() };
      hit.vx = 0;
      hit.vy = 0;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
  };

  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current) return;
    const pt = toCanvas(e);
    const body = bodiesRef.current.find((b) => b.id === dragRef.current!.id);
    if (!body) return;
    const now = performance.now();
    const dt = Math.max((now - dragRef.current.lastT) / 1000, 0.01);
    body.vx = clamp((pt.x - dragRef.current.lastX) / dt, -900, 900);
    body.vy = clamp((pt.y - dragRef.current.lastY) / dt, -900, 900);
    body.x = clamp(pt.x, body.r + 12, W - body.r - 12);
    body.y = clamp(pt.y, body.r + 12, H - body.r - 14);
    dragRef.current.lastX = pt.x;
    dragRef.current.lastY = pt.y;
    dragRef.current.lastT = now;
  };

  return (
    <SimulationShell
      title="2D Rigid Body Physics Sandbox"
      subtitle="Grab and throw objects, spawn boxes or balls, and launch projectiles under real impulse dynamics"
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onRestart={restart}
      speed={speed}
      onSpeedChange={setSpeed}
      showGrid={showGrid}
      onToggleGrid={() => setShowGrid((g) => !g)}
      showDebug={showDebug}
      onToggleDebug={() => setShowDebug((d) => !d)}
      onResetParams={() => {
        setGravity(650);
        setRestitution(0.78);
        setFriction(0.18);
        setLaunchSpeed(340);
        setMass(1.5);
      }}
      readouts={[
        { label: 'Bodies', value: count, color: '#22d3ee' },
        { label: 'Gravity', value: `${gravity} px/s²`, color: '#8b5cf6' },
        { label: 'Restitution', value: restitution.toFixed(2) },
        { label: 'Friction', value: friction.toFixed(2) },
        { label: 'Kinetic Energy', value: `${avgEnergy} J`, color: '#f59e0b' },
      ]}
      controls={
        <>
          <Slider label="Gravity" value={gravity} min={0} max={1400} step={50} unit=" px/s²" onChange={setGravity} />
          <Slider label="Restitution (Bounce)" value={restitution} min={0} max={1} step={0.05} onChange={setRestitution} format={(v) => v.toFixed(2)} />
          <Slider label="Friction" value={friction} min={0} max={1} step={0.05} onChange={setFriction} format={(v) => v.toFixed(2)} />
          <Slider label="New Body Mass" value={mass} min={0.5} max={4} step={0.5} unit=" kg" onChange={setMass} />
          <Slider label="Launch Velocity" value={launchSpeed} min={160} max={650} step={20} unit=" px/s" onChange={setLaunchSpeed} />
          <div className="grid grid-cols-2 gap-2">
            <Button size="sm" onClick={() => spawn('ball')}>+ Ball</Button>
            <Button size="sm" onClick={() => spawn('box')}>+ Box</Button>
          </div>
          <Button size="sm" variant="primary" className="w-full" onClick={launchProjectile}>
            Launch Projectile
          </Button>
          <Button
            size="sm"
            variant="danger"
            className="w-full"
            onClick={() => {
              bodiesRef.current = [];
              setCount(0);
            }}
          >
            Clear All Bodies
          </Button>
        </>
      }
    >
      <canvas
        ref={canvasRef}
        width={W}
        height={H}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={() => (dragRef.current = null)}
        onPointerCancel={() => (dragRef.current = null)}
        onDoubleClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          spawn('ball', ((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H);
        }}
        className="block w-full cursor-grab active:cursor-grabbing touch-none"
      />
    </SimulationShell>
  );
}
