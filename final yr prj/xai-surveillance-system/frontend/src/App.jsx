import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import LiveCamera from './pages/LiveCamera';
import UploadVideo from './pages/UploadVideo';
import Analytics from './pages/Analytics';
import AlertsPanel from './pages/AlertsPanel';

function App() {
  return (
    <Router>
      <div className="flex h-screen bg-slate-950 overflow-hidden text-slate-200 font-sans">
        <Sidebar />
        <main className="flex-1 overflow-y-auto overflow-x-hidden relative">
          {/* Subtle background glow effect */}
          <div className="absolute top-0 -left-64 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none"></div>
          <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-purple-500/10 rounded-full blur-[150px] pointer-events-none"></div>
          
          <div className="relative z-10 w-full p-8 max-w-7xl mx-auto">
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/camera" element={<LiveCamera />} />
              <Route path="/upload" element={<UploadVideo />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/alerts" element={<AlertsPanel />} />
            </Routes>
          </div>
        </main>
      </div>
    </Router>
  );
}

export default App;
