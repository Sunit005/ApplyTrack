import { RotateCcw } from 'lucide-react';
import { APPLICATION_STATUSES, JOB_TYPES, SORT_OPTIONS } from '../utils/constants';

const FilterControls = ({
  status,
  onStatusChange,
  jobType,
  onJobTypeChange,
  sortValue,
  onSortChange,
  onReset,
  hasActiveFilters,
}) => {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <select
        value={status}
        onChange={(e) => onStatusChange(e.target.value)}
        aria-label="Filter by status"
        className="input-field w-auto min-w-[140px]"
      >
        <option value="">All Statuses</option>
        {APPLICATION_STATUSES.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>

      <select
        value={jobType}
        onChange={(e) => onJobTypeChange(e.target.value)}
        aria-label="Filter by job type"
        className="input-field w-auto min-w-[140px]"
      >
        <option value="">All Job Types</option>
        {JOB_TYPES.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>

      <select
        value={sortValue}
        onChange={(e) => onSortChange(e.target.value)}
        aria-label="Sort applications"
        className="input-field w-auto min-w-[195px]"
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      {hasActiveFilters && (
        <button
          type="button"
          onClick={onReset}
          className="btn-secondary px-3 py-2 text-xs"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Reset
        </button>
      )}
    </div>
  );
};

export default FilterControls;
