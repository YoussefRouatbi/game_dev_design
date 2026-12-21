import React, { useEffect, useMemo, useState } from 'react';
import { SimulationShell } from '../components/controls/SimulationShell';
import { Button } from '../components/ui/Primitives';

const COLS = 18;
const ROWS = 10;

type Heuristic = 'manhattan' | 'euclidean' | 'chebyshev';
type Tool = 'wall' | 'erase' | 'start' | 'end';

interface Cell {
  x: number;
  y: number;
}

interface Snapshot {
  open: string[];
  closed: string[];
  current: string | null;
  path: string[];
  scores: Record<string, { g: number; h: number; f: number }>;
  message: string;
}

const keyOf = (x: number, y: number) => `${x},${y}`;
const parseKey = (k: string): Cell => {
  const [x, y] = k.split(',').map(Number);
  return { x, y };
};

const DEFAULT_WALLS = new Set([
  '5,1', '5,2', '5,3', '5,4', '5,5', '5,6',
  '10,3', '10,4', '10,5', '10,6', '10,7', '10,8',
  '13,1', '13,2', '13,3', '13,4',
]);

function computeSteps(
  walls: Set<string>,
  start: Cell,
  end: Cell,
  heuristic: Heuristic
): Snapshot[] {
  const hFn = (x: number, y: number) => {
    const dx = Math.abs(x - end.x);
    const dy = Math.abs(y - end.y);
    if (heuristic === 'manhattan') return dx + dy;
    if (heuristic === 'euclidean') return +Math.hypot(dx, dy).toFixed(1);
    return Math.max(dx, dy);
  };

  const sKey = keyOf(start.x, start.y);
  const eKey = keyOf(end.x, end.y);
  const openSet = new Set<string>([sKey]);
  const closedSet = new Set<string>();
  const cameFrom: Record<string, string> = {};
  const gScore: Record<string, number> = { [sKey]: 0 };
  const hScore: Record<string, number> = { [sKey]: hFn(start.x, start.y) };
  const fScore: Record<string, number> = { [sKey]: hScore[sKey] };

  const snaps: Snapshot[] = [];
  const makeScores = () => {
    const out: Record<string, { g: number; h: number; f: number }> = {};
    for (const k of Object.keys(fScore)) {
      out[k] = {
        g: +(gScore[k] ?? 0).toFixed(1),
        h: +(hScore[k] ?? 0).toFixed(1),
        f: +(fScore[k] ?? 0).toFixed(1),
      };
    }
    return out;
  };

  snaps.push({
    open: [sKey],
    closed: [],
    current: null,
    path: [],
    scores: makeScores(),
    message: `Initialized A* with start (${start.x},${start.y}) in the open set. H = ${hScore[sKey]}.`,
  });

  const dirs = [
    { dx: 1, dy: 0 },
    { dx: -1, dy: 0 },
    { dx: 0, dy: 1 },
    { dx: 0, dy: -1 },
  ];

  let iter = 0;
  while (openSet.size > 0 && iter < 260) {
    iter++;
    let current = '';
    let bestF = Infinity;
    for (const k of openSet) {
      const f = fScore[k] ?? Infinity;
      if (f < bestF) {
        bestF = f;
        current = k;
      }
    }

    if (current === eKey) {
      const path: string[] = [];
      let cur: string | undefined = current;
      while (cur) {
        path.unshift(cur);
        cur = cameFrom[cur];
      }
      snaps.push({
        open: [...openSet],
        closed: [...closedSet],
        current,
        path,
        scores: makeScores(),
        message: `Goal reached! Shortest path length is ${path.length - 1} steps after exploring ${closedSet.size} nodes.`,
      });
      return snaps;
    }

    openSet.delete(current);
    closedSet.add(current);
    const { x, y } = parseKey(current);

    let updatedNeighbors = 0;
    for (const d of dirs) {
      const nx = x + d.dx;
      const ny = y + d.dy;
      if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) continue;
      const nk = keyOf(nx, ny);
      if (walls.has(nk) || closedSet.has(nk)) continue;

      const tentativeG = (gScore[current] ?? Infinity) + 1;
      if (tentativeG < (gScore[nk] ?? Infinity)) {
        cameFrom[nk] = current;
        gScore[nk] = tentativeG;
        hScore[nk] = hFn(nx, ny);
        fScore[nk] = +(tentativeG + hScore[nk]).toFixed(1);
        openSet.add(nk);
        updatedNeighbors++;
      }
    }

    snaps.push({
      open: [...openSet],
      closed: [...closedSet],
      current,
      path: [],
      scores: makeScores(),
      message: `Iteration ${iter}: expanded (${x},${y}) with F=${fScore[current].toFixed(1)} (G=${gScore[current]}, H=${hScore[current]}). Updated ${updatedNeighbors} neighbor(s).`,
    });
  }

  snaps.push({
    open: [],
    closed: [...closedSet],
    current: null,
    path: [],
    scores: makeScores(),
    message: 'No path found — the goal is completely walled off!',
  });
  return snaps;
}

export function PathfindingSim() {
  const [walls, setWalls] = useState<Set<string>>(() => new Set(DEFAULT_WALLS));
  const [start, setStart] = useState<Cell>({ x: 2, y: 4 });
  const [end, setEnd] = useState<Cell>({ x: 15, y: 5 });
  const [heuristic, setHeuristic] = useState<Heuristic>('manhattan');
  const [tool, setTool] = useState<Tool>('wall');
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [showScores, setShowScores] = useState(true);
  const [stepIdx, setStepIdx] = useState(0);
  const [painting, setPainting] = useState(false);

  const steps = useMemo(
    () => computeSteps(walls, start, end, heuristic),
    [walls, start, end, heuristic]
  );

  const safeIdx = Math.min(stepIdx, steps.length - 1);
  const snap = steps[safeIdx];

  useEffect(() => {
    if (!isPlaying) return;
    if (safeIdx >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const id = window.setTimeout(() => {
      setStepIdx((i) => Math.min(i + 1, steps.length - 1));
    }, Math.max(40, 220 / speed));
    return () => window.clearTimeout(id);
  }, [isPlaying, safeIdx, steps.length, speed]);

  const applyTool = (x: number, y: number) => {
    const k = keyOf(x, y);
    if (tool === 'start') {
      if (k !== keyOf(end.x, end.y)) {
        setStart({ x, y });
        setWalls((w) => {
          const nw = new Set(w);
          nw.delete(k);
          return nw;
        });
      }
    } else if (tool === 'end') {
      if (k !== keyOf(start.x, start.y)) {
        setEnd({ x, y });
        setWalls((w) => {
          const nw = new Set(w);
          nw.delete(k);
          return nw;
        });
      }
    } else if (tool === 'wall') {
      if (k !== keyOf(start.x, start.y) && k !== keyOf(end.x, end.y)) {
        setWalls((w) => new Set(w).add(k));
      }
    } else if (tool === 'erase') {
      setWalls((w) => {
        const nw = new Set(w);
        nw.delete(k);
        return nw;
      });
    }
    setStepIdx(0);
    setIsPlaying(false);
  };

  const openSet = new Set(snap.open);
  const closedSet = new Set(snap.closed);
  const pathSet = new Set(snap.path);

  return (
    <SimulationShell
      title="A* Pathfinding Grid"
      subtitle="Draw walls, move start/end nodes, then play or step through A* search with live G, H, and F scores"
      isPlaying={isPlaying}
      onTogglePlay={() => {
        if (safeIdx >= steps.length - 1) setStepIdx(0);
        setIsPlaying((p) => !p);
      }}
      onRestart={() => {
        setIsPlaying(false);
        setStepIdx(0);
      }}
      onPrevStep={() => {
        setIsPlaying(false);
        setStepIdx((i) => Math.max(0, i - 1));
      }}
      onNextStep={() => {
        setIsPlaying(false);
        setStepIdx((i) => Math.min(steps.length - 1, i + 1));
      }}
      canStepPrev={safeIdx > 0}
      canStepNext={safeIdx < steps.length - 1}
      speed={speed}
      onSpeedChange={setSpeed}
      showDebug={showScores}
      onToggleDebug={() => setShowScores((s) => !s)}
      onResetParams={() => {
        setWalls(new Set(DEFAULT_WALLS));
        setStart({ x: 2, y: 4 });
        setEnd({ x: 15, y: 5 });
        setHeuristic('manhattan');
        setStepIdx(0);
        setIsPlaying(false);
      }}
      stepBadge={`Step ${safeIdx}/${steps.length - 1}`}
      stepDescription={snap.message}
      legend={[
        { label: 'Start', color: '#10b981' },
        { label: 'Goal', color: '#f43f5e' },
        { label: 'Open Set', color: '#22d3ee' },
        { label: 'Closed Set', color: '#6366f1' },
        { label: 'Path', color: '#fbbf24' },
      ]}
      readouts={[
        { label: 'Open Nodes', value: snap.open.length, color: '#22d3ee' },
        { label: 'Closed Nodes', value: snap.closed.length, color: '#818cf8' },
        { label: 'Path Length', value: snap.path.length > 0 ? snap.path.length - 1 : '—', color: '#fbbf24' },
        { label: 'Heuristic', value: heuristic },
      ]}
      controls={
        <>
          <div className="space-y-1.5">
            <div className="text-xs font-medium text-txt-secondary">Brush Tool</div>
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  ['wall', 'Draw Wall'],
                  ['erase', 'Erase'],
                  ['start', 'Set Start'],
                  ['end', 'Set Goal'],
                ] as [Tool, string][]
              ).map(([t, label]) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTool(t)}
                  className={`rounded-lg border px-2 py-1.5 text-xs font-medium transition ${
                    tool === t
                      ? 'border-cyan-500/50 bg-cyan-500/15 text-cyan-300'
                      : 'border-border text-txt-secondary hover:border-border-strong'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-medium text-txt-secondary">Heuristic h(n)</div>
            {(
              [
                ['manhattan', 'Manhattan (|dx|+|dy|)'],
                ['euclidean', 'Euclidean (√dx²+dy²)'],
                ['chebyshev', 'Chebyshev (max)'],
              ] as [Heuristic, string][]
            ).map(([h, label]) => (
              <button
                key={h}
                type="button"
                onClick={() => {
                  setHeuristic(h);
                  setStepIdx(0);
                  setIsPlaying(false);
                }}
                className={`w-full rounded-lg border px-2.5 py-1.5 text-left text-xs transition ${
                  heuristic === h
                    ? 'border-purple-500/50 bg-purple-500/15 text-purple-300'
                    : 'border-border text-txt-secondary hover:border-border-strong'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            <Button
              size="sm"
              className="flex-1"
              onClick={() => {
                setWalls(new Set());
                setStepIdx(0);
                setIsPlaying(false);
              }}
            >
              Clear Walls
            </Button>
            <Button
              size="sm"
              variant="primary"
              className="flex-1"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsPlaying(false);
                setStepIdx(Math.max(0, steps.length - 1));
              }}
            >
              Jump End
            </Button>
          </div>
        </>
      }
    >
      <div
        className="flex items-center justify-center p-3 sm:p-4 select-none overflow-x-auto"
        onPointerUp={() => setPainting(false)}
        onPointerLeave={() => setPainting(false)}
      >
        <div
          className="grid gap-0.5 bg-slate-800/40 p-1 rounded-lg border border-border"
          style={{ gridTemplateColumns: `repeat(${COLS}, minmax(28px, 1fr))`, width: '100%', maxWidth: 680 }}
        >
          {Array.from({ length: ROWS }).map((_, y) =>
            Array.from({ length: COLS }).map((__, x) => {
              const k = keyOf(x, y);
              const isStart = x === start.x && y === start.y;
              const isEnd = x === end.x && y === end.y;
              const isWall = walls.has(k);
              const isCurrent = snap.current === k;
              const isPath = pathSet.has(k);
              const isOpen = openSet.has(k);
              const isClosed = closedSet.has(k);
              const sc = snap.scores[k];

              let bg = '#0b1120';
              if (isWall) bg = '#334155';
              else if (isStart) bg = '#10b981';
              else if (isEnd) bg = '#f43f5e';
              else if (isCurrent) bg = '#06b6d4';
              else if (isPath) bg = '#d97706';
              else if (isOpen) bg = 'rgba(34, 211, 238, 0.25)';
              else if (isClosed) bg = 'rgba(99, 102, 241, 0.28)';

              return (
                <button
                  key={k}
                  type="button"
                  onPointerDown={() => {
                    setPainting(true);
                    applyTool(x, y);
                  }}
                  onPointerEnter={() => {
                    if (painting && (tool === 'wall' || tool === 'erase')) applyTool(x, y);
                  }}
                  className="relative flex aspect-square flex-col items-center justify-center rounded-[3px] border border-slate-700/35 text-[8px] font-mono leading-none transition-colors duration-100"
                  style={{ backgroundColor: bg }}
                >
                  {isStart && <span className="font-bold text-[#070b14] text-[10px]">S</span>}
                  {isEnd && <span className="font-bold text-white text-[10px]">G</span>}
                  {showScores && !isStart && !isEnd && !isWall && sc && (
                    <span className={isPath || isCurrent ? 'text-white font-bold text-[8px]' : 'text-slate-200/80 text-[8px]'}>
                      {sc.f}
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>
    </SimulationShell>
  );
}
