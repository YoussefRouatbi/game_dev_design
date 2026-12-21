import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, ArrowRight } from 'lucide-react';
import { LESSONS } from '../../data/lessons';
import { getCategoryById } from '../../data/categories';
import { useAppStore } from '../../stores/useAppStore';
import { DifficultyBadge } from '../ui/Primitives';

export function SearchModal() {
  const open = useAppStore((s) => s.searchOpen);
  const setOpen = useAppStore((s) => s.setSearchOpen);
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen(!open);
      } else if (e.key === 'Escape' && open) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, setOpen]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return LESSONS.slice(0, 8);
    return LESSONS.filter((l) => {
      const cat = getCategoryById(l.categoryId).name.toLowerCase();
      return (
        l.title.toLowerCase().includes(q) ||
        l.description.toLowerCase().includes(q) ||
        cat.includes(q) ||
        l.keywords.some((k) => k.toLowerCase().includes(q)) ||
        l.mathConcepts.some((m) => m.toLowerCase().includes(q))
      );
    });
  }, [query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 px-4 pt-20 backdrop-blur-sm"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-border-strong bg-bg-secondary shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-border px-4 py-3">
          <Search className="h-4 w-4 text-cyan-400" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search lessons, math concepts, algorithms (e.g. A*, lerp, ECS)..."
            className="flex-1 bg-transparent text-sm text-txt-primary placeholder:text-txt-muted focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-lg p-1 text-txt-muted hover:bg-bg-tertiary hover:text-txt-primary"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="max-h-96 overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="py-10 text-center text-xs text-txt-muted">
              No lessons match &quot;{query}&quot;.
            </div>
          ) : (
            results.map((l) => {
              const cat = getCategoryById(l.categoryId);
              return (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    navigate(`/lessons/${l.slug}`);
                  }}
                  className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-bg-tertiary"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: cat.accent }} />
                      <span className="truncate text-sm font-medium text-txt-primary">{l.title}</span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-txt-muted">{l.description}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <DifficultyBadge difficulty={l.difficulty} />
                    <ArrowRight className="h-3.5 w-3.5 text-txt-muted" />
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
