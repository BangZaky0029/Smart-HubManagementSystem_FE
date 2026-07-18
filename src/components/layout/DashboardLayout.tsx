import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { HiOutlineMenu } from 'react-icons/hi';
import Sidebar from './Sidebar';

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-dark-950">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Topbar - hanya tampil di mobile/tablet (di bawah breakpoint md) */}
      <header className="md:hidden sticky top-0 z-30 flex items-center gap-3 bg-dark-900/90 backdrop-blur-xl border-b border-dark-700/50 px-4 py-3">
        <button
          onClick={() => setSidebarOpen(true)}
          className="p-2 rounded-lg text-dark-300 hover:text-white hover:bg-dark-800"
          aria-label="Buka menu"
        >
          <HiOutlineMenu className="w-6 h-6" />
        </button>
        <span className="font-bold text-white">Smart-Hub</span>
      </header>

      <main className="md:ml-[260px] p-4 sm:p-6 md:p-8">
        <Outlet />
      </main>
    </div>
  );
}
