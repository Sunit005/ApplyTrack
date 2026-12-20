import {
  Briefcase,
  Calendar,
  CalendarClock,
  DollarSign,
  ExternalLink,
  Mail,
  MapPin,
  Pencil,
  Trash2,
  User,
} from 'lucide-react';
import Modal from './Modal';
import StatusBadge from './StatusBadge';
import { APPLICATION_STATUSES } from '../utils/constants';
import { formatDate } from '../utils/formatters';

const DetailItem = ({ icon: Icon, label, children }) => (
  <div className="flex items-start gap-2.5 rounded-lg border border-slate-100 dark:border-navy-800 bg-slate-50/70 dark:bg-navy-800/40 p-3">
    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
    <div className="min-w-0">
      <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
        {label}
      </p>
      <div className="mt-0.5 text-sm font-medium text-navy-900 dark:text-slate-100 break-words">
        {children}
      </div>
    </div>
  </div>
);

const ApplicationDetailModal = ({
  application,
  isOpen,
  onClose,
  onEdit,
  onDelete,
  onStatusChange,
}) => {
  if (!application) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={application.jobTitle}
      subtitle={application.companyName}
      size="lg"
    >
      <div className="space-y-5">
        {/* Top bar with status badge + quick switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 dark:border-navy-800 bg-slate-50/60 dark:bg-navy-800/40 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Status:</span>
            <StatusBadge status={application.status} />
          </div>

          {onStatusChange && (
            <div className="flex items-center gap-2">
              <label htmlFor="detail-status-select" className="text-xs text-slate-500 dark:text-slate-400">
                Quick update
              </label>
              <select
                id="detail-status-select"
                value={application.status}
                onChange={(e) => onStatusChange(application, e.target.value)}
                className="input-field w-auto py-1.5 text-xs"
              >
                {APPLICATION_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Metadata Grid */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <DetailItem icon={Briefcase} label="Job Type & Mode">
            {application.jobType} &middot; {application.workMode}
          </DetailItem>
          <DetailItem icon={MapPin} label="Location">
            {application.location || 'Not specified'}
          </DetailItem>
          <DetailItem icon={DollarSign} label="Salary / Stipend">
            {application.salary || 'Not specified'}
          </DetailItem>
          <DetailItem icon={Calendar} label="Applied Date">
            {formatDate(application.applicationDate)}
          </DetailItem>
          <DetailItem icon={CalendarClock} label="Interview Date">
            {application.interviewDate ? formatDate(application.interviewDate) : 'Not scheduled'}
          </DetailItem>
          <DetailItem icon={ExternalLink} label="Job Posting">
            {application.jobUrl ? (
              <a
                href={application.jobUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-brand-600 hover:text-brand-700 hover:underline dark:text-brand-400"
              >
                Open Listing
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            ) : (
              'Not provided'
            )}
          </DetailItem>
        </div>

        {/* Contact Info */}
        {(application.contactPerson || application.contactEmail) && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {application.contactPerson && (
              <DetailItem icon={User} label="Contact Person">
                {application.contactPerson}
              </DetailItem>
            )}
            {application.contactEmail && (
              <DetailItem icon={Mail} label="Contact Email">
                <a
                  href={`mailto:${application.contactEmail}`}
                  className="text-brand-600 hover:text-brand-700 hover:underline dark:text-brand-400"
                >
                  {application.contactEmail}
                </a>
              </DetailItem>
            )}
          </div>
        )}

        {/* Description */}
        {application.jobDescription && (
          <div>
            <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Job Description
            </h3>
            <p className="whitespace-pre-line rounded-xl border border-slate-100 dark:border-navy-800 bg-slate-50/60 dark:bg-navy-800/30 p-3.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {application.jobDescription}
            </p>
          </div>
        )}

        {/* Notes */}
        {application.notes && (
          <div>
            <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Notes
            </h3>
            <p className="whitespace-pre-line rounded-xl border border-emerald-100 dark:border-emerald-900/40 bg-emerald-50/40 dark:bg-emerald-950/20 p-3.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {application.notes}
            </p>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 dark:border-navy-800 pt-4 text-xs text-slate-400">
          <span>Last updated {formatDate(application.updatedAt)}</span>
          <div className="flex items-center gap-2">
            {onDelete && (
              <button
                type="button"
                onClick={() => onDelete(application)}
                className="btn-secondary border-rose-200 text-rose-600 hover:bg-rose-50 dark:border-rose-900/60 dark:text-rose-400 dark:hover:bg-rose-950/40"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Delete
              </button>
            )}
            {onEdit && (
              <button
                type="button"
                onClick={() => onEdit(application)}
                className="btn-primary"
              >
                <Pencil className="h-4 w-4" aria-hidden="true" />
                Edit Application
              </button>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default ApplicationDetailModal;
