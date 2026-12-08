import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { createLab, removeLab, saveLab, setActiveLab } from '../store/slices';
import { defaultReportData } from '../config/reportTemplates';
import ThemeFields from '../components/ThemeFields';
import { fileToDataUrl } from '../utils/helpers';
import ReportPreview from '../components/ReportPreview';

function LabEditor({ lab, isActive, canDelete, onDelete, onDuplicate }) {
  const d = useDispatch();
  const patient = useSelector((s) => s.patient);
  const [f, setF] = useState(() => JSON.parse(JSON.stringify(lab)));
  const [msg, setMsg] = useState({ t: '', ok: true });

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const setTheme = (k, v) => setF({ ...f, theme: { ...f.theme, [k]: v } });
  const setDoc = (i, k, v) => setF({ ...f, doctors: f.doctors.map((x, j) => (j === i ? { ...x, [k]: v } : x)) });
  const flash = (t, ok = true) => { setMsg({ t, ok }); setTimeout(() => setMsg({ t: '' }), 3500); };

  const save = async () => {
    const r = await d(saveLab(f));
    saveLab.fulfilled.match(r) ? flash('Lab saved ✔') : flash(r.payload, false);
  };
  const logo = async (e) => { const file = e.target.files[0]; if (file) setF({ ...f, logo: await fileToDataUrl(file, 300, 0.9) }); };

  return (
    <>
      <div className="page-head row-between">
        <div><h3>{f.profileName} {isActive && <span className="badge">★ Active</span>}</h3>
          <p className="muted">New reports use the active lab. You can still change the lab inside each report.</p></div>
        <div className="btn-row">
          {!isActive && <button className="btn" onClick={() => d(setActiveLab(lab.id))}>Make Active</button>}
          <button className="btn" onClick={onDuplicate}>Duplicate</button>
          {canDelete && <button className="btn danger" onClick={onDelete}>Delete</button>}
          <button className="btn primary" onClick={save}>💾 Save Lab</button>
        </div>
      </div>
      {msg.t && <div className={`alert ${msg.ok ? 'ok' : 'err'}`}>{msg.t}</div>}

      <div className="editor-layout">
        <div className="editor-form">
          <div className="card"><h3>Lab Information</h3>
            <label>Profile name (only for switching)<input value={f.profileName} onChange={set('profileName')} /></label>
            <div className="grid g2">
              <label>Lab / Hospital Name<input value={f.labName} onChange={set('labName')} /></label>
              <label>Tagline<input value={f.tagline} onChange={set('tagline')} /></label>
              <label>Address<input value={f.address} onChange={set('address')} /></label>
              <label>Phone<input value={f.phone} onChange={set('phone')} /></label>
              <label>Email<input value={f.email} onChange={set('email')} /></label>
              <label>Website<input value={f.website} onChange={set('website')} /></label>
            </div>
            <label>Footer text<textarea rows="2" value={f.footerText} onChange={set('footerText')} /></label>
            <label>Logo<input type="file" accept="image/*" onChange={logo} /></label>
            {f.logo && <div className="inline"><img src={f.logo} alt="logo" style={{ height: 48 }} /><button className="btn sm danger" onClick={() => setF({ ...f, logo: '' })}>Remove logo</button></div>}
          </div>
          <div className="card"><h3>Doctors / Signatories</h3>
            {f.doctors.map((doc, i) => (
              <div className="row-inputs" key={i}>
                <input placeholder="Name" value={doc.name} onChange={(e) => setDoc(i, 'name', e.target.value)} />
                <input placeholder="Designation" value={doc.designation} onChange={(e) => setDoc(i, 'designation', e.target.value)} />
                <button className="btn sm danger" onClick={() => setF({ ...f, doctors: f.doctors.filter((_, j) => j !== i) })}>✕</button>
              </div>))}
            <button className="btn sm" onClick={() => setF({ ...f, doctors: [...f.doctors, { name: '', designation: '' }] })}>+ Add Doctor</button>
          </div>
          <div className="card"><h3>PDF Theme & Layout</h3>
            <ThemeFields theme={f.theme} onChange={setTheme} />
          </div>
        </div>
        <div className="editor-preview"><h4 className="muted">Live preview</h4>
          <ReportPreview type="lab" patientData={patient} reportData={{ ...defaultReportData('lab'), sections: defaultReportData('lab').sections.slice(0, 1) }} branding={f} verifyCode="000000000000" /></div>
      </div>
    </>
  );
}

export default function Settings() {
  const d = useDispatch();
  const { labs, activeId } = useSelector((s) => s.settings.data);
  const [selId, setSelId] = useState(activeId);
  const [err, setErr] = useState('');
  const sel = labs.find((l) => l.id === selId) || labs[0];

  const add = async (copyFrom) => {
    const profileName = window.prompt('Name of the new lab (e.g. Ghazala Hospital):', copyFrom ? `${sel.profileName} copy` : 'New Lab');
    if (!profileName) return;
    const r = await d(createLab({ profileName, copyFrom }));
    if (createLab.fulfilled.match(r)) { setErr(''); setSelId(r.payload.createdId); } else setErr(r.payload);
  };
  const del = async () => {
    if (!window.confirm(`Delete "${sel.profileName}"? Old reports keep their own saved lab details.`)) return;
    const r = await d(removeLab(sel.id));
    if (removeLab.fulfilled.match(r)) { setErr(''); setSelId(r.payload.activeId); } else setErr(r.payload);
  };

  return (
    <>
      <div className="page-head"><h2>Lab Settings</h2></div>
      {err && <div className="alert err">{err}</div>}
      <div className="lab-tabs">
        {labs.map((l) => (
          <button key={l.id} className={`lab-tab ${l.id === sel.id ? 'sel' : ''}`} onClick={() => setSelId(l.id)}>
            {l.id === activeId ? '★ ' : ''}{l.profileName}
          </button>
        ))}
        <button className="btn sm" onClick={() => add(null)}>+ New Lab</button>
      </div>
      <LabEditor key={sel.id} lab={sel} isActive={sel.id === activeId} canDelete={labs.length > 1} onDelete={del} onDuplicate={() => add(sel.id)} />
    </>
  );
}
