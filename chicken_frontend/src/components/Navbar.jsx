import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bird, Home, Upload, History, LayoutDashboard, Info } from 'lucide-react';
import { clsx } from 'clsx';

const Navbar = () => {
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'Home', icon: Home },
    { path: '/upload', label: 'Detection', icon: Upload },
    { path: '/history', label: 'Records', icon: History },
    { path: '/dashboard', label: 'Analytics', icon: LayoutDashboard },
    { path: '/about', label: 'System', icon: Info },
  ];

  return (
    <nav className="glass-card mx-auto mt-4 px-4 py-3 sticky top-0 z-50 flex items-center justify-between max-w-5xl border border-slate-200/80 bg-white/85 backdrop-blur-xl shadow-sm">
      <Link to="/" className="flex items-center gap-2 text-green-600 font-bold text-xl px-4">
        <Bird className="w-8 h-8" />
        <span className="tracking-tight">PoultryAI</span>
      </Link>
      
      <div className="flex gap-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link 
              key={item.path} 
              to={item.path}
              className={clsx(
                "nav-link",
                isActive && "active"
              )}
            >
              <Icon size={18} />
              <span className="hidden md:inline text-sm">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default Navbar;
