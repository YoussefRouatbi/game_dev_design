import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Clock } from 'lucide-react';
import { LEARNING_PATHS } from '../data/learningPaths';
import { getLessonBySlug } from '../data/lessons';
import { useAppStore } from '../stores/useAppStore';
import { DifficultyBadge } from '../components/ui/Primitives';

export function LearningPaths() {
  const completedLessons = useAppStore((s) => s.completedLessons);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-txt-primary">Learning Paths</h1>
        <p className="text-sm text-txt-muted">
          Follow structured tracks tailored to your role — progress is saved automatically in your browser.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {LEARNING_PATHS.map((path) => {
          const ordered = path.lessonIds
            .map((id) => getLessonBySlug(id))
            .filter((l): l is NonNullable<typeof l> => Boolean(l));
          const doneCount = ordered.filter((l) => completedLessons.includes(l.id)).length;
          const pct = ordered.length > 0 ? Math.round((doneCount / ordered.length) * 100) : 0;
          const nextLesson = ordered.find((l) => !completedLessons.includes(l.id)) ?? ordered[0];

          return (
            <div
              key={path.id}
              className="flex flex-col rounded-2xl border border-border bg-bg-secondary p-5 sm:p-6 space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: path.accent }} />
                    <h2 className="text-lg font-bold text-txt-primary">{path.title}</h2>
                  </div>
                  <p className="text-xs leading-relaxed text-txt-muted">{path.description}</p>
                </div>
                <DifficultyBadge difficulty={path.difficulty} />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-txt-secondary font-medium">
                    {doneCount} / {ordered.length} completed
                  </span>
                  <span className="font-mono font-semibold" style={{ color: path.accent }}>
                    {pct}%
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-bg-tertiary">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${pct}%`, backgroundColor: path.accent }}
                  />
                </div>
              </div>

              <div className="text-[11px] text-txt-muted">
                <span className="font-semibold text-txt-secondary">Prerequisites: </span>
                {path.prerequisites.join(' • ')}
              </div>

              <div className="flex-1 space-y-1.5 pt-1">
                {ordered.map((l, idx) => {
                  const done = completedLessons.includes(l.id);
                  return (
                    <Link
                      key={l.id}
                      to={`/lessons/${l.slug}`}
                      className="flex items-center justify-between rounded-xl border border-border bg-bg-tertiary/40 px-3 py-2 text-xs transition hover:border-border-strong"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        {done ? (
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                        ) : (
                          <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-bg-secondary font-mono text-[10px] text-txt-muted">
                            {idx + 1}
                          </span>
                        )}
                        <span className="truncate text-txt-primary font-medium">{l.title}</span>
                      </span>
                      <span className="shrink-0 font-mono text-[10px] text-txt-muted">
                        {l.durationMin}m
                      </span>
                    </Link>
                  );
                })}
              </div>

              <div className="flex items-center justify-between border-t border-border pt-4">
                <span className="inline-flex items-center gap-1 text-xs text-txt-muted">
                  <Clock className="h-3.5 w-3.5" />
                  ~{path.estimatedHours} hrs
                </span>
                {nextLesson && (
                  <Link
                    to={`/lessons/${nextLesson.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-bg-tertiary px-3 py-1.5 text-xs font-semibold text-cyan-400 hover:bg-bg-elevated transition"
                  >
                    {doneCount === 0
                      ? 'Start Path'
                      : doneCount === ordered.length
                      ? 'Review Path'
                      : `Next: ${nextLesson.shortTitle}`}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
