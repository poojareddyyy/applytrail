import { useState } from 'react';
import { CLOSED_STATUSES, STATUSES, jobTypeLabel } from '../utils/constants';
import { daysUntil, deadlineLabel, deadlineTone } from '../utils/dates';

export default function ApplicationCard({ app, onEdit, onMove, onDelete }) {
  const [confirming, setConfirming] = useState(false);
  const days = CLOSED_STATUSES.includes(app.status) ? null : daysUntil(app.deadline);
  const tone = deadlineTone(days);

  return (
    <article className="card">
      <h3 className="card__company">{app.company}</h3>
      <p className="card__role">{app.role}</p>
      <p className="card__meta">
        <span>{jobTypeLabel(app.jobType)}</span>
        {app.location && <span>{app.location}</span>}
        {app.stipend && <span>{app.stipend}</span>}
      </p>
      {tone && <p className={`pill pill--${tone}`}>{deadlineLabel(days)}</p>}
      {app.notes && <p className="card__notes">{app.notes}</p>}

      <div className="card__actions">
        <select className="input input--small" aria-label={`Move ${app.company} to another stage`} value={app.status} onChange={(e) => onMove(app, e.target.value)}>
          {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
        {app.link && <a className="link" href={app.link} target="_blank" rel="noreferrer noopener">Posting</a>}
        <button type="button" className="link" onClick={() => onEdit(app)}>Edit</button>
        {confirming ? (
          <span className="card__confirm" role="group" aria-label="Confirm delete">
            <button type="button" className="link link--danger" onClick={() => onDelete(app)}>Delete it</button>
            <button type="button" className="link" onClick={() => setConfirming(false)}>Keep</button>
          </span>
        ) : (
          <button type="button" className="link link--danger" onClick={() => setConfirming(true)}>Delete</button>
        )}
      </div>
    </article>
  );
}
