import React, { useEffect, useRef, useState } from 'react';
import { SimulationShell } from '../components/controls/SimulationShell';
import { Slider, Button } from '../components/ui/Primitives';

type Preset = 'fire' | 'smoke' | 'rain' | 'snow' | 'explosion';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

const PRESETS: Record<
  Preset,
  { label: string; rate: number; life: number; gravity: number; speed: number; spread: number; size: number; color: string; y: number }
> = {
  fire: { label: 'Fire', rate: 85, life: 1.0, gravity: -160, speed: 120, spread: 45, size: 12, color: '#f97316', y: 295 },
  smoke: { label: 'Smoke', rate: 35, life: 2.2, gravity: -55, speed: 65, spread: 50, size: 18, color: '#94a3b8', y: 300 },
  rain: { label: 'Rain', rate: 110, life: 1.3, gravity: 520, speed: 240, spread: 12, size: 3.5, color: '#38bdf8', y: 12 },
  snow: { label: 'Snow', rate: 45, life: 3.2, gravity: 45, speed: 45, spread: 70, size: 5, color: '#e2e8f0', y: 14 },
  explosion: { label: 'Explosion', rate: 65, life: 1.1, gravity: 240, speed: 240, spread: 360, size: 8, color: '#fbbf24', y: 185 },
};

export function ParticlesSim() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [preset, setPreset] = useState<Preset>('fire');
  const [isPlaying, setIsPlaying] = useState(true);
  const [rate, setRate] = useState(PRESETS.fire.rate);
  const [life, setLife] = useState(PRESETS.fire.life);
  const [gravity, setGravity] = useState(PRESETS.fire.gravity);
  const [emitSpeed, setEmitSpeed] = useState(PRESETS.fire.speed);
  const [spread, setSpread] = useState(PRESETS.fire.spread);
  const [size, setSize] = useState(PRESETS.fire.size);
  const [activeCount, setActiveCount] = useState(0);

  const particlesRef = useRef<Particle[]>([]);
  const spawnAccumRef = useRef(0);
  const W = 680;
  const H = 360;

  const applyPreset = (p: Preset) => {
    const cfg = PRESETS[p];
    setPreset(p);
    setRate(cfg.rate);
    setLife(cfg.life);
    setGravity(cfg.gravity);
    setEmitSpeed(cfg.speed);
    setSpread(cfg.spread);
    setSize(cfg.size);
    particlesRef.current = [];
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let last = performance.now();
    let countTick = 0;

    const spawnOne = () => {
      const spreadRad = (spread * Math.PI) / 180;
      const baseAngle = preset === 'rain' || preset === 'snow' ? Math.PI / 2 : -Math.PI / 2;
      const ang = preset === 'explosion' ? Math.random() * Math.PI * 2 : baseAngle + (Math.random() - 0.5) * spreadRad;
      const spd = emitSpeed * (0.55 + Math.random() * 0.7);
      const sx = preset === 'rain' || preset === 'snow' ? Math.random() * W : W / 2 + (Math.random() - 0.5) * 18;
      const sy = PRESETS[preset].y;
      particlesRef.current.push({
        x: sx,
        y: sy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: life * (0.7 + Math.random() * 0.5),
        maxLife: life,
        size: size * (0.65 + Math.random() * 0.7),
        color: PRESETS[preset].color,
      });
    };

    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.04);
      last = now;
      const list = particlesRef.current;

      if (isPlaying) {
        if (preset === 'explosion' && list.length < 5) {
          for (let i = 0; i < 65; i++) spawnOne();
        } else {
          spawnAccumRef.current += rate * dt;
          while (spawnAccumRef.current >= 1 && list.length < 480) {
            spawnAccumRef.current -= 1;
            spawnOne();
          }
        }

        for (let i = list.length - 1; i >= 0; i--) {
          const p = list[i];
          p.vy += gravity * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.life -= dt;
          if (p.life <= 0) list.splice(i, 1);
        }
      }

      countTick += dt;
      if (countTick > 0.15) {
        countTick = 0;
        setActiveCount(list.length);
      }

      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#060912';
      ctx.fillRect(0, 0, W, H);

      if (preset === 'fire' || preset === 'explosion') {
        ctx.globalCompositeOperation = 'lighter';
      }

      for (const p of list) {
        const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
        ctx.save();
        ctx.globalAlpha = alpha * (preset === 'smoke' ? 0.35 : 0.9);
        if (preset === 'fire') {
          ctx.fillStyle = alpha > 0.65 ? '#fef08a' : alpha > 0.35 ? '#f97316' : '#dc2626';
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (0.4 + alpha * 0.8), 0, Math.PI * 2);
          ctx.fill();
        } else if (preset === 'rain') {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - p.vx * 0.04, p.y - p.vy * 0.04);
          ctx.stroke();
        } else {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (preset === 'smoke' ? 1.8 - alpha : alpha), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      ctx.globalCompositeOperation = 'source-over';

      // Emitter crosshair
      if (preset !== 'rain' && preset !== 'snow') {
        ctx.strokeStyle = 'rgba(34,211,238,0.4)';
        ctx.beginPath();
        ctx.arc(W / 2, PRESETS[preset].y, 6, 0, Math.PI * 2);
        ctx.stroke();
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [preset, isPlaying, rate, life, gravity, emitSpeed, spread, size]);

  return (
    <SimulationShell
      title="Particle System Emitter"
      subtitle="Switch presets or tune emission rate, gravity, velocity, and spread in real time"
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onRestart={() => (particlesRef.current = [])}
      onResetParams={() => applyPreset('fire')}
      readouts={[
        { label: 'Active Particles', value: activeCount, color: '#22d3ee' },
        { label: 'Preset', value: PRESETS[preset].label, color: PRESETS[preset].color },
        { label: 'Emission Rate', value: `${rate}/sec` },
        { label: 'Gravity', value: `${gravity} px/s²` },
      ]}
      controls={
        <>
          <div className="grid grid-cols-2 gap-1.5">
            {(Object.keys(PRESETS) as Preset[]).map((p) => (
              <Button
                key={p}
                size="sm"
                variant={preset === p ? 'primary' : 'secondary'}
                onClick={() => applyPreset(p)}
                className="text-xs"
              >
                {PRESETS[p].label}
              </Button>
            ))}
          </div>
          <Slider label="Emission Rate" value={rate} min={5} max={180} step={5} unit="/s" onChange={setRate} />
          <Slider label="Lifetime" value={life} min={0.3} max={4} step={0.1} unit=" s" onChange={setLife} format={(v) => v.toFixed(1)} />
          <Slider label="Gravity" value={gravity} min={-400} max={600} step={20} unit=" px/s²" onChange={setGravity} />
          <Slider label="Velocity" value={emitSpeed} min={20} max={350} step={10} unit=" px/s" onChange={setEmitSpeed} />
          <Slider label="Spread" value={spread} min={5} max={360} step={5} unit="°" onChange={setSpread} />
          <Slider label="Size" value={size} min={2} max={24} step={1} unit=" px" onChange={setSize} />
        </>
      }
    >
      <canvas ref={canvasRef} width={W} height={H} className="block w-full" />
    </SimulationShell>
  );
}
