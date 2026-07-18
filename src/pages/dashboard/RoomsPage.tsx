import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { HiOutlinePlus, HiOutlinePencil, HiOutlineTrash, HiOutlineSearch } from 'react-icons/hi';
import toast from 'react-hot-toast';
import api from '../../services/api';
import type { Room } from '../../types';
import { useAuth } from '../../contexts/AuthContext';

export default function RoomsPage() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Room | null>(null);
  const [form, setForm] = useState({ name: '', code: '', description: '', capacity: '4', facilities: '', status: 'available', hourly_rate: '0' });
  const { isAdmin } = useAuth();

  const fetchRooms = useCallback(async () => {
    try { const { data } = await api.get('/rooms', { params: { search, per_page: 50 } }); setRooms(data.data); }
    catch { toast.error('Gagal memuat data'); }
    setLoading(false);
  }, [search]);

  useEffect(() => { fetchRooms(); }, [fetchRooms]);

  const openCreate = () => { setEditing(null); setForm({ name: '', code: '', description: '', capacity: '4', facilities: '', status: 'available', hourly_rate: '0' }); setShowModal(true); };
  const openEdit = (r: Room) => { setEditing(r); setForm({ name: r.name, code: r.code, description: r.description || '', capacity: r.capacity.toString(), facilities: (r.facilities || []).join(', '), status: r.status, hourly_rate: r.hourly_rate }); setShowModal(true); };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = { ...form, capacity: Number(form.capacity), hourly_rate: Number(form.hourly_rate), facilities: form.facilities.split(',').map(f => f.trim()).filter(Boolean) };
      if (editing) { await api.put(`/rooms/${editing.id}`, payload); toast.success('Room updated!'); }
      else { await api.post('/rooms', payload); toast.success('Room created!'); }
      setShowModal(false); fetchRooms();
    } catch (err: any) { toast.error(err.response?.data?.message || 'Gagal menyimpan'); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Hapus room ini?')) return;
    try { await api.delete(`/rooms/${id}`); toast.success('Deleted!'); fetchRooms(); } catch { toast.error('Gagal menghapus'); }
  };

  const statusColor: Record<string, string> = { available: 'badge-available', occupied: 'badge-in-use', maintenance: 'badge-maintenance' };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-12 h-12 border-4 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" /></div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <h1 className="text-3xl font-bold text-white">Rooms</h1>
          <p className="text-dark-400">Kelola ruang kerja dan studio</p>
        </motion.div>
        {isAdmin && <button onClick={openCreate} className="btn-primary flex items-center gap-2"><HiOutlinePlus className="w-5 h-5" /> Tambah</button>}
      </div>

      <div className="glass-card p-4 mb-6"><div className="relative"><HiOutlineSearch className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-400" /><input value={search} onChange={e => setSearch(e.target.value)} className="input-field pl-12" placeholder="Cari room..." /></div></div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {rooms.map((room, i) => (
          <motion.div key={room.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="glass-card-hover p-6">
            <div className="flex items-start justify-between mb-3">
              <div><h3 className="text-lg font-semibold text-white">{room.name}</h3><p className="text-sm font-mono text-primary-400">{room.code}</p></div>
              <span className={statusColor[room.status]}>{room.status}</span>
            </div>
            <p className="text-dark-400 text-sm mb-4 line-clamp-2">{room.description || 'No description'}</p>
            <div className="flex items-center justify-between text-sm mb-3">
              <span className="text-dark-400">Kapasitas: <span className="text-white font-medium">{room.capacity} orang</span></span>
              <span className="text-dark-400">Rp <span className="text-white font-medium">{Number(room.hourly_rate).toLocaleString('id-ID')}</span>/jam</span>
            </div>
            {room.facilities && room.facilities.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-4">{room.facilities.map((f, fi) => <span key={fi} className="px-2 py-0.5 text-xs bg-dark-700 text-dark-300 rounded-md">{f}</span>)}</div>
            )}
            {isAdmin && <div className="flex gap-2 pt-2 border-t border-dark-700/50">
              <button onClick={() => openEdit(room)} className="flex-1 btn-secondary text-sm py-2 flex items-center justify-center gap-1"><HiOutlinePencil className="w-4 h-4" /> Edit</button>
              <button onClick={() => handleDelete(room.id)} className="px-3 py-2 hover:bg-red-500/10 rounded-xl text-dark-400 hover:text-red-400 transition"><HiOutlineTrash className="w-4 h-4" /></button>
            </div>}
          </motion.div>
        ))}
        {!rooms.length && <div className="col-span-full glass-card p-12 text-center text-dark-500">Tidak ada data room</div>}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="glass-card p-8 w-full max-w-lg">
            <h2 className="text-xl font-bold text-white mb-6">{editing ? 'Edit' : 'Tambah'} Room</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div><label className="block text-sm text-dark-300 mb-1">Name</label><input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="input-field" required /></div>
                <div><label className="block text-sm text-dark-300 mb-1">Code</label><input value={form.code} onChange={e => setForm({ ...form, code: e.target.value })} className="input-field" required /></div>
              </div>
              <div><label className="block text-sm text-dark-300 mb-1">Description</label><textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className="input-field" rows={2} /></div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div><label className="block text-sm text-dark-300 mb-1">Capacity</label><input type="number" min="1" value={form.capacity} onChange={e => setForm({ ...form, capacity: e.target.value })} className="input-field" /></div>
                <div><label className="block text-sm text-dark-300 mb-1">Status</label><select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} className="input-field">{['available','occupied','maintenance'].map(s=><option key={s} value={s}>{s}</option>)}</select></div>
                <div><label className="block text-sm text-dark-300 mb-1">Rate/Hour</label><input type="number" min="0" value={form.hourly_rate} onChange={e => setForm({ ...form, hourly_rate: e.target.value })} className="input-field" /></div>
              </div>
              <div><label className="block text-sm text-dark-300 mb-1">Facilities (comma separated)</label><input value={form.facilities} onChange={e => setForm({ ...form, facilities: e.target.value })} className="input-field" placeholder="WiFi, AC, Projector" /></div>
              <div className="flex flex-col sm:flex-row gap-3 pt-2"><button type="submit" className="btn-primary flex-1">Simpan</button><button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Batal</button></div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
