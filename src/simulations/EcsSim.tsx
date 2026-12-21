import React, { useState } from 'react';
import { SimulationShell } from '../components/controls/SimulationShell';
import { Button } from '../components/ui/Primitives';
import { Check } from 'lucide-react';

const COMPONENTS = ['Transform', 'Velocity', 'Sprite', 'Health', 'Collider'] as const;
type Comp = (typeof COMPONENTS)[number];

interface EntityRow {
  id: number;
  name: string;
  comps: Record<Comp, boolean>;
}

const SYSTEMS: { id: string; label: string; required: Comp[]; color: string; desc: string }[] = [
  {
    id: 'movement',
    label: 'MovementSystem',
    required: ['Transform', 'Velocity'],
    color: '#22d3ee',
    desc: 'Updates position += velocity * dt for every entity with Transform and Velocity.',
  },
  {
    id: 'render',
    label: 'RenderSystem',
    required: ['Transform', 'Sprite'],
    color: '#8b5cf6',
    desc: 'Draws textured sprites at entity world coordinates.',
  },
  {
    id: 'physics',
    label: 'CollisionSystem',
    required: ['Transform', 'Collider'],
    color: '#f59e0b',
    desc: 'Tests overlaps and resolves penetrations among solid entities.',
  },
  {
    id: 'combat',
    label: 'DamageSystem',
    required: ['Health', 'Collider'],
    color: '#f43f5e',
    desc: 'Applies damage events when a collidable entity has Health.',
  },
];

const INITIAL_ENTITIES: EntityRow[] = [
  { id: 1, name: 'Player', comps: { Transform: true, Velocity: true, Sprite: true, Health: true, Collider: true } },
  { id: 2, name: 'Enemy', comps: { Transform: true, Velocity: true, Sprite: true, Health: true, Collider: true } },
  { id: 3, name: 'Coin', comps: { Transform: true, Velocity: false, Sprite: true, Health: false, Collider: true } },
  { id: 4, name: 'Cloud', comps: { Transform: true, Velocity: true, Sprite: true, Health: false, Collider: false } },
];

export function EcsSim() {
  const [entities, setEntities] = useState<EntityRow[]>(INITIAL_ENTITIES);
  const [activeSystemId, setActiveSystemId] = useState<string>('movement');

  const activeSystem = SYSTEMS.find((s) => s.id === activeSystemId)!;

  const toggleComp = (entityId: number, comp: Comp) => {
    setEntities((prev) =>
      prev.map((e) =>
        e.id === entityId ? { ...e, comps: { ...e.comps, [comp]: !e.comps[comp] } } : e
      )
    );
  };

  const matches = (e: EntityRow) => activeSystem.required.every((c) => e.comps[c]);
  const matchedCount = entities.filter(matches).length;

  return (
    <SimulationShell
      title="Entity Component System (ECS) Archetype Matrix"
      subtitle="Toggle components on any entity and switch systems to see which entities are processed"
      onRestart={() => setEntities(INITIAL_ENTITIES)}
      stepBadge={activeSystem.label}
      stepDescription={activeSystem.desc}
      readouts={[
        { label: 'Active System', value: activeSystem.label, color: activeSystem.color },
        { label: 'Query', value: activeSystem.required.join(' + ') },
        { label: 'Matched Entities', value: `${matchedCount} / ${entities.length}`, color: '#10b981' },
      ]}
      controls={
        <>
          <div className="space-y-1.5">
            <div className="text-xs font-medium text-txt-secondary">Run System Query</div>
            {SYSTEMS.map((sys) => (
              <button
                key={sys.id}
                type="button"
                onClick={() => setActiveSystemId(sys.id)}
                className="w-full rounded-lg border px-3 py-2 text-left text-xs transition"
                style={{
                  borderColor: activeSystemId === sys.id ? sys.color : 'var(--border-subtle)',
                  backgroundColor: activeSystemId === sys.id ? `${sys.color}1c` : 'transparent',
                }}
              >
                <div className="font-semibold text-txt-primary">{sys.label}</div>
                <div className="mt-0.5 font-mono text-[10px] text-txt-muted">
                  requires: {sys.required.join(', ')}
                </div>
              </button>
            ))}
          </div>
          <Button
            size="sm"
            className="w-full"
            onClick={() =>
              setEntities((prev) => [
                ...prev,
                {
                  id: Date.now(),
                  name: `Entity #${prev.length + 1}`,
                  comps: { Transform: true, Velocity: false, Sprite: true, Health: false, Collider: false },
                },
              ])
            }
          >
            + Spawn New Entity
          </Button>
        </>
      }
    >
      <div className="overflow-x-auto p-4 sm:p-5 bg-grid-pattern h-full">
        <table className="w-full min-w-[520px] border-separate border-spacing-y-2 text-xs">
          <thead>
            <tr>
              <th className="px-3 py-1.5 text-left font-mono text-[11px] text-txt-muted uppercase">Entity</th>
              {COMPONENTS.map((comp) => {
                const req = activeSystem.required.includes(comp);
                return (
                  <th key={comp} className="px-2 py-1.5 text-center font-mono text-[11px]">
                    <span
                      className="rounded-md px-2 py-0.5"
                      style={
                        req
                          ? {
                              color: activeSystem.color,
                              backgroundColor: `${activeSystem.color}1f`,
                              border: `1px solid ${activeSystem.color}55`,
                            }
                          : { color: 'var(--text-muted)' }
                      }
                    >
                      {comp}
                    </span>
                  </th>
                );
              })}
              <th className="px-3 py-1.5 text-right font-mono text-[11px] text-txt-muted">Processed?</th>
            </tr>
          </thead>
          <tbody>
            {entities.map((entity) => {
              const hit = matches(entity);
              return (
                <tr
                  key={entity.id}
                  className="transition-all"
                  style={{
                    backgroundColor: hit ? `${activeSystem.color}14` : 'rgba(15,23,42,0.75)',
                  }}
                >
                  <td
                    className="rounded-l-xl border-y border-l px-3 py-2.5 font-semibold text-txt-primary"
                    style={{ borderColor: hit ? `${activeSystem.color}66` : 'var(--border-subtle)' }}
                  >
                    {entity.name}
                  </td>
                  {COMPONENTS.map((comp) => {
                    const has = entity.comps[comp];
                    const req = activeSystem.required.includes(comp);
                    return (
                      <td
                        key={comp}
                        className="border-y px-2 py-2 text-center"
                        style={{ borderColor: hit ? `${activeSystem.color}66` : 'var(--border-subtle)' }}
                      >
                        <button
                          type="button"
                          onClick={() => toggleComp(entity.id, comp)}
                          className="mx-auto flex h-7 w-7 items-center justify-center rounded-lg border transition hover:scale-105"
                          style={{
                            borderColor: has
                              ? req
                                ? activeSystem.color
                                : 'rgba(34,211,238,0.5)'
                              : 'var(--border-subtle)',
                            backgroundColor: has
                              ? req
                                ? `${activeSystem.color}30`
                                : 'rgba(34,211,238,0.12)'
                              : 'transparent',
                            color: has ? (req ? activeSystem.color : '#22d3ee') : 'transparent',
                          }}
                          title={`Toggle ${comp}`}
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    );
                  })}
                  <td
                    className="rounded-r-xl border-y border-r px-3 py-2.5 text-right font-mono text-[11px]"
                    style={{
                      borderColor: hit ? `${activeSystem.color}66` : 'var(--border-subtle)',
                      color: hit ? '#10b981' : '#64748b',
                    }}
                  >
                    {hit ? 'RUN' : 'SKIP'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </SimulationShell>
  );
}
