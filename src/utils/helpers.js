export const newVerifyCode = () => {
  const a = new Uint8Array(6);
  crypto.getRandomValues(a);
  return Array.from(a, (b) => b.toString(16).padStart(2, '0')).join('');
};

export const newRegNo = () => {
  const n = new Date();
  const p = (x) => String(x).padStart(2, '0');
  return `${String(n.getFullYear()).slice(2)}${p(n.getMonth() + 1)}${p(n.getDate())}-${String(n.getTime()).slice(-6)}`;
};

export const todayStr = () => new Date().toISOString().slice(0, 10);

// set value at "a.b.0.c" path (works with immer drafts)
export const setPath = (obj, path, value) => {
  const keys = String(path).split('.');
  let cur = obj;
  for (let i = 0; i < keys.length - 1; i++) cur = cur[keys[i]];
  cur[keys[keys.length - 1]] = value;
};

// Read image file -> resized data URL (keeps MongoDB documents small)
export const fileToDataUrl = (file, maxW = 900, quality = 0.85) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const s = Math.min(1, maxW / img.width);
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * s);
        c.height = Math.round(img.height * s);
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });

// Compare result with reference range -> 'low' | 'high' | 'normal' | null
export const flagValue = (value, range) => {
  const v = parseFloat(String(value ?? '').replace(/[^\d.\-]/g, ''));
  if (Number.isNaN(v) || !range) return null;
  const r = String(range).trim();
  let m = r.match(/^(-?[\d.]+)\s*[-–]\s*(-?[\d.]+)$/);
  if (m) return v < parseFloat(m[1]) ? 'low' : v > parseFloat(m[2]) ? 'high' : 'normal';
  m = r.match(/^<\s*=?\s*(-?[\d.]+)/);
  if (m) return v > parseFloat(m[1]) ? 'high' : 'normal';
  m = r.match(/^>\s*=?\s*(-?[\d.]+)/);
  if (m) return v < parseFloat(m[1]) ? 'low' : 'normal';
  return null;
};

export const pftPercent = (measured, predicted) => {
  const m = parseFloat(measured), p = parseFloat(predicted);
  if (!m || !p) return '';
  return Math.round((m / p) * 100);
};
