import React, { useEffect, useRef, useState } from 'react';
import { SimulationShell } from '../components/controls/SimulationShell';
import { Toggle } from '../components/ui/Primitives';
import { drawArrow, vecDot, vecLen, vecNorm } from '../utils/math';

export function VectorsSim() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [vecA, setVecA] = useState({ x: 3.5, y: 2 });
  const [vecB, setVecB] = useState({ x: 2, y: -1.5 });
  const [showAdd, setShowAdd] = useState(true);
  const [showSub, setShowSub] = useState(false);
  const [showNorm, setShowNorm] = useState(false);
  const [showProj, setShowProj] = useState(true);
  const [showGrid, setShowGrid] = useState(true);
  const draggingRef = useRef<'A' | 'B' | null>(null);

  const W = 680;
  const H = 380;
  const OX = W / 2;
  const OY = H / 2;
  const SCALE = 42;

  const toScreen = (x: number, y: number) => ({ x: OX + x * SCALE, y: OY - y * SCALE });
  const toWorld = (sx: number, sy: number) => ({
    x: Math.round(((sx - OX) / SCALE) * 4) / 4,
    y: Math.round(((OY - sy) / SCALE) * 4) / 4,
  });

  const magA = vecLen(vecA);
  const magB = vecLen(vecB);
  const dot = vecDot(vecA, vecB);
  const angleDeg =
    magA > 0 && magB > 0
      ? (Math.acos(Math.max(-1, Math.min(1, dot / (magA * magB)))) * 180) / Math.PI
      : 0;
  const normA = vecNorm(vecA);
  const projScalar = magB > 0 ? dot / (magB * magB) : 0;
  const proj = { x: vecB.x * projScalar, y: vecB.y * projScalar };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, W, H);

    // Grid
    if (showGrid) {
      ctx.strokeStyle = 'rgba(148,163,184,0.09)';
      ctx.lineWidth = 1;
      for (let gx = -8; gx <= 8; gx++) {
        const sx = OX + gx * SCALE;
        ctx.beginPath();
        ctx.moveTo(sx, 0);
        ctx.lineTo(sx, H);
        ctx.stroke();
      }
      for (let gy = -5; gy <= 5; gy++) {
        const sy = OY + gy * SCALE;
        ctx.beginPath();
        ctx.moveTo(0, sy);
        ctx.lineTo(W, sy);
        ctx.stroke();
      }
    }

    // Axes
    ctx.strokeStyle = 'rgba(148,163,184,0.38)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, OY);
    ctx.lineTo(W, OY);
    ctx.moveTo(OX, 0);
    ctx.lineTo(OX, H);
    ctx.stroke();

    // Unit circle
    ctx.save();
    ctx.strokeStyle = 'rgba(139,92,246,0.22)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(OX, OY, SCALE, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    const sA = toScreen(vecA.x, vecA.y);
    const sB = toScreen(vecB.x, vecB.y);
    const sSum = toScreen(vecA.x + vecB.x, vecA.y + vecB.y);
    const sProj = toScreen(proj.x, proj.y);

    // Angle arc
    if (magA > 0.2 && magB > 0.2) {
      const angA = Math.atan2(-vecA.y, vecA.x);
      const angB = Math.atan2(-vecB.y, vecB.x);
      let diff = angB - angA;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      ctx.beginPath();
      ctx.arc(OX, OY, 34, angA, angA + diff, diff < 0);
      ctx.strokeStyle = 'rgba(251,191,36,0.75)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Projection of A onto B
    if (showProj && magB > 0.2) {
      ctx.save();
      ctx.strokeStyle = 'rgba(251,191,36,0.45)';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(sA.x, sA.y);
      ctx.lineTo(sProj.x, sProj.y);
      ctx.stroke();
      ctx.restore();
      drawArrow(ctx, OX, OY, sProj.x, sProj.y, '#fbbf24', 2.5, 9);
      ctx.fillStyle = '#fde68a';
      ctx.font = '11px JetBrains Mono, monospace';
      ctx.fillText('proj_B(A)', sProj.x + 8, sProj.y + 14);
    }

    // Addition A + B
    if (showAdd) {
      ctx.save();
      ctx.strokeStyle = 'rgba(16,185,129,0.35)';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(sA.x, sA.y);
      ctx.lineTo(sSum.x, sSum.y);
      ctx.moveTo(sB.x, sB.y);
      ctx.lineTo(sSum.x, sSum.y);
      ctx.stroke();
      ctx.restore();
      drawArrow(ctx, OX, OY, sSum.x, sSum.y, '#10b981', 2.4, 9);
      ctx.fillStyle = '#6ee7b7';
      ctx.font = '600 11px JetBrains Mono, monospace';
      ctx.fillText(`A + B (${(vecA.x + vecB.x).toFixed(1)}, ${(vecA.y + vecB.y).toFixed(1)})`, sSum.x + 8, sSum.y - 6);
    }

    // Subtraction A - B
    if (showSub) {
      drawArrow(ctx, sB.x, sB.y, sA.x, sA.y, '#f43f5e', 2.2, 9);
      const midX = (sA.x + sB.x) / 2;
      const midY = (sA.y + sB.y) / 2;
      ctx.fillStyle = '#fda4af';
      ctx.font = '600 11px JetBrains Mono, monospace';
      ctx.fillText('A - B', midX + 6, midY - 6);
    }

    // Normalized A
    if (showNorm && magA > 0.05) {
      const sN = toScreen(normA.x, normA.y);
      drawArrow(ctx, OX, OY, sN.x, sN.y, '#e879f9', 2.6, 8);
      ctx.fillStyle = '#f0abfc';
      ctx.font = '11px JetBrains Mono, monospace';
      ctx.fillText('Â (len=1)', sN.x + 6, sN.y - 6);
    }

    // Vector A & B
    drawArrow(ctx, OX, OY, sA.x, sA.y, '#22d3ee', 3, 11);
    drawArrow(ctx, OX, OY, sB.x, sB.y, '#8b5cf6', 3, 11);

    // Draggable handles
    const drawHandle = (pt: { x: number; y: number }, color: string, label: string) => {
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 9, 0, Math.PI * 2);
      ctx.fillStyle = `${color}33`;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.font = '700 12px JetBrains Mono, monospace';
      ctx.fillText(label, pt.x + 12, pt.y - 8);
    };

    drawHandle(sA, '#22d3ee', `A (${vecA.x.toFixed(1)}, ${vecA.y.toFixed(1)})`);
    drawHandle(sB, '#8b5cf6', `B (${vecB.x.toFixed(1)}, ${vecB.y.toFixed(1)})`);
  }, [vecA, vecB, showAdd, showSub, showNorm, showProj, showGrid]);

  const getPointerWorld = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / rect.width) * W;
    const sy = ((e.clientY - rect.top) / rect.height) * H;
    return { sx, sy };
  };

  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { sx, sy } = getPointerWorld(e);
    const sA = toScreen(vecA.x, vecA.y);
    const sB = toScreen(vecB.x, vecB.y);
    const dA = Math.hypot(sx - sA.x, sy - sA.y);
    const dB = Math.hypot(sx - sB.x, sy - sB.y);
    if (dA < 22 && dA <= dB) draggingRef.current = 'A';
    else if (dB < 22) draggingRef.current = 'B';
    if (draggingRef.current) e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!draggingRef.current) return;
    const { sx, sy } = getPointerWorld(e);
    const w = toWorld(sx, sy);
    const clamped = {
      x: Math.max(-7.5, Math.min(7.5, w.x)),
      y: Math.max(-4, Math.min(4, w.y)),
    };
    if (draggingRef.current === 'A') setVecA(clamped);
    else setVecB(clamped);
  };

  const onUp = () => {
    draggingRef.current = null;
  };

  return (
    <SimulationShell
      title="Interactive Vector Plane"
      subtitle="Drag the tips of vectors A (cyan) and B (purple) directly on the coordinate grid"
      showGrid={showGrid}
      onToggleGrid={() => setShowGrid((g) => !g)}
      onResetParams={() => {
        setVecA({ x: 3.5, y: 2 });
        setVecB({ x: 2, y: -1.5 });
      }}
      legend={[
        { label: 'Vector A', color: '#22d3ee' },
        { label: 'Vector B', color: '#8b5cf6' },
        { label: 'A + B', color: '#10b981' },
        { label: 'Projection', color: '#fbbf24' },
      ]}
      readouts={[
        { label: '|A| Magnitude', value: magA.toFixed(2), color: '#22d3ee' },
        { label: '|B| Magnitude', value: magB.toFixed(2), color: '#8b5cf6' },
        { label: 'Dot Product (A·B)', value: dot.toFixed(2), color: dot > 0 ? '#10b981' : dot < 0 ? '#f43f5e' : '#fbbf24' },
        { label: 'Angle θ', value: `${angleDeg.toFixed(1)}°`, color: '#fbbf24' },
        { label: 'Â Normalized', value: `(${normA.x.toFixed(2)}, ${normA.y.toFixed(2)})` },
      ]}
      controls={
        <>
          <Toggle label="Show Addition (A + B)" checked={showAdd} onChange={setShowAdd} />
          <Toggle label="Show Subtraction (A - B)" checked={showSub} onChange={setShowSub} />
          <Toggle label="Show Normalized (Â)" checked={showNorm} onChange={setShowNorm} />
          <Toggle label="Show Projection" checked={showProj} onChange={setShowProj} />
          <div className="rounded-xl border border-border bg-bg-tertiary/60 p-3 text-xs leading-relaxed text-txt-secondary">
            <span className="font-semibold text-txt-primary">Facing check: </span>
            {dot > 0.1
              ? 'Vectors point in a similar direction (acute angle).'
              : dot < -0.1
              ? 'Vectors point in opposite directions (obtuse angle).'
              : 'Vectors are perpendicular (90°)!'}
          </div>
        </>
      }
    >
      <canvas
        ref={canvasRef}
        width={W}
        height={H}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        className="block w-full cursor-grab active:cursor-grabbing touch-none"
      />
    </SimulationShell>
  );
}
