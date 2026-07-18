import { useState } from 'react';
import { motion } from 'framer-motion';
import { HiOutlineClipboardCheck } from 'react-icons/hi';
import toast from 'react-hot-toast';
import api from '../../services/api';
import type { CheckIn } from '../../types';

export default function CheckInsPage() {
  const [bookingId, setBookingId] = useState('');
  const [checkIns, setCheckIns] = useState<CheckIn[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ booking_id: '', type: 'check_in', condition_notes: '' });
  const [searched, setSearched] = useState(false);

  const searchCheckIns = async () => {
    if (!bookingId) return;
    try {
      const { data } = await api.get(`/bookings/${bookingId}/check-ins`);
      setCheckIns(data.data); setSearched(true);
    } catch { toast.error('Booking not found'); setCheckIns([]); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/check-ins', { ...form, booking_id: Number(form.booking_id) });
      toast.success(form.type === 'check_in' ? 'Check-in recorded!' : 'Check-out recorded!');
      setShowForm(false);
      if (bookingId) { setBookingId(form.booking_id); searchCheckIns(); }
    } catch (err: any) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Check-Ins</h1>
          <p className="text-dark-400">Record & view check-in/check-out peralatan</p>
        </motion.div>
        <button onClick={() => { setShowForm(true); setForm({ booking_id: bookingId, type: 'check_in', condition_notes: '' }); }} className="btn-primary flex items-center justify-center gap-2 w-full sm:w-auto">
          <HiOutlineClipboardCheck className="w-5 h-5" /> New Check-In
        </button>
      </div>

      <div className="glass-card p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <input value={bookingId} onChange={e => setBookingId(e.target.value)} className="input-field flex-1" placeholder="Masukkan Booking ID..." type="number" />
          <button onClick={searchCheckIns} className="btn-primary w-full sm:w-auto">Cari</button>
        </div>
      </div>

      {searched && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card overflow-hidden">
          <div className="p-4 border-b border-dark-700/50"><h3 className="font-semibold text-white">Check-In History - Booking #{bookingId}</h3></div>
          <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[640px]">
            <thead><tr className="border-b border-dark-700/50 bg-dark-800/30">
              {['ID','Type','User','Checked At','Condition Notes'].map(h => <th key={h} className="px-6 py-3 text-xs font-semibold text-dark-400 uppercase">{h}</th>)}
            </tr></thead>
            <tbody>
              {checkIns.map(ci => (
                <tr key={ci.id} className="table-row">
                  <td className="px-6 py-3 text-sm font-mono text-dark-300">#{ci.id}</td>
                  <td className="px-6 py-3"><span className={ci.type === 'check_in' ? 'badge-approved' : 'badge-completed'}>{ci.type}</span></td>
                  <td className="px-6 py-3 text-sm text-white">{ci.user?.name || '-'}</td>
                  <td className="px-6 py-3 text-sm text-dark-300">{new Date(ci.checked_at).toLocaleString('id-ID')}</td>
                  <td className="px-6 py-3 text-sm text-dark-400">{ci.condition_notes || '-'}</td>
                </tr>
              ))}
              {!checkIns.length && <tr><td colSpan={5} className="px-6 py-8 text-center text-dark-500">Belum ada check-in</td></tr>}
            </tbody>
          </table>
          </div>
        </motion.div>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="glass-card p-8 w-full max-w-md">
            <h2 className="text-xl font-bold text-white mb-6">Record Check-In/Out</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div><label className="block text-sm text-dark-300 mb-1">Booking ID</label><input type="number" value={form.booking_id} onChange={e => setForm({ ...form, booking_id: e.target.value })} className="input-field" required /></div>
              <div><label className="block text-sm text-dark-300 mb-1">Type</label><select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className="input-field"><option value="check_in">Check In</option><option value="check_out">Check Out</option></select></div>
              <div><label className="block text-sm text-dark-300 mb-1">Condition Notes</label><textarea value={form.condition_notes} onChange={e => setForm({ ...form, condition_notes: e.target.value })} className="input-field" rows={3} placeholder="Catatan kondisi peralatan..." /></div>
              <div className="flex flex-col sm:flex-row gap-3 pt-2"><button type="submit" className="btn-primary flex-1">Submit</button><button type="button" onClick={() => setShowForm(false)} className="btn-secondary flex-1">Batal</button></div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
