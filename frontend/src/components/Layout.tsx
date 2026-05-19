import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';

export const Layout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  // Compute a descriptive title based on the path
  const getPageTitle = (pathname: string): string => {
    if (pathname === '/') return 'Analytics Dashboard';
    if (pathname.startsWith('/leads')) return 'Leads Database';
    if (pathname.startsWith('/users')) return 'System User Directory';
    return 'Smart Leads Management';
  };

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300">
      {/* Sidebar Navigation */}
      <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />

      {/* Main Container */}
      <div className="md:pl-64 flex flex-col min-h-screen">
        {/* Top Header/Navbar */}
        <Navbar toggleSidebar={toggleSidebar} title={getPageTitle(location.pathname)} />

        {/* Content area */}
        <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Backdrop for mobile sidebar */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-10 bg-slate-900/40 backdrop-blur-xs md:hidden"
        />
      )}
    </div>
  );
};
