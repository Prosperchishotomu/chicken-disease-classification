import React, { useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  AlertTriangle, CheckCircle2, Info, Stethoscope, 
  ShieldAlert, Droplets, ArrowLeft, RefreshCw, 
  Download, Share2, ClipboardList, Activity, ImageOff
} from 'lucide-react';
import SeverityBadge from '../components/SeverityBadge';
import Navbar from '../components/Navbar';

const ResultPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const data = location.state?.data;
  const [imageError, setImageError] = useState(false);

  if (!data) {
    return (
      <div className="text-center py-20 space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">No Assessment Data Found</h2>
        <p className="text-slate-500">Please upload an image to generate a diagnosis.</p>
        <Link to="/upload" className="btn-primary mx-auto">Analyze Now</Link>
      </div>
    );
  }

  const isHealthy = data.predicted_disease === 'Healthy';
  const imageSrc = data.image_url
    ? data.image_url.startsWith('http')
      ? data.image_url
      : `http://127.0.0.1:8000${data.image_url}`
    : null;

  return (
    <>
      <Navbar />
      <div className="w-full space-y-6 px-4 max-w-5xl mx-auto">
      {/* Header */}
      <header className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <button 
            onClick={() => navigate('/upload')} 
            className="flex items-center gap-2 text-slate-500 hover:text-green-600 transition-colors font-semibold w-fit"
          >
            <ArrowLeft size={20} /> New Analysis
          </button>
          <div className="flex gap-2">
            <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg font-semibold text-slate-700 hover:bg-slate-50 transition-all text-sm">
              <Download size={16} /> Export
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg font-semibold text-slate-700 hover:bg-slate-50 transition-all text-sm">
              <Share2 size={16} /> Share
            </button>
          </div>
        </div>
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-1">Diagnostic Report</h1>
          <p className="text-slate-500 text-sm">Complete analysis results and recommendations</p>
        </div>
      </header>

      <div className="grid lg:grid-cols-3 gap-6 items-stretch">
        {/* Left: Image & Stats */}
        <aside className="lg:col-span-1 space-y-4 flex flex-col">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card overflow-hidden bg-white flex-1 flex flex-col"
          >
            {!imageError && imageSrc ? (
              <img 
                src={imageSrc} 
                alt="Diagnosis Subject" 
                className="w-full aspect-square object-cover" 
                onError={() => setImageError(true)}
              />
            ) : (
              <div className="w-full aspect-square bg-slate-100 flex items-center justify-center">
                <div className="text-center space-y-2">
                  <ImageOff size={32} className="text-slate-300 mx-auto" />
                  <p className="text-sm text-slate-400">Image unavailable</p>
                </div>
              </div>
            )}
            <div className="p-6 space-y-4">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">Analysis Metrics</div>
              <ConfidenceMetric label="Classification Score" value={data.confidence} />
              <div className="flex justify-between items-center py-2 border-b border-slate-100">
                <span className="text-slate-500 font-medium text-sm">Severity Level</span>
                <SeverityBadge severity={data.severity} />
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-slate-500 font-medium text-sm">Process Time</span>
                <span className="font-bold text-slate-900 text-sm">0.82s</span>
              </div>
            </div>
          </motion.div>

          {data.requires_urgent_attention && (
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="p-4 bg-red-50 border border-red-100 rounded-xl flex gap-3 text-red-800"
            >
              <AlertTriangle className="shrink-0 text-red-500 mt-0.5" size={20} />
              <div className="space-y-1">
                <h4 className="font-bold text-sm">Urgent Action Required</h4>
                <p className="text-xs leading-relaxed opacity-80">This case requires immediate isolation and veterinary consultation.</p>
              </div>
            </motion.div>
          )}
        </aside>

        {/* Right: Report */}
        <main className="lg:col-span-2 space-y-6 flex flex-col">
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass-card p-8 bg-white space-y-8 flex-1"
          >
            {/* Header */}
            <div className="border-b border-slate-100 pb-6">
              <div className="flex items-center gap-2 text-green-600 font-bold text-sm uppercase tracking-tighter mb-2">
                <Activity size={16} /> Diagnostic Summary
              </div>
              <h1 className="text-4xl font-black text-slate-900">
                {data.predicted_disease}
              </h1>
            </div>

            {/* Prediction Note */}
            <div className="rounded-3xl border border-slate-200/80 bg-slate-50/80 p-6">
              <h3 className="font-semibold text-slate-900 mb-2">Prediction Note</h3>
              <p className="text-slate-600 leading-relaxed text-sm">
                {data.prediction_note}
              </p>
            </div>

            {/* Disease Overview */}
            <div className="space-y-3">
              <h3 className="font-bold text-slate-900">Overview</h3>
              <p className="text-slate-600 leading-relaxed text-sm">
                {data.description}
              </p>
            </div>

            {/* Medical Advice */}
            <div className="rounded-3xl border border-slate-200/80 bg-slate-50/80 p-6">
              <h3 className="font-semibold text-slate-900 mb-4">Medical Advice</h3>
              <ul className="space-y-3 text-slate-600 text-sm list-disc list-inside">
                {data.medical_advice?.map((advice, index) => (
                  <li key={index}>{advice}</li>
                ))}
              </ul>
            </div>

            {/* Recommendations */}
            <div className="grid sm:grid-cols-2 gap-6">
              <RecommendationSection 
                title="Treatment" 
                icon={<Stethoscope className="text-blue-500" />}
                items={data.recommendations}
                theme="blue"
              />
              <RecommendationSection 
                title="Management" 
                icon={<ShieldAlert className="text-amber-500" />}
                items={[
                  'Implement isolation protocol',
                  'Clean all equipment thoroughly',
                  'Monitor water/feed intake'
                ]}
                theme="amber"
              />
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-3 pt-4">
              <button 
                onClick={() => navigate('/upload')}
                className="flex items-center gap-2 px-6 py-2 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition-all text-sm"
              >
                <RefreshCw size={16} /> Retest
              </button>
              <Link to="/dashboard" className="flex items-center gap-2 px-6 py-2 bg-slate-900 text-white font-bold rounded-lg hover:bg-slate-800 transition-all text-sm">
                <ClipboardList size={16} /> Records
              </Link>
            </div>
          </motion.div>
        </main>
      </div>
      </div>
    </>
  );
};

const ConfidenceMetric = ({ label, value }) => (
  <div className="space-y-2">
    <div className="flex justify-between items-center text-sm font-bold">
      <span className="text-slate-500">{label}</span>
      <span className="text-green-600">{(value * 100).toFixed(1)}%</span>
    </div>
    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
      <motion.div 
        initial={{ width: 0 }}
        animate={{ width: `${value * 100}%` }}
        className="h-full bg-green-500"
      />
    </div>
  </div>
);

const RecommendationSection = ({ title, icon, items, theme }) => {
  const themes = {
    blue: 'bg-blue-50 text-blue-700',
    amber: 'bg-amber-50 text-amber-700'
  };

  return (
    <div className={`p-8 rounded-3xl border border-transparent hover:border-slate-100 transition-all flex flex-col gap-6 ${themes[theme]}`}>
      <div className="flex items-center gap-3">
        <div className="p-2 bg-white rounded-xl shadow-sm">{icon}</div>
        <h4 className="font-bold text-slate-900">{title}</h4>
      </div>
      <ul className="space-y-3">
        {items.map((item, i) => (
          <li key={i} className="flex gap-2 text-sm leading-relaxed">
            <CheckCircle2 className="shrink-0 mt-0.5" size={16} />
            <span className="text-slate-700 font-medium">{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ResultPage;
