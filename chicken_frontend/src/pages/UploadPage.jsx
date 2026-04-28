import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, X, Image as ImageIcon, Loader2, Sparkles, CheckCircle, Info } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import api from '../services/api';
import Navbar from '../components/Navbar';

const UploadPage = () => {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    validateAndSetFile(selected);
  };

  const validateAndSetFile = (selected) => {
    if (!selected) return;
    
    if (!selected.type.startsWith('image/')) {
      toast.error('Please upload an image file (PNG, JPG).');
      return;
    }

    if (selected.size > 10 * 1024 * 1024) {
      toast.error('Image size must be less than 10MB.');
      return;
    }

    setFile(selected);
    setPreview(URL.createObjectURL(selected));
    toast.success('Image loaded successfully!');
  };

  const handleUpload = async () => {
    if (!file) return;

    setIsLoading(true);
    const formData = new FormData();
    formData.append('image', file);

    const uploadToast = toast.loading('Analyzing clinical data... (may take 30-60 seconds on first use)');

    try {
      const response = await api.post('predict/', formData);
      toast.success('Diagnosis Complete!', { id: uploadToast });
      navigate('/result', { state: { data: response.data } });
    } catch (error) {
      console.error('Upload failed:', error);
      if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
        toast.error('Request timed out. The system is still processing. Please try again.', { id: uploadToast });
      } else {
        toast.error('System failed to process image. Try again.', { id: uploadToast });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <main className="w-full px-4 py-8 max-w-4xl mx-auto">
        <Toaster position="top-right" />
        
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-extrabold text-slate-900 mb-2">Disease Detection Hub</h1>
          <p className="text-slate-500 text-lg">Upload clear clinical photos for high-specificity AI diagnosis.</p>
        </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left: Upload Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Upload Area */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-8 bg-white"
          >
            <div 
              onClick={() => !isLoading && fileInputRef.current.click()}
              className={`
                relative group p-12 border-2 border-dashed rounded-2xl text-center transition-all cursor-pointer
                ${preview ? 'border-green-400 bg-green-50/20' : 'border-slate-200 hover:border-green-400 hover:bg-slate-50'}
                ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}
              `}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (isLoading) return;
                validateAndSetFile(e.dataTransfer.files[0]);
              }}
            >
              <AnimatePresence mode="wait">
                {preview ? (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="relative space-y-4"
                  >
                    <img 
                      src={preview} 
                      alt="Preview" 
                      className="max-h-64 mx-auto rounded-2xl shadow-xl object-cover ring-4 ring-white" 
                    />
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        setFile(null);
                        setPreview(null);
                      }}
                      className="absolute -top-3 -right-3 p-2 bg-red-500 text-white rounded-full shadow-lg hover:bg-red-600 transition-colors"
                    >
                      <X size={20} />
                    </button>
                  </motion.div>
                ) : (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-4"
                  >
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto text-green-600 group-hover:scale-110 transition-transform">
                      <Upload size={32} strokeWidth={2.5} />
                    </div>
                    <div className="space-y-1">
                      <p className="font-bold text-slate-900">Drag & Drop or Click to Browse</p>
                      <p className="text-sm text-slate-500">Supports PNG, JPG, or JPEG (Max. 10MB)</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                hidden 
                accept="image/*"
              />
            </div>
          </motion.div>

          {/* Upload Button */}
          <motion.button 
            disabled={!file || isLoading}
            onClick={handleUpload}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`
              w-full py-4 rounded-xl text-lg font-bold flex items-center justify-center gap-2 transition-all shadow-lg
              ${!file || isLoading 
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed' 
                : 'bg-green-600 text-white hover:bg-green-700 active:scale-95 shadow-green-200'}
            `}
          >
            {isLoading ? (
              <>
                <Loader2 size={22} className="animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <Sparkles size={22} />
                Run AI Diagnosis
              </>
            )}
          </motion.button>
        </div>

        {/* Right: Instructions */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-1"
        >
          <div className="glass-card p-6 bg-white sticky top-8 space-y-6">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <Info className="text-green-600" size={22} />
              Best Results Guide
            </h3>
            <div className="space-y-4 text-sm">
              <InstructionStep 
                num="1" 
                title="Proper Lighting" 
                desc="Ensure the subject is well-lit without shadows."
              />
              <InstructionStep 
                num="2" 
                title="Clarity & Focus" 
                desc="Macro-level clarity is required for pattern identification."
              />
              <InstructionStep 
                num="3" 
                title="Single Subject" 
                desc="Focus on one specimen at a time for higher accuracy."
              />
            </div>
            <div className="p-4 bg-amber-50 rounded-xl border border-amber-100 flex gap-3 text-amber-800 text-xs">
              <CheckCircle className="shrink-0" size={16} />
              <p>Privacy Shield: Images are stored in your private secure database.</p>
            </div>
          </div>
        </motion.div>
        </div>
      </main>
    </>
  );
};

const InstructionStep = ({ num, title, desc }) => (
  <div className="flex gap-4">
    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold">{num}</div>
    <div className="space-y-1">
      <h4 className="font-bold text-slate-800">{title}</h4>
      <p className="text-slate-500 leading-relaxed">{desc}</p>
    </div>
  </div>
);

export default UploadPage;
