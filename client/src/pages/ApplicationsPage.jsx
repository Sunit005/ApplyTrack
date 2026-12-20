import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Briefcase, Plus, SearchX } from 'lucide-react';
import SearchBar from '../components/SearchBar';
import FilterControls from '../components/FilterControls';
import ApplicationTable from '../components/ApplicationTable';
import Pagination from '../components/Pagination';
import EmptyState from '../components/EmptyState';
import ErrorBanner from '../components/ErrorBanner';
import { TableSkeleton } from '../components/LoadingState';
import ApplicationFormModal from '../components/ApplicationFormModal';
import ApplicationDetailModal from '../components/ApplicationDetailModal';
import ConfirmDialog from '../components/ConfirmDialog';
import {
  createApplication,
  deleteApplication,
  getApplications,
  updateApplication,
} from '../services/applicationService';
import { extractApiError } from '../services/api';
import { useDebounce } from '../hooks/useDebounce';
import { useApplicationSync } from '../context/ApplicationContext';
import { useToast } from '../context/ToastContext';
import { useSettings } from '../context/SettingsContext';

const ApplicationsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { dataVersion, notifyDataChanged } = useApplicationSync();
  const { toast } = useToast();
  const { settings } = useSettings();

  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const debouncedSearch = useDebounce(searchInput, 300);

  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || '');
  const [jobTypeFilter, setJobTypeFilter] = useState(searchParams.get('jobType') || '');
  const [sortValue, setSortValue] = useState('applicationDate:desc');
  const [page, setPage] = useState(1);

  const [applications, setApplications] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingApp, setEditingApp] = useState(null);
  const [viewingApp, setViewingApp] = useState(null);
  const [deletingApp, setDeletingApp] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Sync URL ?search= parameter when user searches from top navbar
  useEffect(() => {
    const querySearch = searchParams.get('search') || '';
    if (querySearch && querySearch !== searchInput) {
      setSearchInput(querySearch);
      setPage(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const fetchApplications = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const [sortBy, sortOrder] = sortValue.split(':');
      const result = await getApplications({
        search: debouncedSearch.trim(),
        status: statusFilter,
        jobType: jobTypeFilter,
        sortBy,
        sortOrder,
        page,
        limit: settings.defaultPageSize || 10,
      });
      setApplications(result.applications);
      setPagination(result.pagination);
    } catch (err) {
      setError(extractApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, statusFilter, jobTypeFilter, sortValue, page, settings.defaultPageSize]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications, dataVersion]);

  const hasActiveFilters = Boolean(
    searchInput.trim() || statusFilter || jobTypeFilter || sortValue !== 'applicationDate:desc'
  );

  const handleResetFilters = () => {
    setSearchInput('');
    setStatusFilter('');
    setJobTypeFilter('');
    setSortValue('applicationDate:desc');
    setPage(1);
    setSearchParams({});
  };

  const handleSearchChange = (value) => {
    setSearchInput(value);
    setPage(1);
    if (!value.trim() && searchParams.get('search')) {
      const next = new URLSearchParams(searchParams);
      next.delete('search');
      setSearchParams(next);
    }
  };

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
      toast.success('Application added successfully.');
      setPage(1);
    }
    notifyDataChanged();
  };

  const handleStatusChange = async (app, newStatus) => {
    if (app.status === newStatus) return;
    try {
      setUpdatingId(app._id);
      const updated = await updateApplication(app._id, { status: newStatus });
      setApplications((prev) => prev.map((item) => (item._id === app._id ? updated : item)));
      setViewingApp((prev) => (prev?._id === app._id ? updated : prev));
      toast.success(`Updated "${app.companyName}" to ${newStatus}.`);
      notifyDataChanged();
    } catch (err) {
      toast.error(extractApiError(err).message);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingApp) return;
    try {
      setIsDeleting(true);
      await deleteApplication(deletingApp._id);
      toast.success(`Deleted "${deletingApp.companyName}" application.`);
      setDeletingApp(null);
      setViewingApp(null);

      // Step back a page if we deleted the last remaining item on a page > 1
      if (applications.length === 1 && page > 1) {
        setPage((prev) => prev - 1);
      }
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
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-navy-900 dark:text-white">
              My Applications
            </h1>
            {pagination && (
              <span className="rounded-full bg-slate-200/80 dark:bg-navy-800 px-2.5 py-0.5 text-xs font-semibold text-navy-700 dark:text-slate-300 tabular-nums">
                {pagination.total}
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Search, filter, update statuses, and manage every role you have applied for.
          </p>
        </div>

        <button type="button" onClick={handleOpenCreate} className="btn-primary self-start sm:self-auto">
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Application
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="card p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <SearchBar
            value={searchInput}
            onChange={handleSearchChange}
            placeholder="Search by company name or job title..."
            className="w-full lg:max-w-sm"
          />
          <FilterControls
            status={statusFilter}
            onStatusChange={(val) => {
              setStatusFilter(val);
              setPage(1);
            }}
            jobType={jobTypeFilter}
            onJobTypeChange={(val) => {
              setJobTypeFilter(val);
              setPage(1);
            }}
            sortValue={sortValue}
            onSortChange={(val) => {
              setSortValue(val);
              setPage(1);
            }}
            onReset={handleResetFilters}
            hasActiveFilters={hasActiveFilters}
          />
        </div>
      </div>

      {error && <ErrorBanner message={error} onRetry={fetchApplications} />}

      {/* Table Card */}
      <div className="card overflow-hidden">
        {loading ? (
          <TableSkeleton rows={6} />
        ) : applications.length === 0 ? (
          hasActiveFilters ? (
            <EmptyState
              icon={SearchX}
              title="No matching applications"
              description="Try adjusting your search terms or clearing your active filters."
              actionLabel="Clear Filters"
              onAction={handleResetFilters}
            />
          ) : (
            <EmptyState
              icon={Briefcase}
              title="Your application list is empty"
              description="Start tracking your internship and job search by adding your first application."
              actionLabel="Add Application"
              onAction={handleOpenCreate}
            />
          )
        ) : (
          <>
            <ApplicationTable
              applications={applications}
              onView={(app) => setViewingApp(app)}
              onEdit={handleOpenEdit}
              onDelete={(app) => setDeletingApp(app)}
              onStatusChange={handleStatusChange}
              updatingId={updatingId}
            />
            <Pagination pagination={pagination} onPageChange={(nextPage) => setPage(nextPage)} />
          </>
        )}
      </div>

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

export default ApplicationsPage;
