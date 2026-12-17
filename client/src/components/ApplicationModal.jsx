import { useEffect, useState } from 'react';
import { JOB_TYPES, STATUSES } from '../utils/constants';
import { toInputDate } from '../utils/dates';

const blank = (status) => ({
  company: '', role: '', status: status || 'wishlist', jobType: 'internship', location: '',
  deadline: '', appliedOn: '', stipend: '', source: '', link: '', notes: '',
});

function validate(f) {
  const errors = {};
  if (!f.company.trim()) errors.company = 'Company is required';
  if (!f.role.trim()) errors.role = 'Role is required';
  if (f.link.trim()) {
    try { new URL(f.link.trim()); } catch { errors.link = 'Enter a valid link, including https://'; }
  }
  return errors;
}

/** Add / edit form. `app` is set when editing; `defaultStatus` pre-selects the column the + was clicked in. */
export default function ApplicationModal({ app, defaultStatus, onSave, onClose }) {
  const [form, setForm] = useState(() =>
    app ? { ...blank(), ...app, deadline: toInputDate(app.deadline), appliedOn: toInputDate(app.appliedOn) } : blank(defaultStatus)
  );
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) return;

    const payload = {
      company: form.company.trim(), role: form.role.trim(), status: form.status, jobType: form.jobType,
      location: form.location.trim(), stipend: form.stipend.trim(), source: form.source.trim(),
      link: form.link.trim(), notes: form.notes.trim(),
      deadline: form.deadline || null, appliedOn: form.appliedOn || null,
    };
    setSaving(true);
    setFormError('');
    try {
      await onSave(payload);
      onClose();
    } catch (err) {
      const fieldErrors = Object.fromEntries((err.details || []).map((d) => [d.field, d.message]));
      setErrors(fieldErrors);
      setFormError(Object.keys(fieldErrors).length ? 'Fix the highlighted fields and try again.' : err.message);
      setSaving(false);
    }
  };

  const field = (key, label, input) => (
    <div className={`field ${errors[key] ? 'field--error' : ''}`}>
      <label htmlFor={`f-${key}`}>{label}</label>
      {input}
      {errors[key] && <p className="field__error" id={`e-${key}`}>{errors[key]}</p>}
    </div>
  );
  const bind = (key) => ({ id: `f-${key}`, className: 'input', value: form[key], onChange: set(key), 'aria-invalid': Boolean(errors[key]), 'aria-describedby': errors[key] ? `e-${key}` : undefined });

  return (
    <div className="backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" onSubmit={submit} noValidate>
        <h2 id="modal-title">{app ? 'Edit application' : 'Add application'}</h2>
        <div className="modal__grid">
          {field('company', 'Company', <input {...bind('company')} maxLength={100} autoFocus />)}
          {field('role', 'Role', <input {...bind('role')} maxLength={100} />)}
          {field('status', 'Stage', <select {...bind('status')}>{STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</select>)}
          {field('jobType', 'Job type', <select {...bind('jobType')}>{JOB_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}</select>)}
          {field('location', 'Location', <input {...bind('location')} maxLength={100} />)}
          {field('stipend', 'Stipend or salary', <input {...bind('stipend')} maxLength={60} />)}
          {field('deadline', 'Deadline', <input type="date" {...bind('deadline')} />)}
          {field('appliedOn', 'Applied on', <input type="date" {...bind('appliedOn')} />)}
          {field('source', 'Where you found it', <input {...bind('source')} maxLength={100} placeholder="Campus drive, LinkedIn, referral" />)}
          {field('link', 'Posting link', <input type="url" {...bind('link')} maxLength={500} placeholder="https://" />)}
        </div>
        {field('notes', 'Notes', <textarea {...bind('notes')} rows={3} maxLength={2000} />)}
        {formError && <p className="form-error" role="alert">{formError}</p>}
        <div className="modal__actions">
          <button type="button" className="btn btn--ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn" disabled={saving}>{saving ? 'Saving' : app ? 'Save changes' : 'Add application'}</button>
        </div>
      </form>
    </div>
  );
}
