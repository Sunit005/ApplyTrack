import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, CheckCircle2, Menu } from 'lucide-react';
import SearchBar from './SearchBar';
import { formatHeaderDate, getInitials } from '../utils/formatters';
import { useSettings } from '../context/SettingsContext';

const Navbar = ({ onOpenSidebar }) => {
  const navigate = useNavigate();
  const { settings } = useSettings();
  const [globalSearch, setGlobalSearch] = useState('');

  const handleGlobalSearchSubmit = (value) => {
    const trimmed = value.trim();
    if (trimmed) {
      navigate(`/applications?search=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/applications');
    }
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200/80 dark:border-navy-800 bg-white/90 dark:bg-navy-900/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      <div className="flex flex-1 items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label="Open navigation menu"
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-navy-900 lg:hidden dark:text-slate-400 dark:hover:bg-navy-800"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Compact mobile brand */}
        <div className="flex items-center gap-2 lg:hidden">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy-900 dark:bg-brand-600 text-white">
            <CheckCircle2 className="h-4 w-4 text-brand-400 dark:text-white" aria-hidden="true" />
          </div>
          <span className="font-bold tracking-tight text-navy-900 dark:text-white">ApplyTrack</span>
        </div>

        {/* Global Search (desktop/tablet) */}
        <SearchBar
          value={globalSearch}
          onChange={setGlobalSearch}
          onSubmit={handleGlobalSearchSubmit}
          placeholder="Search company or role and press Enter..."
          className="hidden w-full max-w-md sm:block"
        />
      </div>

      <div className="flex items-center gap-3 sm:gap-4 shrink-0">
        {/* Current date */}
        <div className="hidden items-center gap-1.5 rounded-lg border border-slate-200/80 dark:border-navy-700 bg-slate-50/70 dark:bg-navy-800/60 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 md:flex">
          <Calendar className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" aria-hidden="true" />
          <span>{formatHeaderDate()}</span>
        </div>

        {/* User profile placeholder */}
        <button
          type="button"
          onClick={() => navigate('/settings')}
          className="flex items-center gap-2.5 rounded-lg px-1.5 py-1 transition-colors hover:bg-slate-100 dark:hover:bg-navy-800"
          title="Open profile & settings"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-600 text-xs font-semibold text-white">
            {getInitials(settings.displayName)}
          </div>
          <div className="hidden text-left xl:block">
            <p className="text-xs font-semibold text-navy-900 dark:text-white leading-tight">
              {settings.displayName}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
              {settings.displayRole}
            </p>
          </div>
        </button>
      </div>
    </header>
  );
};

export default Navbar;
