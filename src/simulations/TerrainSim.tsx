import React, { useEffect, useRef, useState } from 'react';
import { SimulationShell } from '../components/controls/SimulationShell';
import { Slider, Button } from '../components/ui/Primitives';
import { PerlinNoise2D } from '../utils/math';

function biomeColor(h: number): [number, number, number] {
  if (h < 0.34) return [15, 52, 110];     // deep water
  if (h < 0.43) return [30, 102, 178];    // shallow water
  if (h < 0.49) return [214, 195, 134];   // sand
  if (h < 0.65) return [42, 138, 86];     // grass
  if (h < 0.78) return [72, 92, 98];      // rock
  return [235, 242, 248];                 // snow
}

export function TerrainSim() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [seed, setSeed] = useState(42);
  const [frequency, setFrequency] = useState(0.024);
  const [amplitude, setAmplitude] = useState(1.0);
  const [octaves, setOctaves] = useState(4);
  const [persistence, setPersistence] = useState(0.5);
  const [lacunarity, setLacunarity] = useState(2.0);
  const [grayscale, setGrayscale] = useState(false);

  const W = 680;
  const H = 350;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const perlin = new PerlinNoise2D(seed);
    const mapW = 240;
    const mapH = 140;
    const off = document.createElement('canvas');
    off.width = mapW;
    off.height = mapH;
    const octx = off.getContext('2d')!;
    const img = octx.createImageData(mapW, mapH);

    for (let y = 0; y < mapH; y++) {
      for (let x = 0; x < mapW; x++) {
        let val = perlin.fbm(x, y, octaves, persistence, lacunarity, frequency);
        val = Math.max(0, Math.min(1, (val - 0.5) * amplitude + 0.5));
        const idx = (y * mapW + x) * 4;
        if (grayscale) {
          const c = Math.round(val * 255);
          img.data[idx] = c;
          img.data[idx + 1] = c;
          img.data[idx + 2] = c;
        } else {
          const [r, g, b] = biomeColor(val);
          img.data[idx] = r;
          img.data[idx + 1] = g;
          img.data[idx + 2] = b;
        }
        img.data[idx + 3] = 255;
      }
    }
    octx.putImageData(img, 0, 0);

    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, W, H);

    // Draw top-down terrain map
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(off, 16, 16, W - 32, 215);
    ctx.strokeStyle = 'rgba(148,163,184,0.35)';
    ctx.lineWidth = 1;
    ctx.strokeRect(16, 16, W - 32, 215);

    // Slice indicator line
    const sliceY = 16 + 215 / 2;
    ctx.save();
    ctx.strokeStyle = 'rgba(34,211,238,0.8)';
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(16, sliceY);
    ctx.lineTo(W - 16, sliceY);
    ctx.stroke();
    ctx.restore();

    // Draw 1D cross-section elevation profile at bottom
    const py0 = 248;
    const ph = 86;
    ctx.fillStyle = '#0c1220';
    ctx.fillRect(16, py0, W - 32, ph);
    ctx.strokeStyle = 'rgba(148,163,184,0.22)';
    ctx.strokeRect(16, py0, W - 32, ph);

    ctx.beginPath();
    ctx.moveTo(16, py0 + ph);
    for (let x = 0; x < mapW; x++) {
      let val = perlin.fbm(x, Math.floor(mapH / 2), octaves, persistence, lacunarity, frequency);
      val = Math.max(0, Math.min(1, (val - 0.5) * amplitude + 0.5));
      const sx = 16 + (x / (mapW - 1)) * (W - 32);
      const sy = py0 + ph - val * (ph - 10) - 4;
      ctx.lineTo(sx, sy);
    }
    ctx.lineTo(W - 16, py0 + ph);
    ctx.closePath();
    ctx.fillStyle = 'rgba(34,211,238,0.18)';
    ctx.fill();

    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x < mapW; x++) {
      let val = perlin.fbm(x, Math.floor(mapH / 2), octaves, persistence, lacunarity, frequency);
      val = Math.max(0, Math.min(1, (val - 0.5) * amplitude + 0.5));
      const sx = 16 + (x / (mapW - 1)) * (W - 32);
      const sy = py0 + ph - val * (ph - 10) - 4;
      if (x === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px JetBrains Mono, monospace';
    ctx.fillText('CROSS-SECTION ELEVATION PROFILE (along dashed line)', 26, py0 + 14);
  }, [seed, frequency, amplitude, octaves, persistence, lacunarity, grayscale]);

  return (
    <SimulationShell
      title="Procedural Perlin Terrain Generator (fBm)"
      subtitle="Stack octaves of seeded Perlin noise to turn random numbers into natural heightmaps and biomes"
      onResetParams={() => {
        setSeed(42);
        setFrequency(0.024);
        setAmplitude(1.0);
        setOctaves(4);
        setPersistence(0.5);
        setLacunarity(2.0);
      }}
      legend={[
        { label: 'Water', color: '#1e66b2' },
        { label: 'Sand', color: '#d6c386' },
        { label: 'Grass', color: '#2a8a56' },
        { label: 'Rock', color: '#485c62' },
        { label: 'Snow', color: '#ebf2f8' },
      ]}
      readouts={[
        { label: 'Seed', value: seed, color: '#22d3ee' },
        { label: 'Octaves', value: octaves, color: '#8b5cf6' },
        { label: 'Frequency', value: frequency.toFixed(3) },
        { label: 'Persistence', value: persistence.toFixed(2) },
        { label: 'Lacunarity', value: lacunarity.toFixed(1) },
      ]}
      controls={
        <>
          <div className="flex gap-2">
            <Button size="sm" variant="primary" className="flex-1" onClick={() => setSeed(Math.floor(Math.random() * 9999))}>
              Random Seed
            </Button>
            <Button size="sm" onClick={() => setGrayscale((g) => !g)}>
              {grayscale ? 'Biomes' : 'Height'}
            </Button>
          </div>
          <Slider label="Seed" value={seed} min={1} max={999} step={1} onChange={setSeed} />
          <Slider label="Frequency" value={frequency} min={0.008} max={0.07} step={0.002} onChange={setFrequency} format={(v) => v.toFixed(3)} />
          <Slider label="Amplitude" value={amplitude} min={0.4} max={2.0} step={0.05} onChange={setAmplitude} format={(v) => v.toFixed(2)} />
          <Slider label="Octaves" value={octaves} min={1} max={7} step={1} onChange={setOctaves} />
          <Slider label="Persistence" value={persistence} min={0.2} max={0.85} step={0.05} onChange={setPersistence} format={(v) => v.toFixed(2)} />
          <Slider label="Lacunarity" value={lacunarity} min={1.2} max={3.5} step={0.1} onChange={setLacunarity} format={(v) => v.toFixed(1)} />
        </>
      }
    >
      <canvas ref={canvasRef} width={W} height={H} className="block w-full" />
    </SimulationShell>
  );
}
