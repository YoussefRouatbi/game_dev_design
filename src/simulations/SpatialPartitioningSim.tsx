import React, { useEffect, useRef, useState } from 'react';
import { SimulationShell } from '../components/controls/SimulationShell';
import { Slider } from '../components/ui/Primitives';

type Algo = 'brute' | 'grid' | 'quadtree';

interface Dot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
}

interface QNode {
  x: number;
  y: number;
  w: number;
  h: number;
  pts: Dot[];
  children?: QNode[];
}

function buildQuadtree(x: number, y: number, w: number, h: number, pts: Dot[], cap = 4, depth = 0): QNode {
  const node: QNode = { x, y, w, h, pts: [] };
  if (pts.length <= cap || depth >= 5) {
    node.pts = pts;
    return node;
  }
  const hw = w / 2;
  const hh = h / 2;
  const q1: Dot[] = [], q2: Dot[] = [], q3: Dot[] = [], q4: Dot[] = [];
  for (const p of pts) {
    if (p.x < x + hw && p.y < y + hh) q1.push(p);
    else if (p.x >= x + hw && p.y < y + hh) q2.push(p);
    else if (p.x < x + hw && p.y >= y + hh) q3.push(p);
    else q4.push(p);
  }
  node.children = [
    buildQuadtree(x, y, hw, hh, q1, cap, depth + 1),
    buildQuadtree(x + hw, y, hw, hh, q2, cap, depth + 1),
    buildQuadtree(x, y + hh, hw, hh, q3, cap, depth + 1),
    buildQuadtree(x + hw, y + hh, hw, hh, q4, cap, depth + 1),
  ];
  return node;
}

function countQuadChecks(node: QNode): number {
  if (!node.children) {
    const n = node.pts.length;
    return (n * (n - 1)) / 2;
  }
  return node.children.reduce((sum, ch) => sum + countQuadChecks(ch), 0);
}

function drawQuad(ctx: CanvasRenderingContext2D, node: QNode) {
  ctx.strokeStyle = 'rgba(139,92,246,0.5)';
  ctx.lineWidth = 1;
  ctx.strokeRect(node.x, node.y, node.w, node.h);
  if (node.children) node.children.forEach((c) => drawQuad(ctx, c));
}

export function SpatialPartitioningSim() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [algo, setAlgo] = useState<Algo>('quadtree');
  const [count, setCount] = useState(60);
  const [isPlaying, setIsPlaying] = useState(true);
  const [stats, setStats] = useState({ brute: 1770, grid: 180, quad: 140 });

  const W = 680;
  const H = 350;
  const dotsRef = useRef<Dot[]>([]);

  useEffect(() => {
    const arr: Dot[] = [];
    for (let i = 0; i < count; i++) {
      arr.push({
        x: 20 + Math.random() * (W - 40),
        y: 20 + Math.random() * (H - 40),
        vx: (Math.random() - 0.5) * 75,
        vy: (Math.random() - 0.5) * 75,
        r: 5,
      });
    }
    dotsRef.current = arr;
  }, [count]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let last = performance.now();
    let tick = 0;

    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.04);
      last = now;
      const dots = dotsRef.current;

      if (isPlaying) {
        for (const d of dots) {
          d.x += d.vx * dt;
          d.y += d.vy * dt;
          if (d.x < d.r || d.x > W - d.r) d.vx *= -1;
          if (d.y < d.r || d.y > H - d.r) d.vy *= -1;
        }
      }

      // Compute check counts
      const bruteChecks = (dots.length * (dots.length - 1)) / 2;
      const cell = 68;
      const buckets: Record<string, number> = {};
      for (const d of dots) {
        const key = `${Math.floor(d.x / cell)},${Math.floor(d.y / cell)}`;
        buckets[key] = (buckets[key] ?? 0) + 1;
      }
      const gridChecks = Object.values(buckets).reduce((s, n) => s + (n * (n - 1)) / 2, 0);
      const qt = buildQuadtree(0, 0, W, H, dots);
      const quadChecks = countQuadChecks(qt);

      tick += dt;
      if (tick > 0.25) {
        tick = 0;
        setStats({ brute: bruteChecks, grid: gridChecks, quad: quadChecks });
      }

      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#070b14';
      ctx.fillRect(0, 0, W, H);

      if (algo === 'brute') {
        ctx.strokeStyle = 'rgba(244,63,94,0.12)';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        const limit = Math.min(dots.length, 45);
        for (let i = 0; i < limit; i++) {
          for (let j = i + 1; j < limit; j++) {
            ctx.moveTo(dots[i].x, dots[i].y);
            ctx.lineTo(dots[j].x, dots[j].y);
          }
        }
        ctx.stroke();
      } else if (algo === 'grid') {
        ctx.strokeStyle = 'rgba(34,211,238,0.28)';
        ctx.lineWidth = 1;
        for (let gx = 0; gx <= W; gx += cell) {
          ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
        }
        for (let gy = 0; gy <= H; gy += cell) {
          ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
        }
      } else {
        drawQuad(ctx, qt);
      }

      for (const d of dots) {
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = algo === 'brute' ? '#f43f5e' : algo === 'grid' ? '#22d3ee' : '#a78bfa';
        ctx.fill();
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [algo, isPlaying, count]);

  return (
    <SimulationShell
      title="Spatial Partitioning Check Comparison"
      subtitle="Increase the object count and compare pairwise collision checks between Brute Force, Uniform Grid, and Quadtree"
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      readouts={[
        { label: 'Objects (N)', value: count },
        { label: 'Brute Force O(n²)', value: stats.brute.toLocaleString(), color: '#f43f5e' },
        { label: 'Uniform Grid', value: stats.grid.toLocaleString(), color: '#22d3ee' },
        { label: 'Quadtree', value: stats.quad.toLocaleString(), color: '#a78bfa' },
        {
          label: 'Reduction',
          value: stats.brute > 0 ? `${Math.round((1 - (algo === 'grid' ? stats.grid : algo === 'quadtree' ? stats.quad : stats.brute) / stats.brute) * 100)}%` : '0%',
          color: '#10b981',
        },
      ]}
      controls={
        <>
          <Slider label="Object Count" value={count} min={15} max={160} step={5} onChange={setCount} />
          <div className="space-y-1.5">
            {(
              [
                ['brute', 'Brute Force (All Pairs)'],
                ['grid', 'Uniform Spatial Grid'],
                ['quadtree', 'Dynamic Quadtree'],
              ] as [Algo, string][]
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setAlgo(k)}
                className={`w-full rounded-lg border px-3 py-2 text-left text-xs font-medium transition ${
                  algo === k
                    ? 'border-purple-500/50 bg-purple-500/15 text-purple-300'
                    : 'border-border text-txt-secondary hover:border-border-strong'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </>
      }
    >
      <canvas ref={canvasRef} width={W} height={H} className="block w-full" />
    </SimulationShell>
  );
}
