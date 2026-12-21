import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { LESSONS } from '../data/lessons';
import { ROADMAP_TOPICS } from '../data/roadmap';
import { LessonCard } from '../components/lessons/LessonCard';
import { DifficultyBadge, Toggle } from '../components/ui/Primitives';
import { useAppStore } from '../stores/useAppStore';
import { Difficulty } from '../types';

export function Explore() {
  const completedLessons = useAppStore((s) => s.completedLessons);
  const [query, setQuery] = useState('');
  const [diff, setDiff] = useState<'all' | Difficulty>('all');
  const [status, setStatus] = useState<'all' | 'todo' | 'done'>('all');
  const [showRoadmap, setShowRoadmap] = useState(false);

  const visibleCategories = CATEGORIES.filter((cat) => {
    const hasLesson = LESSONS.some((l) => l.categoryId === cat.id);
    return hasLesson || showRoadmap;
  });

  const filterLessons = (catId: string) =>
    LESSONS.filter((l) => {
      if (l.categoryId !== catId) return false;
      if (diff !== 'all' && l.difficulty !== diff) return false;
      const done = completedLessons.includes(l.id);
      if (status === 'done' && !done) return false;
      if (status === 'todo' && done) return false;
      const q = query.trim().toLowerCase();
      if (
        q &&
        !l.title.toLowerCase().includes(q) &&
        !l.description.toLowerCase().includes(q) &&
        !l.keywords.some((k) => k.toLowerCase().includes(q))
      ) {
        return false;
      }
      return true;
    });

  const totalMatches = useMemo(
    () => CATEGORIES.reduce((acc, c) => acc + filterLessons(c.id).length, 0),
    [query, diff, status, completedLessons]
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-txt-primary">Explore Curriculum</h1>
        <p className="text-sm text-txt-muted">
          Browse all {LESSONS.length} interactive lessons organized across the 8 pillars of game engine engineering.
        </p>
      </div>

      <div className="grid gap-3 rounded-2xl border border-border bg-bg-secondary p-4 md:grid-cols-[1fr_auto_auto_auto] items-center">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-txt-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by topic, algorithm, or math concept..."
            className="w-full rounded-xl border border-border bg-bg-primary py-2 pl-9 pr-3 text-xs text-txt-primary placeholder:text-txt-muted focus:border-cyan-500/50 focus:outline-none"
          />
        </div>
        <select
          value={diff}
          onChange={(e) => setDiff(e.target.value as 'all' | Difficulty)}
          className="rounded-xl border border-border bg-bg-primary px-3 py-2 text-xs text-txt-secondary"
        >
          <option value="all">All Difficulties</option>
          <option value="Beginner">Beginner</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Advanced">Advanced</option>
        </select>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as 'all' | 'todo' | 'done')}
          className="rounded-xl border border-border bg-bg-primary px-3 py-2 text-xs text-txt-secondary"
        >
          <option value="all">All Statuses</option>
          <option value="todo">Incomplete</option>
          <option value="done">Completed</option>
        </select>
        <div className="min-w-[200px]">
          <Toggle label="Show planned syllabus" checked={showRoadmap} onChange={setShowRoadmap} />
        </div>
      </div>

      {totalMatches === 0 && !showRoadmap ? (
        <div className="rounded-2xl border border-dashed border-border py-14 text-center text-sm text-txt-muted">
          No interactive lessons match your search.
        </div>
      ) : (
        <div className="space-y-10">
          {visibleCategories.map((cat) => {
            const catLessons = filterLessons(cat.id);
            const planned = showRoadmap
              ? ROADMAP_TOPICS.filter((r) => r.categoryId === cat.id)
              : [];
            if (catLessons.length === 0 && planned.length === 0) return null;
            return (
              <section key={cat.id} className="space-y-4">
                <div className="flex flex-col gap-1 border-b border-border pb-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="h-3 w-3 rounded-full" style={{ backgroundColor: cat.accent }} />
                    <h2 className="text-lg font-bold text-txt-primary">{cat.name}</h2>
                  </div>
                  <p className="text-xs text-txt-muted max-w-md sm:text-right">{cat.description}</p>
                </div>

                {catLessons.length > 0 && (
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {catLessons.map((lesson) => (
                      <LessonCard key={lesson.id} lesson={lesson} />
                    ))}
                  </div>
                )}

                {planned.length > 0 && (
                  <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                    {planned.map((topic) => (
                      <div
                        key={topic.title}
                        className="flex items-center justify-between gap-2 rounded-xl border border-dashed border-border bg-bg-secondary/50 px-3.5 py-2.5"
                      >
                        <div className="min-w-0">
                          <div className="truncate text-xs font-medium text-txt-secondary">
                            {topic.title}
                          </div>
                          <div className="text-[10px] text-txt-muted">Planned topic</div>
                        </div>
                        <DifficultyBadge difficulty={topic.difficulty} />
                      </div>
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
