import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ShieldCheck, Zap, Activity, ChevronRight, CheckCircle2, Microscope } from 'lucide-react';
import Navbar from '../components/Navbar';

const LandingPage = () => {
  return (
    <>
      <Navbar />
      <main className="relative pt-6 pb-10 px-4 space-y-16 max-w-5xl mx-auto">
        {/* Hero Section */}
        <section className="relative flex flex-col items-center text-center py-14 px-4 bg-gradient-to-b from-green-50/80 to-transparent rounded-[2rem]">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          className="max-w-4xl space-y-8"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-100 text-green-700 font-bold text-sm">
            <Microscope size={16} /> Precision Agriculture AI
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-slate-900 leading-tight">
            Protect Your Flock with <span className="text-green-600">Pro-Level AI</span>
          </h1>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Instant, medical-grade diagnostic intelligence for poultry disease detection. 
            Reduce mortality and optimize farm health with EfficientNetB3 analytics.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8">
            <Link to="/upload" className="btn-primary py-4 px-10 text-lg">
              Start Diagnosis <ChevronRight size={20} />
            </Link>
            <Link to="/about" className="glass-card flex items-center gap-2 py-4 px-10 text-lg font-bold hover:bg-slate-50 transition-colors">
              View Capabilities
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Benefits Grid */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <BenefitCard 
          icon={<ShieldCheck className="w-10 h-10 text-green-500" />} 
          title="Clinical Accuracy" 
          desc="Trained on labeled veterinary datasets to ensure reliable detection of common symptoms."
        />
        <BenefitCard 
          icon={<Zap className="w-10 h-10 text-amber-500" />} 
          title="Real-Time Detection" 
          desc="Optimized inference pipeline delivers diagnostic results in milliseconds."
        />
        <BenefitCard 
          icon={<Activity className="w-10 h-10 text-blue-500" />} 
          title="Health Archives" 
          desc="Automatic persistence of every diagnostic record with high-fidelity medical history."
        />
      </section>

      {/* Disease Classes */}
      <section className="bg-slate-900 text-white rounded-[2rem] p-8 md:p-12 overflow-hidden relative">
        <div className="relative z-10 grid md:grid-cols-2 gap-10 items-center">
          <div className="space-y-6">
            <h2 className="text-4xl font-bold">Supported Classifications</h2>
            <p className="text-slate-400 text-lg">Our system is trained to identify major infectious poultry diseases with high specificity.</p>
            <ul className="space-y-4">
              {['Coccidiosis Detection', 'Newcastle Virus Indicators', 'Salmonella Pathogens', 'Health Baseline Verification'].map(item => (
                <li key={item} className="flex items-center gap-3">
                  <CheckCircle2 className="text-green-500" size={20} />
                  <span className="text-slate-200">{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="grid grid-cols-2 gap-4 opacity-50">
            <div className="h-40 bg-slate-800 rounded-3xl animate-pulse"></div>
            <div className="h-40 bg-slate-800 rounded-3xl animate-pulse delay-75"></div>
            <div className="h-40 bg-slate-800 rounded-3xl animate-pulse delay-150"></div>
            <div className="h-40 bg-slate-800 rounded-3xl animate-pulse delay-300"></div>
          </div>
        </div>
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-green-500/10 rounded-full blur-[100px]"></div>
      </section>
      </main>
    </>
  );
};

const BenefitCard = ({ icon, title, desc }) => (
  <motion.div 
    whileHover={{ y: -10 }}
    className="glass-card p-10 flex flex-col items-start space-y-4 hover:border-green-200 transition-all cursor-default"
  >
    <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 shadow-inner">
      {icon}
    </div>
    <h3 className="text-2xl font-bold text-slate-900">{title}</h3>
    <p className="text-slate-600 leading-relaxed">{desc}</p>
  </motion.div>
);

export default LandingPage;
