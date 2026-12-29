import {
  BookOpen,
  Cloud,
  CloudOff,
  Database,
  Flame,
  Layers,
  Loader2,
  Map as MapIcon,
  Moon,
  Sun,
  Timer,
  AlertCircle,
} from 'lucide-react';
import type React from 'react';
import { NavLink } from 'react-router-dom';
import { useApp } from '../store/AppContext';

export function Layout({ children }: { children: React.ReactNode }) {
  const { stats, syncStatus, pendingCount, theme, toggleTheme } = useApp();

  const navItems = [
    { to: '/', label: 'Roadmap', icon: MapIcon, end: true },
    { to: '/study', label: 'Study', icon: BookOpen },
    { to: '/recall', label: 'Recall', icon: Layers, badge: stats.dueCount },
    { to: '/mock', label: 'Mock', icon: Timer },
    { to: '/manage', label: 'Manage', icon: Database },
  ];

  const syncMeta = (() => {
    switch (syncStatus) {
      case 'syncing':
      case 'loading':
        return { icon: Loader2, text: 'Syncing…', cls: 'text-[var(--primary)]', spin: true };
      case 'synced':
        return { icon: Cloud, text: 'Synced', cls: 'text-[var(--success)]', spin: false };
      case 'preview':
        return { icon: CloudOff, text: 'Local preview', cls: 'text-[var(--warning)]', spin: false };
      case 'offline':
        return {
          icon: CloudOff,
          text: pendingCount > 0 ? `${pendingCount} offline` : 'Offline',
          cls: 'text-[var(--warning)]',
          spin: false,
        };
      case 'error':
        return {
          icon: AlertCircle,
          text: pendingCount > 0 ? `${pendingCount} pending` : 'Sync error',
          cls: 'text-[var(--danger)]',
          spin: false,
        };
      default:
        return { icon: Cloud, text: 'Ready', cls: 'text-[var(--muted)]', spin: false };
    }
  })();

  const SyncIcon = syncMeta.icon;

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] flex flex-col">
      <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur">
        <div className="max-w-7xl mx-auto px-3 sm:px-5 h-14 flex items-center justify-between gap-2">
          {/* Brand */}
          <NavLink to="/" className="flex items-center gap-2.5 shrink-0 focus-ring rounded-lg">
            <div className="w-8 h-8 rounded-lg bg-[var(--primary)] text-[var(--primary-fg)] flex items-center justify-center font-mono font-bold text-xs">
              JV
            </div>
            <div className="hidden xl:block leading-tight">
              <div className="text-sm font-semibold tracking-tight text-[var(--text)]">
                Backend Prep Hub
              </div>
              <div className="text-[11px] text-[var(--muted)]">Java · Spring · Microservices</div>
            </div>
          </NavLink>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Primary navigation">
            {navItems.map(({ to, label, icon: Icon, end, badge }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `focus-ring flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                    isActive
                      ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                      : 'text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-2)]'
                  }`
                }
              >
                <Icon size={14} />
                <span>{label}</span>
                {typeof badge === 'number' && badge > 0 && (
                  <span className="ml-0.5 px-1.5 py-0.5 rounded-full text-[11px] font-mono tabular-nums bg-[var(--primary)] text-[var(--primary-fg)] leading-none">
                    {badge}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Right status cluster */}
          <div className="flex items-center gap-2 shrink-0">
            {stats.streak > 0 && (
              <span
                className="hidden sm:inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[var(--warning-soft)] text-[var(--warning)] text-xs font-medium font-mono tabular-nums"
                title="Active study streak"
              >
                <Flame size={12} />
                {stats.streak}d
              </span>
            )}
            <NavLink
              to="/manage"
              className={`focus-ring inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[var(--border)] bg-[var(--surface-2)] text-xs font-medium ${syncMeta.cls}`}
              title="Open Sync & Manage console"
            >
              <SyncIcon size={12} className={syncMeta.spin ? 'animate-spin' : ''} />
              <span className="hidden sm:inline">{syncMeta.text}</span>
            </NavLink>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle light/dark theme"
              className="focus-ring w-8 h-8 rounded-lg border border-[var(--border)] bg-[var(--surface-2)] text-[var(--muted)] hover:text-[var(--text)] flex items-center justify-center transition"
            >
              {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
            </button>
          </div>
        </div>

        {/* Mobile & tablet scrollable nav */}
        <nav
          className="lg:hidden flex items-center gap-1 overflow-x-auto thin-scroll px-3 pb-2 whitespace-nowrap [-webkit-overflow-scrolling:touch]"
          aria-label="Mobile navigation"
        >
          {navItems.map(({ to, label, icon: Icon, end, badge }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `focus-ring shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition ${
                  isActive
                    ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                    : 'text-[var(--muted)] hover:bg-[var(--surface-2)]'
                }`
              }
            >
              <Icon size={13} />
              <span>{label}</span>
              {typeof badge === 'number' && badge > 0 && (
                <span className="px-1.5 py-0.5 rounded-full text-[11px] font-mono tabular-nums bg-[var(--primary)] text-[var(--primary-fg)] leading-none">
                  {badge}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-5 py-4 sm:py-6 min-w-0">
        {children}
      </main>
    </div>
  );
}
