import { Link } from 'react-router-dom';
import { CheckCircle2, RotateCcw, Award, Lightbulb, BookOpen } from 'lucide-react';
import { LESSONS } from '../data/lessons';
import { CATEGORIES } from '../data/categories';
import { useAppStore } from '../stores/useAppStore';
import { Button } from '../components/ui/Primitives';

export function Progress() {
  const completedLessons = useAppStore((s) => s.completedLessons);
  const completedChallenges = useAppStore((s) => s.completedChallenges);
  const quizScores = useAppStore((s) => s.quizScores);
  const resetProgress = useAppStore((s) => s.resetProgress);

  const pct = Math.round((completedLessons.length / LESSONS.length) * 100);
  const quizzesDone = Object.keys(quizScores).length;
  const activeCats = CATEGORIES.filter((c) => LESSONS.some((l) => l.categoryId === c.id));

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight text-txt-primary">Your Progress</h1>
          <p className="text-sm text-txt-muted">Stored locally in your browser using LocalStorage.</p>
        </div>
        <Button
          size="sm"
          variant="danger"
          onClick={() => {
            if (window.confirm('Reset all completed lessons, challenges, and quiz scores?')) {
              resetProgress();
            }
          }}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Progress
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-bg-secondary p-5 space-y-2">
          <div className="flex items-center gap-2 text-xs font-medium text-txt-muted">
            <BookOpen className="h-4 w-4 text-cyan-400" />
            Lessons Completed
          </div>
          <div className="text-3xl font-bold font-mono text-txt-primary">
            {completedLessons.length}
            <span className="text-base text-txt-muted"> / {LESSONS.length}</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-bg-tertiary">
            <div className="h-full bg-cyan-400 transition-all" style={{ width: `${pct}%` }} />
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-bg-secondary p-5 space-y-2">
          <div className="flex items-center gap-2 text-xs font-medium text-txt-muted">
            <Award className="h-4 w-4 text-purple-400" />
            Quizzes Taken
          </div>
          <div className="text-3xl font-bold font-mono text-txt-primary">{quizzesDone}</div>
          <p className="text-xs text-txt-muted">Pass all questions to auto-complete lessons</p>
        </div>

        <div className="rounded-2xl border border-border bg-bg-secondary p-5 space-y-2">
          <div className="flex items-center gap-2 text-xs font-medium text-txt-muted">
            <Lightbulb className="h-4 w-4 text-amber-400" />
            Challenges Tried
          </div>
          <div className="text-3xl font-bold font-mono text-txt-primary">{completedChallenges.length}</div>
          <p className="text-xs text-txt-muted">Hands-on simulation experiments</p>
        </div>
      </div>

      {/* Category breakdown */}
      <div className="rounded-2xl border border-border bg-bg-secondary p-5 sm:p-6 space-y-4">
        <h2 className="text-base font-bold text-txt-primary">Progress by Category</h2>
        <div className="space-y-4">
          {activeCats.map((cat) => {
            const catLessons = LESSONS.filter((l) => l.categoryId === cat.id);
            const done = catLessons.filter((l) => completedLessons.includes(l.id)).length;
            const cPct = Math.round((done / catLessons.length) * 100);
            return (
              <div key={cat.id} className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-txt-primary flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: cat.accent }} />
                    {cat.name}
                  </span>
                  <span className="font-mono text-txt-muted">
                    {done} / {catLessons.length} ({cPct}%)
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-bg-tertiary">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${cPct}%`, backgroundColor: cat.accent }}
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  {catLessons.map((l) => {
                    const isDone = completedLessons.includes(l.id);
                    const score = quizScores[l.id];
                    return (
                      <Link
                        key={l.id}
                        to={`/lessons/${l.slug}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-bg-tertiary/40 px-2.5 py-1 text-[11px] text-txt-secondary hover:border-border-strong"
                      >
                        {isDone && <CheckCircle2 className="h-3 w-3 text-emerald-400" />}
                        <span>{l.shortTitle}</span>
                        {score && (
                          <span className="font-mono text-[10px] text-purple-300">
                            {score.correct}/{score.total}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
