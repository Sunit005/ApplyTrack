import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Briefcase,
  CalendarClock,
  Plus,
  Send,
  XCircle,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import EmptyState from '../components/EmptyState';
import ErrorBanner from '../components/ErrorBanner';
import { DashboardSkeleton } from '../components/LoadingState';
import ApplicationFormModal from '../components/ApplicationFormModal';
import ApplicationDetailModal from '../components/ApplicationDetailModal';
import ConfirmDialog from '../components/ConfirmDialog';
import {
  createApplication,
  deleteApplication,
  getDashboardStats,
  updateApplication,
} from '../services/applicationService';
import { extractApiError } from '../services/api';
import { STATUS_STYLES } from '../utils/constants';
import { formatDate, getGreeting } from '../utils/formatters';
import { useApplicationSync } from '../context/ApplicationContext';
import { useToast } from '../context/ToastContext';
import { useSettings } from '../context/SettingsContext';

const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload || payload.length === 0) return null;
  const entry = payload[0];
  return (
    <div className="rounded-lg border border-slate-200 dark:border-navy-700 bg-white dark:bg-navy-900 px-3 py-2 text-xs shadow-lg">
      {label && <p className="font-semibold text-navy-900 dark:text-white">{label}</p>}
      <p className="mt-0.5 text-slate-600 dark:text-slate-300">
        {entry.name}: <span className="font-bold text-navy-900 dark:text-white">{entry.value}</span>
      </p>
    </div>
  );
};

const DashboardPage = () => {
  const { dataVersion, notifyDataChanged } = useApplicationSync();
  const { toast } = useToast();
  const { settings } = useSettings();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingApp, setEditingApp] = useState(null);
  const [viewingApp, setViewingApp] = useState(null);
  const [deletingApp, setDeletingApp] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchStats = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await getDashboardStats();
      setStats(data);
    } catch (err) {
      setError(extractApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats, dataVersion]);

  const handleOpenCreate = () => {
    setEditingApp(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (app) => {
    setViewingApp(null);
    setEditingApp(app);
    setIsFormOpen(true);
  };

  const handleSaveApplication = async (payload) => {
    if (editingApp?._id) {
      await updateApplication(editingApp._id, payload);
      toast.success('Application updated successfully.');
    } else {
      await createApplication(payload);
      toast.success('Application added to your tracker.');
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

  const summary = stats?.summary || { total: 0, applied: 0, interview: 0, offered: 0, rejected: 0 };
  const distributionData = (stats?.statusDistribution || []).filter((item) => item.count > 0);
  const timelineData = stats?.applicationsOverTime || [];
  const recentApplications = stats?.recentApplications || [];
  const upcomingInterviews = stats?.upcomingInterviews || [];

  const firstName = settings.displayName?.split(' ')[0] || 'there';

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-navy-900 dark:text-white">
            {getGreeting()}, {firstName}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Here is a real-time overview of your job application pipeline.
          </p>
        </div>

        <button type="button" onClick={handleOpenCreate} className="btn-primary self-start sm:self-auto">
          <Plus className="h-4 w-4" aria-hidden="true" />
          New Application
        </button>
      </div>

      {error && <ErrorBanner message={error} onRetry={fetchStats} />}

      {loading && !stats ? (
        <DashboardSkeleton />
      ) : (
        <>
          {/* Statistics Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard
              title="Total Applications"
              value={summary.total}
              subtitle="All tracked roles"
              icon={Briefcase}
              accentClass="bg-navy-100 text-navy-700 dark:bg-navy-800 dark:text-slate-200"
            />
            <StatCard
              title="Applied"
              value={summary.applied}
              subtitle="Awaiting response"
              icon={Send}
              accentClass="bg-sky-50 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400"
            />
            <StatCard
              title="Interviews"
              value={summary.interview}
              subtitle="Active stages"
              icon={CalendarClock}
              accentClass="bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400"
            />
            <StatCard
              title="Offers"
              value={summary.offered}
              subtitle="Received offers"
              icon={Award}
              accentClass="bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400"
            />
            <StatCard
              title="Rejected"
              value={summary.rejected}
              subtitle="Closed applications"
              icon={XCircle}
              accentClass="bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400"
            />
          </div>

          {summary.total === 0 ? (
            <div className="card">
              <EmptyState
                icon={Briefcase}
                title="No applications tracked yet"
                description="Add your first job or internship application to unlock real-time statistics, status charts, and interview tracking."
                actionLabel="Add Your First Application"
                onAction={handleOpenCreate}
              />
            </div>
          ) : (
            <>
              {/* Charts Section */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* Status Distribution Chart */}
                <div className="card flex flex-col p-6">
                  <div className="mb-4">
                    <h2 className="text-base font-semibold text-navy-900 dark:text-white">
                      Status Distribution
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Breakdown of applications across pipeline stages
                    </p>
                  </div>

                  <div className="grid flex-1 grid-cols-1 items-center gap-4 sm:grid-cols-2">
                    <div className="relative h-56 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={distributionData}
                            dataKey="count"
                            nameKey="status"
                            cx="50%"
                            cy="50%"
                            innerRadius={58}
                            outerRadius={86}
                            paddingAngle={3}
                            strokeWidth={0}
                          >
                            {distributionData.map((entry) => (
                              <Cell
                                key={entry.status}
                                fill={STATUS_STYLES[entry.status]?.chart || '#64748b'}
                              />
                            ))}
                          </Pie>
                          <Tooltip content={<ChartTooltip />} />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-2xl font-bold text-navy-900 dark:text-white tabular-nums">
                          {summary.total}
                        </span>
                        <span className="text-[11px] text-slate-400">Total</span>
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      {(stats?.statusDistribution || []).map((item) => {
                        const pct = summary.total
                          ? Math.round((item.count / summary.total) * 100)
                          : 0;
                        return (
                          <div
                            key={item.status}
                            className="flex items-center justify-between rounded-lg bg-slate-50 dark:bg-navy-800/50 px-3 py-2 text-sm"
                          >
                            <div className="flex items-center gap-2">
                              <span
                                className="h-2.5 w-2.5 rounded-full"
                                style={{
                                  backgroundColor: STATUS_STYLES[item.status]?.chart || '#64748b',
                                }}
                              />
                              <span className="font-medium text-navy-800 dark:text-slate-200">
                                {item.status}
                              </span>
                            </div>
                            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                              {item.count} ({pct}%)
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Applications Over Time Chart */}
                <div className="card flex flex-col p-6">
                  <div className="mb-4">
                    <h2 className="text-base font-semibold text-navy-900 dark:text-white">
                      Applications Over Time
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Monthly application submission volume
                    </p>
                  </div>

                  <div className="h-56 w-full flex-1">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={timelineData}
                        margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                          stroke={settings.theme === 'dark' ? '#1f2d42' : '#e2e8f0'}
                        />
                        <XAxis
                          dataKey="label"
                          tick={{ fontSize: 11, fill: settings.theme === 'dark' ? '#94a3b8' : '#64748b' }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis
                          allowDecimals={false}
                          tick={{ fontSize: 11, fill: settings.theme === 'dark' ? '#94a3b8' : '#64748b' }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip
                          cursor={{ fill: settings.theme === 'dark' ? '#1f2d42' : '#f1f5f9' }}
                          content={<ChartTooltip />}
                        />
                        <Bar
                          dataKey="count"
                          name="Applications"
                          fill="#059669"
                          radius={[6, 6, 0, 0]}
                          maxBarSize={42}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Recent Applications & Upcoming Interviews */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <div className="card lg:col-span-2 overflow-hidden">
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-navy-800 px-6 py-4">
                    <div>
                      <h2 className="text-base font-semibold text-navy-900 dark:text-white">
                        Recent Applications
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Your latest submitted applications
                      </p>
                    </div>
                    <Link
                      to="/applications"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400"
                    >
                      View all
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>

                  <div className="divide-y divide-slate-100 dark:divide-navy-800">
                    {recentApplications.map((app) => (
                      <button
                        key={app._id}
                        type="button"
                        onClick={() => setViewingApp(app)}
                        className="flex w-full items-center justify-between gap-4 px-6 py-3.5 text-left transition-colors hover:bg-slate-50/80 dark:hover:bg-navy-800/40"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-navy-900 dark:text-white">
                            {app.companyName}
                          </p>
                          <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                            {app.jobTitle} &middot; {app.jobType}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-3">
                          <span className="hidden text-xs text-slate-400 sm:inline tabular-nums">
                            {formatDate(app.applicationDate)}
                          </span>
                          <StatusBadge status={app.status} />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Upcoming Interviews */}
                <div className="card overflow-hidden">
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-navy-800 px-6 py-4">
                    <div>
                      <h2 className="text-base font-semibold text-navy-900 dark:text-white">
                        Upcoming Interviews
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Scheduled dates ahead
                      </p>
                    </div>
                    <Link
                      to="/calendar"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400"
                    >
                      Calendar
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>

                  {upcomingInterviews.length === 0 ? (
                    <div className="px-6 py-10 text-center">
                      <CalendarClock className="mx-auto h-8 w-8 text-slate-300 dark:text-navy-700" />
                      <p className="mt-2.5 text-sm font-medium text-slate-600 dark:text-slate-300">
                        No upcoming interviews
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        Add an interview date to an application to see it here.
                      </p>
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100 dark:divide-navy-800">
                      {upcomingInterviews.map((item) => (
                        <button
                          key={item._id}
                          type="button"
                          onClick={() => setViewingApp(item)}
                          className="flex w-full items-center justify-between gap-3 px-6 py-3.5 text-left transition-colors hover:bg-slate-50/80 dark:hover:bg-navy-800/40"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-navy-900 dark:text-white">
                              {item.companyName}
                            </p>
                            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                              {item.jobTitle}
                            </p>
                          </div>
                          <span className="shrink-0 rounded-md bg-amber-50 dark:bg-amber-950/40 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:text-amber-300 tabular-nums">
                            {formatDate(item.interviewDate, { month: 'short', day: 'numeric' })}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </>
      )}

      {/* Modals */}
      <ApplicationFormModal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingApp(null);
        }}
        onSubmit={handleSaveApplication}
        initialData={editingApp}
      />

      <ApplicationDetailModal
        application={viewingApp}
        isOpen={Boolean(viewingApp)}
        onClose={() => setViewingApp(null)}
        onEdit={handleOpenEdit}
        onDelete={(app) => setDeletingApp(app)}
        onStatusChange={handleStatusChange}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingApp)}
        onClose={() => setDeletingApp(null)}
        onConfirm={handleConfirmDelete}
        loading={isDeleting}
        title="Delete Application"
        message={`Are you sure you want to delete your application for "${deletingApp?.jobTitle}" at "${deletingApp?.companyName}"? This action cannot be undone.`}
      />
    </div>
  );
};

export default DashboardPage;
