import React, { useState } from 'react';
import { SimulationShell } from '../components/controls/SimulationShell';
import { Button } from '../components/ui/Primitives';

type StateId = 'idle' | 'walking' | 'running' | 'jumping' | 'falling';

interface Transition {
  from: StateId;
  event: string;
  to: StateId;
  guard?: string;
}

const STATES: { id: StateId; label: string; x: number; y: number; color: string; desc: string }[] = [
  { id: 'idle', label: 'Idle', x: 110, y: 180, color: '#94a3b8', desc: 'Character stands still playing breathing animation.' },
  { id: 'walking', label: 'Walking', x: 270, y: 180, color: '#22d3ee', desc: 'Normal horizontal movement speed with footstep audio.' },
  { id: 'running', label: 'Running', x: 430, y: 180, color: '#8b5cf6', desc: 'Sprinting velocity with stamina drain and lean pose.' },
  { id: 'jumping', label: 'Jumping', x: 270, y: 65, color: '#10b981', desc: 'Upward impulse applied; gravity slows ascent.' },
  { id: 'falling', label: 'Falling', x: 430, y: 65, color: '#f59e0b', desc: 'Downward velocity (vy > 0) until ground contact.' },
];

const TRANSITIONS: Transition[] = [
  { from: 'idle', event: 'MOVE', to: 'walking' },
  { from: 'walking', event: 'STOP', to: 'idle' },
  { from: 'walking', event: 'SPRINT', to: 'running' },
  { from: 'running', event: 'STOP', to: 'idle' },
  { from: 'running', event: 'RELEASE_SPRINT', to: 'walking' },
  { from: 'idle', event: 'JUMP', to: 'jumping' },
  { from: 'walking', event: 'JUMP', to: 'jumping' },
  { from: 'running', event: 'JUMP', to: 'jumping' },
  { from: 'jumping', event: 'APEX', to: 'falling' },
  { from: 'falling', event: 'LAND', to: 'idle' },
];

const EVENTS = ['MOVE', 'SPRINT', 'RELEASE_SPRINT', 'STOP', 'JUMP', 'APEX', 'LAND'];

export function StateMachineSim() {
  const [active, setActive] = useState<StateId>('idle');
  const [lastTransition, setLastTransition] = useState<Transition | null>(null);
  const [log, setLog] = useState<string[]>(['[init] Entered state: Idle']);

  const trigger = (event: string) => {
    const match = TRANSITIONS.find((t) => t.from === active && t.event === event);
    if (!match) {
      setLog((l) => [`[ignored] '${event}' has no transition from ${active}`, ...l.slice(0, 6)]);
      return;
    }
    setLastTransition(match);
    setActive(match.to);
    setLog((l) => [`[${event}] ${match.from} → ${match.to}`, ...l.slice(0, 6)]);
  };

  const activeObj = STATES.find((s) => s.id === active)!;
  const availableEvents = new Set(TRANSITIONS.filter((t) => t.from === active).map((t) => t.event));

  return (
    <SimulationShell
      title="Character Finite State Machine (FSM)"
      subtitle="Fire input events to trigger deterministic transitions and prevent impossible animation states"
      onRestart={() => {
        setActive('idle');
        setLastTransition(null);
        setLog(['[reset] Entered state: Idle']);
      }}
      stepBadge={`State: ${activeObj.label}`}
      stepDescription={activeObj.desc}
      readouts={[
        { label: 'Active State', value: activeObj.label, color: activeObj.color },
        { label: 'Valid Events', value: availableEvents.size, color: '#22d3ee' },
        { label: 'Last Trigger', value: lastTransition?.event ?? '—', color: '#8b5cf6' },
      ]}
      controls={
        <>
          <div className="space-y-1.5">
            <div className="text-xs font-medium text-txt-secondary">Trigger Event</div>
            <div className="grid grid-cols-1 gap-1.5">
              {EVENTS.map((ev) => {
                const valid = availableEvents.has(ev);
                return (
                  <Button
                    key={ev}
                    size="sm"
                    variant={valid ? 'primary' : 'secondary'}
                    className={`w-full justify-between font-mono text-[11px] ${!valid ? 'opacity-45' : ''}`}
                    onClick={() => trigger(ev)}
                  >
                    <span>{ev}</span>
                    <span className="text-[10px] opacity-80">{valid ? 'VALID' : 'ignored'}</span>
                  </Button>
                );
              })}
            </div>
          </div>
          <div className="space-y-1.5">
            <div className="text-xs font-medium text-txt-secondary">Transition Log</div>
            <div className="rounded-lg border border-border bg-bg-primary/70 p-2.5 font-mono text-[10px] space-y-1 max-h-36 overflow-y-auto">
              {log.map((line, i) => (
                <div key={i} className={i === 0 ? 'text-cyan-300' : 'text-txt-muted'}>
                  {line}
                </div>
              ))}
            </div>
          </div>
        </>
      }
    >
      <div className="flex h-full min-h-[300px] items-center justify-center p-4 bg-grid-pattern">
        <svg viewBox="0 0 540 250" className="w-full max-w-[600px]">
          <defs>
            <marker id="fsm-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#64748b" />
            </marker>
            <marker id="fsm-arrow-active" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#22d3ee" />
            </marker>
          </defs>

          {/* Edges */}
          {TRANSITIONS.map((t, i) => {
            const from = STATES.find((s) => s.id === t.from)!;
            const to = STATES.find((s) => s.id === t.to)!;
            const isRecent = lastTransition?.from === t.from && lastTransition?.to === t.to && lastTransition?.event === t.event;
            const curve = t.from === 'walking' && t.to === 'idle' ? 32 : t.from === 'running' && t.to === 'idle' ? 58 : t.from === 'falling' && t.to === 'idle' ? -92 : 0;
            const mx = (from.x + to.x) / 2;
            const my = (from.y + to.y) / 2 + curve;
            const dx = to.x - mx;
            const dy = to.y - my;
            const d = Math.hypot(dx, dy) || 1;
            const ex = to.x - (dx / d) * 40;
            const ey = to.y - (dy / d) * 26;
            const sx = from.x + ((mx - from.x) / (Math.hypot(mx - from.x, my - from.y) || 1)) * 38;
            const sy = from.y + ((my - from.y) / (Math.hypot(mx - from.x, my - from.y) || 1)) * 22;

            return (
              <g key={i}>
                <path
                  d={`M ${sx} ${sy} Q ${mx} ${my} ${ex} ${ey}`}
                  fill="none"
                  stroke={isRecent ? '#22d3ee' : 'rgba(148,163,184,0.35)'}
                  strokeWidth={isRecent ? 2.5 : 1.4}
                  markerEnd={isRecent ? 'url(#fsm-arrow-active)' : 'url(#fsm-arrow)'}
                />
                <text
                  x={mx}
                  y={(sy + ey) / 2 * 0.4 + my * 0.6 - 4}
                  textAnchor="middle"
                  fontSize="8.5"
                  fontFamily="JetBrains Mono, monospace"
                  fill={isRecent ? '#67e8f9' : '#94a3b8'}
                >
                  {t.event}
                </text>
              </g>
            );
          })}

          {/* State nodes */}
          {STATES.map((s) => {
            const isActive = s.id === active;
            return (
              <g key={s.id} className="cursor-pointer" onClick={() => setActive(s.id)}>
                {isActive && (
                  <rect
                    x={s.x - 49}
                    y={s.y - 26}
                    width={98}
                    height={52}
                    rx={14}
                    fill={`${s.color}22`}
                    stroke={s.color}
                    strokeWidth={1.5}
                    strokeDasharray="4 3"
                  />
                )}
                <rect
                  x={s.x - 42}
                  y={s.y - 19}
                  width={84}
                  height={38}
                  rx={10}
                  fill={isActive ? `${s.color}33` : '#0f172a'}
                  stroke={isActive ? s.color : 'rgba(148,163,184,0.38)'}
                  strokeWidth={isActive ? 2.4 : 1.4}
                />
                <text
                  x={s.x}
                  y={s.y + 4}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight={isActive ? 700 : 500}
                  fontFamily="Inter, sans-serif"
                  fill={isActive ? '#ffffff' : '#cbd5e1'}
                >
                  {s.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </SimulationShell>
  );
}
