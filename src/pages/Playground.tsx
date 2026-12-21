import { useState } from 'react';
import { SimulationKey } from '../types';
import { SimulationRenderer } from '../simulations/SimulationRegistry';
import { cn } from '../utils/cn';

const SANDBOXES: { key: SimulationKey; label: string; tag: string }[] = [
  { key: 'physics', label: 'Physics Sandbox', tag: 'Physics' },
  { key: 'pathfinding', label: 'Pathfinding Grid', tag: 'AI' },
  { key: 'vectors', label: 'Vector Laboratory', tag: 'Math' },
  { key: 'particles', label: 'Particle Emitter', tag: 'Graphics' },
  { key: 'raycasting', label: 'Raycasting Scene', tag: 'Physics' },
  { key: 'terrain', label: 'Procedural Terrain', tag: 'ProcGen' },
  { key: 'collision', label: 'Collision Laboratory', tag: 'Physics' },
  { key: 'spatial-partitioning', label: 'Spatial Partitioning', tag: 'Perf' },
  { key: 'game-loop', label: 'Game Loop Pipeline', tag: 'Engine' },
  { key: 'rendering-pipeline', label: 'Rendering Pipeline', tag: 'GPU' },
  { key: 'ecs', label: 'ECS Matrix', tag: 'Engine' },
  { key: 'state-machine', label: 'State Machine', tag: 'AI' },
];

export function Playground() {
  const [selected, setSelected] = useState<SimulationKey>('physics');

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-3xl font-bold tracking-tight text-txt-primary">Interactive Playground</h1>
        <p className="text-sm text-txt-muted">
          Experiment freely with any engine simulation — no lesson required.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {SANDBOXES.map((sb) => (
          <button
            key={sb.key}
            type="button"
            onClick={() => setSelected(sb.key)}
            className={cn(
              'inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition',
              selected === sb.key
                ? 'border-cyan-500/50 bg-cyan-500/15 text-cyan-300 shadow-sm'
                : 'border-border bg-bg-secondary text-txt-secondary hover:border-border-strong hover:text-txt-primary'
            )}
          >
            <span>{sb.label}</span>
            <span className="rounded bg-bg-tertiary px-1.5 py-0.5 font-mono text-[9px] text-txt-muted">
              {sb.tag}
            </span>
          </button>
        ))}
      </div>

      <SimulationRenderer simKey={selected} />
    </div>
  );
}
