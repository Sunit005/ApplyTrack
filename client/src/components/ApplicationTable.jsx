import { Calendar, Eye, MapPin, Pencil, Trash2 } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { APPLICATION_STATUSES } from '../utils/constants';
import { formatDate } from '../utils/formatters';
import { useSettings } from '../context/SettingsContext';

const ApplicationTable = ({
  applications,
  onView,
  onEdit,
  onDelete,
  onStatusChange,
  updatingId,
}) => {
  const { settings } = useSettings();
  const isCompact = settings.tableDensity === 'compact';
  const cellPad = isCompact ? 'px-4 py-2.5' : 'px-5 py-3.5';

  return (
    <div>
      {/* Desktop Table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 dark:border-navy-800 bg-slate-50/70 dark:bg-navy-800/40 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <th className={cellPad}>Company &amp; Role</th>
              <th className={cellPad}>Type &amp; Mode</th>
              <th className={cellPad}>Applied</th>
              <th className={cellPad}>Interview</th>
              <th className={cellPad}>Status</th>
              <th className={`${cellPad} text-right`}>Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-navy-800 text-sm">
            {applications.map((app) => (
              <tr
                key={app._id}
                className="group transition-colors hover:bg-slate-50/70 dark:hover:bg-navy-800/35"
              >
                <td className={cellPad}>
                  <button
                    type="button"
                    onClick={() => onView(app)}
                    className="text-left focus:outline-none"
                  >
                    <p className="font-semibold text-navy-900 dark:text-white group-hover:text-brand-700 dark:group-hover:text-brand-400 transition-colors">
                      {app.companyName}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{app.jobTitle}</p>
                    {app.location && (
                      <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-slate-400 dark:text-slate-500">
                        <MapPin className="h-3 w-3" aria-hidden="true" />
                        {app.location}
                      </p>
                    )}
                  </button>
                </td>
                <td className={cellPad}>
                  <p className="font-medium text-navy-800 dark:text-slate-200">{app.jobType}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{app.workMode}</p>
                </td>
                <td className={`${cellPad} whitespace-nowrap text-slate-600 dark:text-slate-300 tabular-nums`}>
                  {formatDate(app.applicationDate)}
                </td>
                <td className={`${cellPad} whitespace-nowrap text-xs text-slate-500 dark:text-slate-400 tabular-nums`}>
                  {app.interviewDate ? (
                    <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 font-medium text-amber-700 dark:text-amber-300">
                      <Calendar className="h-3 w-3" aria-hidden="true" />
                      {formatDate(app.interviewDate)}
                    </span>
                  ) : (
                    '—'
                  )}
                </td>
                <td className={cellPad}>
                  <select
                    value={app.status}
                    disabled={updatingId === app._id}
                    onChange={(e) => onStatusChange(app, e.target.value)}
                    aria-label={`Change status for ${app.companyName} ${app.jobTitle}`}
                    className="rounded-full border border-slate-200 dark:border-navy-700 bg-white dark:bg-navy-800 px-2.5 py-1 text-xs font-medium text-navy-800 dark:text-slate-200 transition-colors hover:border-brand-400 focus:border-brand-500 focus:outline-none disabled:opacity-50"
                  >
                    {APPLICATION_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </td>
                <td className={`${cellPad} text-right`}>
                  <div className="inline-flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => onView(app)}
                      title="View details"
                      aria-label={`View ${app.companyName} application`}
                      className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-navy-800 dark:hover:bg-navy-700 dark:hover:text-white"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onEdit(app)}
                      title="Edit application"
                      aria-label={`Edit ${app.companyName} application`}
                      className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-emerald-50 hover:text-brand-700 dark:hover:bg-emerald-950/50 dark:hover:text-brand-400"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(app)}
                      title="Delete application"
                      aria-label={`Delete ${app.companyName} application`}
                      className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Stacked Card Layout */}
      <div className="divide-y divide-slate-100 dark:divide-navy-800 md:hidden">
        {applications.map((app) => (
          <div key={app._id} className="space-y-3 p-4">
            <div className="flex items-start justify-between gap-3">
              <button
                type="button"
                onClick={() => onView(app)}
                className="min-w-0 text-left"
              >
                <p className="truncate font-semibold text-navy-900 dark:text-white">
                  {app.companyName}
                </p>
                <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                  {app.jobTitle}
                </p>
              </button>
              <StatusBadge status={app.status} />
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
              <span>{app.jobType} &middot; {app.workMode}</span>
              <span>Applied {formatDate(app.applicationDate)}</span>
              {app.interviewDate && (
                <span className="font-medium text-amber-700 dark:text-amber-300">
                  Interview {formatDate(app.interviewDate)}
                </span>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <select
                value={app.status}
                disabled={updatingId === app._id}
                onChange={(e) => onStatusChange(app, e.target.value)}
                aria-label={`Change status for ${app.companyName}`}
                className="rounded-lg border border-slate-200 dark:border-navy-700 bg-white dark:bg-navy-800 px-2.5 py-1.5 text-xs font-medium text-navy-800 dark:text-slate-200"
              >
                {APPLICATION_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onView(app)}
                  aria-label={`View ${app.companyName}`}
                  className="rounded-lg border border-slate-200 dark:border-navy-700 p-1.5 text-slate-500 hover:text-navy-900 dark:text-slate-300"
                >
                  <Eye className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onEdit(app)}
                  aria-label={`Edit ${app.companyName}`}
                  className="rounded-lg border border-slate-200 dark:border-navy-700 p-1.5 text-slate-500 hover:text-brand-600 dark:text-slate-300"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(app)}
                  aria-label={`Delete ${app.companyName}`}
                  className="rounded-lg border border-slate-200 dark:border-navy-700 p-1.5 text-slate-500 hover:text-rose-600 dark:text-slate-300"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ApplicationTable;
