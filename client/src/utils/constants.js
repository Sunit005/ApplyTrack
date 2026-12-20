export const APPLICATION_STATUSES = ['Applied', 'Interview', 'Offered', 'Rejected'];

export const JOB_TYPES = ['Full-time', 'Part-time', 'Internship', 'Contract'];

export const WORK_MODES = ['Remote', 'Hybrid', 'On-site'];

export const STATUS_STYLES = {
  Applied: {
    badge: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800/60',
    dot: 'bg-sky-500',
    chart: '#0284c7',
  },
  Interview: {
    badge: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60',
    dot: 'bg-amber-500',
    chart: '#d97706',
  },
  Offered: {
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60',
    dot: 'bg-emerald-500',
    chart: '#059669',
  },
  Rejected: {
    badge: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/60',
    dot: 'bg-rose-500',
    chart: '#e11d48',
  },
};

export const SORT_OPTIONS = [
  { value: 'applicationDate:desc', label: 'Application Date (Newest)' },
  { value: 'applicationDate:asc', label: 'Application Date (Oldest)' },
  { value: 'interviewDate:asc', label: 'Interview Date (Soonest)' },
  { value: 'companyName:asc', label: 'Company Name (A–Z)' },
  { value: 'updatedAt:desc', label: 'Recently Updated' },
];

export const PAGE_SIZE_OPTIONS = [10, 20, 50];
