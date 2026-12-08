import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ReportEditor from './pages/ReportEditor';
import ReportList from './pages/ReportList';
import ReportView from './pages/ReportView';
import Settings from './pages/Settings';
import Verify from './pages/Verify';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/verify/:code" element={<Verify />} />
      <Route element={<Layout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/new/:type" element={<ReportEditor />} />
        <Route path="/edit/:id" element={<ReportEditor />} />
        <Route path="/reports" element={<ReportList />} />
        <Route path="/reports/:id" element={<ReportView />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<div className="center-msg">Page not found</div>} />
      </Route>
    </Routes>
  );
}
