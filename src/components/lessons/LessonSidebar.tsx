import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronRight, CheckCircle2, Circle } from 'lucide-react';
import { CATEGORIES } from '../../data/categories';
import { LESSONS } from '../../data/lessons';
import { useAppStore } from '../../stores/useAppStore';
import { cn } from '../../utils/cn';

export function LessonSidebar({ activeSlug, onNavigate }: { activeSlug: string; onNavigate?: () => void }) {
  const completedLessons = useAppStore((s) => s.completedLessons);
  const [openCats, setOpenCats] = useState<Record<string, boolean>>(() => {
    const map: Record<string, boolean> = {};
    CATEGORIES.forEach((c) => (map[c.id] = true));
    return map;
  });

  const activeCats = CATEGORIES.filter((cat) => LESSONS.some((l) => l.categoryId === cat.id));

  return (
    <nav className="space-y-3">
      {activeCats.map((cat) => {
        const catLessons = LESSONS.filter((l) => l.categoryId === cat.id);
        const isOpen = openCats[cat.id];
        return (
          <div key={cat.id} className="space-y-1">
            <button
              type="button"
              onClick={() => setOpenCats((prev) => ({ ...prev, [cat.id]: !prev[cat.id] }))}
              className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-txt-muted hover:text-txt-primary transition"
            >
              <span className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: cat.accent }} />
                {cat.shortName}
              </span>
              {isOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
            </button>
            {isOpen && (
              <div className="space-y-0.5 pl-2">
                {catLessons.map((lesson) => {
                  const active = lesson.slug === activeSlug;
                  const done = completedLessons.includes(lesson.id);
                  return (
                    <Link
                      key={lesson.id}
                      to={`/lessons/${lesson.slug}`}
                      onClick={onNavigate}
                      className={cn(
                        'flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs transition',
                        active
                          ? 'bg-cyan-500/15 text-cyan-300 font-semibold border border-cyan-500/30'
                          : 'text-txt-secondary hover:bg-bg-tertiary hover:text-txt-primary border border-transparent'
                      )}
                    >
                      {done ? (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      ) : (
                        <Circle className="h-3.5 w-3.5 shrink-0 text-txt-muted/60" />
                      )}
                      <span className="truncate">{lesson.shortTitle}</span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );
}
