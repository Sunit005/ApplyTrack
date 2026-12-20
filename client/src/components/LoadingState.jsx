import { Loader2 } from 'lucide-react';

export const LoadingSpinner = ({ label = 'Loading...' }) => (
  <div className="flex flex-col items-center justify-center gap-3 py-12 text-slate-500 dark:text-slate-400">
    <Loader2 className="h-6 w-6 animate-spin text-brand-600" aria-hidden="true" />
    <span className="text-sm">{label}</span>
  </div>
);

export const DashboardSkeleton = () => (
  <div className="space-y-6 animate-pulse" aria-label="Loading dashboard">
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
      {[1, 2, 3, 4, 5].map((item) => (
        <div key={item} className="card h-28 p-5">
          <div className="h-3 w-20 rounded bg-slate-200 dark:bg-navy-800" />
          <div className="mt-4 h-8 w-14 rounded bg-slate-200 dark:bg-navy-800" />
        </div>
      ))}
    </div>
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <div className="card h-80 p-6">
        <div className="h-4 w-44 rounded bg-slate-200 dark:bg-navy-800" />
        <div className="mt-8 h-52 rounded-xl bg-slate-100 dark:bg-navy-800/60" />
      </div>
      <div className="card h-80 p-6">
        <div className="h-4 w-44 rounded bg-slate-200 dark:bg-navy-800" />
        <div className="mt-8 h-52 rounded-xl bg-slate-100 dark:bg-navy-800/60" />
      </div>
    </div>
  </div>
);

export const TableSkeleton = ({ rows = 5 }) => (
  <div className="divide-y divide-slate-100 dark:divide-navy-800 animate-pulse" aria-label="Loading applications">
    {Array.from({ length: rows }).map((_, idx) => (
      <div key={idx} className="flex items-center justify-between gap-4 px-5 py-4">
        <div className="space-y-2 flex-1">
          <div className="h-4 w-48 rounded bg-slate-200 dark:bg-navy-800" />
          <div className="h-3 w-32 rounded bg-slate-100 dark:bg-navy-800/70" />
        </div>
        <div className="hidden sm:block h-6 w-20 rounded-full bg-slate-200 dark:bg-navy-800" />
        <div className="hidden md:block h-4 w-24 rounded bg-slate-100 dark:bg-navy-800/70" />
        <div className="h-8 w-24 rounded-lg bg-slate-100 dark:bg-navy-800/70" />
      </div>
    ))}
  </div>
);

export default LoadingSpinner;
