import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api';
import ReportPreview from '../components/ReportPreview';

export default function Verify() {
  const { code } = useParams();
  const [state, setState] = useState({ loading: true });
  useEffect(() => {
    api.get(`/verify/${code}`).then((r) => setState({ ok: true, report: r.data.report }))
      .catch((e) => setState({ ok: false, msg: e.response?.data?.message || 'Could not reach server' }));
  }, [code]);

  if (state.loading) return <div className="center-msg">Verifying…</div>;
  if (!state.ok) return (
    <div className="container"><div className="verify-banner bad"><div className="big">✖</div><div><h2>Report NOT verified</h2><p>{state.msg}. This report may be fake or deleted. Please contact the lab.</p></div></div></div>
  );
  const r = state.report;
  return (
    <div className="container">
      <div className="verify-banner good"><div className="big">✔</div>
        <div><h2>Authentic Report</h2>
          <p>Issued by <b>{r.branding?.labName || 'Lab'}</b> on {new Date(r.createdAt).toLocaleString()}{r.updatedAt !== r.createdAt && <> • last updated {new Date(r.updatedAt).toLocaleString()}</>}</p></div></div>
      <ReportPreview type={r.type} patientData={r.patientData} reportData={r.reportData} branding={r.branding || {}} verifyCode={r.verifyCode} issuedAt={r.createdAt} />
    </div>
  );
}
