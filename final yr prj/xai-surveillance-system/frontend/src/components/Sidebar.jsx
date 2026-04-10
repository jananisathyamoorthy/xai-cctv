import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, Video, UploadCloud, ShieldAlert, Activity, Settings } from 'lucide-react';

const Sidebar = () => {
  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Live Camera', path: '/camera', icon: Video },
    { name: 'Upload Video', path: '/upload', icon: UploadCloud },
    { name: 'Alerts Panel', path: '/alerts', icon: ShieldAlert },
    { name: 'Analytics', path: '/analytics', icon: Activity },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  return (
    <div className="w-64 glass-panel border-y-0 border-l-0 rounded-none h-full flex flex-col relative z-20">
      <div className="p-6 border-b border-slate-700/50">
        <div className="flex items-center gap-3 text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400 font-bold text-xl">
          <ShieldAlert className="w-8 h-8 text-indigo-500" />
          <span>XAI Sentinel</span>
        </div>
        <p className="text-xs text-slate-500 mt-2 font-medium tracking-wider uppercase">Surveillance System</p>
      </div>
      
      <nav className="flex-1 py-6 px-3 space-y-2 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                isActive 
                  ? 'bg-gradient-to-r from-indigo-500/20 to-purple-500/10 text-indigo-300 border border-indigo-500/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]' 
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 hover:border hover:border-slate-700/50'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <item.icon className={`w-5 h-5 transition-transform duration-300 group-hover:scale-110 ${isActive ? 'text-indigo-400' : ''}`} />
                <span className="font-medium">{item.name}</span>
                {isActive && (
                  <div className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-400 shadow-[0_0_8px_rgba(129,140,248,0.8)]"></div>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>
      
      <div className="p-4 border-t border-slate-700/50 text-xs text-slate-500 text-center">
        Powered by Explainable AI
      </div>
    </div>
  );
};

export default Sidebar;
