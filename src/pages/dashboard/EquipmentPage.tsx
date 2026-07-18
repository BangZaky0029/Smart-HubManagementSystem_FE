import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { HiOutlinePlus, HiOutlinePencil, HiOutlineTrash, HiOutlineSearch } from 'react-icons/hi';
import toast from 'react-hot-toast';
import api from '../../services/api';
import type { Equipment, Category } from '../../types';
import { useAuth } from '../../contexts/AuthContext';

export default function EquipmentPage() {
  const [items, setItems] = useState<Equipment[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Equipment | null>(null);
  const [form, setForm] = useState({ category_id: '', name: '', code: '', description: '', status: 'available', condition: 'good', quantity: '1', daily_rate: '0' });
  const { isAdmin } = useAuth();

  const fetchData = useCallback(async () => {
    try {
      const [eqRes, catRes] = await Promise.all([api.get('/equipment', { params: { search, per_page: 50 } }), api.get('/categories')]);
      setItems(eqRes.data.data);
      setCategories(catRes.data.data);
    } catch { toast.error('Gagal memuat data'); }
    setLoading(false);
  }, [search]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const openCreate = () => { setEditing(null); setForm({ category_id: categories[0]?.id?.toString() || '', name: '', code: '', description: '', status: 'available', condition: 'good', quantity: '1', daily_rate: '0' }); setShowModal(true); };
  const openEdit = (eq: Equipment) => { setEditing(eq); setForm({ category_id: eq.category_id.toString(), name: eq.name, code: eq.code, description: eq.description || '', status: eq.status, condition: eq.condition, quantity: eq.quantity.toString(), daily_rate: eq.daily_rate }); setShowModal(true); };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = { ...form, category_id: Number(form.category_id), quantity: Number(form.quantity), daily_rate: Number(form.daily_rate) };
      if (editing) { await api.put(`/equipment/${editing.id}`, payload); toast.success('Equipment updated!'); }
      else { await api.post('/equipment', payload); toast.success('Equipment created!'); }
      setShowModal(false); fetchData();
    } catch (err: any) { toast.error(err.response?.data?.message || 'Gagal menyimpan'); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Hapus equipment ini?')) return;
    try { await api.delete(`/equipment/${id}`); toast.success('Deleted!'); fetchData(); }
    catch { toast.error('Gagal menghapus'); }
  };

  const statusColor: Record<string, string> = { available: 'badge-available', in_use: 'badge-in-use', maintenance: 'badge-maintenance', retired: 'badge-cancelled' };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-12 h-12 border-4 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" /></div>;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Equipment</h1>
          <p className="text-dark-400">Kelola inventaris peralatan studio</p>
        </motion.div>
        {isAdmin && <button onClick={openCreate} className="btn-primary flex items-center justify-center gap-2 w-full sm:w-auto"><HiOutlinePlus className="w-5 h-5" /> Tambah</button>}
      </div>

      <div className="glass-card p-4 mb-6">
        <div className="relative"><HiOutlineSearch className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} className="input-field pl-12" placeholder="Cari equipment..." />
        </div>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
        <table className="w-full text-left min-w-[720px]">
          <thead><tr className="border-b border-dark-700/50 bg-dark-800/30">
            {['Code','Name','Category','Status','Condition','Qty','Rate/Day', isAdmin ? 'Actions' : ''].filter(Boolean).map(h => <th key={h} className="px-6 py-4 text-xs font-semibold text-dark-400 uppercase tracking-wider">{h}</th>)}
          </tr></thead>
          <tbody>
            {items.map((eq, i) => (
              <motion.tr key={eq.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }} className="table-row">
                <td className="px-6 py-4 text-sm font-mono text-primary-400">{eq.code}</td>
                <td className="px-6 py-4 text-sm text-white font-medium">{eq.name}</td>
                <td className="px-6 py-4 text-sm text-dark-300">{eq.category?.name || '-'}</td>
                <td className="px-6 py-4"><span className={statusColor[eq.status] || 'badge'}>{eq.status}</span></td>
                <td className="px-6 py-4 text-sm text-dark-300 capitalize">{eq.condition}</td>
                <td className="px-6 py-4 text-sm text-dark-300">{eq.quantity}</td>
                <td className="px-6 py-4 text-sm text-dark-300">Rp {Number(eq.daily_rate).toLocaleString('id-ID')}</td>
                {isAdmin && <td className="px-6 py-4"><div className="flex gap-2">
                  <button onClick={() => openEdit(eq)} className="p-2 hover:bg-dark-700 rounded-lg text-dark-400 hover:text-primary-400 transition"><HiOutlinePencil className="w-4 h-4" /></button>
                  <button onClick={() => handleDelete(eq.id)} className="p-2 hover:bg-dark-700 rounded-lg text-dark-400 hover:text-red-400 transition"><HiOutlineTrash className="w-4 h-4" /></button>
                </div></td>}
              </motion.tr>
            ))}
            {!items.length && <tr><td colSpan={8} className="px-6 py-12 text-center text-dark-500">Tidak ada data equipment</td></tr>}
          </tbody>
        </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="glass-card p-8 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold text-white mb-6">{editing ? 'Edit' : 'Tambah'} Equipment</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div><label className="block text-sm text-dark-300 mb-1">Category</label><select value={form.category_id} onChange={e => setForm({ ...form, category_id: e.target.value })} className="input-field" required>{categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div><label className="block text-sm text-dark-300 mb-1">Name</label><input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="input-field" required /></div>
                <div><label className="block text-sm text-dark-300 mb-1">Code</label><input value={form.code} onChange={e => setForm({ ...form, code: e.target.value })} className="input-field" required /></div>
              </div>
              <div><label className="block text-sm text-dark-300 mb-1">Description</label><textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className="input-field" rows={2} /></div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div><label className="block text-sm text-dark-300 mb-1">Status</label><select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} className="input-field">{['available','in_use','maintenance','retired'].map(s => <option key={s} value={s}>{s}</option>)}</select></div>
                <div><label className="block text-sm text-dark-300 mb-1">Condition</label><select value={form.condition} onChange={e => setForm({ ...form, condition: e.target.value })} className="input-field">{['excellent','good','fair','poor'].map(s => <option key={s} value={s}>{s}</option>)}</select></div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div><label className="block text-sm text-dark-300 mb-1">Quantity</label><input type="number" min="1" value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} className="input-field" /></div>
                <div><label className="block text-sm text-dark-300 mb-1">Daily Rate (Rp)</label><input type="number" min="0" value={form.daily_rate} onChange={e => setForm({ ...form, daily_rate: e.target.value })} className="input-field" /></div>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 pt-2"><button type="submit" className="btn-primary flex-1">Simpan</button><button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Batal</button></div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
