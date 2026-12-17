import { JOB_TYPES } from '../utils/constants';

export default function Toolbar({ filters, onChange }) {
  const set = (key) => (e) => onChange((f) => ({ ...f, [key]: e.target.value }));
  return (
    <div className="toolbar">
      <input type="search" className="input toolbar__search" placeholder="Search company, role or location" aria-label="Search applications" value={filters.q} onChange={set('q')} />
      <select className="input" aria-label="Filter by job type" value={filters.jobType} onChange={set('jobType')}>
        <option value="">All job types</option>
        {JOB_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
      </select>
      <select className="input" aria-label="Sort applications" value={filters.sort} onChange={set('sort')}>
        <option value="newest">Newest first</option>
        <option value="oldest">Oldest first</option>
        <option value="deadline">Soonest deadline</option>
        <option value="company">Company A to Z</option>
      </select>
    </div>
  );
}
