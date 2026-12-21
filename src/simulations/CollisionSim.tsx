import React, { useEffect, useRef, useState } from 'react';
import { SimulationShell } from '../components/controls/SimulationShell';
import { Toggle } from '../components/ui/Primitives';
import { clamp, drawArrow, drawCanvasGrid } from '../utils/math';

type Mode = 'aabb' | 'circle' | 'circle-rect';

interface ContactInfo {
  hit: boolean;
  nx: number;
  ny: number;
  depth: number;
  px: number;
  py: number;
}

export function CollisionSim() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<Mode>('aabb');
  const [resolve, setResolve] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [showDebug, setShowDebug] = useState(true);

  const [a, setA] = useState({ x: 250, y: 165, w: 120, h: 86, r: 52 });
  const [b, setB] = useState({ x: 350, y: 195, w: 120, h: 86, r: 52 });
  const dragRef = useRef<'a' | 'b' | null>(null);
  const offsetRef = useRef({ x: 0, y: 0 });

  const W = 680;
  const H = 360;

  const computeContact = (): ContactInfo => {
    if (mode === 'aabb') {
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const px = (a.w + b.w) / 2 - Math.abs(dx);
      const py = (a.h + b.h) / 2 - Math.abs(dy);
      if (px > 0 && py > 0) {
        if (px < py) {
          const sx = dx < 0 ? -1 : 1;
          return {
            hit: true,
            nx: sx,
            ny: 0,
            depth: px,
            px: a.x + (sx * a.w) / 2 - (sx * px) / 2,
            py: clamp(b.y, a.y - a.h / 2, a.y + a.h / 2),
          };
        } else {
          const sy = dy < 0 ? -1 : 1;
          return {
            hit: true,
            nx: 0,
            ny: sy,
            depth: py,
            px: clamp(b.x, a.x - a.w / 2, a.x + a.w / 2),
            py: a.y + (sy * a.h) / 2 - (sy * py) / 2,
          };
        }
      }
      return { hit: false, nx: 0, ny: 0, depth: 0, px: 0, py: 0 };
    }

    if (mode === 'circle') {
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy);
      const sumR = a.r + b.r;
      if (dist < sumR) {
        const nx = dist > 0.001 ? dx / dist : 1;
        const ny = dist > 0.001 ? dy / dist : 0;
        return {
          hit: true,
          nx,
          ny,
          depth: sumR - dist,
          px: a.x + nx * a.r,
          py: a.y + ny * a.r,
        };
      }
      return { hit: false, nx: 0, ny: 0, depth: 0, px: 0, py: 0 };
    }

    // Circle (b) vs Rect (a)
    const cx = clamp(b.x, a.x - a.w / 2, a.x + a.w / 2);
    const cy = clamp(b.y, a.y - a.h / 2, a.y + a.h / 2);
    const dx = b.x - cx;
    const dy = b.y - cy;
    const dist = Math.hypot(dx, dy);
    if (dist < b.r) {
      const nx = dist > 0.001 ? dx / dist : 0;
      const ny = dist > 0.001 ? dy / dist : -1;
      return {
        hit: true,
        nx,
        ny,
        depth: b.r - dist,
        px: cx,
        py: cy,
      };
    }
    return { hit: false, nx: 0, ny: 0, depth: 0, px: 0, py: 0 };
  };

  const contact = computeContact();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, W, H);
    if (showGrid) drawCanvasGrid(ctx, W, H, 32);

    const drawB = contact.hit && resolve
      ? { ...b, x: b.x + contact.nx * contact.depth, y: b.y + contact.ny * contact.depth }
      : b;

    // Shape A
    ctx.save();
    ctx.fillStyle = contact.hit ? 'rgba(244, 63, 94, 0.22)' : 'rgba(34, 211, 238, 0.16)';
    ctx.strokeStyle = contact.hit ? '#f43f5e' : '#22d3ee';
    ctx.lineWidth = 2.2;
    if (mode === 'circle') {
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillRect(a.x - a.w / 2, a.y - a.h / 2, a.w, a.h);
      ctx.strokeRect(a.x - a.w / 2, a.y - a.h / 2, a.w, a.h);
    }
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 12px JetBrains Mono, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('Shape A', a.x, a.y + 4);
    ctx.restore();

    // Ghost outline when resolved
    if (contact.hit && resolve) {
      ctx.save();
      ctx.strokeStyle = 'rgba(244, 63, 94, 0.35)';
      ctx.setLineDash([4, 4]);
      if (mode === 'aabb') {
        ctx.strokeRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h);
      } else {
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Shape B
    ctx.save();
    ctx.fillStyle = contact.hit && !resolve ? 'rgba(245, 158, 11, 0.25)' : 'rgba(139, 92, 246, 0.22)';
    ctx.strokeStyle = contact.hit && !resolve ? '#f59e0b' : '#8b5cf6';
    ctx.lineWidth = 2.2;
    if (mode === 'aabb') {
      ctx.fillRect(drawB.x - drawB.w / 2, drawB.y - drawB.h / 2, drawB.w, drawB.h);
      ctx.strokeRect(drawB.x - drawB.w / 2, drawB.y - drawB.h / 2, drawB.w, drawB.h);
    } else {
      ctx.beginPath();
      ctx.arc(drawB.x, drawB.y, drawB.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 12px JetBrains Mono, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('Shape B', drawB.x, drawB.y + 4);
    ctx.restore();

    // Debug overlay: bounding boxes, contact point, normal
    if (showDebug) {
      if (mode === 'circle-rect') {
        ctx.save();
        ctx.strokeStyle = 'rgba(148,163,184,0.28)';
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(drawB.x - drawB.r, drawB.y - drawB.r, drawB.r * 2, drawB.r * 2);
        ctx.restore();
      }
      if (mode === 'aabb') {
        // Show min/max ticks
        ctx.fillStyle = 'rgba(148,163,184,0.6)';
        ctx.font = '10px JetBrains Mono, monospace';
        ctx.fillText(`min(${Math.round(a.x - a.w / 2)},${Math.round(a.y - a.h / 2)})`, a.x - a.w / 2, a.y - a.h / 2 - 6);
        ctx.fillText(`max(${Math.round(a.x + a.w / 2)},${Math.round(a.y + a.h / 2)})`, a.x + a.w / 2 - 74, a.y + a.h / 2 + 14);
      }

      if (contact.hit) {
        // Contact point
        ctx.beginPath();
        ctx.arc(contact.px, contact.py, 6, 0, Math.PI * 2);
        ctx.fillStyle = '#10b981';
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Collision normal arrow
        drawArrow(
          ctx,
          contact.px,
          contact.py,
          contact.px + contact.nx * (45 + contact.depth * 0.5),
          contact.py + contact.ny * (45 + contact.depth * 0.5),
          '#10b981',
          2.6,
          10
        );
        ctx.fillStyle = '#6ee7b7';
        ctx.font = '600 11px JetBrains Mono, monospace';
        ctx.fillText(`n=(${contact.nx.toFixed(2)}, ${contact.ny.toFixed(2)})`, contact.px + 10, contact.py - 10);
      }
    }
  }, [a, b, mode, resolve, showGrid, showDebug, contact]);

  const toCanvas = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * W,
      y: ((e.clientY - r.top) / r.height) * H,
    };
  };

  const hitShape = (pt: { x: number; y: number }, s: typeof a, isCircle: boolean) =>
    isCircle
      ? Math.hypot(pt.x - s.x, pt.y - s.y) <= s.r + 6
      : pt.x >= s.x - s.w / 2 && pt.x <= s.x + s.w / 2 && pt.y >= s.y - s.h / 2 && pt.y <= s.y + s.h / 2;

  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = toCanvas(e);
    if (hitShape(pt, b, mode !== 'aabb')) {
      dragRef.current = 'b';
      offsetRef.current = { x: pt.x - b.x, y: pt.y - b.y };
    } else if (hitShape(pt, a, mode === 'circle')) {
      dragRef.current = 'a';
      offsetRef.current = { x: pt.x - a.x, y: pt.y - a.y };
    }
    if (dragRef.current) e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current) return;
    const pt = toCanvas(e);
    const nx = clamp(pt.x - offsetRef.current.x, 70, W - 70);
    const ny = clamp(pt.y - offsetRef.current.y, 60, H - 60);
    if (dragRef.current === 'a') setA((prev) => ({ ...prev, x: nx, y: ny }));
    else setB((prev) => ({ ...prev, x: nx, y: ny }));
  };

  return (
    <SimulationShell
      title="Collision Detection & Resolution Lab"
      subtitle="Drag Shape A or Shape B to inspect overlap tests, contact points, surface normals, and penetration depth"
      showGrid={showGrid}
      onToggleGrid={() => setShowGrid((g) => !g)}
      showDebug={showDebug}
      onToggleDebug={() => setShowDebug((d) => !d)}
      onResetParams={() => {
        setA({ x: 250, y: 165, w: 120, h: 86, r: 52 });
        setB({ x: 350, y: 195, w: 120, h: 86, r: 52 });
        setResolve(false);
      }}
      legend={[
        { label: 'Shape A', color: '#22d3ee' },
        { label: 'Shape B', color: '#8b5cf6' },
        { label: 'Contact / Normal', color: '#10b981' },
      ]}
      readouts={[
        { label: 'Colliding', value: contact.hit ? 'TRUE' : 'FALSE', color: contact.hit ? '#f43f5e' : '#10b981' },
        { label: 'Penetration Depth', value: `${contact.depth.toFixed(1)} px`, color: '#fbbf24' },
        { label: 'Normal', value: `(${contact.nx.toFixed(2)}, ${contact.ny.toFixed(2)})`, color: '#10b981' },
        { label: 'Contact Pt', value: contact.hit ? `(${Math.round(contact.px)}, ${Math.round(contact.py)})` : '—' },
      ]}
      controls={
        <>
          <div className="space-y-1.5">
            <div className="text-xs font-medium text-txt-secondary">Shape Pair</div>
            {(
              [
                ['aabb', 'AABB vs AABB'],
                ['circle', 'Circle vs Circle'],
                ['circle-rect', 'Circle vs AABB'],
              ] as [Mode, string][]
            ).map(([m, label]) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`w-full rounded-lg border px-3 py-2 text-left text-xs font-medium transition ${
                  mode === m
                    ? 'border-cyan-500/50 bg-cyan-500/15 text-cyan-300'
                    : 'border-border text-txt-secondary hover:border-border-strong'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <Toggle label="Enable Resolution" checked={resolve} onChange={setResolve} />
          <p className="text-[11px] leading-relaxed text-txt-muted">
            When resolution is enabled, Shape B is pushed out along the minimum translation vector (MTV = normal × depth).
          </p>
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
        className="block w-full cursor-grab active:cursor-grabbing touch-none"
      />
    </SimulationShell>
  );
}
