import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { draftActions as A, loadDraft, saveDraft, selectActiveLab } from '../store/slices';
import { REPORT_TYPES } from '../config/reportTemplates';
import { BrandingForm, PatientForm, ReportDataForm } from '../components/ReportForms';
import ReportPreview from '../components/ReportPreview';
import { exportPdf } from '../utils/pdf';

export default function ReportEditor() {
  const { type, id } = useParams();
  const d = useDispatch();
  const nav = useNavigate();
  const patient = useSelector((s) => s.patient);
  const settings = useSelector(selectActiveLab);
  const draft = useSelector((s) => s.draft);
  const [tab, setTab] = useState('edit');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (id) d(loadDraft(id));
    else if (REPORT_TYPES[type]) d(A.initDraft({ type, patient, settings }));
  }, [id, type]); // eslint-disable-line

  if (!id && !REPORT_TYPES[type]) return <div className="alert err">Unknown report type</div>;
  if (draft.status === 'error') return <div className="alert err">{draft.error}</div>;
  if (draft.status !== 'ready' || !draft.type) return <div className="center-msg">Loading…</div>;

  const save = async () => {
    const r = await d(saveDraft());
    if (saveDraft.fulfilled.match(r)) { setMsg('Saved ✔'); setTimeout(() => setMsg(''), 2500); return true; }
    return false;
  };
  const pdf = async () => {
    setBusy(true);
    try {
      if (!(await save())) return;               // QR must exist in DB before PDF is handed out
      await new Promise((r) => setTimeout(r, 150));
      await exportPdf('report-paper', `${draft.reportName.replace(/[^\w\-]+/g, '_')}_${draft.verifyCode}.pdf`);
    } catch (e) { alert('PDF error: ' + e.message); } finally { setBusy(false); }
  };

  const isCv = REPORT_TYPES[draft.type].kind === 'cv';
  return (
    <>
      <div className="page-head row-between">
        <div><h2>{REPORT_TYPES[draft.type].label}</h2>
          <input className="title-input" value={draft.reportName} onChange={(e) => d(A.setReportName(e.target.value))} /></div>
        <div className="btn-row">
          <button className="btn" onClick={() => nav('/')}>← Dashboard</button>
          <button className="btn" onClick={save}>💾 Save</button>
          <button className="btn primary" disabled={busy} onClick={pdf}>{busy ? 'Generating…' : '⬇ Save & Download PDF'}</button>
        </div>
      </div>
      {msg && <div className="alert ok">{msg}</div>}
      {draft.error && <div className="alert err">{draft.error}</div>}

      <div className="tabs-mobile">
        <button className={tab === 'edit' ? 'active' : ''} onClick={() => setTab('edit')}>Edit</button>
        <button className={tab === 'preview' ? 'active' : ''} onClick={() => setTab('preview')}>Preview</button>
      </div>

      <div className="editor-layout">
        <div className={`editor-form ${tab === 'edit' ? '' : 'hide-mobile'}`}>
          {!isCv && <PatientForm />}
          <ReportDataForm type={draft.type} />
          {!isCv && <BrandingForm />}
        </div>
        <div className={`editor-preview ${tab === 'preview' ? '' : 'hide-mobile'}`}>
          <ReportPreview type={draft.type} patientData={draft.patientData} reportData={draft.reportData}
            branding={draft.branding} verifyCode={draft.verifyCode} issuedAt={draft.issuedAt} />
        </div>
      </div>
    </>
  );
}
