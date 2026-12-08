import { useEffect, useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchSettings, logout, setActiveLab } from '../store/slices';

export default function Layout() {
  const d = useDispatch();
  const nav = useNavigate();
  const token = useSelector((s) => s.auth.token);
  const st = useSelector((s) => s.settings);
  const [open, setOpen] = useState(false);

  useEffect(() => { if (token && !st.data) d(fetchSettings()); }, [token]); // eslint-disable-line

  if (!token) return <Navigate to="/login" replace />;
  const cls = ({ isActive }) => (isActive ? 'active' : '');
  const close = () => setOpen(false);

  return (
    <>
      <nav className="navbar">
        <Link to="/" className="brand" onClick={close}>🏥 MedReports</Link>
        <button className="burger" onClick={() => setOpen(!open)} aria-label="menu">☰</button>
        <div className={`nav-links ${open ? 'open' : ''}`}>
          <NavLink end to="/" className={cls} onClick={close}>Dashboard</NavLink>
          <NavLink to="/reports" className={cls} onClick={close}>All Reports</NavLink>
          <NavLink to="/settings" className={cls} onClick={close}>Lab Settings</NavLink>
          {st.data && (
            <select className="lab-switch" value={st.data.activeId} title="Active lab" onChange={(e) => d(setActiveLab(e.target.value))}>
              {st.data.labs.map((l) => <option key={l.id} value={l.id}>🏥 {l.profileName}</option>)}
            </select>
          )}
          <button className="btn sm" onClick={() => { d(logout()); nav('/login'); }}>Logout</button>
        </div>
      </nav>
      <main className="container">
        {st.status === 'error' ? <div className="alert err">{st.error} <button className="btn sm" onClick={() => d(fetchSettings())}>Retry</button></div>
          : !st.data ? <div className="center-msg">Loading…</div> : <Outlet />}
      </main>
    </>
  );
}
