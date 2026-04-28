import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { 
  Activity, AlertCircle, Bird, TrendingUp, Search, 
  Calendar, ChevronRight, Filter, Download, Link as LinkIcon
} from 'lucide-react';
import api from '../services/api';
import SeverityBadge from '../components/SeverityBadge';
import Navbar from '../components/Navbar';
import { Link } from 'react-router-dom';

const DashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [remoteUrl, setRemoteUrl] = useState('');
  const [remoteLoading, setRemoteLoading] = useState(false);
  const [remoteResult, setRemoteResult] = useState(null);
  const [remoteError, setRemoteError] = useState(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await api.get('dashboard-summary/');
      setStats(response.data);
    } catch (error) {
      console.error('Failed to fetch dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoteMonitor = async (event) => {
    event.preventDefault();
    if (!remoteUrl) {
      setRemoteError('Please enter a valid image URL.');
      return;
    }

    setRemoteLoading(true);
    setRemoteError(null);
    setRemoteResult(null);

    try {
      const response = await api.post('remote-monitor/', { image_url: remoteUrl });
      setRemoteResult(response.data);
      setRemoteUrl('');
    } catch (error) {
      console.error('Remote monitoring failed:', error);
      setRemoteError(error.response?.data?.error || 'Remote monitor request failed.');
    } finally {
      setRemoteLoading(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center py-40">
      <div className="animate-spin">
        <Activity size={48} className="text-green-600" />
      </div>
    </div>
  );

  const COLORS = ['#22c55e', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6'];

  return (
    <>
      <Navbar />
      <div className="w-full space-y-6 px-4 max-w-5xl mx-auto">
      {/* Header */}
      <header className="space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-slate-100/80 px-3 py-1 text-sm font-semibold text-slate-700">
              <Activity size={16} className="text-green-600" /> Operational Insights
            </div>
            <div>
              <h1 className="text-4xl font-bold text-slate-900">Facility Dashboard</h1>
              <p className="text-slate-500 mt-1 text-sm">Real-time disease distribution and actionable system analytics</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button className="inline-flex items-center justify-center p-2 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors text-slate-600">
              <Filter size={18} />
            </button>
            <button className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg font-semibold hover:bg-slate-800 transition-all text-sm">
              <Download size={16} /> Export
            </button>
            <Link
              to="/remote-monitor"
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-all text-sm"
            >
              <LinkIcon size={16} /> Remote Monitor
            </Link>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-[1fr_auto] items-center rounded-3xl border border-blue-100 bg-blue-50 p-5">
          <div>
            <p className="text-sm font-semibold text-blue-700 uppercase tracking-[0.18em]">Remote monitoring ready</p>
            <p className="mt-2 text-slate-700 text-sm">Send field camera imagery to the Remote Monitor page for instant diagnosis and remote flock oversight.</p>
          </div>
          <Link
            to="/remote-monitor"
            className="inline-flex items-center gap-2 justify-center rounded-2xl bg-blue-700 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-600 transition-all"
          >
            Open Remote Monitor
          </Link>
        </div>
      </header>

      {!stats ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin">
            <Activity size={32} className="text-green-600" />
          </div>
        </div>
      ) : (
        <>
          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
            <KpiCard 
              icon={<Activity color="#22c55e" />} 
              label="Total Cases" 
              value={stats.total_cases} 
              trend="Lifetime"
              color="green"
            />
            <KpiCard 
              icon={<AlertCircle color="#ef4444" />} 
              label="Primary Disease" 
              value={stats.common_disease} 
              trend="Most frequent"
              color="red"
              isString
            />
            <KpiCard 
              icon={<TrendingUp color="#3b82f6" />} 
              label="Avg Confidence" 
              value={`${stats.avg_confidence}%`} 
              trend="CNN accuracy"
              color="blue"
            />
            <KpiCard 
              icon={<Bird color="#f59e0b" />} 
              label="System Health" 
              value={`${stats.system_health}%`} 
              trend="Uptime"
              color="amber"
            />
          </div>

          {/* Charts */}
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Disease Distribution */}
            <div className="lg:col-span-2 glass-card p-6 bg-white/95 border border-slate-200/70 shadow-sm rounded-3xl">
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200/70">
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">Disease Distribution</h3>
                  <p className="text-slate-500 text-sm mt-1">Case counts by confirmed pathogen class.</p>
                </div>
                <span className="rounded-full bg-green-50 text-green-700 px-3 py-1 text-xs font-semibold">Live feed</span>
              </div>
              {stats.disease_distribution && stats.disease_distribution.length > 0 ? (
                <div className="h-[320px] pt-6">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats.disease_distribution} margin={{ top: 0, right: 0, left: -10, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                      <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                      <Tooltip cursor={{ fill: 'rgba(241, 245, 249, 0.9)' }} contentStyle={{ borderRadius: 12, borderColor: '#e2e8f0' }} />
                      <Bar dataKey="value" radius={[12, 12, 0, 0]} barSize={18} fill="#22c55e" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-64 flex items-center justify-center text-slate-400">
                  No data available
                </div>
              )}
            </div>

            {/* Pathogen Composition */}
            <div className="glass-card p-6 bg-white/95 border border-slate-200/70 shadow-sm rounded-3xl">
              <div className="pb-4 border-b border-slate-200/70">
                <h3 className="text-lg font-semibold text-slate-900">Pathogen Composition</h3>
                <p className="text-slate-500 text-sm mt-1">Distribution of diagnoses in the current dataset.</p>
              </div>
              {stats.disease_distribution && stats.disease_distribution.length > 0 ? (
                <>
                  <div className="h-[280px] pt-6">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={stats.disease_distribution}
                          innerRadius={52}
                          outerRadius={88}
                          paddingAngle={6}
                          dataKey="value"
                          nameKey="name"
                        >
                          {stats.disease_distribution.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="grid gap-3 mt-6 text-sm">
                    {stats.disease_distribution.map((item, index) => (
                      <div key={item.name} className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span className="w-3 h-3 rounded-full" style={{ background: COLORS[index % COLORS.length] }} />
                          <span className="font-medium text-slate-700">{item.name}</span>
                        </div>
                        <span className="text-slate-500">{item.value}</span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="h-56 flex items-center justify-center text-slate-400">
                  No data available
                </div>
              )}
            </div>
          </div>

          {/* Trend + Remote Monitoring */}
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 glass-card p-6 bg-white/95 border border-slate-200/70 shadow-sm rounded-3xl">
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200/70">
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">7-Day Case Trend</h3>
                  <p className="text-slate-500 text-sm mt-1">New disease predictions over the past week.</p>
                </div>
                <span className="rounded-full bg-blue-50 text-blue-700 px-3 py-1 text-xs font-semibold">Monitoring</span>
              </div>
              {stats.daily_trends && stats.daily_trends.length > 0 ? (
                <div className="h-[320px] pt-6">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats.daily_trends} margin={{ top: 0, right: 0, left: -10, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                      <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                      <Tooltip cursor={{ fill: 'rgba(241, 245, 249, 0.9)' }} contentStyle={{ borderRadius: 12, borderColor: '#e2e8f0' }} />
                      <Bar dataKey="count" radius={[12, 12, 0, 0]} barSize={18} fill="#3b82f6" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-64 flex items-center justify-center text-slate-400">
                  No trend data available
                </div>
              )}
            </div>

            <RemoteMonitorCard
              remoteUrl={remoteUrl}
              setRemoteUrl={setRemoteUrl}
              remoteLoading={remoteLoading}
              remoteResult={remoteResult}
              remoteError={remoteError}
              handleRemoteMonitor={handleRemoteMonitor}
            />
          </div>

          {/* Recent Activity */}
          {stats.recent_history && stats.recent_history.length > 0 && (
            <div className="bg-white/95 border border-slate-200/70 shadow-sm rounded-3xl overflow-hidden">
              <div className="p-6 border-b border-slate-200/70 flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Recent Reports</h3>
                  <p className="text-slate-500 text-sm mt-1">Latest clinical predictions captured from the system.</p>
                </div>
                <Link to="/history" className="text-sm font-semibold text-green-600 hover:text-green-700">View All</Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600 text-xs font-bold uppercase tracking-wider">
                      <th className="px-6 py-3 text-left">Disease</th>
                      <th className="px-6 py-3 text-left">Severity</th>
                      <th className="px-6 py-3 text-left">Score</th>
                      <th className="px-6 py-3 text-left">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {stats.recent_history.slice(0, 5).map((record) => (
                      <tr key={record.id} className="hover:bg-slate-50/50">
                        <td className="px-6 py-3 font-semibold text-slate-900 text-sm">{record.predicted_disease}</td>
                        <td className="px-6 py-3"><SeverityBadge severity={record.severity} /></td>
                        <td className="px-6 py-3 font-bold text-green-600 text-sm">{(record.confidence * 100).toFixed(1)}%</td>
                        <td className="px-6 py-3 text-slate-500 text-sm">{new Date(record.created_at).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
      </div>
    </>
  );
};

const RemoteMonitorCard = ({ remoteUrl, setRemoteUrl, remoteLoading, remoteResult, remoteError, handleRemoteMonitor }) => {
  return (
    <div className="glass-card p-6 bg-white/95 border border-slate-200/70 shadow-sm rounded-3xl">
      <div className="pb-4 border-b border-slate-200/70">
        <h3 className="text-lg font-semibold text-slate-900">Remote Monitoring</h3>
        <p className="text-slate-500 text-sm mt-1">Send a remote image URL for fast prediction and monitoring.</p>
      </div>
      <form className="mt-6 space-y-4" onSubmit={handleRemoteMonitor}>
        <label className="block text-slate-700 text-sm font-semibold">
          Image URL
          <input
            type="url"
            value={remoteUrl}
            onChange={(e) => setRemoteUrl(e.target.value)}
            placeholder="https://example.com/flock-image.jpg"
            className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-green-400"
          />
        </label>
        <button
          type="submit"
          disabled={remoteLoading}
          className="w-full inline-flex items-center justify-center rounded-2xl bg-green-600 px-4 py-3 text-sm font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {remoteLoading ? 'Submitting...' : 'Analyze Remote Image'}
        </button>
      </form>

      {remoteError && (
        <p className="mt-4 rounded-2xl bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-700">{remoteError}</p>
      )}

      {remoteResult && (
        <div className="mt-5 rounded-3xl border border-slate-200 bg-slate-50 p-4 text-sm">
          <p className="text-slate-900 font-semibold">Prediction Result</p>
          <div className="mt-3 space-y-2 text-slate-700">
            <div><span className="font-semibold">Disease:</span> {remoteResult.predicted_disease}</div>
            <div><span className="font-semibold">Severity:</span> {remoteResult.severity}</div>
            <div><span className="font-semibold">Confidence:</span> {(remoteResult.confidence * 100).toFixed(1)}%</div>
            <div className="text-slate-500 text-xs">Recorded: {new Date(remoteResult.created_at).toLocaleString()}</div>
          </div>
        </div>
      )}
    </div>
  );
};

const KpiCard = ({ icon, label, value, trend, color, isString }) => {
  const themes = {
    green: 'bg-green-50/50 border-green-100',
    red: 'bg-red-50/50 border-red-100',
    blue: 'bg-blue-50/50 border-blue-100',
    amber: 'bg-amber-50/50 border-amber-100',
  };

  return (
    <div 
      className={`glass-card p-6 border border-slate-200/70 bg-white/95 shadow-sm rounded-3xl transition-all min-h-[200px] ${themes[color]}`}
    >
      <div className="flex justify-between items-start mb-4">
        <div className="p-3 bg-slate-50 rounded-2xl shadow-sm">{icon}</div>
      </div>
      <div className="space-y-2">
        <p className="text-slate-500 text-xs font-semibold uppercase tracking-[0.24em]">{label}</p>
        <div className={`font-black tracking-tight text-slate-900 ${isString ? 'text-2xl' : 'text-4xl'}`}>
          {value}
        </div>
      </div>
      <div className="mt-6 pt-4 border-t border-slate-100/60 flex items-center gap-2 text-xs font-semibold text-slate-500 uppercase tracking-[0.14em]">
        {trend}
      </div>
    </div>
  );
};

export default DashboardPage;
