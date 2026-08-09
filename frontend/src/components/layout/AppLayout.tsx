import React from 'react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

interface AppLayoutProps {
  children: React.ReactNode;
  title: string;
  currentPath: string;
}

export const AppLayout: React.FC<AppLayoutProps> = ({ children, title, currentPath }) => {
  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar Nav */}
      <Sidebar currentPath={currentPath} />

      {/* Main Panel Content */}
      <div className="flex-1 flex flex-col pl-64">
        {/* Top Header */}
        <Topbar title={title} />

        {/* Content View */}
        <main className="flex-1 p-8 overflow-y-auto">
          <div className="max-w-7xl mx-auto space-y-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};
