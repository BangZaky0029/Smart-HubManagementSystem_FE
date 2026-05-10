import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';

export default function DashboardLayout() {
  return (
    <div className="min-h-screen bg-dark-950">
      <Sidebar />
      <main className="ml-[260px] p-8">
        <Outlet />
      </main>
    </div>
  );
}
