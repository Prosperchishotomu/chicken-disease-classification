import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bird, Home, Upload, History, LayoutDashboard, Info, MessageCircle, Link as LinkIcon, ChevronDown, Menu, X } from 'lucide-react';
import { clsx } from 'clsx';

const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(true);
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'Home', icon: Home, color: 'from-blue-500 to-blue-600' },
    { path: '/upload', label: 'Detection', icon: Upload, color: 'from-green-500 to-green-600' },
    { path: '/history', label: 'Records', icon: History, color: 'from-purple-500 to-purple-600' },
    { path: '/dashboard', label: 'Analytics', icon: LayoutDashboard, color: 'from-orange-500 to-orange-600' },
    { path: '/remote-monitor', label: 'Remote Monitor', icon: LinkIcon, color: 'from-sky-500 to-sky-600' },
    { path: '/assistant', label: 'Assistant', icon: MessageCircle, color: 'from-teal-500 to-teal-600' },
    { path: '/about', label: 'System', icon: Info, color: 'from-slate-500 to-slate-600' },
  ];

  return (
    <>
      {/* Mobile Toggle */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 left-4 md:hidden z-50 p-2 bg-white rounded-lg shadow-lg hover:bg-slate-50 transition-colors"
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Sidebar Overlay (mobile) */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/20 md:hidden z-30"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={clsx(
          'fixed left-0 top-0 h-screen w-64 bg-gradient-to-b from-slate-900 to-slate-800 shadow-2xl transform transition-transform duration-300 z-40 md:translate-x-0',
          !isOpen && '-translate-x-full'
        )}
      >
        {/* Logo */}
        <Link
          to="/"
          onClick={() => setIsOpen(false)}
          className="flex items-center gap-3 px-6 py-8 border-b border-slate-700 hover:bg-slate-800/50 transition-colors group"
        >
          <div className="p-2 bg-gradient-to-br from-green-400 to-green-600 rounded-lg group-hover:scale-110 transition-transform">
            <Bird className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="text-xl font-black text-white">PoultryAI</div>
            <div className="text-xs text-slate-400 font-medium">Disease Detection</div>
          </div>
        </Link>

        {/* Navigation */}
        <nav className="px-3 py-6 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsOpen(false)}
                className={clsx(
                  'flex items-center gap-4 px-4 py-3 rounded-xl font-semibold transition-all duration-200 group',
                  isActive
                    ? `bg-gradient-to-r ${item.color} text-white shadow-lg`
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                )}
              >
                <div className={clsx(
                  'p-2 rounded-lg transition-all',
                  isActive ? 'bg-white/20' : 'bg-slate-700/50 group-hover:bg-slate-600'
                )}>
                  <Icon size={20} />
                </div>
                <div className="flex-1">
                  <div className="text-sm">{item.label}</div>
                </div>
                {isActive && <ChevronDown size={18} className="rotate-180" />}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="absolute bottom-0 left-0 right-0 p-6 border-t border-slate-700 bg-slate-900/50 backdrop-blur">
          <div className="space-y-2">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Status</div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-sm text-slate-300">System Ready</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
