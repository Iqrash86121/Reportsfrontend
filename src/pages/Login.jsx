import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { login } from '../store/slices';

export default function Login() {
  const d = useDispatch();
  const nav = useNavigate();
  const { token, status, error } = useSelector((s) => s.auth);
  const [f, setF] = useState({ username: '', password: '' });
  if (token) return <Navigate to="/" replace />;
  const submit = async (e) => {
    e.preventDefault();
    const r = await d(login(f));
    if (login.fulfilled.match(r)) nav('/');
  };
  return (
    <div className="login-wrap">
      <form className="card login-card" onSubmit={submit}>
        <h2>🏥 MedReports</h2>
        <p className="muted">Admin login</p>
        {error && <div className="alert err">{error}</div>}
        <label>Username<input autoFocus value={f.username} onChange={(e) => setF({ ...f, username: e.target.value })} /></label>
        <label>Password<input type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></label>
        <button className="btn primary" disabled={status === 'loading'}>{status === 'loading' ? 'Signing in…' : 'Login'}</button>
      </form>
    </div>
  );
}
