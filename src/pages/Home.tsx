import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Play, CheckCircle2, Sparkles } from 'lucide-react';
import { HeroEngineSim } from '../simulations/HeroEngineSim';
import { CATEGORIES } from '../data/categories';
import { LESSONS } from '../data/lessons';
import { LessonCard } from '../components/lessons/LessonCard';
import { useAppStore } from '../stores/useAppStore';
import { Difficulty } from '../types';
import { cn } from '../utils/cn';

export function Home() {
  const completedLessons = useAppStore((s) => s.completedLessons);
  const [catFilter, setCatFilter] = useState<string>('all');
  const [diffFilter, setDiffFilter] = useState<'all' | Difficulty>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'todo' | 'done'>('all');

  const filtered = useMemo(() => {
    return LESSONS.filter((l) => {
      if (catFilter !== 'all' && l.categoryId !== catFilter) return false;
      if (diffFilter !== 'all' && l.difficulty !== diffFilter) return false;
      const done = completedLessons.includes(l.id);
      if (statusFilter === 'done' && !done) return false;
      if (statusFilter === 'todo' && done) return false;
      return true;
    });
  }, [catFilter, diffFilter, statusFilter, completedLessons]);

  const activeCategories = CATEGORIES.filter((c) => LESSONS.some((l) => l.categoryId === c.id));

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border bg-grid-pattern">
        <div className="pointer-events-none absolute left-1/4 top-0 h-72 w-72 rounded-full bg-purple-600/10 blur-3xl" />
        <div className="pointer-events-none absolute right-1/4 bottom-0 h-72 w-72 rounded-full bg-cyan-500/10 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_1.15fr] lg:py-16">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="space-y-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-400">
              <Sparkles className="h-3.5 w-3.5" />
              14 interactive simulations • 100% browser-based
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-txt-primary sm:text-5xl leading-[1.08]">
              Learn how game{' '}
              <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                engines work.
              </span>
            </h1>

            <p className="max-w-lg text-base leading-relaxed text-txt-secondary">
              Explore game development through interactive simulations, animated explanations and hands-on experiments. Manipulate vectors, physics, A* pathfinding, shaders, and ECS directly in your browser.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#catalog"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:brightness-110"
              >
                Explore concepts
                <ArrowRight className="h-4 w-4" />
              </a>
              <Link
                to="/playground"
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-bg-secondary px-5 py-2.5 text-sm font-semibold text-txt-primary transition hover:border-border-strong hover:bg-bg-tertiary"
              >
                <Play className="h-4 w-4 text-purple-400" />
                Open playground
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs text-txt-muted">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                No account needed
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                KaTeX math &amp; multi-language code
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                Local progress tracking
              </span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, delay: 0.08 }}
          >
            <HeroEngineSim />
          </motion.div>
        </div>
      </section>

      {/* Interactive Catalog */}
      <section id="catalog" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="flex flex-col gap-4 border-b border-border pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-txt-primary">
              Interactive Concepts
            </h2>
            <p className="mt-1 text-sm text-txt-muted">
              Every lesson ships with a live manipulable simulation, formulas, code examples, and quiz.
            </p>
          </div>
          <Link
            to="/learning-paths"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-400 hover:text-cyan-300"
          >
            Prefer guided order? View Learning Paths
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Filters */}
        <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCatFilter('all')}
              className={cn(
                'rounded-full border px-3 py-1 text-xs font-medium transition',
                catFilter === 'all'
                  ? 'border-cyan-500/40 bg-cyan-500/15 text-cyan-400'
                  : 'border-border bg-bg-secondary text-txt-muted hover:text-txt-primary'
              )}
            >
              All ({LESSONS.length})
            </button>
            {activeCategories.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCatFilter(c.id)}
                className={cn(
                  'rounded-full border px-3 py-1 text-xs font-medium transition',
                  catFilter === c.id
                    ? 'border-cyan-500/40 bg-cyan-500/15 text-cyan-400'
                    : 'border-border bg-bg-secondary text-txt-muted hover:text-txt-primary'
                )}
              >
                {c.shortName}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={diffFilter}
              onChange={(e) => setDiffFilter(e.target.value as 'all' | Difficulty)}
              aria-label="Filter by difficulty"
              className="rounded-lg border border-border bg-bg-secondary px-2.5 py-1.5 text-xs text-txt-secondary focus:border-cyan-500/50 focus:outline-none"
            >
              <option value="all">All difficulties</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | 'todo' | 'done')}
              aria-label="Filter by completion status"
              className="rounded-lg border border-border bg-bg-secondary px-2.5 py-1.5 text-xs text-txt-secondary focus:border-cyan-500/50 focus:outline-none"
            >
              <option value="all">All statuses</option>
              <option value="todo">Not completed</option>
              <option value="done">Completed</option>
            </select>
          </div>
        </div>

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-border py-14 text-center">
            <p className="text-sm text-txt-muted">No lessons match these filters.</p>
            <button
              type="button"
              onClick={() => {
                setCatFilter('all');
                setDiffFilter('all');
                setStatusFilter('all');
              }}
              className="mt-3 text-xs font-semibold text-cyan-400 hover:underline"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((lesson) => (
              <LessonCard key={lesson.id} lesson={lesson} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
