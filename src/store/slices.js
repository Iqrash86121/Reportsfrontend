import { createSlice, createAsyncThunk, isAnyOf } from '@reduxjs/toolkit';
import api, { errMsg } from '../api';
import { defaultReportData, REPORT_TYPES } from '../config/reportTemplates';
import { newRegNo, newVerifyCode, setPath, todayStr } from '../utils/helpers';

/* ---------- AUTH ---------- */
export const login = createAsyncThunk('auth/login', async (creds, { rejectWithValue }) => {
  try { const { data } = await api.post('/auth/login', creds); return data; } catch (e) { return rejectWithValue(errMsg(e)); }
});
const authSlice = createSlice({
  name: 'auth',
  initialState: { token: localStorage.getItem('mrs_token') || '', user: '', status: 'idle', error: '' },
  reducers: { logout(s) { s.token = ''; s.user = ''; localStorage.removeItem('mrs_token'); } },
  extraReducers: (b) => b
    .addCase(login.pending, (s) => { s.status = 'loading'; s.error = ''; })
    .addCase(login.fulfilled, (s, { payload }) => { s.status = 'idle'; s.token = payload.token; s.user = payload.user; localStorage.setItem('mrs_token', payload.token); })
    .addCase(login.rejected, (s, { payload }) => { s.status = 'idle'; s.error = payload; }),
});
export const { logout } = authSlice.actions;

/* ---------- SETTINGS ---------- */
export const fetchSettings = createAsyncThunk('settings/fetch', async (_, { rejectWithValue }) => {
  try { return (await api.get('/settings')).data; } catch (e) { return rejectWithValue(errMsg(e)); }
});
const lab = (name, fn) => createAsyncThunk(`settings/${name}`, async (arg, { rejectWithValue }) => {
  try { return (await fn(arg)).data; } catch (e) { return rejectWithValue(errMsg(e)); }
});
export const saveLab = lab('saveLab', ({ id, ...body }) => api.put(`/settings/labs/${id}`, body));
export const createLab = lab('createLab', (body) => api.post('/settings/labs', body));
export const removeLab = lab('removeLab', (id) => api.delete(`/settings/labs/${id}`));
export const setActiveLab = lab('setActiveLab', (activeId) => api.put('/settings/active', { activeId }));
export const selectActiveLab = (s) => s.settings.data?.labs.find((l) => l.id === s.settings.data.activeId);

const settingsSlice = createSlice({
  name: 'settings',
  initialState: { data: null, status: 'idle', error: '' },
  reducers: {},
  extraReducers: (b) => b
    .addCase(fetchSettings.pending, (s) => { s.status = 'loading'; })
    .addCase(fetchSettings.fulfilled, (s, { payload }) => { s.status = 'ready'; s.data = payload; })
    .addCase(fetchSettings.rejected, (s, { payload }) => { s.status = 'error'; s.error = payload; })
    .addMatcher(isAnyOf(saveLab.fulfilled, createLab.fulfilled, removeLab.fulfilled, setActiveLab.fulfilled), (s, { payload }) => { s.data = payload; }),
});

/* ---------- PATIENT (dashboard) ---------- */
const savedPatient = (() => { try { return JSON.parse(localStorage.getItem('mrs_patient')); } catch { return null; } })();
const freshPatient = () => ({ name: 'Asim Latif', age: '23', gender: 'Male', dob: '2003-05-27', registrationNo: newRegNo(), phone: '', referredBy: '', reportDate: todayStr() });
const patientSlice = createSlice({
  name: 'patient',
  initialState: savedPatient || freshPatient(),
  reducers: {
    setPatientField: (s, { payload: { name, value } }) => { s[name] = value; },
    regenReg: (s) => { s.registrationNo = newRegNo(); },
    resetPatient: () => freshPatient(),
  },
});
export const { setPatientField, regenReg, resetPatient } = patientSlice.actions;

/* ---------- REPORT LIST ---------- */
export const fetchReports = createAsyncThunk('reports/fetch', async (params = {}, { rejectWithValue }) => {
  try { return (await api.get('/reports', { params })).data; } catch (e) { return rejectWithValue(errMsg(e)); }
});
export const deleteReport = createAsyncThunk('reports/delete', async (id, { rejectWithValue }) => {
  try { await api.delete(`/reports/${id}`); return id; } catch (e) { return rejectWithValue(errMsg(e)); }
});
const reportsSlice = createSlice({
  name: 'reports',
  initialState: { items: [], total: 0, status: 'idle', error: '' },
  reducers: {},
  extraReducers: (b) => b
    .addCase(fetchReports.pending, (s) => { s.status = 'loading'; s.error = ''; })
    .addCase(fetchReports.fulfilled, (s, { payload }) => { s.status = 'ready'; s.items = payload.items; s.total = payload.total; })
    .addCase(fetchReports.rejected, (s, { payload }) => { s.status = 'error'; s.error = payload; })
    .addCase(deleteReport.fulfilled, (s, { payload }) => { s.items = s.items.filter((r) => r._id !== payload); s.total = Math.max(0, s.total - 1); }),
});

/* ---------- DRAFT (report being edited) ---------- */
export const saveDraft = createAsyncThunk('draft/save', async (_, { getState, rejectWithValue }) => {
  const d = getState().draft;
  const body = { verifyCode: d.verifyCode, type: d.type, reportName: d.reportName, patientData: d.patientData, reportData: d.reportData, branding: d.branding };
  try {
    return d.id ? (await api.put(`/reports/${d.id}`, body)).data : (await api.post('/reports', body)).data;
  } catch (e) { return rejectWithValue(errMsg(e)); }
});
export const loadDraft = createAsyncThunk('draft/load', async (id, { rejectWithValue }) => {
  try { return (await api.get(`/reports/${id}`)).data; } catch (e) { return rejectWithValue(errMsg(e)); }
});

const brandingFromSettings = (s) => ({
  labName: s.labName, tagline: s.tagline, address: s.address, phone: s.phone, email: s.email, website: s.website,
  logo: s.logo, footerText: s.footerText, doctors: s.doctors.map((d) => ({ ...d })), theme: { ...s.theme },
});

const draftSlice = createSlice({
  name: 'draft',
  initialState: { id: null, verifyCode: '', type: '', reportName: '', patientData: {}, reportData: {}, branding: {}, issuedAt: null, status: 'idle', error: '', dirty: false },
  reducers: {
    initDraft(s, { payload: { type, patient, settings } }) {
      Object.assign(s, {
        id: null, verifyCode: newVerifyCode(), type, issuedAt: null, status: 'ready', error: '', dirty: false,
        reportName: `${REPORT_TYPES[type].short} Report - ${patient.name}`,
        patientData: { ...patient }, reportData: defaultReportData(type), branding: brandingFromSettings(settings),
      });
    },
    applyLatestSettings(s, { payload }) { s.branding = brandingFromSettings(payload); s.dirty = true; },
    setReportName(s, { payload }) { s.reportName = payload; s.dirty = true; },
    setDraftPatient(s, { payload: { name, value } }) { s.patientData[name] = value; s.dirty = true; },
    setBranding(s, { payload: { path, value } }) { setPath(s.branding, path, value); s.dirty = true; },
    addDoctor(s) { s.branding.doctors.push({ name: '', designation: '' }); s.dirty = true; },
    removeDoctor(s, { payload }) { s.branding.doctors.splice(payload, 1); s.dirty = true; },
    setField(s, { payload: { path, value } }) { setPath(s.reportData, path, value); s.dirty = true; },
    addSection(s) { s.reportData.sections.push({ title: 'NEW SECTION', rows: [{ name: '', unit: '', range: '', value: '' }] }); s.dirty = true; },
    removeSection(s, { payload }) { s.reportData.sections.splice(payload, 1); s.dirty = true; },
    addRow(s, { payload }) { s.reportData.sections[payload].rows.push({ name: '', unit: '', range: '', value: '' }); s.dirty = true; },
    removeRow(s, { payload: { si, ri } }) { s.reportData.sections[si].rows.splice(ri, 1); s.dirty = true; },
  },
  extraReducers: (b) => b
    .addCase(loadDraft.pending, (s) => { s.status = 'loading'; s.error = ''; })
    .addCase(loadDraft.fulfilled, (s, { payload: r }) => {
      Object.assign(s, { id: r._id, verifyCode: r.verifyCode, type: r.type, reportName: r.reportName, patientData: r.patientData, reportData: r.reportData, branding: r.branding, issuedAt: r.createdAt, status: 'ready', dirty: false });
    })
    .addCase(loadDraft.rejected, (s, { payload }) => { s.status = 'error'; s.error = payload; })
    .addCase(saveDraft.pending, (s) => { s.error = ''; })
    .addCase(saveDraft.fulfilled, (s, { payload: r }) => { s.id = r._id; s.issuedAt = r.createdAt; s.dirty = false; })
    .addCase(saveDraft.rejected, (s, { payload }) => { s.error = payload; }),
});
export const draftActions = draftSlice.actions;

export const reducers = {
  auth: authSlice.reducer, settings: settingsSlice.reducer, patient: patientSlice.reducer,
  reports: reportsSlice.reducer, draft: draftSlice.reducer,
};
