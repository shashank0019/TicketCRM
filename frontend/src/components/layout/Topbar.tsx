import React from 'react';
import { useAuth } from '../../auth/AuthContext';
import { Calendar, Shield } from 'lucide-react';

interface TopbarProps {
  title: string;
}

export const Topbar: React.FC<TopbarProps> = ({ title }) => {
  const { user } = useAuth();
  
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-10 shadow-sm shadow-slate-100">
      {/* Title / Breadcrumb */}
      <div>
        <h2 className="text-xl font-bold text-slate-800 tracking-tight">{title}</h2>
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-6">
        {/* Date Display */}
        <div className="hidden sm:flex items-center gap-2 text-slate-500 text-xs font-semibold bg-slate-100 px-3 py-1.5 rounded-lg">
          <Calendar className="w-3.5 h-3.5" />
          <span>{today}</span>
        </div>

        {/* User Role Badge */}
        {user && (
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-700">{user.name}</span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-primary-100 text-primary-800 border border-primary-200">
              <Shield className="w-2.5 h-2.5 text-primary-700" />
              {user.role}
            </span>
          </div>
        )}
      </div>
    </header>
  );
};
