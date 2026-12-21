import React, { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Search, Sun, Moon, Menu, X, Compass, Instagram } from 'lucide-react';
import { useAppStore } from '../../stores/useAppStore';
import { LESSONS } from '../../data/lessons';
import { SearchModal } from './SearchModal';
import { cn } from '../../utils/cn';

const NAV_LINKS = [
  { to: '/explore', label: 'Explore' },
  { to: '/learning-paths', label: 'Learning Paths' },
  { to: '/playground', label: 'Playground' },
  { to: '/progress', label: 'Progress' },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const theme = useAppStore((s) => s.theme);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const completedCount = useAppStore((s) => s.completedLessons.length);
  const setSearchOpen = useAppStore((s) => s.setSearchOpen);
  const [mobileOpen, setMobileOpen] = useState(false);

  const totalLessons = LESSONS.length;
  const pct = Math.round((completedCount / totalLessons) * 100);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark', 'light');
    root.classList.add(theme);
  }, [theme]);

  return (
    <div className="flex min-h-screen flex-col bg-bg text-txt-primary">
      <header className="sticky top-0 z-40 border-b border-border bg-bg/85 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-500/30 bg-bg-tertiary">
              <Compass className="h-4 w-4 text-cyan-400" />
            </div>
            <span className="text-sm font-bold tracking-tight text-txt-primary">
              GameDev <span className="text-cyan-400">Lab</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition',
                    isActive
                      ? 'bg-bg-tertiary text-cyan-400'
                      : 'text-txt-secondary hover:bg-bg-tertiary/70 hover:text-txt-primary'
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex h-8 items-center gap-2 rounded-lg border border-border bg-bg-secondary px-2.5 text-xs text-txt-muted transition hover:border-border-strong hover:text-txt-primary"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden rounded border border-border bg-bg-tertiary px-1.5 py-0.5 font-mono text-[10px] lg:inline">
                Ctrl K
              </kbd>
            </button>

            <a
              href="https://www.instagram.com/youssef__rouatbi"
              target="_blank"
              rel="noopener noreferrer"
              title="Instagram — @youssef__rouatbi"
              aria-label="Instagram profile @youssef__rouatbi"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-bg-secondary text-txt-secondary transition hover:border-pink-500/40 hover:text-pink-400"
            >
              <Instagram className="h-3.5 w-3.5" />
            </a>

            <Link
              to="/progress"
              className="hidden sm:inline-flex h-8 items-center gap-2 rounded-lg border border-border bg-bg-secondary px-2.5 text-[11px] font-medium text-txt-secondary hover:border-border-strong"
              title="Your learning progress"
            >
              <div className="h-1.5 w-12 overflow-hidden rounded-full bg-bg-tertiary">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-purple-500 transition-all"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <span className="font-mono text-cyan-400">{pct}%</span>
            </Link>

            <button
              type="button"
              onClick={toggleTheme}
              title="Toggle theme"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-bg-secondary text-txt-secondary hover:border-border-strong hover:text-txt-primary"
            >
              {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-bg-secondary text-txt-secondary md:hidden"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="border-t border-border bg-bg-secondary px-4 py-3 md:hidden">
            <div className="flex flex-col gap-1">
              {NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'rounded-lg px-3 py-2 text-sm font-medium',
                      isActive ? 'bg-cyan-500/15 text-cyan-400' : 'text-txt-secondary hover:bg-bg-tertiary'
                    )
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-border bg-bg-secondary/60 py-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <div className="text-sm font-semibold text-txt-primary">
              GameDev <span className="text-cyan-400">Lab</span>
            </div>
            <p className="mt-1 text-xs text-txt-muted">
              Interactive game engine education — 100% client-side, zero accounts required.
            </p>
          </div>
          <div className="flex flex-wrap gap-4 text-xs text-txt-muted">
            <Link to="/explore" className="hover:text-txt-primary">Explore</Link>
            <Link to="/learning-paths" className="hover:text-txt-primary">Learning Paths</Link>
            <Link to="/playground" className="hover:text-txt-primary">Playground</Link>
            <Link to="/progress" className="hover:text-txt-primary">Progress</Link>
          </div>
        </div>
      </footer>

      <SearchModal />
    </div>
  );
}
