import React, { useEffect, useRef, useState } from 'react';
import { SimulationShell } from '../components/controls/SimulationShell';
import { Slider } from '../components/ui/Primitives';
import { drawCanvasGrid, lerp } from '../utils/math';

type EasingMode = 'linear' | 'easeIn' | 'easeOut' | 'smoothstep' | 'bounce';

const EASINGS: Record<EasingMode, { label: string; fn: (t: number) => number; color: string }> = {
  linear: { label: 'Linear', fn: (t) => t, color: '#22d3ee' },
  easeIn: { label: 'Ease In (t²)', fn: (t) => t * t, color: '#8b5cf6' },
  easeOut: { label: 'Ease Out', fn: (t) => 1 - (1 - t) * (1 - t), color: '#10b981' },
  smoothstep: { label: 'Smoothstep', fn: (t) => t * t * (3 - 2 * t), color: '#3b82f6' },
  bounce: {
    label: 'Ease Out Back',
    fn: (t) => {
      const c1 = 1.70158;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    },
    color: '#f59e0b',
  },
};

export function LerpSim() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [t, setT] = useState(0.45);
  const [isPlaying, setIsPlaying] = useState(true);
  const [mode, setMode] = useState<EasingMode>('smoothstep');
  const [speed, setSpeed] = useState(1);
  const [showGrid, setShowGrid] = useState(true);
  const dirRef = useRef(1);

  useEffect(() => {
    if (!isPlaying) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      setT((prev) => {
        let next = prev + dirRef.current * dt * 0.55 * speed;
        if (next >= 1) {
          next = 1;
          dirRef.current = -1;
        } else if (next <= 0) {
          next = 0;
          dirRef.current = 1;
        }
        return next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying, speed]);

  const easedT = EASINGS[mode].fn(t);
  const A = { x: 80, y: 230 };
  const B = { x: 400, y: 95 };
  const Px = lerp(A.x, B.x, easedT);
  const Py = lerp(A.y, B.y, easedT);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 680;
    const H = 330;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, W, H);
    if (showGrid) drawCanvasGrid(ctx, W, H, 32);

    // Path between A and B
    ctx.strokeStyle = 'rgba(148,163,184,0.32)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(A.x, A.y);
    ctx.lineTo(B.x, B.y);
    ctx.stroke();

    // Linear progress segment
    ctx.strokeStyle = 'rgba(34,211,238,0.4)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(A.x, A.y);
    ctx.lineTo(lerp(A.x, B.x, t), lerp(A.y, B.y, t));
    ctx.stroke();

    // Linear ghost dot
    const lx = lerp(A.x, B.x, t);
    const ly = lerp(A.y, B.y, t);
    ctx.beginPath();
    ctx.arc(lx, ly, 7, 0, Math.PI * 2);
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Endpoints
    const drawPoint = (x: number, y: number, color: string, label: string) => {
      ctx.beginPath();
      ctx.arc(x, y, 8, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '600 12px JetBrains Mono, monospace';
      ctx.fillText(label, x - 10, y - 15);
    };
    drawPoint(A.x, A.y, '#64748b', 'A (t=0)');
    drawPoint(B.x, B.y, '#8b5cf6', 'B (t=1)');

    // Active eased point
    ctx.beginPath();
    ctx.arc(Px, Py, 15, 0, Math.PI * 2);
    ctx.fillStyle = `${EASINGS[mode].color}28`;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(Px, Py, 9, 0, Math.PI * 2);
    ctx.fillStyle = EASINGS[mode].color;
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Right side easing curve plot
    const gx = 460;
    const gy = 70;
    const gs = 180;
    ctx.fillStyle = 'rgba(15,23,42,0.85)';
    ctx.fillRect(gx, gy, gs, gs);
    ctx.strokeStyle = 'rgba(148,163,184,0.28)';
    ctx.lineWidth = 1;
    ctx.strokeRect(gx, gy, gs, gs);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 11px Inter, sans-serif';
    ctx.fillText(`${EASINGS[mode].label} Curve`, gx, gy - 12);

    // Diagonal linear reference
    ctx.save();
    ctx.strokeStyle = 'rgba(148,163,184,0.25)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(gx, gy + gs);
    ctx.lineTo(gx + gs, gy);
    ctx.stroke();
    ctx.restore();

    // Easing curve
    ctx.strokeStyle = EASINGS[mode].color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let i = 0; i <= 60; i++) {
      const u = i / 60;
      const v = EASINGS[mode].fn(u);
      const px = gx + u * gs;
      const py = gy + gs - v * gs;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Current marker on curve
    ctx.beginPath();
    ctx.arc(gx + t * gs, gy + gs - easedT * gs, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.strokeStyle = EASINGS[mode].color;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px JetBrains Mono, monospace';
    ctx.fillText('t = 0', gx, gy + gs + 16);
    ctx.fillText('t = 1', gx + gs - 30, gy + gs + 16);
  }, [t, mode, showGrid]);

  return (
    <SimulationShell
      title="Linear Interpolation & Easing"
      subtitle="Compare linear progress (hollow cyan ring) with eased interpolation along A → B"
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onRestart={() => {
        setT(0);
        dirRef.current = 1;
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      showGrid={showGrid}
      onToggleGrid={() => setShowGrid((g) => !g)}
      onResetParams={() => {
        setMode('smoothstep');
        setT(0.45);
        setSpeed(1);
      }}
      readouts={[
        { label: 'Input t', value: t.toFixed(3), color: '#22d3ee' },
        { label: 'Eased f(t)', value: easedT.toFixed(3), color: EASINGS[mode].color },
        { label: 'Point X', value: Px.toFixed(1) },
        { label: 'Point Y', value: Py.toFixed(1) },
        { label: 'Blend', value: `${Math.round((1 - easedT) * 100)}% A / ${Math.round(easedT * 100)}% B` },
      ]}
      controls={
        <>
          <Slider
            label="Parameter t"
            value={t}
            min={0}
            max={1}
            step={0.01}
            onChange={(val) => {
              setIsPlaying(false);
              setT(val);
            }}
            format={(v) => v.toFixed(2)}
          />
          <div className="space-y-1.5">
            <div className="text-xs font-medium text-txt-secondary">Easing Function</div>
            <div className="grid grid-cols-1 gap-1.5">
              {(Object.keys(EASINGS) as EasingMode[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setMode(k)}
                  className="flex items-center justify-between rounded-lg border px-3 py-2 text-xs transition"
                  style={{
                    borderColor: mode === k ? EASINGS[k].color : 'var(--border-subtle)',
                    backgroundColor: mode === k ? `${EASINGS[k].color}1a` : 'transparent',
                    color: mode === k ? '#f8fafc' : 'var(--text-secondary)',
                  }}
                >
                  <span>{EASINGS[k].label}</span>
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: EASINGS[k].color }} />
                </button>
              ))}
            </div>
          </div>
        </>
      }
    >
      <canvas ref={canvasRef} width={680} height={330} className="block w-full" />
    </SimulationShell>
  );
}
