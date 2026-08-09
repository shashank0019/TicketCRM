import React from 'react';
import { useAuth } from '../../auth/AuthContext';
import { Role } from '../../types';
import {
  LayoutDashboard,
  Users,
  Package,
  FileSpreadsheet,
  LogOut,
  ShieldCheck,
} from 'lucide-react';

interface SidebarProps {
  currentPath: string;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentPath }) => {
  const { user, logout } = useAuth();

  const navigation = [
    {
      name: 'Dashboard',
      hash: '#dashboard',
      icon: LayoutDashboard,
      roles: [Role.ADMIN, Role.SALES, Role.WAREHOUSE, Role.ACCOUNTS],
    },
    {
      name: 'CRM Customers',
      hash: '#customers',
      icon: Users,
      roles: [Role.ADMIN, Role.SALES, Role.WAREHOUSE, Role.ACCOUNTS],
    },
    {
      name: 'Inventory Products',
      hash: '#products',
      icon: Package,
      roles: [Role.ADMIN, Role.SALES, Role.WAREHOUSE, Role.ACCOUNTS],
    },
    {
      name: 'Sales Challans',
      hash: '#challans',
      icon: FileSpreadsheet,
      roles: [Role.ADMIN, Role.SALES, Role.WAREHOUSE, Role.ACCOUNTS],
    },
  ];

  const filteredNavigation = navigation.filter((item) =>
    user ? item.roles.includes(user.role) : false
  );

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col h-screen fixed left-0 top-0 text-slate-300">
      {/* Brand Header */}
      <div className="h-16 flex items-center px-6 border-b border-slate-800 bg-slate-950/40">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-primary-600 rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-primary-900/30">
            Ω
          </div>
          <div>
            <h1 className="font-bold text-white leading-tight">Ticket Portal</h1>
            <span className="text-[10px] text-slate-500 font-semibold tracking-wider uppercase">
              Mini ERP + CRM
            </span>
          </div>
        </div>
      </div>

      {/* User Quick Info */}
      {user && (
        <div className="p-4 mx-3 my-4 bg-slate-950/40 border border-slate-800/60 rounded-xl flex items-center gap-3">
          <div className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center text-primary-400 font-bold uppercase text-sm border border-slate-700">
            {user.name.charAt(0)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-white truncate">{user.name}</p>
            <div className="flex items-center gap-1 mt-0.5">
              <ShieldCheck className="w-3 h-3 text-primary-500" />
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                {user.role}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Navigation Links */}
      <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
        {filteredNavigation.map((item) => {
          const isActive = currentPath.startsWith(item.hash);
          const Icon = item.icon;

          return (
            <a
              key={item.name}
              href={item.hash}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all group ${
                isActive
                  ? 'bg-primary-600 text-white shadow-lg shadow-primary-950/30 font-semibold'
                  : 'hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Icon
                className={`w-4 h-4 transition ${
                  isActive ? 'text-white' : 'text-slate-400 group-hover:text-white'
                }`}
              />
              {item.name}
            </a>
          );
        })}
      </nav>

      {/* Footer Log out */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/20">
        <button
          onClick={logout}
          className="flex w-full items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium text-slate-400 hover:bg-red-950/20 hover:text-red-400 border border-transparent hover:border-red-900/30 transition-all group"
        >
          <LogOut className="w-4 h-4 text-slate-400 group-hover:text-red-400" />
          Sign Out
        </button>
      </div>
    </aside>
  );
};
