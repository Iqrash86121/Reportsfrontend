const row = (name, unit, range, value = '') => ({ name, unit, range, value });

export const REPORT_TYPES = {
  lab: {
    label: 'Pathology / Chughtai Lab Report', short: 'Pathology', icon: '🩸', kind: 'tables', mode: 'normal',
    title: 'PATHOLOGY LABORATORY REPORT', desc: 'Chemical pathology, liver function and CBC',
  },
  blood: {
    label: 'Complete Blood Report', short: 'Blood', icon: '💉', kind: 'tables', mode: 'normal',
    title: 'COMPLETE BLOOD COUNT REPORT', desc: 'Complete blood count and analysis',
  },
  pulmonary: {
    label: 'Pulmonary Function Test', short: 'Pulmonary', icon: '🫁', kind: 'tables', mode: 'pft',
    title: 'PULMONARY FUNCTION TEST REPORT', desc: 'Spirometry, lung function and respiratory tests',
  },
  audiogram: {
    label: 'Audiogram Report', short: 'Audiogram', icon: '👂', kind: 'audiogram', mode: 'normal',
    title: 'AUDIOLOGY REPORT', desc: 'Pure tone audiometry with charts',
  },
  cv: {
    label: 'CV & Job Application Form', short: 'CV', icon: '📄', kind: 'cv', mode: 'normal',
    title: 'İŞ BAŞVURU FORMU', desc: 'Personal details, passport info and CV PDF',
  },
};

export const AUDIO_FREQS = [125, 250, 500, 1000, 2000, 4000, 8000];

export const CV_FIELDS = [
  ['adiSoyadi', 'ADI SOYADI'], ['babaAdi', 'BABA ADI'], ['anneAdi', 'ANNE ADI'], ['evliDurumu', 'EVLİ DURUMU'],
  ['telefonNo', 'TELEFON NO'], ['ePosta', 'E-POSTA'], ['dogumTarihi', 'DOĞUM TARİHİ'], ['dogumYeri', 'DOĞUM YERİ'],
  ['pasaportNo', 'PASAPORT NO'], ['egitimDurumu', 'EĞİTİM DURUMU'], ['meslegi', 'MESLEĞİ'], ['deneyim', 'DENEYİM'], ['adres', 'ADRES'],
];

export function defaultReportData(type) {
  switch (type) {
    case 'lab':
      return {
        sections: [
          { title: 'CHEMICAL PATHOLOGY', rows: [
            row('Plasma Glucose (Fasting)', 'mg/dL', '70-99', '94'), row('Serum Uric Acid', 'mg/dL', '3.5-7.2', '6.5'),
            row('C-Reactive Protein (CRP)', 'mg/L', '<5', '1.08'), row('Urea', 'mg/dL', '10-50', '27'),
            row('Creatinine', 'mg/dL', '0.7-1.3', '0.80'), row('BUN', 'mg/dL', '7-20', '12.6'), row('eGFR', 'mL/min/1.73m²', '>60', '>90') ] },
          { title: 'LIVER FUNCTION TESTS', rows: [
            row('Total Bilirubin', 'mg/dL', '0.2-1.2', '1.03'), row('ALT (SGPT)', 'U/L', '0-45', '43'), row('AST (SGOT)', 'U/L', '0-35', '35'),
            row('Alkaline Phosphatase', 'U/L', '50-116', '112'), row('Total Protein', 'g/dL', '6.0-8.5', '7.7'), row('Albumin', 'g/dL', '3.5-5.0', '4.5') ] },
          { title: 'COMPLETE BLOOD COUNT (CBC)', rows: [
            row('Hemoglobin', 'g/dL', '13.5-17.5', '14.8'), row('WBC', '×10³/µL', '4.5-11.0', '6.5'), row('Platelets', '×10³/µL', '150-450', '250'),
            row('Neutrophils', '%', '40-75', '50.9'), row('Lymphocytes', '%', '20-45', '33.7') ] },
        ],
        notes: '',
      };
    case 'blood':
      return {
        sections: [{ title: 'COMPLETE BLOOD COUNT (CBC)', rows: [
          row('Hemoglobin', 'g/dL', '13.5-17.5', '14.8'), row('RBC Count', '×10⁶/µL', '4.5-5.9', '5.1'), row('Hematocrit (HCT)', '%', '41-53', '44'),
          row('MCV', 'fL', '80-100', '88'), row('MCH', 'pg', '27-33', '29'), row('MCHC', 'g/dL', '32-36', '33'),
          row('WBC Count', '×10³/µL', '4.5-11.0', '6.5'), row('Neutrophils', '%', '40-75', '50.9'), row('Lymphocytes', '%', '20-45', '33.7'),
          row('Monocytes', '%', '2-10', '6'), row('Eosinophils', '%', '1-6', '3'), row('Platelets', '×10³/µL', '150-450', '250'), row('ESR', 'mm/hr', '0-15', '8') ] }],
        notes: '',
      };
    case 'pulmonary':
      return {
        sections: [{ title: 'SPIROMETRY', rows: [
          row('FVC', 'L', '4.50', '4.30'), row('FEV1', 'L', '3.80', '3.60'), row('FEV1/FVC', '%', '84', '83'),
          row('PEF', 'L/s', '9.0', '8.4'), row('FEF 25-75%', 'L/s', '4.5', '4.1') ] }],
        notes: 'Spirometry within normal limits. No obstructive or restrictive pattern.',
      };
    case 'audiogram':
      return {
        history: 'No complaints of poor speech perception. No history of tinnitus, vertigo, or ear discharge.',
        additional: 'No history of diabetes or hypertension. No recent upper respiratory tract infection.',
        right: [25, 20, 15, 10, 15, 20, 25],
        left: [30, 25, 20, 15, 20, 25, 30],
        interpretation: 'Normal Hearing: Both ears show hearing thresholds within normal limits (≤25 dB HL).',
        plan: 'Reassessment recommended after 1 year\nNo intervention required at this time\nAdvise hearing protection in noisy environments\nFollow-up if any hearing concerns arise',
      };
    case 'cv':
      return {
        adiSoyadi: 'SAYAM ALI', babaAdi: 'ABDUL AZIZ', anneAdi: 'KOUSAR BIBI', evliDurumu: 'BEKAR', telefonNo: '0092113',
        ePosta: 'awaishassan56@gmail.com', dogumTarihi: '13 APR 2006', dogumYeri: 'GUJRANWALA, PAK', pasaportNo: 'NY1855021',
        egitimDurumu: 'ORTAOKUL', meslegi: '-', deneyim: '2 YIL', adres: 'GUJRANWALA, PAK', image: '', passportImage: '',
      };
    default:
      return {};
  }
}

export const THEME_FONTS = [
  ['Arial, Helvetica, sans-serif', 'Arial'],
  ['Georgia, "Times New Roman", serif', 'Georgia (serif)'],
  ['"Trebuchet MS", Verdana, sans-serif', 'Trebuchet'],
  ['"Courier New", monospace', 'Courier (typewriter)'],
];

export const THEME_PRESETS = [
  { name: 'Ocean Blue', primary: '#0b5ea8', accent: '#e8f1fb' },
  { name: 'Medical Green', primary: '#0f7b5f', accent: '#e6f5f0' },
  { name: 'Royal Purple', primary: '#5b3b9e', accent: '#f0eafa' },
  { name: 'Crimson', primary: '#b3262d', accent: '#fbeaea' },
  { name: 'Charcoal', primary: '#2f3640', accent: '#eceff2' },
];

export const LAYOUT_PRESETS = [
  { name: 'Modern', theme: { headerStyle: 'banner', tableStyle: 'filled', sectionStyle: 'bar', patientStyle: 'box', pageBorder: false, qrPosition: 'top', fontSize: 'normal' } },
  { name: 'Classic', theme: { headerStyle: 'classic', tableStyle: 'grid', sectionStyle: 'plain', patientStyle: 'box', pageBorder: true, qrPosition: 'bottom', fontSize: 'normal' } },
  { name: 'Minimal', theme: { headerStyle: 'minimal', tableStyle: 'minimal', sectionStyle: 'underline', patientStyle: 'plain', pageBorder: false, qrPosition: 'top', fontSize: 'small' } },
];
