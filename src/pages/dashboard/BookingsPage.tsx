import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { HiOutlinePlus, HiOutlineCheck, HiOutlineX } from 'react-icons/hi';
import toast from 'react-hot-toast';
import api from '../../services/api';
import type { Booking, Equipment, Room } from '../../types';
import { useAuth } from '../../contexts/AuthContext';

// Helper: local datetime string for datetime-local input
function localDatetime(hoursFromNow: number): string {
  const d = new Date();
  d.setHours(d.getHours() + hoursFromNow);
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [equipmentList, setEquipmentList] = useState<Equipment[]>([]);
  const [roomList, setRoomList] = useState<Room[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    bookable_type: 'equipment',
    bookable_id: '',
    start_time: localDatetime(1),
    end_time: localDatetime(3),
    notes: '',
  });
  const { isAdmin } = useAuth();

  const fetchBookings = async () => {
    try {
      const { data } = await api.get('/bookings', { params: { per_page: 50 } });
      setBookings(data.data);
    } catch {
      toast.error('Gagal memuat data');
    }
    setLoading(false);
  };

  const fetchItems = async () => {
    try {
      const [eqRes, rmRes] = await Promise.all([
        api.get('/equipment', { params: { per_page: 100 } }),
        api.get('/rooms', { params: { per_page: 100 } }),
      ]);
      setEquipmentList(eqRes.data.data);
      setRoomList(rmRes.data.data);
    } catch {
      /* silent */
    }
  };

  useEffect(() => {
    fetchBookings();
    fetchItems();
  }, []);

  const openModal = () => {
    setForm({
      bookable_type: 'equipment',
      bookable_id: equipmentList[0]?.id?.toString() || '',
      start_time: localDatetime(1),
      end_time: localDatetime(3),
      notes: '',
    });
    setShowModal(true);
  };

  const handleTypeChange = (type: string) => {
    const list = type === 'equipment' ? equipmentList : roomList;
    setForm({ ...form, bookable_type: type, bookable_id: list[0]?.id?.toString() || '' });
  };

  const currentItems = form.bookable_type === 'equipment' ? equipmentList : roomList;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/bookings', {
        ...form,
        bookable_id: Number(form.bookable_id),
      });
      toast.success('Booking created!');
      setShowModal(false);
      fetchBookings();
    } catch (err: any) {
      const errors = err.response?.data?.errors;
      if (errors) {
        Object.values(errors)
          .flat()
          .forEach((msg: any) => toast.error(msg));
      } else {
        toast.error(err.response?.data?.message || 'Gagal membuat booking');
      }
    }
  };

  const handleApprove = async (id: number) => {
    try {
      await api.patch(`/bookings/${id}/approve`);
      toast.success('Approved!');
      fetchBookings();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const handleReject = async (id: number) => {
    const notes = prompt('Alasan penolakan:');
    if (!notes) return;
    try {
      await api.patch(`/bookings/${id}/reject`, { admin_notes: notes });
      toast.success('Rejected');
      fetchBookings();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const handleCancel = async (id: number) => {
    if (!confirm('Cancel booking ini?')) return;
    try {
      await api.patch(`/bookings/${id}/cancel`);
      toast.success('Cancelled');
      fetchBookings();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const statusColor: Record<string, string> = {
    pending: 'badge-pending',
    approved: 'badge-approved',
    rejected: 'badge-rejected',
    completed: 'badge-completed',
    cancelled: 'badge-cancelled',
  };

  if (loading)
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-12 h-12 border-4 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" />
      </div>
    );

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Bookings</h1>
          <p className="text-dark-400">Kelola jadwal peminjaman</p>
        </motion.div>
        <button onClick={openModal} className="btn-primary flex items-center justify-center gap-2 w-full sm:w-auto">
          <HiOutlinePlus className="w-5 h-5" /> Buat Booking
        </button>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
        <table className="w-full text-left min-w-[840px]">
          <thead>
            <tr className="border-b border-dark-700/50 bg-dark-800/30">
              {['ID', 'User', 'Type', 'Item', 'Start', 'End', 'Status', 'Actions'].map((h) => (
                <th key={h} className="px-6 py-4 text-xs font-semibold text-dark-400 uppercase tracking-wider">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {bookings.map((b, i) => (
              <motion.tr key={b.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }} className="table-row">
                <td className="px-6 py-4 text-sm font-mono text-dark-300">#{b.id}</td>
                <td className="px-6 py-4 text-sm text-white">{b.user?.name || '-'}</td>
                <td className="px-6 py-4 text-sm text-dark-300">{b.bookable_type}</td>
                <td className="px-6 py-4 text-sm text-dark-300">{(b.bookable as any)?.name || '-'}</td>
                <td className="px-6 py-4 text-sm text-dark-300">{new Date(b.start_time).toLocaleString('id-ID')}</td>
                <td className="px-6 py-4 text-sm text-dark-300">{new Date(b.end_time).toLocaleString('id-ID')}</td>
                <td className="px-6 py-4">
                  <span className={statusColor[b.status]}>{b.status}</span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex gap-1">
                    {isAdmin && b.status === 'pending' && (
                      <>
                        <button onClick={() => handleApprove(b.id)} className="p-1.5 hover:bg-emerald-500/10 rounded-lg text-dark-400 hover:text-emerald-400 transition" title="Approve">
                          <HiOutlineCheck className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleReject(b.id)} className="p-1.5 hover:bg-red-500/10 rounded-lg text-dark-400 hover:text-red-400 transition" title="Reject">
                          <HiOutlineX className="w-4 h-4" />
                        </button>
                      </>
                    )}
                    {!['completed', 'cancelled'].includes(b.status) && (
                      <button onClick={() => handleCancel(b.id)} className="text-xs text-dark-500 hover:text-red-400">
                        Cancel
                      </button>
                    )}
                  </div>
                </td>
              </motion.tr>
            ))}
            {!bookings.length && (
              <tr>
                <td colSpan={8} className="px-6 py-12 text-center text-dark-500">
                  Belum ada booking
                </td>
              </tr>
            )}
          </tbody>
        </table>
        </div>
      </div>

      {/* Create Booking Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="glass-card p-8 w-full max-w-lg">
            <h2 className="text-xl font-bold text-white mb-6">Buat Booking Baru</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              {/* Type */}
              <div>
                <label className="block text-sm text-dark-300 mb-1">Tipe</label>
                <select
                  value={form.bookable_type}
                  onChange={(e) => handleTypeChange(e.target.value)}
                  className="input-field"
                >
                  <option value="equipment">Equipment</option>
                  <option value="room">Room</option>
                </select>
              </div>

              {/* Item Name Dropdown */}
              <div>
                <label className="block text-sm text-dark-300 mb-1">
                  Pilih {form.bookable_type === 'equipment' ? 'Equipment' : 'Room'}
                </label>
                <select
                  value={form.bookable_id}
                  onChange={(e) => setForm({ ...form, bookable_id: e.target.value })}
                  className="input-field"
                  required
                >
                  <option value="" disabled>
                    -- Pilih item --
                  </option>
                  {currentItems.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name} ({item.code}) — {item.status}
                    </option>
                  ))}
                </select>
              </div>

              {/* Date/Time */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-dark-300 mb-1">Start Time</label>
                  <input
                    type="datetime-local"
                    value={form.start_time}
                    onChange={(e) => setForm({ ...form, start_time: e.target.value })}
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm text-dark-300 mb-1">End Time</label>
                  <input
                    type="datetime-local"
                    value={form.end_time}
                    onChange={(e) => setForm({ ...form, end_time: e.target.value })}
                    className="input-field"
                    required
                  />
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm text-dark-300 mb-1">Notes</label>
                <textarea
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="input-field"
                  rows={2}
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button type="submit" className="btn-primary flex-1">
                  Buat Booking
                </button>
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">
                  Batal
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
