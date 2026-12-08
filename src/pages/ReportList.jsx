import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { deleteReport, fetchReports } from '../store/slices';
import { REPORT_TYPES } from '../config/reportTemplates';

export default function ReportList() {
  const d = useDispatch();
  const { items, total, status, error } = useSelector((s) => s.reports);
  const [q, setQ] = useState('');
  const [type, setType] = useState('all');

  useEffect(() => {
    const t = setTimeout(() => d(fetchReports({ q, type })), 300); // debounce search
    return () => clearTimeout(t);
  }, [q, type, d]);

  const del = (id) => { if (window.confirm('Delete this report? Its QR code will stop verifying.')) d(deleteReport(id)); };

  return (
    <>
      <div className="page-head row-between"><h2>All Generated Reports</h2>
        <div className="btn-row"><input placeholder="Search name / reg no…" value={q} onChange={(e) => setQ(e.target.value)} />
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="all">All types</option>{Object.entries(REPORT_TYPES).map(([k, t]) => <option key={k} value={k}>{t.short}</option>)}
          </select></div></div>
      {error && <div className="alert err">{error}</div>}
      {status === 'loading' && items.length === 0 && <div className="center-msg">Loading…</div>}
      {status !== 'loading' && items.length === 0 && <div className="card center-msg">No reports found. <Link to="/">Create one</Link></div>}
      <div className="list-grid">
        {items.map((r) => (
          <div className="card report-card" key={r._id}>
            <div className="rc-top"><span>{REPORT_TYPES[r.type]?.icon} {REPORT_TYPES[r.type]?.short}</span><small className="muted">{new Date(r.createdAt).toLocaleString()}</small></div>
            <h4>{r.reportName}</h4>
            <p><b>Patient:</b> {r.patientData?.name}<br /><b>Reg No:</b> {r.patientData?.registrationNo}</p>
            <div className="btn-row"><Link className="btn sm primary" to={`/reports/${r._id}`}>View</Link>
              <Link className="btn sm" to={`/edit/${r._id}`}>Edit</Link><button className="btn sm danger" onClick={() => del(r._id)}>Delete</button></div>
          </div>
        ))}
      </div>
      <p className="muted">Showing {items.length} of {total}</p>
    </>
  );
}
