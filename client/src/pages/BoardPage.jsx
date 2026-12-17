import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useApplications } from '../hooks/useApplications';
import FunnelSummary from '../components/FunnelSummary';
import Toolbar from '../components/Toolbar';
import Board from '../components/Board';
import DeadlineList from '../components/DeadlineList';
import ApplicationModal from '../components/ApplicationModal';

export default function BoardPage() {
  const { user, logout } = useAuth();
  const data = useApplications();
  const [modal, setModal] = useState(null); // { app?, status? } when open
  const [actionError, setActionError] = useState('');

  const run = async (fn) => {
    setActionError('');
    try { await fn(); } catch (e) { setActionError(e.message); }
  };

  const onSave = (payload) => (modal.app ? data.update(modal.app._id, payload) : data.create(payload));
  const isEmpty = !data.loading && data.stats?.total === 0;

  return (
    <div className="shell">
      <header className="topbar">
        <span className="brand">ApplyTrail</span>
        <div className="topbar__user">
          <span>{user.name}</span>
          <button type="button" className="link" onClick={logout}>Sign out</button>
        </div>
      </header>

      <div className="titlebar">
        <h1>Your pipeline</h1>
        <button type="button" className="btn" onClick={() => setModal({})}>Add application</button>
      </div>

      <FunnelSummary stats={data.stats} />

      {(data.error || actionError) && (
        <p className="banner" role="alert">
          {actionError || data.error}
          <button type="button" className="link" onClick={() => { setActionError(''); data.dismissError(); }}>Dismiss</button>
        </p>
      )}

      {isEmpty ? (
        <section className="empty">
          <h2>Start with the roles you are eyeing</h2>
          <p>Add a company and role, set a deadline, and move it across the board as things progress.</p>
          <button type="button" className="btn" onClick={() => setModal({ status: 'wishlist' })}>Add your first application</button>
        </section>
      ) : (
        <>
          <Toolbar filters={data.filters} onChange={data.setFilters} />
          <div className="workspace">
            <DeadlineList stats={data.stats} />
            {data.loading ? (
              <p className="boot">Loading applications</p>
            ) : (
              <Board
                applications={data.applications}
                onAdd={(status) => setModal({ status })}
                onEdit={(app) => setModal({ app })}
                onMove={(app, status) => status !== app.status && run(() => data.move(app._id, status))}
                onDelete={(app) => run(() => data.remove(app._id))}
              />
            )}
          </div>
        </>
      )}

      {modal && <ApplicationModal app={modal.app} defaultStatus={modal.status} onSave={onSave} onClose={() => setModal(null)} />}
    </div>
  );
}
