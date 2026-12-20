import { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Briefcase,
  CalendarDays,
  CheckCircle2,
  LayoutDashboard,
  Settings,
  X,
} from 'lucide-react';
import { checkHealth } from '../services/applicationService';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/applications', label: 'My Applications', icon: Briefcase },
  { to: '/calendar', label: 'Calendar', icon: CalendarDays },
  { to: '/settings', label: 'Settings', icon: Settings },
];

const Sidebar = ({ isOpen, onClose }) => {
  const [apiStatus, setApiStatus] = useState('checking');

  useEffect(() => {
    let active = true;
    const probe = async () => {
      try {
        const res = await checkHealth();
        if (active) setApiStatus(res.status === 'ok' ? 'connected' : 'degraded');
      } catch {
        if (active) setApiStatus('offline');
      }
    };
    probe();
    return () => {
      active = false;
    };
  }, []);

  const statusMeta = {
    checking: { dot: 'bg-slate-400', label: 'Checking API...' },
    connected: { dot: 'bg-emerald-500', label: 'API & DB Connected' },
    degraded: { dot: 'bg-amber-500', label: 'DB Disconnected' },
    offline: { dot: 'bg-rose-500', label: 'API Unreachable' },
  }[apiStatus];

  const navContent = (
    <div className="flex h-full flex-col bg-white dark:bg-navy-900 border-r border-slate-200/80 dark:border-navy-800">
      {/* Brand header */}
      <div className="flex h-16 items-center justify-between border-b border-slate-100 dark:border-navy-800 px-5">
        <NavLink to="/" className="flex items-center gap-2.5" onClick={onClose}>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy-900 dark:bg-brand-600 text-white shadow-sm">
            <CheckCircle2 className="h-5 w-5 text-brand-400 dark:text-white" aria-hidden="true" />
          </div>
          <div>
            <span className="block text-base font-bold tracking-tight text-navy-900 dark:text-white leading-none">
              ApplyTrack
            </span>
            <span className="mt-0.5 block text-[10px] font-medium uppercase tracking-wider text-slate-400">
              Career Pipeline
            </span>
          </div>
        </NavLink>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation menu"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 lg:hidden dark:hover:bg-navy-800"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav aria-label="Main navigation" className="flex-1 space-y-1 px-3 py-4">
        <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          Menu
        </p>
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onClose}
            className={({ isActive }) =>
              `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
                isActive
                  ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/50 dark:text-brand-400'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-navy-900 dark:text-slate-400 dark:hover:bg-navy-800/70 dark:hover:text-white'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                    isActive
                      ? 'text-brand-600 dark:text-brand-400'
                      : 'text-slate-400 group-hover:text-navy-700 dark:group-hover:text-slate-200'
                  }`}
                  aria-hidden="true"
                />
                <span>{label}</span>
                {isActive && (
                  <span
                    className="ml-auto h-1.5 w-1.5 rounded-full bg-brand-500"
                    aria-hidden="true"
                  />
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom connection indicator */}
      <div className="border-t border-slate-100 dark:border-navy-800 p-4">
        <NavLink
          to="/settings"
          onClick={onClose}
          className="flex items-center gap-2.5 rounded-lg bg-slate-50 dark:bg-navy-800/60 px-3 py-2.5 text-xs font-medium text-slate-600 dark:text-slate-300 transition-colors hover:bg-slate-100 dark:hover:bg-navy-800"
        >
          <span className={`h-2 w-2 rounded-full ${statusMeta.dot}`} aria-hidden="true" />
          <span className="truncate">{statusMeta.label}</span>
        </NavLink>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        {navContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {isOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-navy-950/40 backdrop-blur-[1px]"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[80vw]">{navContent}</aside>
        </div>
      )}
    </>
  );
};

export default Sidebar;
