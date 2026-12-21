import React, { useEffect, useRef, useState } from 'react';
import { drawCanvasGrid, drawArrow, lerp, clamp } from '../utils/math';

interface Vec2 {
  x: number;
  y: number;
}

const OBSTACLES = [
  { x: 140, y: 110, w: 96, h: 28 },
  { x: 350, y: 205, w: 115, h: 32 },
  { x: 240, y: 295, w: 80, h: 24 },
  { x: 470, y: 88, w: 40, h: 92 },
];

const WAYPOINTS: Vec2[] = [
  { x: 92, y: 260 },
  { x: 188, y: 205 },
  { x: 300, y: 145 },
  { x: 410, y: 135 },
  { x: 430, y: 290 },
  { x: 295, y: 345 },
];

export function HeroEngineSim() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [telemetry, setTelemetry] = useState({ fps: 60, dt: 16.6, entities: 6, mode: 'Auto' });

  const stateRef = useRef({
    player: { x: 92, y: 260, vx: 0, vy: 0, r: 12 },
    wpIndex: 1,
    customTarget: null as Vec2 | null,
    cam: { x: 180, y: 180 },
    ball: { x: 280, y: 70, vx: 115, vy: 0, r: 11 },
    trail: [] as Vec2[],
    time: 0,
    fpsAccum: 0,
    fpsFrames: 0,
    lastFpsUpdate: 0,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 600;
    const H = 390;
    let rafId = 0;
    let lastTime = performance.now();

    const frame = (now: number) => {
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(rawDt, 0.05);
      const s = stateRef.current;
      s.time += dt;

      // FPS counter
      s.fpsAccum += rawDt;
      s.fpsFrames += 1;
      if (now - s.lastFpsUpdate > 350) {
        const fps = s.fpsAccum > 0 ? Math.round(s.fpsFrames / s.fpsAccum) : 60;
        setTelemetry({
          fps: clamp(fps, 1, 144),
          dt: +(dt * 1000).toFixed(1),
          entities: OBSTACLES.length + 2,
          mode: s.customTarget ? 'Target' : 'Patrol',
        });
        s.fpsAccum = 0;
        s.fpsFrames = 0;
        s.lastFpsUpdate = now;
      }

      // Target steering
      const target = s.customTarget ?? WAYPOINTS[s.wpIndex];
      const dx = target.x - s.player.x;
      const dy = target.y - s.player.y;
      const dist = Math.hypot(dx, dy);

      if (dist < 10) {
        if (s.customTarget) {
          s.customTarget = null;
        } else {
          s.wpIndex = (s.wpIndex + 1) % WAYPOINTS.length;
        }
      } else {
        const speed = 112;
        s.player.vx = lerp(s.player.vx, (dx / dist) * speed, 1 - Math.exp(-8 * dt));
        s.player.vy = lerp(s.player.vy, (dy / dist) * speed, 1 - Math.exp(-8 * dt));
      }

      s.player.x += s.player.vx * dt;
      s.player.y += s.player.vy * dt;

      // Circle vs AABB collision resolution for player
      for (const b of OBSTACLES) {
        const cx = clamp(s.player.x, b.x, b.x + b.w);
        const cy = clamp(s.player.y, b.y, b.y + b.h);
        const ox = s.player.x - cx;
        const oy = s.player.y - cy;
        const d = Math.hypot(ox, oy);
        if (d < s.player.r && d > 0.0001) {
          const push = s.player.r - d;
          s.player.x += (ox / d) * push;
          s.player.y += (oy / d) * push;
        }
      }

      // Keep player in bounds
      s.player.x = clamp(s.player.x, 30, W - 30);
      s.player.y = clamp(s.player.y, 30, H - 30);

      // Trail
      if (s.trail.length === 0 || Math.hypot(s.player.x - s.trail[s.trail.length - 1].x, s.player.y - s.trail[s.trail.length - 1].y) > 5) {
        s.trail.push({ x: s.player.x, y: s.player.y });
        if (s.trail.length > 26) s.trail.shift();
      }

      // Smooth camera tracking
      s.cam.x = lerp(s.cam.x, s.player.x, 1 - Math.exp(-4.2 * dt));
      s.cam.y = lerp(s.cam.y, s.player.y, 1 - Math.exp(-4.2 * dt));

      // Physics ball with gravity + bounce against obstacles
      s.ball.vy += 420 * dt;
      s.ball.x += s.ball.vx * dt;
      s.ball.y += s.ball.vy * dt;

      if (s.ball.x - s.ball.r < 22) {
        s.ball.x = 22 + s.ball.r;
        s.ball.vx = Math.abs(s.ball.vx) * 0.96;
      }
      if (s.ball.x + s.ball.r > W - 22) {
        s.ball.x = W - 22 - s.ball.r;
        s.ball.vx = -Math.abs(s.ball.vx) * 0.96;
      }
      if (s.ball.y + s.ball.r > H - 22) {
        s.ball.y = H - 22 - s.ball.r;
        s.ball.vy = -Math.max(Math.abs(s.ball.vy) * 0.88, 220);
      }
      for (const b of OBSTACLES) {
        const cx = clamp(s.ball.x, b.x, b.x + b.w);
        const cy = clamp(s.ball.y, b.y, b.y + b.h);
        const ox = s.ball.x - cx;
        const oy = s.ball.y - cy;
        const d = Math.hypot(ox, oy);
        if (d < s.ball.r && d > 0.0001) {
          const nx = ox / d;
          const ny = oy / d;
          s.ball.x += nx * (s.ball.r - d);
          s.ball.y += ny * (s.ball.r - d);
          const vn = s.ball.vx * nx + s.ball.vy * ny;
          if (vn < 0) {
            s.ball.vx -= 1.85 * vn * nx;
            s.ball.vy -= 1.85 * vn * ny;
          }
        }
      }

      // Render
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#070b14';
      ctx.fillRect(0, 0, W, H);

      drawCanvasGrid(ctx, W, H, 30, 'rgba(148, 163, 184, 0.07)');

      // World boundary
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.25)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(22, 22, W - 44, H - 44);

      // Pathfinding edges
      ctx.save();
      ctx.strokeStyle = 'rgba(139, 92, 246, 0.32)';
      ctx.setLineDash([4, 5]);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let i = 0; i < WAYPOINTS.length; i++) {
        const a = WAYPOINTS[i];
        const b = WAYPOINTS[(i + 1) % WAYPOINTS.length];
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
      }
      ctx.stroke();
      ctx.restore();

      // Pathfinding nodes
      WAYPOINTS.forEach((wp, idx) => {
        const active = !s.customTarget && idx === s.wpIndex;
        ctx.beginPath();
        ctx.arc(wp.x, wp.y, active ? 6 : 4, 0, Math.PI * 2);
        ctx.fillStyle = active ? '#a78bfa' : 'rgba(139, 92, 246, 0.45)';
        ctx.fill();
        ctx.strokeStyle = active ? '#e9d5ff' : 'rgba(139, 92, 246, 0.7)';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        ctx.font = '10px JetBrains Mono, monospace';
        ctx.fillStyle = 'rgba(148, 163, 184, 0.65)';
        ctx.fillText(`N${idx}`, wp.x + 8, wp.y - 6);
      });

      // Custom waypoint
      if (s.customTarget) {
        const pulse = 8 + Math.sin(s.time * 8) * 3;
        ctx.beginPath();
        ctx.arc(s.customTarget.x, s.customTarget.y, pulse, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.7)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(s.customTarget.x, s.customTarget.y, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#22d3ee';
        ctx.fill();
      }

      // Collision obstacles (AABB)
      OBSTACLES.forEach((b) => {
        ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
        ctx.fillRect(b.x, b.y, b.w, b.h);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.5)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(b.x, b.y, b.w, b.h);

        // Corner AABB handles
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(b.x - 2, b.y - 2, 4, 4);
        ctx.fillRect(b.x + b.w - 2, b.y + b.h - 2, 4, 4);
      });

      // Camera viewport box
      const camW = 210;
      const camH = 140;
      const camX = clamp(s.cam.x - camW / 2, 24, W - 24 - camW);
      const camY = clamp(s.cam.y - camH / 2, 24, H - 24 - camH);

      ctx.save();
      ctx.fillStyle = 'rgba(34, 211, 238, 0.04)';
      ctx.fillRect(camX, camY, camW, camH);
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.55)';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(camX, camY, camW, camH);
      ctx.restore();

      ctx.font = '10px JetBrains Mono, monospace';
      ctx.fillStyle = '#22d3ee';
      ctx.fillText('CAMERA VIEWPORT', camX + 8, camY + 14);

      // Player trail
      if (s.trail.length > 1) {
        ctx.beginPath();
        ctx.moveTo(s.trail[0].x, s.trail[0].y);
        for (let i = 1; i < s.trail.length; i++) {
          ctx.lineTo(s.trail[i].x, s.trail[i].y);
        }
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.32)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Line to target
      ctx.save();
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.28)';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(s.player.x, s.player.y);
      ctx.lineTo(target.x, target.y);
      ctx.stroke();
      ctx.restore();

      // Player entity
      ctx.beginPath();
      ctx.arc(s.player.x, s.player.y, s.player.r + 5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(34, 211, 238, 0.14)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(s.player.x, s.player.y, s.player.r, 0, Math.PI * 2);
      ctx.fillStyle = '#0ea5e9';
      ctx.fill();
      ctx.strokeStyle = '#bae6fd';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Velocity vector arrow
      drawArrow(
        ctx,
        s.player.x,
        s.player.y,
        s.player.x + s.player.vx * 0.32,
        s.player.y + s.player.vy * 0.32,
        '#22d3ee',
        2,
        7
      );

      // Physics ball
      ctx.beginPath();
      ctx.arc(s.ball.x, s.ball.y, s.ball.r, 0, Math.PI * 2);
      ctx.fillStyle = '#f59e0b';
      ctx.fill();
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      drawArrow(
        ctx,
        s.ball.x,
        s.ball.y,
        s.ball.x + s.ball.vx * 0.12,
        s.ball.y + s.ball.vy * 0.08,
        '#fbbf24',
        1.5,
        6
      );

      ctx.font = '10px JetBrains Mono, monospace';
      ctx.fillStyle = '#fde68a';
      ctx.fillText('RigidBody', s.ball.x + 14, s.ball.y + 3);
      ctx.fillStyle = '#bae6fd';
      ctx.fillText('Player', s.player.x + 15, s.player.y - 10);

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 600;
    const y = ((e.clientY - rect.top) / rect.height) * 390;
    stateRef.current.customTarget = { x: clamp(x, 36, 564), y: clamp(y, 36, 354) };
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-bg-secondary shadow-glow">
      <div className="flex items-center justify-between border-b border-border bg-bg-tertiary/70 px-3.5 py-2">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-mono text-[11px] font-medium text-txt-secondary">
            engine_viewport.sim
          </span>
        </div>
        <span className="text-[10px] text-txt-muted">Click anywhere to move player</span>
      </div>
      <canvas
        ref={canvasRef}
        width={600}
        height={390}
        onClick={handleClick}
        className="block w-full cursor-crosshair select-none"
      />
      <div className="grid grid-cols-4 gap-px border-t border-border bg-border text-center font-mono text-[10px]">
        <div className="bg-bg-secondary py-2">
          <div className="text-txt-muted">FPS</div>
          <div className="text-emerald-400 font-semibold">{telemetry.fps}</div>
        </div>
        <div className="bg-bg-secondary py-2">
          <div className="text-txt-muted">DELTA</div>
          <div className="text-cyan-400 font-semibold">{telemetry.dt}ms</div>
        </div>
        <div className="bg-bg-secondary py-2">
          <div className="text-txt-muted">ENTITIES</div>
          <div className="text-purple-400 font-semibold">{telemetry.entities}</div>
        </div>
        <div className="bg-bg-secondary py-2">
          <div className="text-txt-muted">NAV</div>
          <div className="text-amber-400 font-semibold">{telemetry.mode}</div>
        </div>
      </div>
    </div>
  );
}
