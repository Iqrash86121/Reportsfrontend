import { LAYOUT_PRESETS, THEME_FONTS, THEME_PRESETS } from '../config/reportTemplates';

// Shared by Lab Settings and the per-report editor. onChange(key, value)
const DEF = { font: 'Arial, Helvetica, sans-serif', fontSize: 'normal', headerStyle: 'banner', tableStyle: 'filled', sectionStyle: 'bar', patientStyle: 'box', qrPosition: 'top' };

export default function ThemeFields({ theme: t, onChange }) {
  const th = { ...DEF, ...t };
  const sel = (key, label, opts) => (
    <label>{label}
      <select value={th[key]} onChange={(e) => onChange(key, e.target.value)}>
        {opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </label>
  );
  const apply = (obj) => Object.entries(obj).forEach(([k, v]) => onChange(k, v));
  return (
    <>
      <h4>Quick layout style</h4>
      <div className="btn-row" style={{ marginBottom: 10 }}>
        {LAYOUT_PRESETS.map((p) => <button key={p.name} type="button" className="btn sm" onClick={() => apply(p.theme)}>{p.name}</button>)}
      </div>
      <h4>Colors</h4>
      <div className="presets">
        {THEME_PRESETS.map((t) => (
          <button key={t.name} type="button" title={t.name} className="preset" style={{ background: t.primary }}
            onClick={() => apply({ primary: t.primary, accent: t.accent })} />
        ))}
      </div>
      <div className="grid g4">
        <label>Primary<input type="color" value={th.primary} onChange={(e) => onChange('primary', e.target.value)} /></label>
        <label>Light tint<input type="color" value={th.accent} onChange={(e) => onChange('accent', e.target.value)} /></label>
        {sel('font', 'Font', THEME_FONTS)}
        {sel('fontSize', 'Text size', [['small', 'Small'], ['normal', 'Normal'], ['large', 'Large']])}
      </div>
      <div className="grid g4">
        {sel('headerStyle', 'Header', [['banner', 'Colored banner'], ['classic', 'Classic centered'], ['minimal', 'Minimal']])}
        {sel('tableStyle', 'Table style', [['filled', 'Filled header'], ['grid', 'Full grid'], ['minimal', 'Minimal lines']])}
        {sel('sectionStyle', 'Section headings', [['bar', 'Colored bar'], ['underline', 'Underline'], ['plain', 'Tinted + side line']])}
        {sel('patientStyle', 'Patient details', [['box', 'Boxed'], ['plain', 'Plain']])}
        {sel('qrPosition', 'QR position', [['top', 'Top (with patient)'], ['bottom', 'Bottom (with signatures)']])}
      </div>
      <label className="check"><input type="checkbox" checked={!!th.watermark} onChange={(e) => onChange('watermark', e.target.checked)} /> Lab name watermark</label>
      <label className="check"><input type="checkbox" checked={!!th.pageBorder} onChange={(e) => onChange('pageBorder', e.target.checked)} /> Page border</label>
    </>
  );
}
