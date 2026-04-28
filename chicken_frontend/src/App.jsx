import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import AnimatedImageBackground from './components/AnimatedImageBackground';
import LandingPage from './pages/LandingPage';
import UploadPage from './pages/UploadPage';
import ResultPage from './pages/ResultPage';
import HistoryPage from './pages/HistoryPage';
import DashboardPage from './pages/DashboardPage';
import RemoteMonitorPage from './pages/RemoteMonitorPage';
import AboutPage from './pages/AboutPage';
import AssistantPage from './pages/AssistantPage';
import api from './services/api';

function App() {
  useEffect(() => {
    // Warm up the model on app load for faster first predictions
    const warmupModel = async () => {
      try {
        await api.get('predict/warmup/');
        console.log('✅ Model pre-loaded for fast inference');
      } catch {
        console.log('Model warmup in progress...');
      }
    };
    
    warmupModel();
  }, []);

  return (
    <Router>
      <div className="relative min-h-screen overflow-hidden">
        <AnimatedImageBackground />
        <div className="relative z-10 flex h-screen bg-transparent">
          {/* Sidebar */}
          <Sidebar />
          
          {/* Main Content */}
          <div className="flex-1 md:ml-64 overflow-auto">
            <div className="min-h-screen p-4 md:p-8 bg-transparent">
              <div className="max-w-7xl mx-auto">
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/upload" element={<UploadPage />} />
                <Route path="/result" element={<ResultPage />} />
                <Route path="/history" element={<HistoryPage />} />
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/remote-monitor" element={<RemoteMonitorPage />} />
                <Route path="/assistant" element={<AssistantPage />} />
                <Route path="/about" element={<AboutPage />} />
              </Routes>
            </div>
          </div>
        </div>
      </div>
    </div>
    </Router>
  );
}

export default App;
