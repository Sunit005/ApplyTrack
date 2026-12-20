import { useCallback, useEffect, useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import ErrorBanner from '../components/ErrorBanner';
import LoadingSpinner from '../components/LoadingState';
import ApplicationDetailModal from '../components/ApplicationDetailModal';
import ApplicationFormModal from '../components/ApplicationFormModal';
import ConfirmDialog from '../components/ConfirmDialog';
import {
  createApplication,
  deleteApplication,
  getApplications,
  updateApplication,
} from '../services/applicationService';
import { extractApiError } from '../services/api';
import { formatDate, getDateKeyLocal, getDateKeyUTC, getMonthKey } from '../utils/formatters';
import { useApplicationSync } from '../context/ApplicationContext';
import { useToast } from '../context/ToastContext';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const CalendarPage = () => {
  const { dataVersion, notifyDataChanged } = useApplicationSync();
  const { toast } = useToast();

  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [viewingApp, setViewingApp] = useState(null);
  const [editingApp, setEditingApp] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [deletingApp, setDeletingApp] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const monthKey = getMonthKey(currentMonth);
  const monthLabel = new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
  }).format(currentMonth);

  const fetchInterviews = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const result = await getApplications({
        interviewMonth: monthKey,
        sortBy: 'interviewDate',
        sortOrder: 'asc',
        limit: 200,
      });
      setInterviews(result.applications);
    } catch (err) {
      setError(extractApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, [monthKey]);

  useEffect(() => {
    fetchInterviews();
  }, [fetchInterviews, dataVersion]);

  const interviewsByDate = useMemo(() => {
    const map = new Map();
    for (const app of interviews) {
      const key = getDateKeyUTC(app.interviewDate);
      if (!key) continue;
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(app);
    }
    return map;
  }, [interviews]);

  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDayWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells = [];
    for (let i = 0; i < firstDayWeekday; i += 1) {
      cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      cells.push(new Date(year, month, day));
    }
    while (cells.length % 7 !== 0) {
      cells.push(null);
    }
    return cells;
  }, [currentMonth]);

  const todayKey = getDateKeyLocal(new Date());

  const goPrevMonth = () => {
    setCurrentMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const goNextMonth = () => {
    setCurrentMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  const goToday = () => {
    const now = new Date();
    setCurrentMonth(new Date(now.getFullYear(), now.getMonth(), 1));
  };

  const handleSave = async (payload) => {
    if (editingApp?._id) {
      await updateApplication(editingApp._id, payload);
      toast.success('Application updated successfully.');
    } else {
      await createApplication(payload);
      toast.success('Interview added to your calendar.');
    }
    notifyDataChanged();
  };

  const handleStatusChange = async (app, newStatus) => {
    if (app.status === newStatus) return;
    try {
      const updated = await updateApplication(app._id, { status: newStatus });
      setViewingApp((prev) => (prev?._id === app._id ? updated : prev));
      toast.success(`Status updated to ${newStatus}.`);
      notifyDataChanged();
    } catch (err) {
      toast.error(extractApiError(err).message);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingApp) return;
    try {
      setIsDeleting(true);
      await deleteApplication(deletingApp._id);
      toast.success('Application deleted.');
      setDeletingApp(null);
      setViewingApp(null);
      notifyDataChanged();
    } catch (err) {
      toast.error(extractApiError(err).message);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-navy-900 dark:text-white">
            Interview Calendar
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Track scheduled interviews and click any entry to review details.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingApp({ status: 'Interview' });
            setIsFormOpen(true);
          }}
          className="btn-primary self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Schedule Interview
        </button>
      </div>

      {error && <ErrorBanner message={error} onRetry={fetchInterviews} />}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Month Grid */}
        <div className="card overflow-hidden xl:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-navy-800 px-5 py-4">
            <h2 className="text-lg font-semibold text-navy-900 dark:text-white">{monthLabel}</h2>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={goToday}
                className="btn-secondary px-3 py-1.5 text-xs"
              >
                Today
              </button>
              <button
                type="button"
                onClick={goPrevMonth}
                aria-label="Previous month"
                className="rounded-lg border border-slate-200 dark:border-navy-700 p-1.5 text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-navy-800"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={goNextMonth}
                aria-label="Next month"
                className="rounded-lg border border-slate-200 dark:border-navy-700 p-1.5 text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-navy-800"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 border-b border-slate-100 dark:border-navy-800 bg-slate-50/70 dark:bg-navy-800/40">
            {WEEKDAYS.map((day) => (
              <div
                key={day}
                className="py-2.5 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                {day}
              </div>
            ))}
          </div>

          {loading ? (
            <LoadingSpinner label="Loading interviews..." />
          ) : (
            <div className="grid grid-cols-7 divide-x divide-y divide-slate-100 dark:divide-navy-800">
              {calendarDays.map((dateObj, idx) => {
                if (!dateObj) {
                  return (
                    <div
                      key={`empty-${idx}`}
                      className="min-h-[82px] bg-slate-50/40 dark:bg-navy-950/30 sm:min-h-[104px]"
                    />
                  );
                }

                const key = getDateKeyLocal(dateObj);
                const dayEvents = interviewsByDate.get(key) || [];
                const isToday = key === todayKey;

                return (
                  <div
                    key={key}
                    className={`min-h-[82px] p-1.5 sm:min-h-[104px] sm:p-2 ${
                      isToday ? 'bg-brand-50/50 dark:bg-brand-950/20' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold tabular-nums ${
                          isToday
                            ? 'bg-brand-600 text-white'
                            : 'text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {dateObj.getDate()}
                      </span>
                      {dayEvents.length > 0 && (
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-500 sm:hidden" />
                      )}
                    </div>

                    <div className="mt-1 space-y-1">
                      {dayEvents.slice(0, 2).map((event) => (
                        <button
                          key={event._id}
                          type="button"
                          onClick={() => setViewingApp(event)}
                          className="hidden w-full truncate rounded-md border border-amber-200 bg-amber-50 px-1.5 py-1 text-left text-[11px] font-medium text-amber-800 transition-colors hover:bg-amber-100 sm:block dark:border-amber-800/60 dark:bg-amber-950/50 dark:text-amber-300"
                          title={`${event.companyName} – ${event.jobTitle}`}
                        >
                          {event.companyName}
                        </button>
                      ))}
                      {dayEvents.length > 2 && (
                        <p className="hidden px-1 text-[10px] font-medium text-slate-400 sm:block">
                          +{dayEvents.length - 2} more
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Monthly Schedule Side Panel */}
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-navy-800 px-5 py-4">
            <div>
              <h2 className="text-base font-semibold text-navy-900 dark:text-white">
                Interviews in {currentMonth.toLocaleString('en-US', { month: 'short' })}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {interviews.length} {interviews.length === 1 ? 'interview' : 'interviews'} scheduled
              </p>
            </div>
            <CalendarDays className="h-5 w-5 text-brand-600 dark:text-brand-400" aria-hidden="true" />
          </div>

          {loading ? (
            <LoadingSpinner label="Loading schedule..." />
          ) : interviews.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <CalendarDays className="mx-auto h-9 w-9 text-slate-300 dark:text-navy-700" />
              <p className="mt-3 text-sm font-medium text-slate-700 dark:text-slate-300">
                No interviews this month
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Set an interview date on any application to have it appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-navy-800">
              {interviews.map((app) => (
                <button
                  key={app._id}
                  type="button"
                  onClick={() => setViewingApp(app)}
                  className="flex w-full flex-col gap-2 px-5 py-4 text-left transition-colors hover:bg-slate-50/80 dark:hover:bg-navy-800/40"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-navy-900 dark:text-white">
                        {app.companyName}
                      </p>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {app.jobTitle}
                      </p>
                    </div>
                    <StatusBadge status={app.status} />
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-medium text-amber-700 dark:text-amber-300">
                      {formatDate(app.interviewDate)}
                    </span>
                    <span>{app.workMode}</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      <ApplicationDetailModal
        application={viewingApp}
        isOpen={Boolean(viewingApp)}
        onClose={() => setViewingApp(null)}
        onEdit={(app) => {
          setViewingApp(null);
          setEditingApp(app);
          setIsFormOpen(true);
        }}
        onDelete={(app) => setDeletingApp(app)}
        onStatusChange={handleStatusChange}
      />

      <ApplicationFormModal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingApp(null);
        }}
        onSubmit={handleSave}
        initialData={editingApp}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingApp)}
        onClose={() => setDeletingApp(null)}
        onConfirm={handleConfirmDelete}
        loading={isDeleting}
        title="Delete Application"
        message={`Are you sure you want to delete "${deletingApp?.jobTitle}" at "${deletingApp?.companyName}"?`}
      />
    </div>
  );
};

export default CalendarPage;
