import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ChevronRight,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  Target,
  ArrowLeft,
  ArrowRight,
  Menu,
  X,
  BookOpen,
} from 'lucide-react';
import { getAdjacentLessons, getLessonBySlug } from '../data/lessons';
import { getCategoryById } from '../data/categories';
import { getQuizForLesson } from '../data/quizzes';
import { SimulationRenderer } from '../simulations/SimulationRegistry';
import { LessonSidebar } from '../components/lessons/LessonSidebar';
import { CodeViewer } from '../components/lessons/CodeViewer';
import { QuizSection } from '../components/lessons/QuizSection';
import { DifficultyBadge, Button } from '../components/ui/Primitives';
import { MathBlock } from '../components/ui/MathBlock';
import { useAppStore } from '../stores/useAppStore';

export function LessonPage() {
  const { slug } = useParams<{ slug: string }>();
  const lesson = getLessonBySlug(slug ?? '');
  const completedLessons = useAppStore((s) => s.completedLessons);
  const toggleLessonComplete = useAppStore((s) => s.toggleLessonComplete);
  const completedChallenges = useAppStore((s) => s.completedChallenges);
  const markChallengeComplete = useAppStore((s) => s.markChallengeComplete);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [showHints, setShowHints] = useState(false);

  useEffect(() => {
    setShowHints(false);
    setMobileNavOpen(false);
  }, [slug]);

  if (!lesson) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-bold text-txt-primary">Lesson not found</h1>
        <p className="text-sm text-txt-muted">We couldn&apos;t locate that lesson in the curriculum.</p>
        <Link to="/explore" className="inline-flex text-sm font-semibold text-cyan-400 hover:underline">
          Browse all lessons
        </Link>
      </div>
    );
  }

  const category = getCategoryById(lesson.categoryId);
  const { prev, next } = getAdjacentLessons(lesson.id);
  const questions = getQuizForLesson(lesson.id);
  const isDone = completedLessons.includes(lesson.id);
  const challengeDone = completedChallenges.includes(lesson.id);

  return (
    <div className="mx-auto flex max-w-[1440px]">
      {/* Desktop persistent left sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-border bg-bg-secondary/40 px-3 py-6 sticky top-14 h-[calc(100vh-3.5rem)] overflow-y-auto">
        <LessonSidebar activeSlug={lesson.slug} />
      </aside>

      {/* Mobile drawer */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 lg:hidden"
          onClick={() => setMobileNavOpen(false)}
        >
          <aside
            className="h-full w-72 overflow-y-auto border-r border-border bg-bg-secondary p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm font-semibold text-txt-primary">Lessons</span>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className="rounded-lg p-1 text-txt-muted hover:text-txt-primary"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <LessonSidebar activeSlug={lesson.slug} onNavigate={() => setMobileNavOpen(false)} />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <article className="min-w-0 flex-1 px-4 py-6 sm:px-8 lg:px-10 max-w-5xl space-y-10">
        {/* Breadcrumb & Header */}
        <header className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs text-txt-muted">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                className="mr-1 inline-flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-bg-secondary text-txt-secondary lg:hidden"
                aria-label="Open lesson menu"
              >
                <Menu className="h-3.5 w-3.5" />
              </button>
              <Link to="/" className="hover:text-txt-primary">Home</Link>
              <ChevronRight className="h-3 w-3" />
              <Link to="/explore" className="hover:text-txt-primary">{category.shortName}</Link>
              <ChevronRight className="h-3 w-3" />
              <span className="text-txt-primary font-medium">{lesson.shortTitle}</span>
            </div>

            <Button
              size="sm"
              variant={isDone ? 'secondary' : 'primary'}
              onClick={() => toggleLessonComplete(lesson.id)}
            >
              <CheckCircle2 className={`h-3.5 w-3.5 ${isDone ? 'text-emerald-400' : ''}`} />
              {isDone ? 'Completed' : 'Mark Complete'}
            </Button>
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <DifficultyBadge difficulty={lesson.difficulty} />
              <span className="inline-flex items-center gap-1 text-xs text-txt-muted">
                <Clock className="h-3.5 w-3.5" />
                {lesson.durationMin} min read &amp; lab
              </span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-txt-primary sm:text-4xl">
              {lesson.title}
            </h1>
            <p className="text-sm sm:text-base leading-relaxed text-txt-secondary">
              {lesson.description}
            </p>
          </div>

          {/* Learning objectives */}
          <div className="rounded-2xl border border-border bg-bg-secondary/70 p-4">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-400">
              <Target className="h-3.5 w-3.5" />
              Learning Objectives
            </div>
            <ul className="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3 text-xs text-txt-secondary">
              {lesson.objectives.map((obj, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                  <span>{obj}</span>
                </li>
              ))}
            </ul>
          </div>
        </header>

        {/* Prominent Interactive Visualization */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-txt-primary">Interactive Laboratory</h2>
            <span className="text-[11px] font-mono text-txt-muted">Manipulate controls below</span>
          </div>
          <SimulationRenderer simKey={lesson.simulationKey} />
        </section>

        {/* What / Why / How */}
        <section className="grid gap-4 md:grid-cols-3">
          {[
            { title: 'What is it?', text: lesson.intro.what, accent: '#22d3ee' },
            { title: 'Why do we need it?', text: lesson.intro.why, accent: '#8b5cf6' },
            { title: 'How does it work?', text: lesson.intro.how, accent: '#10b981' },
          ].map((block) => (
            <div
              key={block.title}
              className="rounded-2xl border border-border bg-bg-secondary p-4 space-y-2"
            >
              <div
                className="text-xs font-bold uppercase tracking-wider"
                style={{ color: block.accent }}
              >
                {block.title}
              </div>
              <p className="text-xs sm:text-[13px] leading-relaxed text-txt-secondary">
                {block.text}
              </p>
            </div>
          ))}
        </section>

        {/* Step-by-step breakdown */}
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-txt-primary">Step-by-Step Breakdown</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {lesson.steps.map((step, i) => (
              <div key={i} className="rounded-2xl border border-border bg-bg-secondary p-4 space-y-1.5">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-purple-500/20 font-mono text-xs font-bold text-purple-300">
                    {i + 1}
                  </span>
                  <h3 className="text-sm font-semibold text-txt-primary">{step.title}</h3>
                </div>
                <p className="pl-8 text-xs leading-relaxed text-txt-secondary">{step.description}</p>
                <p className="pl-8 text-[11px] font-medium text-cyan-400">
                  Key takeaway: {step.keyTakeaway}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Formulas */}
        {lesson.formulas.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-lg font-bold text-txt-primary">Mathematical Foundation</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {lesson.formulas.map((f, i) => (
                <div
                  key={i}
                  className="rounded-2xl border border-border bg-bg-secondary p-5 space-y-2 overflow-x-auto"
                >
                  <div className="text-xs font-semibold text-purple-400">{f.label}</div>
                  <div className="py-1 text-base">
                    <MathBlock latex={f.latex} />
                  </div>
                  <p className="text-xs text-txt-muted">{f.explanation}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Code examples + JS Sandbox */}
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-txt-primary">Implementation Examples</h2>
          <CodeViewer examples={lesson.codeExamples} jsPlaygroundCode={lesson.jsPlaygroundCode} />
        </section>

        {/* Common mistakes & Real-world engines */}
        <section className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-amber-500/25 bg-amber-500/5 p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
              <AlertTriangle className="h-4 w-4" />
              Common Mistakes
            </div>
            {lesson.commonMistakes.map((m, i) => (
              <div key={i} className="space-y-1 text-xs">
                <div className="font-medium text-txt-primary">Avoid: {m.mistake}</div>
                <div className="text-txt-secondary">Fix: {m.fix}</div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-blue-500/25 bg-blue-500/5 p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-400">
              <BookOpen className="h-4 w-4" />
              In Production Engines
            </div>
            <ul className="space-y-2 text-xs leading-relaxed text-txt-secondary">
              {lesson.realWorldExamples.map((ex, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-400" />
                  <span>{ex}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Practice Challenge */}
        <section className="rounded-2xl border border-purple-500/30 bg-purple-500/5 p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-purple-300">
              <Lightbulb className="h-4 w-4" />
              Practice Challenge: {lesson.challenge.title}
            </div>
            <Button
              size="sm"
              variant={challengeDone ? 'secondary' : 'primary'}
              onClick={() => markChallengeComplete(lesson.id)}
            >
              <CheckCircle2 className={`h-3.5 w-3.5 ${challengeDone ? 'text-emerald-400' : ''}`} />
              {challengeDone ? 'Challenge Done' : 'Mark Tried'}
            </Button>
          </div>
          <p className="text-xs sm:text-sm text-txt-secondary">{lesson.challenge.description}</p>
          <p className="text-xs text-cyan-400 font-medium">Goal: {lesson.challenge.goal}</p>
          <button
            type="button"
            onClick={() => setShowHints((h) => !h)}
            className="text-xs font-medium text-purple-300 hover:underline"
          >
            {showHints ? 'Hide hints' : 'Need a hint?'}
          </button>
          {showHints && (
            <ul className="space-y-1 pl-4 list-disc text-xs text-txt-muted">
              {lesson.challenge.hints.map((h, i) => (
                <li key={i}>{h}</li>
              ))}
            </ul>
          )}
        </section>

        {/* Knowledge Quiz */}
        {questions.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-lg font-bold text-txt-primary">Knowledge Check</h2>
            <QuizSection lessonId={lesson.id} questions={questions} />
          </section>
        )}

        {/* Prev / Next lesson navigation */}
        <footer className="flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
          {prev ? (
            <Link
              to={`/lessons/${prev.slug}`}
              className="flex items-center gap-3 rounded-xl border border-border bg-bg-secondary px-4 py-3 text-left transition hover:border-border-strong"
            >
              <ArrowLeft className="h-4 w-4 text-cyan-400" />
              <div>
                <div className="text-[10px] uppercase text-txt-muted">Previous</div>
                <div className="text-xs font-semibold text-txt-primary">{prev.title}</div>
              </div>
            </Link>
          ) : (
            <div />
          )}
          {next && (
            <Link
              to={`/lessons/${next.slug}`}
              className="flex items-center justify-end gap-3 rounded-xl border border-border bg-bg-secondary px-4 py-3 text-right transition hover:border-border-strong"
            >
              <div>
                <div className="text-[10px] uppercase text-txt-muted">Next Lesson</div>
                <div className="text-xs font-semibold text-txt-primary">{next.title}</div>
              </div>
              <ArrowRight className="h-4 w-4 text-cyan-400" />
            </Link>
          )}
        </footer>
      </article>
    </div>
  );
}
