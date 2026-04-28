import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Calendar, ChevronRight, FileText, Filter } from 'lucide-react';
import api from '../services/api';
import { Link } from 'react-router-dom';
import SeverityBadge from '../components/SeverityBadge';
import Navbar from '../components/Navbar';

const HistoryPage = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await api.get('history/');
      setHistory(response.data);
    } catch (error) {
      console.error('Failed to fetch history:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredHistory = history.filter(item => 
    item.predicted_disease.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <>
      <Navbar />
      <div className="w-full space-y-6 px-4 max-w-5xl mx-auto">
      {/* Header */}
      <header className="space-y-6 pb-6 border-b border-slate-100">
        <div>
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Diagnostic Archive</h1>
          <p className="text-slate-500 text-sm">Search, filter, and review all historical clinical assessments</p>
        </div>
        <div className="w-full max-w-md">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-green-600 transition-colors" size={20} />
            <input 
              type="text" 
              placeholder="Search records..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-green-500/50 focus:border-green-500 transition-all"
            />
          </div>
        </div>
      </header>

      {/* Content */}
      {loading ? (
        <div className="grid gap-3">
          {[1,2,3,4].map(i => <div key={i} className="h-20 bg-slate-100 rounded-lg animate-pulse" />)}
        </div>
      ) : filteredHistory.length === 0 ? (
        <div className="glass-card py-16 text-center bg-white">
          <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <FileText size={32} className="text-slate-300" />
          </div>
          <p className="text-slate-500 font-medium">No diagnostic records found.</p>
        </div>
      ) : (
        <div className="glass-card bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="px-6 py-4 text-sm font-bold text-slate-600 uppercase tracking-wider">Disease</th>
                  <th className="px-6 py-4 text-sm font-bold text-slate-600 uppercase tracking-wider">Severity</th>
                  <th className="px-6 py-4 text-sm font-bold text-slate-600 uppercase tracking-wider">Confidence</th>
                  <th className="px-6 py-4 text-sm font-bold text-slate-600 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-4 text-sm font-bold text-slate-600 uppercase tracking-wider">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredHistory.map((record) => (
                  <tr key={record.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-900">{record.predicted_disease}</td>
                    <td className="px-6 py-4"><SeverityBadge severity={record.severity} /></td>
                    <td className="px-6 py-4 font-bold text-green-600">{(record.confidence * 100).toFixed(1)}%</td>
                    <td className="px-6 py-4 text-sm text-slate-500">{new Date(record.created_at).toLocaleDateString()}</td>
                    <td className="px-6 py-4">
                      <Link 
                        to="/result" 
                        state={{ data: { ...record, image_url: record.image, confidence: record.confidence, recommendations: record.recommendation_text } }}
                        className="text-green-600 font-bold hover:text-green-700 text-sm"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      </div>
    </>
  );
};

export default HistoryPage;            