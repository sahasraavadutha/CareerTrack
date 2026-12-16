import { STATUS_STYLES } from '../utils/constants.js';

export default function StatusBadge({ status }) {
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${STATUS_STYLES[status].badge}`}>
      {status}
    </span>
  );
}
