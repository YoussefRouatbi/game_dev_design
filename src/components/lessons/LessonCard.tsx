import { Link } from 'react-router-dom';
import { Clock, CheckCircle2, ArrowRight } from 'lucide-react';
import { Lesson } from '../../types';
import { getCategoryById } from '../../data/categories';
import { DifficultyBadge } from '../ui/Primitives';
import { LessonThumbnail } from './LessonThumbnail';
import { useAppStore } from '../../stores/useAppStore';

export function LessonCard({ lesson }: { lesson: Lesson }) {
  const category = getCategoryById(lesson.categoryId);
  const completed = useAppStore((s) => s.completedLessons.includes(lesson.id));

  return (
    <Link
      to={`/lessons/${lesson.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-bg-secondary transition-all duration-200 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-glow"
    >
      <LessonThumbnail simKey={lesson.simulationKey} accent={category.accent} />

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span
            className="text-[10px] font-semibold uppercase tracking-wider"
            style={{ color: category.accent }}
          >
            {category.shortName}
          </span>
          {completed ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-400">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Done
            </span>
          ) : (
            <DifficultyBadge difficulty={lesson.difficulty} />
          )}
        </div>

        <h3 className="text-sm font-semibold text-txt-primary group-hover:text-cyan-400 transition-colors">
          {lesson.title}
        </h3>
        <p className="mt-1.5 flex-1 text-xs leading-relaxed text-txt-muted line-clamp-2">
          {lesson.description}
        </p>

        <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-[11px] text-txt-muted">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {lesson.durationMin} min
          </span>
          <span className="inline-flex items-center gap-1 font-medium text-txt-secondary group-hover:text-cyan-400 transition-colors">
            Launch Lab
            <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
