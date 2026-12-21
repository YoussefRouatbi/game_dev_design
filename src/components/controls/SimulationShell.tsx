import React, { useRef, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  SkipBack,
  SkipForward,
  Maximize2,
  Minimize2,
  Grid3x3,
  Bug,
  SlidersHorizontal,
} from 'lucide-react';
import { cn } from '../../utils/cn';

export interface ReadoutItem {
  label: string;
  value: string | number;
  color?: string;
}

export interface LegendItem {
  label: string;
  color: string;
}

interface SimulationShellProps {
  title: string;
  subtitle?: string;
  isPlaying?: boolean;
  onTogglePlay?: () => void;
  onRestart?: () => void;
  onPrevStep?: () => void;
  onNextStep?: () => void;
  canStepPrev?: boolean;
  canStepNext?: boolean;
  speed?: number;
  onSpeedChange?: (speed: number) => void;
  showGrid?: boolean;
  onToggleGrid?: () => void;
  showDebug?: boolean;
  onToggleDebug?: () => void;
  onResetParams?: () => void;
  stepDescription?: string;
  stepBadge?: string;
  readouts?: ReadoutItem[];
  legend?: LegendItem[];
  controls?: React.ReactNode;
  toolbarExtra?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

const SPEEDS = [0.25, 0.5, 1, 2];

export function SimulationShell({
  title,
  subtitle,
  isPlaying,
  onTogglePlay,
  onRestart,
  onPrevStep,
  onNextStep,
  canStepPrev = true,
  canStepNext = true,
  speed,
  onSpeedChange,
  showGrid,
  onToggleGrid,
  showDebug,
  onToggleDebug,
  onResetParams,
  stepDescription,
  stepBadge,
  readouts,
  legend,
  controls,
  toolbarExtra,
  children,
  className,
}: SimulationShellProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const toggleFullscreen = async () => {
    const el = containerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      setIsFullscreen((prev) => !prev);
    }
  };

  return (
    <div
      ref={containerRef}
      className={cn(
        'flex flex-col overflow-hidden rounded-2xl border border-border bg-bg-secondary shadow-card',
        isFullscreen && 'fixed inset-0 z-50 rounded-none border-0',
        className
      )}
    >
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-bg-tertiary/60 px-3 py-2.5 sm:px-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
            <h3 className="truncate text-xs font-semibold tracking-wide text-txt-primary sm:text-sm">
              {title}
            </h3>
            {stepBadge && (
              <span className="rounded-md border border-purple-500/30 bg-purple-500/10 px-1.5 py-0.5 font-mono text-[10px] font-medium text-purple-300">
                {stepBadge}
              </span>
            )}
          </div>
          {subtitle && (
            <p className="mt-0.5 hidden truncate text-[11px] text-txt-muted sm:block">
              {subtitle}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {toolbarExtra}

          {onPrevStep && (
            <button
              type="button"
              onClick={onPrevStep}
              disabled={!canStepPrev}
              title="Previous step"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-bg-secondary text-txt-secondary transition hover:border-border-strong hover:text-txt-primary disabled:opacity-35"
            >
              <SkipBack className="h-3.5 w-3.5" />
            </button>
          )}

          {onTogglePlay && (
            <button
              type="button"
              onClick={onTogglePlay}
              title={isPlaying ? 'Pause' : 'Play'}
              className={cn(
                'inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition',
                isPlaying
                  ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                  : 'border-cyan-500/40 bg-cyan-500/15 text-cyan-300 hover:bg-cyan-500/25'
              )}
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{isPlaying ? 'Pause' : 'Play'}</span>
            </button>
          )}

          {onNextStep && (
            <button
              type="button"
              onClick={onNextStep}
              disabled={!canStepNext}
              title="Next step"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-bg-secondary text-txt-secondary transition hover:border-border-strong hover:text-txt-primary disabled:opacity-35"
            >
              <SkipForward className="h-3.5 w-3.5" />
            </button>
          )}

          {onRestart && (
            <button
              type="button"
              onClick={onRestart}
              title="Restart simulation"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-bg-secondary text-txt-secondary transition hover:border-border-strong hover:text-txt-primary"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}

          {typeof speed === 'number' && onSpeedChange && (
            <div className="hidden items-center rounded-lg border border-border bg-bg-secondary p-0.5 sm:flex">
              {SPEEDS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => onSpeedChange(s)}
                  className={cn(
                    'rounded-md px-1.5 py-1 font-mono text-[10px] transition',
                    speed === s
                      ? 'bg-purple-500/25 text-purple-300 font-semibold'
                      : 'text-txt-muted hover:text-txt-primary'
                  )}
                >
                  {s}x
                </button>
              ))}
            </div>
          )}

          {typeof showGrid === 'boolean' && onToggleGrid && (
            <button
              type="button"
              onClick={onToggleGrid}
              title="Toggle grid"
              className={cn(
                'inline-flex h-8 w-8 items-center justify-center rounded-lg border transition',
                showGrid
                  ? 'border-cyan-500/40 bg-cyan-500/15 text-cyan-300'
                  : 'border-border bg-bg-secondary text-txt-muted hover:text-txt-primary'
              )}
            >
              <Grid3x3 className="h-3.5 w-3.5" />
            </button>
          )}

          {typeof showDebug === 'boolean' && onToggleDebug && (
            <button
              type="button"
              onClick={onToggleDebug}
              title="Toggle debug overlay"
              className={cn(
                'inline-flex h-8 w-8 items-center justify-center rounded-lg border transition',
                showDebug
                  ? 'border-purple-500/40 bg-purple-500/15 text-purple-300'
                  : 'border-border bg-bg-secondary text-txt-muted hover:text-txt-primary'
              )}
            >
              <Bug className="h-3.5 w-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={toggleFullscreen}
            title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-bg-secondary text-txt-secondary transition hover:border-border-strong hover:text-txt-primary"
          >
            {isFullscreen ? (
              <Minimize2 className="h-3.5 w-3.5" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Main Content Area: Viewport + Controls */}
      <div className={cn('grid flex-1', controls ? 'lg:grid-cols-[1fr_270px]' : 'grid-cols-1')}>
        <div className="relative flex flex-col">
          {/* Interactive Canvas / SVG Stage */}
          <div className="relative min-h-[300px] flex-1 overflow-hidden bg-[#060a12]">
            {children}
          </div>

          {/* Step description & legend strip */}
          {(stepDescription || (legend && legend.length > 0)) && (
            <div className="flex flex-col gap-2 border-t border-border bg-bg-tertiary/40 px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between">
              {stepDescription && (
                <p className="text-xs leading-relaxed text-txt-secondary">
                  {stepDescription}
                </p>
              )}
              {legend && legend.length > 0 && (
                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  {legend.map((item) => (
                    <div key={item.label} className="flex items-center gap-1.5 text-[11px] text-txt-muted">
                      <span
                        className="h-2.5 w-2.5 rounded-sm"
                        style={{ backgroundColor: item.color }}
                      />
                      <span>{item.label}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Live Readouts Bar */}
          {readouts && readouts.length > 0 && (
            <div className="grid grid-cols-2 gap-px border-t border-border bg-border sm:grid-cols-4 lg:grid-cols-5">
              {readouts.map((r) => (
                <div key={r.label} className="bg-bg-secondary px-3 py-2">
                  <div className="text-[10px] font-medium uppercase tracking-wider text-txt-muted">
                    {r.label}
                  </div>
                  <div
                    className="mt-0.5 truncate font-mono text-xs font-semibold tabular-nums text-txt-primary"
                    style={r.color ? { color: r.color } : undefined}
                  >
                    {r.value}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Controls Panel */}
        {controls && (
          <aside className="flex flex-col border-t border-border bg-bg-secondary/95 lg:border-l lg:border-t-0">
            <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-txt-muted">
                <SlidersHorizontal className="h-3.5 w-3.5 text-cyan-400" />
                Parameters
              </div>
              {onResetParams && (
                <button
                  type="button"
                  onClick={onResetParams}
                  className="text-[11px] font-medium text-cyan-400 hover:text-cyan-300"
                >
                  Reset
                </button>
              )}
            </div>
            <div className="flex-1 space-y-4 overflow-y-auto p-4">{controls}</div>
          </aside>
        )}
      </div>
    </div>
  );
}
