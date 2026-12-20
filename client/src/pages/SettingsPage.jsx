import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Database,
  Moon,
  RefreshCw,
  RotateCcw,
  Sun,
  User,
  XCircle,
} from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';
import { checkHealth } from '../services/applicationService';
import { PAGE_SIZE_OPTIONS } from '../utils/constants';
import { formatUptime } from '../utils/formatters';

const SettingsPage = () => {
  const { settings, updateSetting, resetSettings } = useSettings();
  const { toast } = useToast();

  const [health, setHealth] = useState(null);
  const [checkingHealth, setCheckingHealth] = useState(false);

  const fetchHealth = useCallback(async () => {
    try {
      setCheckingHealth(true);
      const data = await checkHealth();
      setHealth({ ...data, reachable: true });
    } catch (error) {
      setHealth({
        reachable: false,
        status: 'offline',
        database: error.response?.data?.database || 'disconnected',
      });
    } finally {
      setCheckingHealth(false);
    }
  }, []);

  useEffect(() => {
    fetchHealth();
  }, [fetchHealth]);

  const handleReset = () => {
    resetSettings();
    toast.info('Preferences reset to default values.');
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-navy-900 dark:text-white">
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Customize your ApplyTrack interface and verify live backend connectivity.
        </p>
      </div>

      {/* Appearance */}
      <section className="card p-6">
        <div className="mb-4">
          <h2 className="text-base font-semibold text-navy-900 dark:text-white">Appearance</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Choose a light or dark dashboard theme. Saved automatically in your browser.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => updateSetting('theme', 'light')}
            className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-all ${
              settings.theme === 'light'
                ? 'border-brand-500 bg-brand-50/60 ring-2 ring-brand-500/20 dark:bg-brand-950/30'
                : 'border-slate-200 dark:border-navy-700 hover:bg-slate-50 dark:hover:bg-navy-800/50'
            }`}
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-amber-500 shadow-sm border border-slate-200">
              <Sun className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-navy-900 dark:text-white">Light Theme</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Clean white cards and slate canvas
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => updateSetting('theme', 'dark')}
            className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-all ${
              settings.theme === 'dark'
                ? 'border-brand-500 bg-brand-50/60 ring-2 ring-brand-500/20 dark:bg-brand-950/30'
                : 'border-slate-200 dark:border-navy-700 hover:bg-slate-50 dark:hover:bg-navy-800/50'
            }`}
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-900 text-brand-400 shadow-sm border border-navy-700">
              <Moon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-navy-900 dark:text-white">Dark Theme</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Low-glare navy palette for night sessions
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* Profile Display */}
      <section className="card p-6">
        <div className="mb-4 flex items-center gap-2">
          <User className="h-4 w-4 text-brand-600 dark:text-brand-400" />
          <h2 className="text-base font-semibold text-navy-900 dark:text-white">
            Profile Display
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="displayName" className="label-text">
              Display Name
            </label>
            <input
              id="displayName"
              type="text"
              value={settings.displayName}
              onChange={(e) => updateSetting('displayName', e.target.value)}
              className="input-field"
              maxLength={60}
            />
          </div>
          <div>
            <label htmlFor="displayRole" className="label-text">
              Headline / Role
            </label>
            <input
              id="displayRole"
              type="text"
              value={settings.displayRole}
              onChange={(e) => updateSetting('displayRole', e.target.value)}
              className="input-field"
              maxLength={60}
            />
          </div>
        </div>
      </section>

      {/* Table Preferences */}
      <section className="card p-6">
        <div className="mb-4">
          <h2 className="text-base font-semibold text-navy-900 dark:text-white">
            Application Table Preferences
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Configure default rows per page and table spacing.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="tableDensity" className="label-text">
              Row Density
            </label>
            <select
              id="tableDensity"
              value={settings.tableDensity}
              onChange={(e) => updateSetting('tableDensity', e.target.value)}
              className="input-field"
            >
              <option value="comfortable">Comfortable</option>
              <option value="compact">Compact</option>
            </select>
          </div>

          <div>
            <label htmlFor="defaultPageSize" className="label-text">
              Default Rows Per Page
            </label>
            <select
              id="defaultPageSize"
              value={settings.defaultPageSize}
              onChange={(e) => updateSetting('defaultPageSize', Number(e.target.value))}
              className="input-field"
            >
              {PAGE_SIZE_OPTIONS.map((size) => (
                <option key={size} value={size}>
                  {size} applications per page
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Backend & Database Health */}
      <section className="card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Database className="h-4 w-4 text-brand-600 dark:text-brand-400" />
            <h2 className="text-base font-semibold text-navy-900 dark:text-white">
              System &amp; Database Status
            </h2>
          </div>
          <button
            type="button"
            onClick={fetchHealth}
            disabled={checkingHealth}
            className="btn-secondary px-3 py-1.5 text-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${checkingHealth ? 'animate-spin' : ''}`} />
            Refresh Status
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-100 dark:border-navy-800 bg-slate-50/70 dark:bg-navy-800/40 p-3.5">
            <p className="text-xs text-slate-500 dark:text-slate-400">API Server</p>
            <div className="mt-1 flex items-center gap-1.5 text-sm font-semibold">
              {health?.reachable ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-emerald-700 dark:text-emerald-400">Online</span>
                </>
              ) : (
                <>
                  <XCircle className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                  <span className="text-rose-700 dark:text-rose-400">Offline</span>
                </>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-slate-100 dark:border-navy-800 bg-slate-50/70 dark:bg-navy-800/40 p-3.5">
            <p className="text-xs text-slate-500 dark:text-slate-400">MongoDB Connection</p>
            <p className="mt-1 text-sm font-semibold capitalize text-navy-900 dark:text-white">
              {health?.database || 'Checking...'}
            </p>
          </div>

          <div className="rounded-xl border border-slate-100 dark:border-navy-800 bg-slate-50/70 dark:bg-navy-800/40 p-3.5">
            <p className="text-xs text-slate-500 dark:text-slate-400">Server Uptime</p>
            <p className="mt-1 text-sm font-semibold text-navy-900 dark:text-white tabular-nums">
              {health?.uptimeSeconds !== undefined ? formatUptime(health.uptimeSeconds) : '—'}
            </p>
          </div>
        </div>
      </section>

      <div className="flex justify-end">
        <button type="button" onClick={handleReset} className="btn-secondary">
          <RotateCcw className="h-4 w-4" />
          Reset Preferences
        </button>
      </div>
    </div>
  );
};

export default SettingsPage;
