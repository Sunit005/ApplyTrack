import { STATUS_STYLES } from '../utils/constants';

const StatusBadge = ({ status }) => {
  const styles = STATUS_STYLES[status] || STATUS_STYLES.Applied;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${styles.badge}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${styles.dot}`} aria-hidden="true" />
      {status}
    </span>
  );
};

export default StatusBadge;
