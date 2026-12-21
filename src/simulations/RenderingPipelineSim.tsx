import React, { useEffect, useState } from 'react';
import { SimulationShell } from '../components/controls/SimulationShell';
import { Slider } from '../components/ui/Primitives';

const STAGES = [
  {
    id: 0,
    name: '3D Model',
    color: '#94a3b8',
    desc: 'Raw triangle vertices live in local object space with positions (x, y, z) and RGB vertex colors.',
  },
  {
    id: 1,
    name: 'Vertex Shader',
    color: '#22d3ee',
    desc: 'Multiply each vertex by Model-View-Projection (MVP) matrices to transform it into clip space.',
  },
  {
    id: 2,
    name: 'Clipping',
    color: '#8b5cf6',
    desc: 'Discard or slice triangles outside the camera frustum so off-screen geometry is never rasterized.',
  },
  {
    id: 3,
    name: 'Rasterization',
    color: '#3b82f6',
    desc: 'Convert triangle edges into discrete pixel fragments by testing which pixel centers lie inside.',
  },
  {
    id: 4,
    name: 'Fragment Shader',
    color: '#f59e0b',
    desc: 'Interpolate vertex colors (barycentric weights) and compute lighting for each covered fragment.',
  },
  {
    id: 5,
    name: 'Depth Test',
    color: '#f43f5e',
    desc: 'Compare fragment Z-depth against the Z-buffer to keep only the closest visible surface.',
  },
  {
    id: 6,
    name: 'Final Image',
    color: '#10b981',
    desc: 'Write surviving shaded pixels into the framebuffer and swap buffers to show the frame.',
  },
];

const GRID = 14;

export function RenderingPipelineSim() {
  const [stage, setStage] = useState(3);
  const [isPlaying, setIsPlaying] = useState(true);
  const [rotY, setRotY] = useState(18);
  const [speed, setSpeed] = useState(1);

  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      setStage((s) => (s + 1) % STAGES.length);
    }, Math.max(900, 1900 / speed));
    return () => window.clearInterval(id);
  }, [isPlaying, speed]);

  // Project 3 vertices with slight Y rotation
  const rad = (rotY * Math.PI) / 180;
  const project = (x: number, y: number, z: number) => {
    const rx = x * Math.cos(rad) - z * Math.sin(rad);
    const rz = x * Math.sin(rad) + z * Math.cos(rad);
    const scale = 2.4 / (3.2 + rz);
    return { x: 0.5 + rx * scale * 0.6, y: 0.52 - y * scale * 0.6 };
  };

  const v0 = project(0, 0.85, 0);
  const v1 = project(-0.85, -0.65, 0.2);
  const v2 = project(0.85, -0.55, -0.2);

  const edge = (ax: number, ay: number, bx: number, by: number, px: number, py: number) =>
    (px - ax) * (by - ay) - (py - ay) * (bx - ax);

  const area = edge(v0.x, v0.y, v1.x, v1.y, v2.x, v2.y);

  const pixels: { gx: number; gy: number; r: number; g: number; b: number; inside: boolean }[] = [];
  for (let gy = 0; gy < GRID; gy++) {
    for (let gx = 0; gx < GRID; gx++) {
      const px = (gx + 0.5) / GRID;
      const py = (gy + 0.5) / GRID;
      const w0 = edge(v1.x, v1.y, v2.x, v2.y, px, py) / (area || 1);
      const w1 = edge(v2.x, v2.y, v0.x, v0.y, px, py) / (area || 1);
      const w2 = edge(v0.x, v0.y, v1.x, v1.y, px, py) / (area || 1);
      const inside = w0 >= 0 && w1 >= 0 && w2 >= 0;
      const r = Math.round(Math.max(0, Math.min(1, w0)) * 34 + Math.max(0, Math.min(1, w1)) * 139 + Math.max(0, Math.min(1, w2)) * 244);
      const g = Math.round(Math.max(0, Math.min(1, w0)) * 211 + Math.max(0, Math.min(1, w1)) * 92 + Math.max(0, Math.min(1, w2)) * 63);
      const b = Math.round(Math.max(0, Math.min(1, w0)) * 238 + Math.max(0, Math.min(1, w1)) * 246 + Math.max(0, Math.min(1, w2)) * 94);
      pixels.push({ gx, gy, r, g, b, inside });
    }
  }

  const coveredCount = pixels.filter((p) => p.inside).length;

  return (
    <SimulationShell
      title="GPU Rendering Pipeline Visualizer"
      subtitle="Follow a single 3D triangle through every stage until it becomes shaded framebuffer pixels"
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onPrevStep={() => {
        setIsPlaying(false);
        setStage((s) => (s - 1 + STAGES.length) % STAGES.length);
      }}
      onNextStep={() => {
        setIsPlaying(false);
        setStage((s) => (s + 1) % STAGES.length);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      stepBadge={`Stage ${stage + 1}/7: ${STAGES[stage].name}`}
      stepDescription={STAGES[stage].desc}
      readouts={[
        { label: 'Active Stage', value: STAGES[stage].name, color: STAGES[stage].color },
        { label: 'Triangles', value: 1 },
        { label: 'Covered Fragments', value: coveredCount, color: '#22d3ee' },
        { label: 'Rotation Y', value: `${rotY}°` },
      ]}
      controls={
        <>
          <Slider label="Model Rotation Y" value={rotY} min={-55} max={55} step={1} unit="°" onChange={setRotY} />
          <div className="space-y-1">
            {STAGES.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setStage(st.id);
                }}
                className="flex w-full items-center gap-2 rounded-lg border px-2.5 py-1.5 text-left text-xs transition"
                style={{
                  borderColor: stage === st.id ? st.color : 'var(--border-subtle)',
                  backgroundColor: stage === st.id ? `${st.color}1e` : 'transparent',
                  color: stage === st.id ? '#fff' : 'var(--text-secondary)',
                }}
              >
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: st.color }} />
                <span>{st.id + 1}. {st.name}</span>
              </button>
            ))}
          </div>
        </>
      }
    >
      <div className="flex flex-col items-center justify-center gap-4 p-5 bg-grid-pattern h-full min-h-[330px]">
        <svg viewBox="0 0 280 280" className="w-full max-w-[270px] rounded-xl border border-border bg-[#050911]">
          {/* Pixel grid */}
          {stage >= 3 &&
            pixels.map((p) => {
              const size = 280 / GRID;
              let fill = 'transparent';
              if (p.inside) {
                if (stage === 3) fill = 'rgba(59,130,246,0.35)';
                else if (stage === 4) fill = `rgb(${p.r},${p.g},${p.b})`;
                else if (stage === 5) {
                  const zShade = Math.round(90 + (1 - p.gy / GRID) * 140);
                  fill = `rgb(${zShade},${zShade},${zShade})`;
                } else if (stage === 6) fill = `rgb(${p.r},${p.g},${p.b})`;
              }
              return (
                <rect
                  key={`${p.gx}-${p.gy}`}
                  x={p.gx * size}
                  y={p.gy * size}
                  width={size}
                  height={size}
                  fill={fill}
                  stroke={stage === 6 ? 'rgba(255,255,255,0.03)' : 'rgba(148,163,184,0.12)'}
                  strokeWidth={0.7}
                />
              );
            })}

          {/* Clip frustum border on Clipping stage */}
          {stage === 2 && (
            <rect
              x={14}
              y={14}
              width={252}
              height={252}
              fill="none"
              stroke="#8b5cf6"
              strokeWidth={2}
              strokeDasharray="6 4"
            />
          )}

          {/* Wireframe triangle overlay */}
          {stage < 6 && (
            <polygon
              points={`${v0.x * 280},${v0.y * 280} ${v1.x * 280},${v1.y * 280} ${v2.x * 280},${v2.y * 280}`}
              fill={stage === 0 ? 'rgba(148,163,184,0.15)' : 'none'}
              stroke={STAGES[stage].color}
              strokeWidth={2.2}
            />
          )}

          {/* Vertices */}
          {stage <= 2 &&
            [
              { v: v0, c: '#22d3ee', l: 'V0' },
              { v: v1, c: '#8b5cf6', l: 'V1' },
              { v: v2, c: '#f43f5e', l: 'V2' },
            ].map((item) => (
              <g key={item.l}>
                <circle cx={item.v.x * 280} cy={item.v.y * 280} r={6} fill={item.c} stroke="#fff" strokeWidth={1.5} />
                <text
                  x={item.v.x * 280 + 10}
                  y={item.v.y * 280 + 4}
                  fontSize="11"
                  fontFamily="JetBrains Mono, monospace"
                  fill="#e2e8f0"
                >
                  {item.l}
                </text>
              </g>
            ))}
        </svg>
        <div className="flex flex-wrap justify-center gap-1.5 text-[10px] font-mono">
          {STAGES.map((st) => (
            <span
              key={st.id}
              className="rounded-full px-2 py-0.5 border transition"
              style={{
                borderColor: stage === st.id ? st.color : 'var(--border-subtle)',
                color: stage === st.id ? st.color : 'var(--text-muted)',
                backgroundColor: stage === st.id ? `${st.color}18` : 'transparent',
              }}
            >
              {st.name}
            </span>
          ))}
        </div>
      </div>
    </SimulationShell>
  );
}
