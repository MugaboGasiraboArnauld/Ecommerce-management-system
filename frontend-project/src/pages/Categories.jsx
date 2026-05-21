import { useState, useEffect } from 'react';
import Loading from '../components/common/Loader';
import toast from 'react-hot-toast';
import API from '../api/axios';

function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editCat, setEditCat] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', isActive: true });

  const fetchCategories = async () => {
    const { data } = await API.get('/categories');
    setCategories(data);
  };

  useEffect(() => {
    fetchCategories().catch(() => {}).finally(() => setLoading(false));
  }, []);

  const openCreate = () => { setEditCat(null); setForm({ name: '', description: '', isActive: true }); setShowModal(true); };
  const openEdit = (cat) => { setEditCat(cat); setForm({ name: cat.name, description: cat.description || '', isActive: cat.isActive }); setShowModal(true); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editCat) { await API.put(`/categories/${editCat._id}`, form); toast.success('Category updated'); }
      else { await API.post('/categories', form); toast.success('Category created'); }
      setShowModal(false);
      fetchCategories();
    } catch (err) { toast.error(err.response?.data?.message || 'Operation failed'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category?')) return;
    try { await API.delete(`/categories/${id}`); toast.success('Category deleted'); fetchCategories(); }
    catch (err) { toast.error('Delete failed'); }
  };

  if (loading) return <Loading />;

  return (
    <>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-bold text-content mb-1">Categories</h1>
          <p className="text-muted text-sm">Organize products by category</p>
        </div>
        <button onClick={openCreate} className="btn-primary">Add Category</button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {categories.map((cat) => (
          <div key={cat._id} className="card">
            <div className="flex items-start justify-between mb-2">
              <h3 className="font-bold text-content">{cat.name}</h3>
              <span className={`status-badge ${cat.isActive ? 'returned' : 'overdue'}`}>{cat.isActive ? 'Active' : 'Inactive'}</span>
            </div>
            <p className="text-sm text-muted mb-3">{cat.description || 'No description'}</p>
            <div className="action-group" style={{ justifyContent: 'flex-start' }}>
              <button onClick={() => openEdit(cat)} className="btn btn-sm">Edit</button>
              <button onClick={() => handleDelete(cat._id)} className="btn btn-sm btn-danger">Delete</button>
            </div>
          </div>
        ))}
        {categories.length === 0 && <div className="col-span-full text-center py-8 text-muted">No categories yet</div>}
      </div>

      {showModal && (
        <div className="overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <p className="modal-title">{editCat ? 'Edit Category' : 'Add Category'}</p>
            <form onSubmit={handleSubmit} className="space-y-3">
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" placeholder="Name" required />
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field" placeholder="Description" rows={2} />
              <label className="flex items-center gap-2 text-sm text-content">
                <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
                Active
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn">Cancel</button>
                <button type="submit" className="btn-primary">{editCat ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default Categories;
