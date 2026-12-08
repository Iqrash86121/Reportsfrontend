import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { errMsg } from '../api';
import ReportPreview from '../components/ReportPreview';
import { exportPdf } from '../utils/pdf';

export default function ReportView() {
  const { id } = useParams();
  const nav = useNavigate();
  const [r, setR] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => { api.get(`/reports/${id}`).then((x) => setR(x.data)).catch((e) => setErr(errMsg(e))); }, [id]);
  if (err) return <div className="alert err">{err}</div>;
  if (!r) return <div className="center-msg">Loading…</div>;

  const url = `${window.location.origin}/verify/${r.verifyCode}`;
  const del = async () => { if (window.confirm('Delete this report?')) { await api.delete(`/reports/${id}`); nav('/reports'); } };
  const pdf = async () => { setBusy(true); try { await exportPdf('report-paper', `${r.reportName.replace(/[^\w\-]+/g, '_')}_${r.verifyCode}.pdf`); } finally { setBusy(false); } };

  return (
    <>
      <div className="page-head row-between"><div><h2>{r.reportName}</h2><small className="muted">Verify link: <a href={url} target="_blank" rel="noreferrer">{url}</a></small></div>
        <div className="btn-row">
          <Link className="btn" to="/reports">← Back</Link><Link className="btn" to={`/edit/${id}`}>Edit</Link>
          <button className="btn" onClick={() => navigator.clipboard?.writeText(url)}>Copy verify link</button>
          <button className="btn primary" disabled={busy} onClick={pdf}>{busy ? 'Generating…' : '⬇ Download PDF'}</button>
          <button className="btn danger" onClick={del}>Delete</button></div></div>
      <ReportPreview type={r.type} patientData={r.patientData} reportData={r.reportData} branding={r.branding} verifyCode={r.verifyCode} issuedAt={r.createdAt} />
    </>
  );
}
