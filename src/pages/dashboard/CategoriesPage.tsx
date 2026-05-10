import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { HiOutlinePlus, HiOutlinePencil, HiOutlineTrash } from 'react-icons/hi';
import toast from 'react-hot-toast';
import api from '../../services/api';
import type { Category } from '../../types';
import { useAuth } from '../../contexts/AuthContext';

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState({ name: '', description: '' });
  const { isAdmin } = useAuth();

  const fetchCategories = async () => {
    try { const { data } = await api.get('/categories'); setCategories(data.data); }
    catch { toast.error('Gagal memuat data'); }
    setLoading(false);
  };

  useEffect(() => { fetchCategories(); }, []);

  const openCreate = () => { setEditing(null); setForm({ name: '', description: '' }); setShowModal(true); };
  const openEdit = (c: Category) => { setEditing(c); setForm({ name: c.name, description: c.description || '' }); setShowModal(true); };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editing) { await api.put(`/categories/${editing.id}`, form); toast.success('Updated!'); }
      else { await api.post('/categories', form); toast.success('Created!'); }
      setShowModal(false); fetchCategories();
    } catch (err: any) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Hapus category ini?')) return;
    try { await api.delete(`/categories/${id}`); toast.success('Deleted!'); fetchCategories(); } catch { toast.error('Failed'); }
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-12 h-12 border-4 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" /></div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <h1 className="text-3xl font-bold text-white">Categories</h1>
          <p className="text-dark-400">Kelola kategori peralatan</p>
        </motion.div>
        {isAdmin && <button onClick={openCreate} className="btn-primary flex items-center gap-2"><HiOutlinePlus className="w-5 h-5" /> Tambah</button>}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((cat, i) => (
          <motion.div key={cat.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="glass-card-hover p-6">
            <h3 className="text-lg font-semibold text-white mb-1">{cat.name}</h3>
            <p className="text-dark-400 text-sm mb-3">{cat.description || 'No description'}</p>
            <div className="flex items-center justify-between">
              <span className="text-sm text-primary-400 font-medium">{cat.equipment_count || 0} equipment</span>
              {isAdmin && <div className="flex gap-1">
                <button onClick={() => openEdit(cat)} className="p-2 hover:bg-dark-700 rounded-lg text-dark-400 hover:text-primary-400 transition"><HiOutlinePencil className="w-4 h-4" /></button>
                <button onClick={() => handleDelete(cat.id)} className="p-2 hover:bg-dark-700 rounded-lg text-dark-400 hover:text-red-400 transition"><HiOutlineTrash className="w-4 h-4" /></button>
              </div>}
            </div>
          </motion.div>
        ))}
        {!categories.length && <div className="col-span-full glass-card p-12 text-center text-dark-500">Tidak ada kategori</div>}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="glass-card p-8 w-full max-w-md">
            <h2 className="text-xl font-bold text-white mb-6">{editing ? 'Edit' : 'Tambah'} Category</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div><label className="block text-sm text-dark-300 mb-1">Name</label><input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="input-field" required /></div>
              <div><label className="block text-sm text-dark-300 mb-1">Description</label><textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className="input-field" rows={3} /></div>
              <div className="flex gap-3 pt-2"><button type="submit" className="btn-primary flex-1">Simpan</button><button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Batal</button></div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
