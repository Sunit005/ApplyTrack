import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import Modal from './Modal';
import { APPLICATION_STATUSES, JOB_TYPES, WORK_MODES } from '../utils/constants';
import { getTodayInputValue, toDateInputValue } from '../utils/formatters';
import { validateApplicationForm } from '../utils/validators';
import { extractApiError } from '../services/api';

const buildInitialValues = (application) => ({
  companyName: application?.companyName || '',
  jobTitle: application?.jobTitle || '',
  location: application?.location || '',
  jobType: application?.jobType || 'Internship',
  workMode: application?.workMode || 'Remote',
  salary: application?.salary || '',
  applicationDate: application?.applicationDate
    ? toDateInputValue(application.applicationDate)
    : getTodayInputValue(),
  status: application?.status || 'Applied',
  jobDescription: application?.jobDescription || '',
  jobUrl: application?.jobUrl || '',
  contactPerson: application?.contactPerson || '',
  contactEmail: application?.contactEmail || '',
  notes: application?.notes || '',
  interviewDate: application?.interviewDate ? toDateInputValue(application.interviewDate) : '',
});

const FieldError = ({ message }) =>
  message ? (
    <p role="alert" className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
      {message}
    </p>
  ) : null;

const ApplicationFormModal = ({ isOpen, onClose, onSubmit, initialData = null }) => {
  const isEditing = Boolean(initialData?._id);
  const [values, setValues] = useState(() => buildInitialValues(initialData));
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setValues(buildInitialValues(initialData));
      setErrors({});
      setSubmitError('');
      setIsSubmitting(false);
    }
  }, [isOpen, initialData]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError('');

    const validationErrors = validateApplicationForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const payload = {
      ...values,
      companyName: values.companyName.trim(),
      jobTitle: values.jobTitle.trim(),
      location: values.location.trim(),
      salary: values.salary.trim(),
      jobUrl: values.jobUrl.trim(),
      contactPerson: values.contactPerson.trim(),
      contactEmail: values.contactEmail.trim(),
      jobDescription: values.jobDescription.trim(),
      notes: values.notes.trim(),
      interviewDate: values.interviewDate || null,
    };

    try {
      setIsSubmitting(true);
      await onSubmit(payload);
      onClose();
    } catch (error) {
      const normalized = extractApiError(error);
      setSubmitError(normalized.message);
      if (Object.keys(normalized.fieldErrors).length > 0) {
        setErrors(normalized.fieldErrors);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={isSubmitting ? () => {} : onClose}
      title={isEditing ? 'Edit Application' : 'Add New Application'}
      subtitle={
        isEditing
          ? 'Update the details for this job application.'
          : 'Track a new job or internship opportunity in your pipeline.'
      }
      size="xl"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {submitError && (
          <div
            role="alert"
            className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200"
          >
            {submitError}
          </div>
        )}

        {/* Section 1: Core Role Information */}
        <section className="space-y-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Role Details
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="companyName" className="label-text">
                Company Name <span className="text-rose-500">*</span>
              </label>
              <input
                id="companyName"
                name="companyName"
                type="text"
                value={values.companyName}
                onChange={handleChange}
                placeholder="e.g., Stripe"
                className={`input-field ${errors.companyName ? 'input-error' : ''}`}
                required
              />
              <FieldError message={errors.companyName} />
            </div>

            <div>
              <label htmlFor="jobTitle" className="label-text">
                Job Title <span className="text-rose-500">*</span>
              </label>
              <input
                id="jobTitle"
                name="jobTitle"
                type="text"
                value={values.jobTitle}
                onChange={handleChange}
                placeholder="e.g., Software Engineer Intern"
                className={`input-field ${errors.jobTitle ? 'input-error' : ''}`}
                required
              />
              <FieldError message={errors.jobTitle} />
            </div>

            <div>
              <label htmlFor="location" className="label-text">
                Location
              </label>
              <input
                id="location"
                name="location"
                type="text"
                value={values.location}
                onChange={handleChange}
                placeholder="e.g., Bengaluru / San Francisco"
                className={`input-field ${errors.location ? 'input-error' : ''}`}
              />
              <FieldError message={errors.location} />
            </div>

            <div>
              <label htmlFor="salary" className="label-text">
                Salary / Stipend
              </label>
              <input
                id="salary"
                name="salary"
                type="text"
                value={values.salary}
                onChange={handleChange}
                placeholder="e.g., $45/hr or ₹60,000/month"
                className={`input-field ${errors.salary ? 'input-error' : ''}`}
              />
              <FieldError message={errors.salary} />
            </div>

            <div>
              <label htmlFor="jobType" className="label-text">
                Job Type
              </label>
              <select
                id="jobType"
                name="jobType"
                value={values.jobType}
                onChange={handleChange}
                className={`input-field ${errors.jobType ? 'input-error' : ''}`}
              >
                {JOB_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
              <FieldError message={errors.jobType} />
            </div>

            <div>
              <label htmlFor="workMode" className="label-text">
                Work Mode
              </label>
              <select
                id="workMode"
                name="workMode"
                value={values.workMode}
                onChange={handleChange}
                className={`input-field ${errors.workMode ? 'input-error' : ''}`}
              >
                {WORK_MODES.map((mode) => (
                  <option key={mode} value={mode}>
                    {mode}
                  </option>
                ))}
              </select>
              <FieldError message={errors.workMode} />
            </div>
          </div>
        </section>

        {/* Section 2: Application Status & Dates */}
        <section className="space-y-4 border-t border-slate-100 dark:border-navy-800 pt-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Status &amp; Timeline
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="status" className="label-text">
                Application Status
              </label>
              <select
                id="status"
                name="status"
                value={values.status}
                onChange={handleChange}
                className={`input-field ${errors.status ? 'input-error' : ''}`}
              >
                {APPLICATION_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
              <FieldError message={errors.status} />
            </div>

            <div>
              <label htmlFor="applicationDate" className="label-text">
                Application Date <span className="text-rose-500">*</span>
              </label>
              <input
                id="applicationDate"
                name="applicationDate"
                type="date"
                value={values.applicationDate}
                onChange={handleChange}
                className={`input-field ${errors.applicationDate ? 'input-error' : ''}`}
                required
              />
              <FieldError message={errors.applicationDate} />
            </div>

            <div>
              <label htmlFor="interviewDate" className="label-text">
                Interview Date
              </label>
              <input
                id="interviewDate"
                name="interviewDate"
                type="date"
                value={values.interviewDate}
                onChange={handleChange}
                className={`input-field ${errors.interviewDate ? 'input-error' : ''}`}
              />
              <FieldError message={errors.interviewDate} />
            </div>
          </div>

          <div>
            <label htmlFor="jobUrl" className="label-text">
              Job Posting URL
            </label>
            <input
              id="jobUrl"
              name="jobUrl"
              type="url"
              value={values.jobUrl}
              onChange={handleChange}
              placeholder="https://company.com/careers/role"
              className={`input-field ${errors.jobUrl ? 'input-error' : ''}`}
            />
            <FieldError message={errors.jobUrl} />
          </div>
        </section>

        {/* Section 3: Contact Info */}
        <section className="space-y-4 border-t border-slate-100 dark:border-navy-800 pt-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Recruiter / Contact
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="contactPerson" className="label-text">
                Contact Person
              </label>
              <input
                id="contactPerson"
                name="contactPerson"
                type="text"
                value={values.contactPerson}
                onChange={handleChange}
                placeholder="e.g., Jordan Lee"
                className={`input-field ${errors.contactPerson ? 'input-error' : ''}`}
              />
              <FieldError message={errors.contactPerson} />
            </div>

            <div>
              <label htmlFor="contactEmail" className="label-text">
                Contact Email
              </label>
              <input
                id="contactEmail"
                name="contactEmail"
                type="email"
                value={values.contactEmail}
                onChange={handleChange}
                placeholder="recruiter@company.com"
                className={`input-field ${errors.contactEmail ? 'input-error' : ''}`}
              />
              <FieldError message={errors.contactEmail} />
            </div>
          </div>
        </section>

        {/* Section 4: Description & Notes */}
        <section className="space-y-4 border-t border-slate-100 dark:border-navy-800 pt-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Description &amp; Notes
          </h3>
          <div>
            <label htmlFor="jobDescription" className="label-text">
              Job Description
            </label>
            <textarea
              id="jobDescription"
              name="jobDescription"
              rows={3}
              value={values.jobDescription}
              onChange={handleChange}
              placeholder="Paste key responsibilities or required skills..."
              className={`input-field resize-y ${errors.jobDescription ? 'input-error' : ''}`}
            />
            <FieldError message={errors.jobDescription} />
          </div>

          <div>
            <label htmlFor="notes" className="label-text">
              Personal Notes
            </label>
            <textarea
              id="notes"
              name="notes"
              rows={3}
              value={values.notes}
              onChange={handleChange}
              placeholder="Referral info, interview prep topics, follow-up reminders..."
              className={`input-field resize-y ${errors.notes ? 'input-error' : ''}`}
            />
            <FieldError message={errors.notes} />
          </div>
        </section>

        <div className="flex flex-col-reverse items-stretch justify-end gap-2.5 border-t border-slate-100 dark:border-navy-800 pt-4 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="btn-secondary"
          >
            Cancel
          </button>
          <button type="submit" disabled={isSubmitting} className="btn-primary">
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {isEditing ? 'Save Changes' : 'Create Application'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default ApplicationFormModal;
