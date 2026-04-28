import React from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Cpu, FlaskConical, Globe, ShieldCheck, Microscope, Zap } from 'lucide-react';
import Navbar from '../components/Navbar';

const AboutPage = () => {
  return (
    <>
      <Navbar />
      <main className="bg-slate-50 min-h-screen py-8">
        <div className="px-4 pt-6 pb-12 space-y-14 max-w-5xl mx-auto">
          {/* Header */}
          <header className="mx-auto max-w-3xl rounded-[2rem] border border-slate-200/70 bg-white px-8 py-12 shadow-sm text-center space-y-6">
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-100 text-green-700 font-bold text-xs uppercase tracking-widest"
        >
          <ShieldCheck size={14} /> Technology & Bio-Security
        </motion.div>
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-5xl md:text-6xl font-black text-slate-900 tracking-tight"
        >
          Neural Diagnostics <span className="bg-gradient-to-r from-green-500 to-emerald-500 bg-clip-text text-transparent">Engine</span>
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-slate-600 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed"
        >
          Bridging neural network architecture with clinical veterinary science for commercial poultry production.
        </motion.p>
      </header>

      {/* Main Content Grid */}
      <section className="grid lg:grid-cols-2 gap-12 items-center max-w-5xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          className="space-y-8"
        >
          <div className="space-y-4">
            <h3 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
              <div className="p-2 bg-green-500/20 rounded-lg">
                <Cpu className="text-green-400" size={32} />
              </div>
              ResNet50v2 Classifier
            </h3>
            <p className="text-slate-700 text-lg leading-relaxed">
              Our core classification system uses <strong>ResNet50v2</strong> architecture, trained on <strong>5,119 labeled chicken samples</strong> achieving <strong>89%+ accuracy</strong>. The model specializes in detecting four critical diseases: Coccidiosis, Newcastle, Salmonellosis, and healthy status.
            </p>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
             <TechStat label="Input Resolution" value="224×224px" />
             <TechStat label="Inference Speed" value="~0.82s" />
             <TechStat label="Model Size" value="~70MB" />
             <TechStat label="Accuracy" value="89%+" />
             <TechStat label="Diseases" value="4 Classes" />
             <TechStat label="Training Samples" value="5,119" />
          </div>
        </motion.div>
        
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          whileInView={{ opacity: 1, x: 0 }}
          className="glass-card p-8 bg-white/95 backdrop-blur-xl border border-slate-200/70 text-slate-900 relative overflow-hidden group hover:border-slate-300 transition-all duration-300"
        >
          <div className="relative z-10 space-y-6">
            <div className="p-3 bg-green-500/20 rounded-lg w-fit">
              <Zap size={32} className="text-green-400" />
            </div>
            <h4 className="text-2xl font-bold text-slate-900">Real-Time Performance</h4>
            <ul className="space-y-3 text-slate-700">
              <li className="flex items-start gap-3">
                <span className="text-green-400 font-bold mt-1">•</span>
                <span>Sub-second inference with GPU acceleration</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-green-400 font-bold mt-1">•</span>
                <span>Optimized for production deployment</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-green-400 font-bold mt-1">•</span>
                <span>Graceful database error handling</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-green-400 font-bold mt-1">•</span>
                <span>Clinical recommendation enrichment</span>
              </li>
            </ul>
          </div>
          <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
             <Microscope size={200} />
          </div>
        </motion.div>
      </section>

      {/* Feature Grid */}
      <div className="max-w-5xl mx-auto">
        <motion.h2 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          className="text-3xl font-bold text-slate-900 text-center mb-10"
        >
          Core Capabilities
        </motion.h2>
        <div className="grid md:grid-cols-3 gap-6">
          <AboutFeature 
            icon={<FlaskConical size={32} color="#10b981" />} 
            title="Biosafety Protocol" 
            content="Automatically suggests isolation and quarantine measures to prevent lateral pathogen transmission."
          />
          <AboutFeature 
            icon={<BookOpen size={32} color="#f59e0b" />} 
            title="Evidence-Based Guidance" 
            content="Results mapped to veterinary pharmacology for treatment recommendations and management strategies."
          />
          <AboutFeature 
            icon={<Globe size={32} color="#3b82f6" />} 
            title="Production Ready" 
            content="Enterprise REST API architecture designed for large-scale poultry facilities and commercial deployment."
          />
        </div>
      </div>

      {/* Training Data Breakdown */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        className="max-w-5xl mx-auto glass-card p-8 bg-white/95 backdrop-blur-xl border border-slate-200/70"
      >
        <h3 className="text-2xl font-bold text-slate-900 mb-8 flex items-center gap-2">
          <Microscope className="text-green-400" size={28} />
          Training Dataset Composition
        </h3>
        <div className="grid md:grid-cols-4 gap-4">
          <TrainingDataCard disease="Healthy" samples={1701} percentage={33} />
          <TrainingDataCard disease="Coccidiosis" samples={1733} percentage={34} />
          <TrainingDataCard disease="Newcastle" samples={393} percentage={8} />
          <TrainingDataCard disease="Salmonellosis" samples={1292} percentage={25} />
        </div>
      </motion.div>

      {/* Footer */}
      <footer className="border-t border-slate-200/70 text-center space-y-4 pt-12 pb-6">
        <p className="text-slate-500 font-bold text-xs uppercase tracking-[0.2em]">Advanced AI-Powered Veterinary Diagnostics</p>
        <p className="text-slate-600 text-sm">© 2026 Poultry Health Classification System | Secure Clinical Diagnostic Tool</p>
      </footer>
        </div>
      </main>
    </>
  );
};

const TechStat = ({ label, value }) => (
  <motion.div 
    whileHover={{ y: -5 }}
    className="p-4 bg-white/95 rounded-lg border border-slate-200/70 backdrop-blur-sm hover:border-slate-300 transition-colors text-slate-900"
  >
    <div className="text-[10px] font-black text-green-400 uppercase tracking-widest mb-1">{label}</div>
    <div className="text-lg font-bold text-slate-900 tracking-tight">{value}</div>
  </motion.div>
);

const AboutFeature = ({ icon, title, content }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    whileHover={{ y: -10, borderColor: 'rgb(16, 185, 129, 0.5)' }}
    className="glass-card p-6 bg-white/95 backdrop-blur-xl border border-slate-200/70 space-y-4 hover:border-slate-300 transition-all text-slate-900"
  >
    <div className="p-3 bg-green-500/20 w-fit rounded-lg border border-green-500/30">
      {icon}
    </div>
    <h4 className="text-lg font-bold text-slate-900">{title}</h4>
    <p className="text-slate-700 text-sm leading-relaxed">{content}</p>
  </motion.div>
);

const TrainingDataCard = ({ disease, samples, percentage }) => (
  <motion.div 
    whileHover={{ scale: 1.05 }}
    className="p-6 bg-white/95 border border-slate-200/70 rounded-lg text-center hover:border-slate-300 transition-colors"
  >
    <h4 className="text-slate-900 font-bold text-lg mb-2">{disease}</h4>
    <p className="text-green-500 text-2xl font-black mb-2">{samples.toLocaleString()}</p>
    <div className="w-full h-2 bg-green-500/20 rounded-full overflow-hidden">
      <motion.div 
        className="h-full bg-gradient-to-r from-green-400 to-emerald-500"
        initial={{ width: 0 }}
        whileInView={{ width: `${percentage}%` }}
        transition={{ duration: 0.8, delay: 0.1 }}
      />
    </div>
    <p className="text-slate-400 text-sm mt-2">{percentage}% of dataset</p>
  </motion.div>
);

export default AboutPage;
