import React, { useState, useEffect } from 'react';
import { ArrowRight, Link as LinkIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import Navbar from '../components/Navbar';
import SeverityBadge from '../components/SeverityBadge';

const RemoteMonitorPage = () => {
  const [remoteUrl, setRemoteUrl] = useState('');
  const [remoteFile, setRemoteFile] = useState(null);
  const [remoteSource, setRemoteSource] = useState('');
  const [remoteDeviceId, setRemoteDeviceId] = useState('');
  const [remoteLoading, setRemoteLoading] = useState(false);
  const [remoteResult, setRemoteResult] = useState(null);
  const [remoteError, setRemoteError] = useState(null);
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await api.get('history/');
        setHistory(response.data.slice(0, 5));
      } catch (error) {
        console.error('Failed to load history:', error);
      } finally {
        setLoadingHistory(false);
      }
    };

    fetchHistory();
  }, []);

  const handleRemoteMonitor = async (event) => {
    event.preventDefault();

    if (!remoteUrl.trim() && !remoteFile) {
      setRemoteError('Provide either a remote URL or an image file to analyze.');
      return;
    }

    setRemoteLoading(true);
    setRemoteError(null);
    setRemoteResult(null);

    try {
      let response;

      if (remoteFile) {
        const formData = new FormData();
        formData.append('image', remoteFile);
        if (remoteUrl.trim()) {
          formData.append('image_url', remoteUrl.trim());
        }
        if (remoteSource.trim()) {
          formData.append('source', remoteSource.trim());
        }
        if (remoteDeviceId.trim()) {
          formData.append('device_id', remoteDeviceId.trim());
        }

        response = await api.post('remote-monitor/', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        response = await api.post('remote-monitor/', {
          image_url: remoteUrl.trim(),
          source: remoteSource.trim(),
          device_id: remoteDeviceId.trim(),
        });
      }

      setRemoteResult(response.data);
      setRemoteUrl('');
      setRemoteFile(null);
      setRemoteSource('');
      setRemoteDeviceId('');
    } catch (error) {
      setRemoteError(error.response?.data?.error || 'Remote monitor request failed.');
    } finally {
      setRemoteLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="w-full space-y-6 px-4 max-w-6xl mx-auto pb-12">
        <header className="space-y-3 pt-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-slate-100/80 px-3 py-1 text-sm font-semibold text-slate-700">
            <LinkIcon size={16} className="text-slate-700" /> Remote Monitoring
          </div>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-4xl font-bold text-slate-900">Remote Fleet Inspection</h1>
              <p className="text-slate-500 mt-2 max-w-2xl">Submit remote poultry imagery from field cameras or partner farms and get immediate detection results with your hosted inference API.</p>
            </div>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800 transition-all"
            >
              Back to Dashboard
            </Link>
          </div>
        </header>

        <div className="grid lg:grid-cols-3 gap-6">
          <section className="lg:col-span-2 glass-card p-6 bg-white/95 border border-slate-200/70 shadow-sm rounded-3xl">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200/70">
              <div>
                <h2 className="text-xl font-semibold text-slate-900">Submit Remote Image URL</h2>
                <p className="text-slate-500 text-sm mt-1">Provide a publicly accessible image link and receive a prediction immediately.</p>
              </div>
              <span className="rounded-full bg-blue-50 text-blue-700 px-3 py-1 text-xs font-semibold">Fast inference</span>
            </div>

            <form className="mt-6 space-y-4" onSubmit={handleRemoteMonitor}>
              <label className="block text-slate-700 text-sm font-semibold">
                Image URL
                <input
                  type="url"
                  placeholder="https://example.com/flock.jpg"
                  value={remoteUrl}
                  onChange={(e) => setRemoteUrl(e.target.value)}
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-400"
                />
              </label>

              <label className="block text-slate-700 text-sm font-semibold">
                Or upload a local image
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setRemoteFile(e.target.files?.[0] || null)}
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-400"
                />
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-slate-700 text-sm font-semibold">
                  Device ID (optional)
                  <input
                    type="text"
                    value={remoteDeviceId}
                    onChange={(e) => setRemoteDeviceId(e.target.value)}
                    placeholder="Camera or sensor ID"
                    className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-400"
                  />
                </label>
                <label className="block text-slate-700 text-sm font-semibold">
                  Source label (optional)
                  <input
                    type="text"
                    value={remoteSource}
                    onChange={(e) => setRemoteSource(e.target.value)}
                    placeholder="Farm A, Shed 3, Drone"
                    className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-400"
                  />
                </label>
              </div>

              <button
                type="submit"
                disabled={remoteLoading}
                className="w-full inline-flex items-center justify-center rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                {remoteLoading ? 'Analyzing…' : 'Analyze Remote Image'}
              </button>
            </form>

            {remoteError && (
              <div className="mt-6 rounded-3xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
                <strong>Error:</strong> {remoteError}
              </div>
            )}

            {remoteResult && (
              <div className="mt-6 rounded-3xl border border-slate-200 bg-slate-50 p-5">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-slate-500 text-sm uppercase tracking-[0.18em] font-semibold">Latest remote prediction</p>
                    <h3 className="mt-2 text-2xl font-bold text-slate-900">{remoteResult.predicted_disease}</h3>
                  </div>
                  <div className="rounded-3xl bg-white px-4 py-3 text-slate-700 font-semibold shadow-sm">
                    {remoteResult.model_version}
                  </div>
                </div>
                <div className="mt-5 grid gap-3 sm:grid-cols-3">
                  <DetailCard label="Severity" value={remoteResult.severity} />
                  <DetailCard label="Confidence" value={`${(remoteResult.confidence * 100).toFixed(1)}%`} />
                  <DetailCard label="Urgent" value={remoteResult.requires_urgent_attention ? 'Yes' : 'No'} />
                </div>
                <div className="mt-5 text-sm text-slate-700 space-y-2">
                  {remoteResult.remote_source && (
                    <div><span className="font-semibold">Source:</span> {remoteResult.remote_source}</div>
                  )}
                  {remoteResult.remote_device_id && (
                    <div><span className="font-semibold">Device ID:</span> {remoteResult.remote_device_id}</div>
                  )}
                  {remoteResult.source_type && (
                    <div><span className="font-semibold">Source Type:</span> {remoteResult.source_type}</div>
                  )}
                  <div><span className="font-semibold">Recorded:</span> {new Date(remoteResult.created_at).toLocaleString()}</div>
                </div>
              </div>
            )}
          </section>

          <aside className="glass-card p-6 bg-white/95 border border-slate-200/70 shadow-sm rounded-3xl">
            <div className="pb-4 border-b border-slate-200/70">
              <h2 className="text-lg font-semibold text-slate-900">Recent Records</h2>
              <p className="text-slate-500 text-sm mt-1">Latest prediction activity from the platform.</p>
            </div>

            <div className="mt-5 space-y-4">
              {loadingHistory ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((item) => (
                    <div key={item} className="h-20 rounded-3xl bg-slate-100 animate-pulse" />
                  ))}
                </div>
              ) : history.length === 0 ? (
                <div className="rounded-3xl bg-slate-50 p-5 text-sm text-slate-500">No recent predictions available.</div>
              ) : (
                history.map((record) => (
                  <div key={record.id} className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-slate-900 font-semibold">{record.predicted_disease}</p>
                        <p className="text-slate-500 text-sm mt-1">{new Date(record.created_at).toLocaleString()}</p>
                      </div>
                      <div className="text-right text-sm text-slate-500">
                        {(record.confidence * 100).toFixed(1)}%
                      </div>
                    </div>
                    <div className="mt-3 flex items-center gap-2">
                      <SeverityBadge severity={record.severity} />
                      {record.requires_urgent_attention && (
                        <span className="rounded-full bg-red-50 px-2 py-1 text-xs font-semibold text-red-700">Urgent</span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>

            <Link to="/history" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-900 hover:text-green-600">
              View full history <ArrowRight size={16} />
            </Link>
          </aside>
        </div>
      </div>
    </>
  );
};

const DetailCard = ({ label, value }) => (
  <div className="rounded-3xl border border-slate-200 bg-white p-4 text-sm">
    <p className="text-slate-500 uppercase tracking-[0.16em] font-semibold">{label}</p>
    <p className="mt-2 text-lg font-semibold text-slate-900">{value}</p>
  </div>
);

export default RemoteMonitorPage;
