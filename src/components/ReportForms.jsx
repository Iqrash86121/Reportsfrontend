import { useDispatch, useSelector } from 'react-redux';
import { draftActions as A } from '../store/slices';
import { AUDIO_FREQS, CV_FIELDS, REPORT_TYPES } from '../config/reportTemplates';
import ThemeFields from './ThemeFields';
import { fileToDataUrl } from '../utils/helpers';

export function PatientForm() {
  const d = useDispatch();
  const p = useSelector((s) => s.draft.patientData);
  const set = (e) => d(A.setDraftPatient({ name: e.target.name, value: e.target.value }));
  return (
    <div className="card">
      <h3>Patient Details</h3>
      <div className="grid g3">
        <label>Name<input name="name" value={p.name || ''} onChange={set} /></label>
        <label>Age<input name="age" type="number" value={p.age || ''} onChange={set} /></label>
        <label>Gender<select name="gender" value={p.gender || 'Male'} onChange={set}><option>Male</option><option>Female</option><option>Other</option></select></label>
        <label>Date of Birth<input name="dob" type="date" value={p.dob || ''} onChange={set} /></label>
        <label>Registration No<input name="registrationNo" value={p.registrationNo || ''} onChange={set} /></label>
        <label>Report Date<input name="reportDate" type="date" value={p.reportDate || ''} onChange={set} /></label>
        <label>Phone<input name="phone" value={p.phone || ''} onChange={set} /></label>
        <label>Referred By<input name="referredBy" value={p.referredBy || ''} onChange={set} /></label>
      </div>
    </div>
  );
}

export function BrandingForm() {
  const labs = useSelector((s) => s.settings.data.labs);
  const d = useDispatch();
  const b = useSelector((s) => s.draft.branding);
  const th = b.theme || {};
  const set = (path) => (e) => d(A.setBranding({ path, value: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  return (
    <div className="card">
      <div className="card-head"><h3>Lab, Doctors & PDF Theme</h3>
        <label className="lab-pick">Use lab profile
          <select value="" onChange={(e) => { const l = labs.find((x) => x.id === e.target.value); if (l) d(A.applyLatestSettings(l)); }}>
            <option value="">— choose to apply —</option>
            {labs.map((l) => <option key={l.id} value={l.id}>{l.profileName}</option>)}
          </select></label></div>
      <div className="grid g2">
        <label>Lab Name<input value={b.labName || ''} onChange={set('labName')} /></label>
        <label>Tagline<input value={b.tagline || ''} onChange={set('tagline')} /></label>
        <label>Address<input value={b.address || ''} onChange={set('address')} /></label>
        <label>Phone<input value={b.phone || ''} onChange={set('phone')} /></label>
      </div>
      <h4>Doctors / Signatories</h4>
      {(b.doctors || []).map((doc, i) => (
        <div className="row-inputs" key={i}>
          <input placeholder="Doctor name" value={doc.name} onChange={set(`doctors.${i}.name`)} />
          <input placeholder="Designation" value={doc.designation} onChange={set(`doctors.${i}.designation`)} />
          <button className="btn sm danger" onClick={() => d(A.removeDoctor(i))}>✕</button>
        </div>
      ))}
      <button className="btn sm" onClick={() => d(A.addDoctor())}>+ Add Doctor</button>
      <h4>PDF Theme & Layout</h4>
      <ThemeFields theme={th} onChange={(k, v) => d(A.setBranding({ path: `theme.${k}`, value: v }))} />
    </div>
  );
}

function TablesForm() {
  const d = useDispatch();
  const data = useSelector((s) => s.draft.reportData);
  const type = useSelector((s) => s.draft.type);
  const pft = REPORT_TYPES[type].mode === 'pft';
  const set = (path) => (e) => d(A.setField({ path, value: e.target.value }));
  return (
    <>
      {data.sections.map((sec, si) => (
        <div className="card" key={si}>
          <div className="card-head">
            <input className="title-input" value={sec.title} onChange={set(`sections.${si}.title`)} />
            <button className="btn sm danger" onClick={() => d(A.removeSection(si))}>Remove</button>
          </div>
          <div className="table-scroll">
            <table className="edit-table">
              <thead><tr><th>{pft ? 'Parameter' : 'Test'}</th><th>{pft ? 'Measured' : 'Result'}</th><th>Unit</th><th>{pft ? 'Predicted' : 'Reference'}</th><th /></tr></thead>
              <tbody>
                {sec.rows.map((r, ri) => (
                  <tr key={ri}>
                    <td><input value={r.name} onChange={set(`sections.${si}.rows.${ri}.name`)} /></td>
                    <td><input value={r.value} onChange={set(`sections.${si}.rows.${ri}.value`)} /></td>
                    <td><input value={r.unit} onChange={set(`sections.${si}.rows.${ri}.unit`)} /></td>
                    <td><input value={r.range} onChange={set(`sections.${si}.rows.${ri}.range`)} placeholder={pft ? '4.5' : '70-99, <5, >60'} /></td>
                    <td><button className="btn sm danger" onClick={() => d(A.removeRow({ si, ri }))}>✕</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button className="btn sm" onClick={() => d(A.addRow(si))}>+ Add Row</button>
        </div>
      ))}
      <button className="btn" onClick={() => d(A.addSection())}>+ Add Section</button>
      <div className="card"><h3>Comments / Interpretation</h3><textarea rows="3" value={data.notes} onChange={set('notes')} /></div>
    </>
  );
}

function AudiogramForm() {
  const d = useDispatch();
  const data = useSelector((s) => s.draft.reportData);
  const set = (path) => (e) => d(A.setField({ path, value: e.target.value }));
  const num = (path) => (e) => d(A.setField({ path, value: e.target.value === '' ? '' : Number(e.target.value) }));
  return (
    <>
      <div className="card"><h3>Clinical History</h3>
        <textarea rows="2" value={data.history} onChange={set('history')} />
        <label>Additional notes<textarea rows="2" value={data.additional} onChange={set('additional')} /></label></div>
      <div className="card"><h3>Thresholds (dB HL)</h3>
        <div className="table-scroll"><table className="edit-table">
          <thead><tr><th>Hz</th>{AUDIO_FREQS.map((f) => <th key={f}>{f}</th>)}</tr></thead>
          <tbody>
            {[['right', 'Right'], ['left', 'Left']].map(([k, l]) => (
              <tr key={k}><td>{l}</td>{AUDIO_FREQS.map((f, i) => <td key={f}><input type="number" value={data[k][i]} onChange={num(`${k}.${i}`)} /></td>)}</tr>
            ))}
          </tbody></table></div>
      </div>
      <div className="card"><h3>Interpretation</h3><textarea rows="2" value={data.interpretation} onChange={set('interpretation')} /></div>
      <div className="card"><h3>Management Plan (one point per line)</h3><textarea rows="4" value={data.plan} onChange={set('plan')} /></div>
    </>
  );
}

function CvForm() {
  const d = useDispatch();
  const data = useSelector((s) => s.draft.reportData);
  const set = (k) => (e) => d(A.setField({ path: k, value: e.target.value }));
  const up = (k) => async (e) => { const f = e.target.files[0]; if (f) d(A.setField({ path: k, value: await fileToDataUrl(f, k === 'image' ? 400 : 1000) })); };
  return (
    <div className="card"><h3>Form Details</h3>
      <div className="grid g2">
        <label>Profil Fotoğrafı<input type="file" accept="image/*" onChange={up('image')} /></label>
        <label>Passport Resmi<input type="file" accept="image/*" onChange={up('passportImage')} /></label>
        {CV_FIELDS.map(([k, l]) => <label key={k}>{l}<input value={data[k] || ''} onChange={set(k)} /></label>)}
      </div>
    </div>
  );
}

export function ReportDataForm({ type }) {
  const kind = REPORT_TYPES[type].kind;
  return kind === 'tables' ? <TablesForm /> : kind === 'audiogram' ? <AudiogramForm /> : <CvForm />;
}
