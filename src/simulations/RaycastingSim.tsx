import React, { useEffect, useRef, useState } from 'react';
import { SimulationShell } from '../components/controls/SimulationShell';
import { Slider, Button } from '../components/ui/Primitives';
import { clamp, drawArrow, drawCanvasGrid } from '../utils/math';

interface Segment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

const DEFAULT_SEGMENTS: Segment[] = [
  { x1: 280, y1: 60, x2: 330, y2: 185 },
  { x1: 420, y1: 95, x2: 560, y2: 145 },
  { x1: 440, y1: 260, x2: 580, y2: 205 },
  { x1: 210, y1: 270, x2: 365, y2: 300 },
  { x1: 520, y1: 285, x2: 610, y2: 340 },
];

export function RaycastingSim() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [origin, setOrigin] = useState({ x: 110, y: 185 });
  const [angleDeg, setAngleDeg] = useState(-10);
  const [rayLen, setRayLen] = useState(520);
  const [segments, setSegments] = useState<Segment[]>(DEFAULT_SEGMENTS);
  const [showGrid, setShowGrid] = useState(true);
  const draggingRef = useRef(false);

  const W = 680;
  const H = 370;

  const rad = (angleDeg * Math.PI) / 180;
  const dir = { x: Math.cos(rad), y: Math.sin(rad) };

  // Find closest ray-segment intersection
  let closest: { t: number; x: number; y: number; nx: number; ny: number } | null = null;
  for (const s of segments) {
    const x1 = s.x1, y1 = s.y1, x2 = s.x2, y2 = s.y2;
    const x3 = origin.x, y3 = origin.y, x4 = origin.x + dir.x * rayLen, y4 = origin.y + dir.y * rayLen;
    const denom = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
    if (Math.abs(denom) < 1e-6) continue;
    const tSeg = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / denom;
    const uRay = -((x1 - x2) * (y1 - y3) - (y1 - y2) * (x1 - x3)) / denom;
    if (tSeg >= 0 && tSeg <= 1 && uRay >= 0 && uRay <= 1) {
      const dist = uRay * rayLen;
      if (!closest || dist < closest.t) {
        const sx = x2 - x1;
        const sy = y2 - y1;
        const sl = Math.hypot(sx, sy) || 1;
        let nx = -sy / sl;
        let ny = sx / sl;
        if (nx * dir.x + ny * dir.y > 0) {
          nx = -nx;
          ny = -ny;
        }
        closest = {
          t: dist,
          x: x3 + uRay * (x4 - x3),
          y: y3 + uRay * (y4 - y3),
          nx,
          ny,
        };
      }
    }
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, W, H);
    if (showGrid) drawCanvasGrid(ctx, W, H, 32);

    // Draw obstacle segments
    for (const s of segments) {
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(s.x1, s.y1);
      ctx.lineTo(s.x2, s.y2);
      ctx.stroke();

      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(s.x1, s.y1);
      ctx.lineTo(s.x2, s.y2);
      ctx.stroke();
    }

    // Ray line
    const endX = closest ? closest.x : origin.x + dir.x * rayLen;
    const endY = closest ? closest.y : origin.y + dir.y * rayLen;

    // Ghost full-length ray behind hit
    if (closest) {
      ctx.save();
      ctx.strokeStyle = 'rgba(148,163,184,0.22)';
      ctx.setLineDash([5, 5]);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(closest.x, closest.y);
      ctx.lineTo(origin.x + dir.x * rayLen, origin.y + dir.y * rayLen);
      ctx.stroke();
      ctx.restore();
    }

    drawArrow(ctx, origin.x, origin.y, endX, endY, closest ? '#f59e0b' : '#22d3ee', 2.8, 10);

    // Hit point & normal
    if (closest) {
      ctx.beginPath();
      ctx.arc(closest.x, closest.y, 12, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(244,63,94,0.22)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(closest.x, closest.y, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = '#f43f5e';
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Surface normal
      drawArrow(
        ctx,
        closest.x,
        closest.y,
        closest.x + closest.nx * 54,
        closest.y + closest.ny * 54,
        '#10b981',
        2.5,
        9
      );
      ctx.fillStyle = '#6ee7b7';
      ctx.font = '600 11px JetBrains Mono, monospace';
      ctx.fillText(`normal (${closest.nx.toFixed(2)}, ${closest.ny.toFixed(2)})`, closest.x + closest.nx * 24 + 8, closest.y + closest.ny * 24 - 6);
    }

    // Origin handle
    ctx.beginPath();
    ctx.arc(origin.x, origin.y, 12, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(34,211,238,0.22)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(origin.x, origin.y, 6.5, 0, Math.PI * 2);
    ctx.fillStyle = '#22d3ee';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '11px JetBrains Mono, monospace';
    ctx.fillText('Drag origin dot', origin.x - 36, origin.y + 26);
  }, [origin, angleDeg, rayLen, segments, showGrid]);

  const toCanvas = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
  };

  return (
    <SimulationShell
      title="2D Raycasting & Intersection Scene"
      subtitle="Drag the ray origin, rotate the beam, or spawn random walls to test line-segment ray hits"
      showGrid={showGrid}
      onToggleGrid={() => setShowGrid((g) => !g)}
      onResetParams={() => {
        setOrigin({ x: 110, y: 185 });
        setAngleDeg(-10);
        setRayLen(520);
        setSegments(DEFAULT_SEGMENTS);
      }}
      legend={[
        { label: 'Ray Origin', color: '#22d3ee' },
        { label: 'Hit Point', color: '#f43f5e' },
        { label: 'Surface Normal', color: '#10b981' },
      ]}
      readouts={[
        { label: 'Status', value: closest ? 'HIT' : 'MISS', color: closest ? '#f43f5e' : '#94a3b8' },
        { label: 'Hit Distance', value: closest ? `${closest.t.toFixed(1)} px` : '—', color: '#f59e0b' },
        { label: 'Direction', value: `(${dir.x.toFixed(2)}, ${dir.y.toFixed(2)})`, color: '#22d3ee' },
        { label: 'Normal', value: closest ? `(${closest.nx.toFixed(2)}, ${closest.ny.toFixed(2)})` : '—', color: '#10b981' },
      ]}
      controls={
        <>
          <Slider label="Ray Angle" value={angleDeg} min={-180} max={180} step={1} unit="°" onChange={setAngleDeg} />
          <Slider label="Ray Length" value={rayLen} min={100} max={760} step={10} unit=" px" onChange={setRayLen} />
          <Button
            size="sm"
            className="w-full"
            onClick={() => {
              const cx = 200 + Math.random() * 380;
              const cy = 60 + Math.random() * 250;
              const a = Math.random() * Math.PI;
              const len = 55 + Math.random() * 75;
              setSegments((prev) => [
                ...prev,
                {
                  x1: clamp(cx - Math.cos(a) * len, 30, W - 30),
                  y1: clamp(cy - Math.sin(a) * len, 30, H - 30),
                  x2: clamp(cx + Math.cos(a) * len, 30, W - 30),
                  y2: clamp(cy + Math.sin(a) * len, 30, H - 30),
                },
              ]);
            }}
          >
            + Add Random Obstacle
          </Button>
          <Button size="sm" variant="secondary" className="w-full" onClick={() => setSegments(DEFAULT_SEGMENTS)}>
            Restore Default Walls
          </Button>
        </>
      }
    >
      <canvas
        ref={canvasRef}
        width={W}
        height={H}
        onPointerDown={(e) => {
          const pt = toCanvas(e);
          if (Math.hypot(pt.x - origin.x, pt.y - origin.y) < 28) {
            draggingRef.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
          } else {
            const ang = (Math.atan2(pt.y - origin.y, pt.x - origin.x) * 180) / Math.PI;
            setAngleDeg(Math.round(ang));
          }
        }}
        onPointerMove={(e) => {
          if (!draggingRef.current) return;
          const pt = toCanvas(e);
          setOrigin({ x: clamp(pt.x, 24, W - 24), y: clamp(pt.y, 24, H - 24) });
        }}
        onPointerUp={() => (draggingRef.current = false)}
        onPointerCancel={() => (draggingRef.current = false)}
        className="block w-full cursor-crosshair touch-none"
      />
    </SimulationShell>
  );
}
