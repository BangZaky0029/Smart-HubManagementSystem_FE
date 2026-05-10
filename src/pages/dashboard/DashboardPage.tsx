import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { HiOutlineCube, HiOutlineOfficeBuilding, HiOutlineCalendar, HiOutlineUsers, HiOutlineClipboardCheck, HiOutlineClock } from 'react-icons/hi';
import api from '../../services/api';
import type { DashboardStats } from '../../types';
import { useAuth } from '../../contexts/AuthContext';

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const { user, isAdmin } = useAuth();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        if (isAdmin) {
          const { data } = await api.get('/dashboard/stats');
          setStats(data.data);
        }
      } catch { /* silent */ }
      setLoading(false);
    };
    fetchStats();
  }, [isAdmin]);

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="w-12 h-12 border-4 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" /></div>;
  }

  const cards = stats ? [
    { label: 'Total Equipment', value: stats.total_equipment, icon: HiOutlineCube, color: 'from-blue-500 to-cyan-500', sub: `${stats.available_equipment} available` },
    { label: 'Total Rooms', value: stats.total_rooms, icon: HiOutlineOfficeBuilding, color: 'from-purple-500 to-pink-500', sub: `${stats.available_rooms} available` },
    { label: 'Total Bookings', value: stats.total_bookings, icon: HiOutlineCalendar, color: 'from-amber-500 to-orange-500', sub: `${stats.pending_bookings} pending` },
    { label: 'Members', value: stats.total_members, icon: HiOutlineUsers, color: 'from-emerald-500 to-teal-500', sub: `${stats.total_users} total` },
    { label: 'Active', value: stats.active_bookings, icon: HiOutlineClock, color: 'from-indigo-500 to-violet-500', sub: 'bookings' },
    { label: 'Check-Ins', value: stats.total_checkins, icon: HiOutlineClipboardCheck, color: 'from-rose-500 to-red-500', sub: 'records' },
  ] : [];

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold text-white mb-1">Dashboard</h1>
        <p className="text-dark-400 mb-8">Selamat datang, <span className="text-primary-400">{user?.name}</span>! 👋</p>
      </motion.div>

      {isAdmin && stats ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {cards.map((c, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} className="glass-card-hover p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-dark-400 text-sm font-medium">{c.label}</p>
                    <p className="text-4xl font-bold text-white mt-2">{c.value}</p>
                    <p className="text-dark-500 text-sm mt-1">{c.sub}</p>
                  </div>
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${c.color} flex items-center justify-center`}>
                    <c.icon className="w-6 h-6 text-white" />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="glass-card p-6">
            <h2 className="text-lg font-semibold text-white mb-4">Booking Terbaru</h2>
            <table className="w-full text-left">
              <thead><tr className="border-b border-dark-700/50">
                {['ID','User','Type','Item','Status','Date'].map(h=><th key={h} className="pb-3 text-sm font-semibold text-dark-400">{h}</th>)}
              </tr></thead>
              <tbody>
                {stats.recent_bookings.map(b=>(
                  <tr key={b.id} className="table-row">
                    <td className="py-3 text-sm font-mono text-dark-300">#{b.id}</td>
                    <td className="py-3 text-sm text-white">{b.user_name}</td>
                    <td className="py-3 text-sm text-dark-300">{b.bookable_type}</td>
                    <td className="py-3 text-sm text-dark-300">{b.bookable_name}</td>
                    <td className="py-3"><span className={`badge-${b.status}`}>{b.status}</span></td>
                    <td className="py-3 text-sm text-dark-400">{new Date(b.created_at).toLocaleDateString('id-ID')}</td>
                  </tr>
                ))}
                {!stats.recent_bookings.length && <tr><td colSpan={6} className="py-8 text-center text-dark-500">Belum ada booking</td></tr>}
              </tbody>
            </table>
          </motion.div>
        </>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-12 text-center">
          <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-purple-600 rounded-2xl mx-auto mb-6 flex items-center justify-center">
            <HiOutlineCalendar className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Selamat Datang!</h2>
          <p className="text-dark-400">Gunakan menu untuk melihat peralatan dan melakukan peminjaman.</p>
        </motion.div>
      )}
    </div>
  );
}
