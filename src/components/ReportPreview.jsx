import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { AUDIO_FREQS, CV_FIELDS, REPORT_TYPES } from '../config/reportTemplates';
import { flagValue, pftPercent } from '../utils/helpers';

const PAPER_W = 794; // A4 @ 96dpi

/* Scales the fixed-width A4 paper to fit any screen (responsive) */
export function FitPreview({ children }) {
  const outer = useRef(null);
  const paper = useRef(null);
  const [scale, setScale] = useState(1);
  const [h, setH] = useState(1123);

  useLayoutEffect(() => {
    const update = () => {
      if (outer.current) setScale(Math.min(1, outer.current.clientWidth / PAPER_W));
      if (paper.current) setH(paper.current.offsetHeight);
    };
    update();
    window.addEventListener('resize', update);
    const ro = new ResizeObserver(update);
    if (paper.current) ro.observe(paper.current);
    return () => { window.removeEventListener('resize', update); ro.disconnect(); };
  }, []);

  return (
    <div className="fit-outer" ref={outer} style={{ height: h * scale }}>
      <div className="fit-inner" style={{ width: PAPER_W, transform: `scale(${scale})` }}>
        <div ref={paper}>{children}</div>
      </div>
    </div>
  );
}

function AudiogramChart({ right, left }) {
  const W = 520, H = 300, pl = 46, pr = 16, pt = 22, pb = 36;
  const x = (i) => pl + (i / (AUDIO_FREQS.length - 1)) * (W - pl - pr);
  const y = (db) => pt + ((Number(db) + 10) / 130) * (H - pt - pb);
  const pts = (arr) => arr.map((v, i) => `${x(i)},${y(v || 0)}`).join(' ');
  const dbs = []; for (let d = -10; d <= 120; d += 10) dbs.push(d);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: 'block' }}>
      <rect x={pl} y={y(-10)} width={W - pl - pr} height={y(25) - y(-10)} fill="#e7f6ea" />
      {dbs.map((d) => (
        <g key={d}>
          <line x1={pl} x2={W - pr} y1={y(d)} y2={y(d)} stroke="#ddd" strokeWidth="0.7" />
          {d % 20 === 0 && <text x={pl - 6} y={y(d) + 3} fontSize="10" textAnchor="end" fill="#555">{d}</text>}
        </g>
      ))}
      {AUDIO_FREQS.map((f, i) => (
        <g key={f}>
          <line x1={x(i)} x2={x(i)} y1={pt} y2={H - pb} stroke="#ddd" strokeWidth="0.7" />
          <text x={x(i)} y={H - pb + 14} fontSize="10" textAnchor="middle" fill="#555">{f}</text>
        </g>
      ))}
      <text x={(pl + W - pr) / 2} y={H - 6} fontSize="10" textAnchor="middle" fill="#555">Frequency (Hz)</text>
      <text x="12" y={H / 2} fontSize="10" fill="#555" transform={`rotate(-90 12 ${H / 2})`} textAnchor="middle">dB HL</text>
      <polyline points={pts(right)} fill="none" stroke="#d62828" strokeWidth="2" />
      <polyline points={pts(left)} fill="none" stroke="#1d4ed8" strokeWidth="2" strokeDasharray="5 3" />
      {right.map((v, i) => <circle key={`r${i}`} cx={x(i)} cy={y(v || 0)} r="5" fill="#fff" stroke="#d62828" strokeWidth="2" />)}
      {left.map((v, i) => (
        <g key={`l${i}`} stroke="#1d4ed8" strokeWidth="2">
          <line x1={x(i) - 4.5} y1={y(v || 0) - 4.5} x2={x(i) + 4.5} y2={y(v || 0) + 4.5} />
          <line x1={x(i) - 4.5} y1={y(v || 0) + 4.5} x2={x(i) + 4.5} y2={y(v || 0) - 4.5} />
        </g>
      ))}
      <circle cx={W - 150} cy="10" r="4" fill="#fff" stroke="#d62828" strokeWidth="2" />
      <text x={W - 142} y="13" fontSize="10" fill="#333">Right (O)</text>
      <text x={W - 84} y="13" fontSize="11" fill="#1d4ed8" fontWeight="bold">×</text>
      <text x={W - 74} y="13" fontSize="10" fill="#333">Left (X)</text>
    </svg>
  );
}

const FLAG_LABEL = { low: 'LOW', high: 'HIGH', normal: 'Normal' };

function TablesBody({ type, data }) {
  const pft = REPORT_TYPES[type].mode === 'pft';
  return (
    <>
      {data.sections.map((sec, si) => (
        <section key={si} className="p-section">
          <h3 className="p-sec-title">{sec.title}</h3>
          <table className="p-table">
            <thead>
              <tr>
                <th>{pft ? 'Parameter' : 'Test'}</th>
                {pft ? <><th>Unit</th><th>Predicted</th><th>Measured</th><th>% Pred</th><th>Status</th></>
                     : <><th>Result</th><th>Unit</th><th>Reference Range</th><th>Flag</th></>}
              </tr>
            </thead>
            <tbody>
              {sec.rows.map((r, ri) => {
                if (pft) {
                  const pct = pftPercent(r.value, r.range);
                  const f = pct === '' ? null : pct < 80 ? 'low' : 'normal';
                  return (
                    <tr key={ri}><td>{r.name}</td><td>{r.unit}</td><td>{r.range}</td><td><b>{r.value}</b></td><td>{pct === '' ? '-' : `${pct}%`}</td>
                      <td className={`flag ${f || ''}`}>{f ? (f === 'low' ? 'Reduced' : 'Normal') : ''}</td></tr>
                  );
                }
                const f = flagValue(r.value, r.range);
                return (
                  <tr key={ri}><td>{r.name}</td><td className={f && f !== 'normal' ? 'abn' : ''}><b>{r.value}</b></td><td>{r.unit}</td>
                    <td>{r.range}</td><td className={`flag ${f || ''}`}>{f ? FLAG_LABEL[f] : ''}</td></tr>
                );
              })}
            </tbody>
          </table>
        </section>
      ))}
      {data.notes && (
        <section className="p-section"><h3 className="p-sec-title">COMMENTS / INTERPRETATION</h3><p className="p-text">{data.notes}</p></section>
      )}
    </>
  );
}

function AudiogramBody({ data }) {
  return (
    <>
      <section className="p-section"><h3 className="p-sec-title">CLINICAL HISTORY</h3>
        <p className="p-text">{data.history}</p>
        {data.additional && <p className="p-text"><b>Additional Notes:</b> {data.additional}</p>}
      </section>
      <section className="p-section"><h3 className="p-sec-title">PURE TONE AUDIOMETRY</h3>
        <AudiogramChart right={data.right} left={data.left} />
        <table className="p-table" style={{ marginTop: 8 }}>
          <thead><tr><th>Frequency (Hz)</th>{AUDIO_FREQS.map((f) => <th key={f}>{f}</th>)}</tr></thead>
          <tbody>
            <tr><td><b style={{ color: '#d62828' }}>Right Ear (dB)</b></td>{data.right.map((v, i) => <td key={i}>{v}</td>)}</tr>
            <tr><td><b style={{ color: '#1d4ed8' }}>Left Ear (dB)</b></td>{data.left.map((v, i) => <td key={i}>{v}</td>)}</tr>
          </tbody>
        </table>
        {data.interpretation && <div className="p-callout"><b>Interpretation: </b>{data.interpretation}</div>}
      </section>
      <section className="p-section"><h3 className="p-sec-title">MANAGEMENT PLAN</h3>
        <ul className="p-list">{(data.plan || '').split('\n').filter(Boolean).map((l, i) => <li key={i}>{l}</li>)}</ul>
      </section>
    </>
  );
}

function CvBody({ data }) {
  const first = CV_FIELDS.slice(0, 5), rest = CV_FIELDS.slice(5);
  return (
    <div className="cv-wrap">
      <h2 className="cv-title">İŞ BAŞVURU FORMU</h2>
      <div className="cv-top">
        <table className="cv-table"><tbody>{first.map(([k, l]) => <tr key={k}><th>{l}</th><td>{data[k]}</td></tr>)}</tbody></table>
        <div className="cv-photo">{data.image ? <img src={data.image} alt="Profile" /> : <span>Fotoğraf Yok</span>}</div>
      </div>
      <table className="cv-table cv-rest"><tbody>{rest.map(([k, l]) => <tr key={k}><th>{l}</th><td>{data[k]}</td></tr>)}</tbody></table>
      <h4 className="cv-pp-title">PASAPORT BELGESİ:</h4>
      {data.passportImage ? <img className="cv-pp" src={data.passportImage} alt="Passport" /> : <div className="cv-pp-empty">Pasaport Resmi Yüklenmedi</div>}
    </div>
  );
}

/* The actual A4 paper (this is what becomes the PDF) */
export function ReportPaper({ type, patientData: p, reportData, branding: b, verifyCode, issuedAt, id = 'report-paper' }) {
  const T = REPORT_TYPES[type];
  const th = b.theme || {};
  const style = { '--primary': th.primary, '--accent': th.accent, fontFamily: th.font };
  const verifyUrl = `${window.location.origin}/verify/${verifyCode}`;
  const isCv = T.kind === 'cv';
  const qrTop = (th.qrPosition || 'top') === 'top';
  const cls = ['paper', `t-table-${th.tableStyle || 'filled'}`, `t-sec-${th.sectionStyle || 'bar'}`, `t-patient-${th.patientStyle || 'box'}`,
    `fs-${th.fontSize || 'normal'}`, th.pageBorder ? 't-border' : ''].join(' ');
  const qrBlock = (
    <div className="p-qr">
      <QRCodeSVG value={verifyUrl} size={92} level="M" includeMargin />
      <div className="p-qr-note">Scan to verify<br /><span>{verifyCode}</span></div>
    </div>
  );

  return (
    <div id={id} className={cls} style={style}>
      {!isCv && th.watermark && <div className="p-watermark">{b.labName}</div>}

      {isCv ? <CvBody data={reportData} /> : (
        <>
          <header className={`p-header h-${th.headerStyle || 'banner'}`}>
            {b.logo && <img className="p-logo" src={b.logo} alt="logo" />}
            <div className="p-header-text">
              <h1>{b.labName}</h1>
              {b.tagline && <div className="p-tagline">{b.tagline}</div>}
              <div className="p-contact">{[b.address, b.phone, b.email, b.website].filter(Boolean).join('  •  ')}</div>
            </div>
          </header>

          <h2 className="p-title">{T.title}</h2>

          <div className="p-top">
          <div className="p-patient">
            <div><b>Patient Name:</b> {p.name}</div>
            <div><b>Age / Gender:</b> {p.age} / {p.gender}</div>
            <div><b>Registration No:</b> {p.registrationNo}</div>
            <div><b>Date of Birth:</b> {p.dob}</div>
            {p.phone && <div><b>Phone:</b> {p.phone}</div>}
            {p.referredBy && <div><b>Referred By:</b> {p.referredBy}</div>}
            <div><b>Report Date:</b> {p.reportDate}</div>
          </div>
          {qrTop && qrBlock}
          </div>

          {T.kind === 'tables' && <TablesBody type={type} data={reportData} />}
          {T.kind === 'audiogram' && <AudiogramBody data={reportData} />}

          <footer className={`p-footer ${qrTop ? '' : 'qr-bottom'}`}>
            <div className="p-sign">
              {(b.doctors || []).filter((d) => d.name).map((d, i) => (
                <div key={i} className="p-doc"><div className="p-sig-line" /><b>{d.name}</b><br />{d.designation}</div>
              ))}
            </div>
            {!qrTop && qrBlock}
          </footer>
          {b.footerText && <div className="p-foot-text">{b.footerText}</div>}
          {issuedAt && <div className="p-foot-text">Issued: {new Date(issuedAt).toLocaleString()}</div>}
        </>
      )}
    </div>
  );
}

export default function ReportPreview(props) {
  return <FitPreview><ReportPaper {...props} /></FitPreview>;
}
