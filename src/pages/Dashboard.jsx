import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { QRCodeSVG } from 'qrcode.react';
import { fetchReports, regenReg, resetPatient, setPatientField } from '../store/slices';
import { REPORT_TYPES } from '../config/reportTemplates';

export default function Dashboard() {
  const d = useDispatch();
  const p = useSelector((s) => s.patient);
  const { items, total } = useSelector((s) => s.reports);
  useEffect(() => { d(fetchReports()); }, [d]);
  const set = (e) => d(setPatientField({ name: e.target.name, value: e.target.value }));

  return (
    <>
      <div className="page-head"><h2>Medical Report Generator</h2><p className="muted">Create reports with QR verification. Patient info below is used for every new report.</p></div>

      <div className="card">
        <div className="card-head"><h3>Patient Information</h3><span className="badge">QR Enabled</span></div>
        <div className="dash-grid">
          <div className="grid g3">
            <label>Name<input name="name" value={p.name} onChange={set} /></label>
            <label>Age<input name="age" type="number" value={p.age} onChange={set} /></label>
            <label>Gender<select name="gender" value={p.gender} onChange={set}><option>Male</option><option>Female</option><option>Other</option></select></label>
            <label>Date of Birth<input name="dob" type="date" value={p.dob} onChange={set} /></label>
            <label>Phone<input name="phone" value={p.phone} onChange={set} /></label>
            <label>Referred By<input name="referredBy" value={p.referredBy} onChange={set} /></label>
            <label>Registration No
              <div className="inline"><input name="registrationNo" value={p.registrationNo} onChange={set} />
                <button className="btn sm" onClick={() => d(regenReg())} title="New number">🔄</button></div></label>
            <label>Report Date<input name="reportDate" type="date" value={p.reportDate} onChange={set} /></label>
          </div>
          <div className="qr-box">
            <QRCodeSVG value={`Patient:${p.name}|ID:${p.registrationNo}`} size={110} includeMargin />
            <small>Each saved report gets its own unique verification QR.</small>
            <button className="btn sm" onClick={() => d(resetPatient())}>Reset patient</button>
          </div>
        </div>
      </div>

      <div className="stats">
        <div className="stat"><b>{Object.keys(REPORT_TYPES).length}</b><span>Report types</span></div>
        <div className="stat"><b>{total}</b><span>Reports generated</span></div>
        <div className="stat"><b>{items[0] ? new Date(items[0].createdAt).toLocaleDateString() : '-'}</b><span>Last report</span></div>
      </div>

      <h3 className="section-title">Select Report Type</h3>
      <div className="type-grid">
        {Object.entries(REPORT_TYPES).map(([k, t]) => (
          <Link key={k} to={`/new/${k}`} className="type-card">
            <div className="icon">{t.icon}</div><h4>{t.label}</h4><p>{t.desc}</p><span className="link">Start Report →</span>
          </Link>
        ))}
      </div>

      <h3 className="section-title">Recent Reports</h3>
      <div className="card">
        {items.length === 0 ? <p className="muted">No reports yet. Generate your first one above.</p> :
          items.slice(0, 5).map((r) => (
            <div className="recent" key={r._id}>
              <div><b>{r.reportName}</b><br /><small className="muted">{new Date(r.createdAt).toLocaleString()}</small></div>
              <Link to={`/reports/${r._id}`} className="btn sm">Open</Link>
            </div>
          ))}
        <Link to="/reports" className="btn sm" style={{ marginTop: 10 }}>View all reports</Link>
      </div>
    </>
  );
}
