import { STATUSES } from '../utils/constants';
import ApplicationCard from './ApplicationCard';

export default function Board({ applications, onEdit, onMove, onDelete, onAdd }) {
  return (
    <div className="board">
      {STATUSES.map((status) => {
        const items = applications.filter((a) => a.status === status.value);
        return (
          <section key={status.value} className="column" aria-label={`${status.label}, ${items.length} applications`}>
            <header className="column__head">
              <span className="dot" style={{ background: status.color }} aria-hidden="true" />
              <h2>{status.label}</h2>
              <span className="column__count">{items.length}</span>
              <button type="button" className="column__add" aria-label={`Add application to ${status.label}`} onClick={() => onAdd(status.value)}>+</button>
            </header>
            <div className="column__body">
              {items.length === 0 && <p className="column__empty">{status.empty}</p>}
              {items.map((app) => (
                <ApplicationCard key={app._id} app={app} onEdit={onEdit} onMove={onMove} onDelete={onDelete} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
