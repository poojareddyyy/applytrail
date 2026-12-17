import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register';
  const { user, login, register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setFormError('');
    try {
      await (isRegister ? register(form) : login({ email: form.email, password: form.password }));
    } catch (err) {
      const fieldErrors = Object.fromEntries((err.details || []).map((d) => [d.field, d.message]));
      setErrors(fieldErrors);
      setFormError(Object.keys(fieldErrors).length ? '' : err.message);
      setBusy(false);
    }
  };

  const field = (key, label, props) => (
    <div className={`field ${errors[key] ? 'field--error' : ''}`}>
      <label htmlFor={`a-${key}`}>{label}</label>
      <input id={`a-${key}`} className="input" value={form[key]} onChange={set(key)} required aria-invalid={Boolean(errors[key])} {...props} />
      {errors[key] && <p className="field__error">{errors[key]}</p>}
    </div>
  );

  return (
    <main className="auth">
      <form className="auth__card" onSubmit={submit}>
        <div className="auth__mark" aria-hidden="true">
          <span style={{ flexGrow: 5, background: '#8794AA' }} /><span style={{ flexGrow: 4, background: '#3D7BF7' }} />
          <span style={{ flexGrow: 3, background: '#D99A00' }} /><span style={{ flexGrow: 2, background: '#0E9AA7' }} />
          <span style={{ flexGrow: 1, background: '#1E9E5A' }} />
        </div>
        <h1>ApplyTrail</h1>
        <p className="auth__lead">Keep every application, deadline and interview in one pipeline.</p>
        {isRegister && field('name', 'Your name', { autoComplete: 'name', autoFocus: true })}
        {field('email', 'Email', { type: 'email', autoComplete: 'email', autoFocus: !isRegister })}
        {field('password', 'Password', { type: 'password', autoComplete: isRegister ? 'new-password' : 'current-password', minLength: isRegister ? 8 : undefined })}
        {isRegister && <p className="auth__hint">At least 8 characters, with a letter and a number.</p>}
        {formError && <p className="form-error" role="alert">{formError}</p>}
        <button className="btn btn--wide" disabled={busy}>{busy ? 'Please wait' : isRegister ? 'Create account' : 'Sign in'}</button>
        <p className="auth__switch">
          {isRegister ? <>Already have an account? <Link to="/login">Sign in</Link></> : <>New here? <Link to="/register">Create an account</Link></>}
        </p>
      </form>
    </main>
  );
}
