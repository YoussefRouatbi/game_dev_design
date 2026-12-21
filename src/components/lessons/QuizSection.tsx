import { useState } from 'react';
import { CheckCircle2, XCircle, RotateCcw } from 'lucide-react';
import { QuizQuestion } from '../../types';
import { useAppStore } from '../../stores/useAppStore';
import { Button } from '../ui/Primitives';
import { cn } from '../../utils/cn';

interface QuizSectionProps {
  lessonId: string;
  questions: QuizQuestion[];
}

export function QuizSection({ lessonId, questions }: QuizSectionProps) {
  const recordQuizScore = useAppStore((s) => s.recordQuizScore);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  if (questions.length === 0) return null;

  const correctCount = questions.filter((q) => answers[q.id] === q.correctIndex).length;
  const allAnswered = questions.every((q) => answers[q.id] !== undefined);

  const handleSubmit = () => {
    setSubmitted(true);
    recordQuizScore(lessonId, correctCount, questions.length);
  };

  const handleRetry = () => {
    setAnswers({});
    setSubmitted(false);
  };

  return (
    <div className="space-y-4">
      {questions.map((q, qi) => {
        const chosen = answers[q.id];
        const isCorrect = chosen === q.correctIndex;
        return (
          <div key={q.id} className="rounded-2xl border border-border bg-bg-secondary p-4 sm:p-5 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-medium text-txt-primary">
                <span className="mr-2 font-mono text-xs text-cyan-400">Q{qi + 1}.</span>
                {q.prompt}
              </p>
              <span className="shrink-0 rounded-full border border-border bg-bg-tertiary px-2 py-0.5 text-[10px] font-medium text-txt-muted">
                {q.type === 'predict-result' ? 'Predict Output' : 'Multiple Choice'}
              </span>
            </div>

            {q.codeSnippet && (
              <pre className="rounded-xl border border-border bg-[#060a12] px-3.5 py-2.5 font-mono text-xs text-cyan-300 overflow-x-auto">
                {q.codeSnippet}
              </pre>
            )}

            <div className="grid gap-2">
              {q.options.map((opt, oi) => {
                const isSelected = chosen === oi;
                const showRight = submitted && oi === q.correctIndex;
                const showWrong = submitted && isSelected && oi !== q.correctIndex;
                return (
                  <button
                    key={oi}
                    type="button"
                    disabled={submitted}
                    onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oi }))}
                    className={cn(
                      'flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left text-xs transition',
                      showRight
                        ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300'
                        : showWrong
                        ? 'border-rose-500/60 bg-rose-500/15 text-rose-300'
                        : isSelected
                        ? 'border-cyan-500/60 bg-cyan-500/15 text-txt-primary'
                        : 'border-border bg-bg-tertiary/40 text-txt-secondary hover:border-border-strong'
                    )}
                  >
                    <span>{opt}</span>
                    {showRight && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />}
                    {showWrong && <XCircle className="h-4 w-4 shrink-0 text-rose-400" />}
                  </button>
                );
              })}
            </div>

            {submitted && (
              <div
                className={cn(
                  'rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed',
                  isCorrect
                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                    : 'border-amber-500/30 bg-amber-500/10 text-amber-200'
                )}
              >
                <span className="font-semibold">{isCorrect ? 'Correct! ' : 'Explanation: '}</span>
                {q.explanation}
              </div>
            )}
          </div>
        );
      })}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-bg-tertiary/40 px-4 py-3">
        {!submitted ? (
          <>
            <span className="text-xs text-txt-muted">
              Answered {Object.keys(answers).length} / {questions.length}
            </span>
            <Button variant="primary" size="sm" disabled={!allAnswered} onClick={handleSubmit}>
              Check Answers
            </Button>
          </>
        ) : (
          <>
            <span className="text-sm font-semibold text-txt-primary">
              Score:{' '}
              <span className={correctCount === questions.length ? 'text-emerald-400' : 'text-amber-400'}>
                {correctCount} / {questions.length}
              </span>
              {correctCount === questions.length && ' — Lesson marked complete!'}
            </span>
            <Button size="sm" onClick={handleRetry}>
              <RotateCcw className="h-3.5 w-3.5" />
              Retry Quiz
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
