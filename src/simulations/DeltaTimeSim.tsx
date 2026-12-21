import React, { useEffect, useRef, useState } from 'react';
import { SimulationShell } from '../components/controls/SimulationShell';
import { Slider, Button } from '../components/ui/Primitives';
import { drawCanvasGrid } from '../utils/math';

export function DeltaTimeSim() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [simFps, setSimFps] = useState(30);
  const [targetSpeed, setTargetSpeed] = useState(180);
  const [showGrid, setShowGrid] = useState(true);
  const [clampDt, setClampDt] = useState(true);
  const [readout, setReadout] = useState({ fixedX: 40, dtX: 40, elapsed: 0, dt: 0.033 });

  const stateRef = useRef({
    noDtX: 40,
    withDtX: 40,
    noDtDir: 1,
    withDtDir: 1,
    elapsed: 0,
    spikeMs: 0,
    accum: 0,
  });

  const restart = () => {
    stateRef.current = {
      noDtX: 40,
      withDtX: 40,
      noDtDir: 1,
      withDtDir: 1,
      elapsed: 0,
      spikeMs: 0,
      accum: 0,
    };
    setReadout({ fixedX: 40, dtX: 40, elapsed: 0, dt: 1 / simFps });
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 720;
    const H = 310;
    let rafId = 0;
    let last = performance.now();

    const loop = (now: number) => {
      const realDt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const s = stateRef.current;

      if (isPlaying) {
        const frameInterval = 1 / simFps;
        s.accum += realDt;

        if (s.accum >= frameInterval) {
          let dt = s.accum + s.spikeMs / 1000;
          s.spikeMs = 0;
          s.accum = 0;

          if (clampDt) dt = Math.min(dt, 0.05);
          s.elapsed += dt;

          // Frame-dependent: moves constant pixels per frame (calibrated for 60fps)
          const perFramePx = targetSpeed / 60;
          s.noDtX += perFramePx * s.noDtDir;
          if (s.noDtX > W - 55) { s.noDtX = W - 55; s.noDtDir = -1; }
          if (s.noDtX < 40) { s.noDtX = 40; s.noDtDir = 1; }

          // Delta-time independent: moves pixels/second * dt
          s.withDtX += targetSpeed * dt * s.withDtDir;
          if (s.withDtX > W - 55) { s.withDtX = W - 55; s.withDtDir = -1; }
          if (s.withDtX < 40) { s.withDtX = 40; s.withDtDir = 1; }

          setReadout({
            fixedX: Math.round(s.noDtX),
            dtX: Math.round(s.withDtX),
            elapsed: +s.elapsed.toFixed(1),
            dt: +dt.toFixed(3),
          });
        }
      }

      // Draw
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#070b14';
      ctx.fillRect(0, 0, W, H);
      if (showGrid) drawCanvasGrid(ctx, W, H, 36);

      // Start & End markers
      ctx.strokeStyle = 'rgba(148,163,184,0.22)';
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(40, 42); ctx.lineTo(40, H - 30);
      ctx.moveTo(W - 55, 42); ctx.lineTo(W - 55, H - 30);
      ctx.stroke();
      ctx.setLineDash([]);

      // Lane 1: WITHOUT delta time
      const y1 = 105;
      ctx.fillStyle = 'rgba(244,63,94,0.08)';
      ctx.fillRect(30, y1 - 36, W - 60, 72);
      ctx.strokeStyle = 'rgba(244,63,94,0.25)';
      ctx.strokeRect(30, y1 - 36, W - 60, 72);

      ctx.fillStyle = '#fda4af';
      ctx.font = '600 12px Inter, sans-serif';
      ctx.fillText(`WITHOUT Delta Time  (x += ${(targetSpeed / 60).toFixed(1)} px / frame)`, 44, y1 - 16);

      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.roundRect(s.noDtX - 14, y1 - 4, 28, 28, 7);
      ctx.fill();

      // Lane 2: WITH delta time
      const y2 = 225;
      ctx.fillStyle = 'rgba(16,185,129,0.08)';
      ctx.fillRect(30, y2 - 36, W - 60, 72);
      ctx.strokeStyle = 'rgba(16,185,129,0.25)';
      ctx.strokeRect(30, y2 - 36, W - 60, 72);

      ctx.fillStyle = '#6ee7b7';
      ctx.font = '600 12px Inter, sans-serif';
      ctx.fillText(`WITH Delta Time  (x += ${targetSpeed} px/s × dt)`, 44, y2 - 16);

      ctx.fillStyle = '#10b981';
      ctx.beginPath();
      ctx.roundRect(s.withDtX - 14, y2 - 4, 28, 28, 7);
      ctx.fill();

      ctx.fillStyle = '#94a3b8';
      ctx.font = '11px JetBrains Mono, monospace';
      ctx.fillText(`Simulated FPS: ${simFps}  |  Raw dt: ${(1000 / simFps).toFixed(1)} ms  |  dt clamp: ${clampDt ? 'ON (50ms max)' : 'OFF'}`, 34, 26);

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, simFps, targetSpeed, showGrid, clampDt]);

  return (
    <SimulationShell
      title="Delta Time Race"
      subtitle="Drop the FPS slider and watch frame-dependent movement slow down while delta-time movement stays accurate"
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onRestart={restart}
      showGrid={showGrid}
      onToggleGrid={() => setShowGrid((g) => !g)}
      onResetParams={() => {
        setSimFps(30);
        setTargetSpeed(180);
        setClampDt(true);
      }}
      legend={[
        { label: 'No Delta Time', color: '#f43f5e' },
        { label: 'With Delta Time', color: '#10b981' },
      ]}
      readouts={[
        { label: 'Simulated FPS', value: simFps, color: simFps < 30 ? '#f43f5e' : '#22d3ee' },
        { label: 'Last dt', value: `${(readout.dt * 1000).toFixed(1)} ms` },
        { label: 'No-dt X', value: `${readout.fixedX} px`, color: '#f43f5e' },
        { label: 'With-dt X', value: `${readout.dtX} px`, color: '#10b981' },
        { label: 'Elapsed', value: `${readout.elapsed} s` },
      ]}
      controls={
        <>
          <Slider label="Simulated FPS" value={simFps} min={10} max={120} step={5} onChange={setSimFps} />
          <Slider label="Speed (px/sec)" value={targetSpeed} min={60} max={360} step={20} onChange={setTargetSpeed} />
          <div className="space-y-2">
            <Button
              size="sm"
              className="w-full"
              onClick={() => {
                stateRef.current.spikeMs = 240;
              }}
            >
              Inject 240ms Lag Spike
            </Button>
            <Button
              size="sm"
              variant={clampDt ? 'primary' : 'secondary'}
              className="w-full"
              onClick={() => setClampDt((c) => !c)}
            >
              dt Clamping (50ms): {clampDt ? 'ON' : 'OFF'}
            </Button>
          </div>
          <p className="text-[11px] leading-relaxed text-txt-muted">
            Try turning dt clamping OFF and clicking &quot;Inject 240ms Lag Spike&quot; to see how the green block teleports across the lane!
          </p>
        </>
      }
    >
      <canvas ref={canvasRef} width={720} height={310} className="block w-full" />
    </SimulationShell>
  );
}
