import { STATUSES } from '../utils/constants';

/** The pipeline as one proportional bar: how many applications sit in each stage. */
export default function FunnelSummary({ stats }) {
  if (!stats) return <section className="funnel" aria-busy="true"><div className="funnel__bar funnel__bar--empty" /></section>;

  const { total, byStatus, submitted, progressRate } = stats;
  const present = STATUSES.filter((s) => byStatus[s.value] > 0);
  const summary = present.map((s) => `${byStatus[s.value]} ${s.label.toLowerCase()}`).join(', ');

  return (
    <section className="funnel" aria-label="Pipeline summary">
      <p className="funnel__headline">
        {total === 0 ? (
          'Your pipeline is empty.'
        ) : (
          <>
            <strong>{total}</strong> {total === 1 ? 'application' : 'applications'} tracked.{' '}
            {submitted > 0 && (
              <span className="funnel__note">
                {progressRate}% of the {submitted} you have sent reached an assessment or later.
              </span>
            )}
          </>
        )}
      </p>

      <div className={`funnel__bar ${total === 0 ? 'funnel__bar--empty' : ''}`} role="img" aria-label={summary || 'No applications yet'}>
        {present.map((s) => (
          <div key={s.value} className="funnel__seg" style={{ flexGrow: byStatus[s.value], background: s.color }} title={`${s.label}: ${byStatus[s.value]}`} />
        ))}
      </div>

      <ul className="funnel__legend">
        {STATUSES.map((s) => (
          <li key={s.value}>
            <span className="dot" style={{ background: s.color }} aria-hidden="true" />
            {s.label} <strong>{byStatus[s.value]}</strong>
          </li>
        ))}
      </ul>
    </section>
  );
}
