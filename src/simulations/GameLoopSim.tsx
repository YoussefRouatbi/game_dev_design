import React, { useEffect, useRef, useState } from 'react';
import { SimulationShell } from '../components/controls/SimulationShell';
import { Slider, Toggle } from '../components/ui/Primitives';

const STAGES = [
  {
    id: 'input',
    label: 'Input',
    color: '#22d3ee',
    desc: 'Poll keyboard, mouse, and gamepad events buffered since the previous frame.',
  },
  {
    id: 'update',
    label: 'Update',
    color: '#8b5cf6',
    desc: 'Advance game logic, AI state machines, timers, and animations using delta time.',
  },
  {
    id: 'physics',
    label: 'Physics',
    color: '#f59e0b',
    desc: 'Integrate velocities, detect collisions, and resolve contacts at a stable timestep.',
  },
  {
    id: 'render',
    label: 'Render',
    color: '#3b82f6',
    desc: 'Submit visible geometry, lights, and UI draw calls to the GPU command buffer.',
  },
  {
    id: 'display',
    label: 'Display',
    color: '#10b981',
    desc: 'Swap front and back framebuffers to present the finished frame without tearing.',
  },
];

export function GameLoopSim() {
  const [isPlaying, setIsPlaying] = useState(true);
  const [targetFps, setTargetFps] = useState(60);
  const [updateCostMs, setUpdateCostMs] = useState(6);
  const [renderCostMs, setRenderCostMs] = useState(5);
  const [fixedTimestep, setFixedTimestep] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [showDebug, setShowDebug] = useState(true);

  const [stageIdx, setStageIdx] = useState(0);
  const [frameNum, setFrameNum] = useState(1);
  const [accumulator, setAccumulator] = useState(0);
  const [history, setHistory] = useState<number[]>([11, 11.2, 10.9, 11.5, 11.1]);

  const timerRef = useRef<number>(0);

  const budgetMs = 1000 / targetFps;
  const fixedDt = 1000 / 60;
  const totalFrameMs = updateCostMs + renderCostMs + (fixedTimestep ? 2.5 : 2.1);
  const effectiveFps = Math.min(targetFps, Math.round(1000 / Math.max(totalFrameMs, 1)));
  const dtMs = 1000 / Math.max(effectiveFps, 1);
  const isOverBudget = totalFrameMs > budgetMs;

  const advanceStage = (dir: 1 | -1) => {
    setStageIdx((prev) => {
      const next = prev + dir;
      if (next >= STAGES.length) {
        setFrameNum((f) => f + 1);
        setAccumulator((acc) => {
          const added = fixedTimestep ? acc + dtMs : 0;
          return added >= fixedDt ? added % fixedDt : added;
        });
        const jitter = (Math.random() - 0.5) * 2.2;
        setHistory((h) => [...h.slice(-27), Math.max(2, +(totalFrameMs + jitter).toFixed(1))]);
        return 0;
      }
      if (next < 0) {
        setFrameNum((f) => Math.max(1, f - 1));
        return STAGES.length - 1;
      }
      return next;
    });
  };

  useEffect(() => {
    if (!isPlaying) return;
    const stepMs = Math.max(180, (680 / speed) * (60 / targetFps) ** 0.25);
    timerRef.current = window.setInterval(() => {
      advanceStage(1);
    }, stepMs);
    return () => window.clearInterval(timerRef.current);
  }, [isPlaying, speed, targetFps, totalFrameMs, fixedTimestep, dtMs]);

  const resetParams = () => {
    setTargetFps(60);
    setUpdateCostMs(6);
    setRenderCostMs(5);
    setFixedTimestep(true);
    setSpeed(1);
  };

  const restart = () => {
    setStageIdx(0);
    setFrameNum(1);
    setAccumulator(0);
    setHistory([totalFrameMs]);
  };

  const physicsStepsThisFrame = fixedTimestep ? Math.max(1, Math.floor((accumulator + dtMs) / fixedDt)) : 1;

  return (
    <SimulationShell
      title="Game Loop Execution Pipeline"
      subtitle="Watch each frame cycle through Input → Update → Physics → Render → Display"
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying((p) => !p)}
      onRestart={restart}
      onPrevStep={() => {
        setIsPlaying(false);
        advanceStage(-1);
      }}
      onNextStep={() => {
        setIsPlaying(false);
        advanceStage(1);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      showDebug={showDebug}
      onToggleDebug={() => setShowDebug((d) => !d)}
      onResetParams={resetParams}
      stepBadge={`Frame #${frameNum} • ${STAGES[stageIdx].label}`}
      stepDescription={STAGES[stageIdx].desc}
      readouts={[
        { label: 'Frame', value: `#${frameNum}` },
        { label: 'Delta Time', value: `${dtMs.toFixed(1)} ms`, color: '#22d3ee' },
        { label: 'Effective FPS', value: effectiveFps, color: isOverBudget ? '#f43f5e' : '#10b981' },
        { label: 'Update / Render', value: `${updateCostMs} / ${renderCostMs} ms`, color: '#8b5cf6' },
        {
          label: 'Budget Status',
          value: isOverBudget ? `OVER (+${(totalFrameMs - budgetMs).toFixed(1)}ms)` : 'ON BUDGET',
          color: isOverBudget ? '#f43f5e' : '#10b981',
        },
      ]}
      controls={
        <>
          <Slider label="Target FPS" value={targetFps} min={15} max={120} step={15} onChange={setTargetFps} />
          <Slider label="Update Duration" value={updateCostMs} min={1} max={30} step={1} unit=" ms" onChange={setUpdateCostMs} />
          <Slider label="Render Duration" value={renderCostMs} min={1} max={30} step={1} unit=" ms" onChange={setRenderCostMs} />
          <Toggle label="Fixed Timestep (60Hz)" checked={fixedTimestep} onChange={setFixedTimestep} />
          <div className="rounded-xl border border-border bg-bg-tertiary/60 p-3 text-xs leading-relaxed text-txt-secondary">
            <div className="font-semibold text-txt-primary mb-1">
              {fixedTimestep ? 'Fixed Timestep Mode' : 'Variable Timestep Mode'}
            </div>
            {fixedTimestep
              ? `Physics accumulates frame delta time and runs ${physicsStepsThisFrame} deterministic 16.67ms sub-step(s) per frame.`
              : `Physics runs once with raw dt (${dtMs.toFixed(1)}ms). High lag spikes can cause tunneling or jitter.`}
          </div>
        </>
      }
    >
      <div className="flex h-full min-h-[340px] flex-col justify-between gap-6 p-5 bg-grid-pattern">
        {/* Pipeline SVG Nodes */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-5 items-center pt-3">
          {STAGES.map((stage, idx) => {
            const active = idx === stageIdx;
            const done = idx < stageIdx;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setStageIdx(idx);
                }}
                className="group relative flex flex-col items-center rounded-xl border p-3.5 text-center transition-all duration-200"
                style={{
                  borderColor: active ? stage.color : done ? 'rgba(148,163,184,0.35)' : 'rgba(148,163,184,0.16)',
                  backgroundColor: active ? `${stage.color}1e` : 'rgba(12,18,32,0.85)',
                  transform: active ? 'translateY(-4px) scale(1.03)' : 'none',
                  boxShadow: active ? `0 0 24px -6px ${stage.color}` : 'none',
                }}
              >
                <span
                  className="mb-2 flex h-7 w-7 items-center justify-center rounded-full font-mono text-xs font-bold"
                  style={{
                    backgroundColor: active ? stage.color : 'rgba(148,163,184,0.12)',
                    color: active ? '#070b14' : stage.color,
                  }}
                >
                  {idx + 1}
                </span>
                <span className="text-xs font-semibold text-txt-primary">{stage.label}</span>
                <span className="mt-1 font-mono text-[10px] text-txt-muted">
                  {stage.id === 'input'
                    ? '0.4 ms'
                    : stage.id === 'update'
                    ? `${updateCostMs} ms`
                    : stage.id === 'physics'
                    ? fixedTimestep
                      ? `${physicsStepsThisFrame}× step`
                      : '1× var'
                    : stage.id === 'render'
                    ? `${renderCostMs} ms`
                    : 'swap()'}
                </span>
                {active && (
                  <span
                    className="mt-2 h-1 w-10 rounded-full"
                    style={{ backgroundColor: stage.color }}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Loop Return Arrow Visualization */}
        <div className="flex items-center gap-3 rounded-xl border border-border bg-bg-secondary/80 px-4 py-2.5 text-[11px] font-mono text-txt-muted">
          <span className="text-cyan-400">while (isRunning)</span>
          <span className="h-px flex-1 bg-gradient-to-r from-cyan-500/40 via-purple-500/40 to-emerald-500/40" />
          <span className="text-emerald-400">target budget: {budgetMs.toFixed(1)} ms</span>
        </div>

        {/* Frame Time Budget Graph */}
        {showDebug && (
          <div className="rounded-xl border border-border bg-bg-secondary/90 p-3.5">
            <div className="mb-2 flex items-center justify-between text-[11px]">
              <span className="font-semibold text-txt-primary">Frame Time History (ms)</span>
              <span className="font-mono text-txt-muted">
                Dashed line = {targetFps} FPS budget ({budgetMs.toFixed(1)} ms)
              </span>
            </div>
            <div className="relative flex h-28 items-end gap-1 pt-2">
              {/* Budget dashed line */}
              <div
                className="pointer-events-none absolute inset-x-0 border-t border-dashed border-amber-400/70"
                style={{ bottom: `${Math.min(95, (budgetMs / 65) * 100)}%` }}
              />
              {history.map((ms, i) => {
                const over = ms > budgetMs;
                const pct = Math.min(100, (ms / 65) * 100);
                return (
                  <div
                    key={i}
                    className="flex-1 rounded-t-sm transition-all duration-150"
                    style={{
                      height: `${pct}%`,
                      backgroundColor: over ? 'rgba(244,63,94,0.8)' : 'rgba(34,211,238,0.72)',
                    }}
                    title={`${ms} ms`}
                  />
                );
              })}
            </div>
          </div>
        )}
      </div>
    </SimulationShell>
  );
}
