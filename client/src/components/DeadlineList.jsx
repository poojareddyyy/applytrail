import { deadlineLabel, deadlineTone, formatDate } from '../utils/dates';
import { statusMeta } from '../utils/constants';

export default function DeadlineList({ stats }) {
  const items = stats?.upcomingDeadlines ?? [];
  const overdue = stats?.overdueCount ?? 0;
  return (
    <aside className="deadlines" aria-label="Deadlines this week">
      <h2>Due this week</h2>
      {overdue > 0 && <p className="deadlines__overdue">{overdue} past {overdue === 1 ? 'deadline' : 'deadlines'} still open.</p>}
      {items.length === 0 ? (
        <p className="deadlines__empty">Nothing due in the next 7 days. Add deadlines to your applications and they will show up here.</p>
      ) : (
        <ul>
          {items.map((d) => (
            <li key={d.id}>
              <div>
                <strong>{d.company}</strong>
                <span>{d.role}</span>
                <span className="deadlines__stage">{statusMeta(d.status).label}, {formatDate(d.deadline)}</span>
              </div>
              <span className={`pill pill--${deadlineTone(d.daysLeft)}`}>{deadlineLabel(d.daysLeft)}</span>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}
