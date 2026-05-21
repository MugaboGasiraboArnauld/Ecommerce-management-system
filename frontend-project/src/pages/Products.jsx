import { useState, useEffect, useCallback } from 'react';
import Loading from '../components/common/Loader';
import SearchableSelect from '../components/common/SearchableSelect';
import ExportButton from '../components/common/ExportButton';
import toast from 'react-hot-toast';
import API from '../api/axios';

function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');

  const [form, setForm] = useState({
    name: '', description: '', price: '', category: '', stock: '', sku: '', isActive: true,
  });

  const [showTransaction, setShowTransaction] = useState(null);
  const [txType, setTxType] = useState('sale');
  const [txForm, setTxForm] = useState({
    product: '', quantity: '', unitPrice: '', customerName: '', customerEmail: '', notes: '', paymentMethod: 'cash', paymentStatus: 'paid',
  });

  const fetchProducts = useCallback(async () => {
    const params = { page, limit: 10 };
    if (search) params.search = search;
    const { data } = await API.get('/products', { params });
    setProducts(data.products);
    setTotalPages(data.pages);
  }, [page, search]);

  useEffect(() => {
    setLoading(true);
    Promise.all([API.get('/categories/active'), fetchProducts()])
      .then(([catRes]) => setCategories(catRes.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [fetchProducts]);

  const handleSearch = (e) => { e.preventDefault(); setSearch(searchInput); setPage(1); };

  const openCreate = () => {
    setEditProduct(null);
    setForm({ name: '', description: '', price: '', category: '', stock: '', sku: '', isActive: true });
    setShowModal(true);
  };

  const openEdit = (product) => {
    setEditProduct(product);
    setForm({
      name: product.name, description: product.description, price: product.price,
      category: product.category?._id || product.category, stock: product.stock,
      sku: product.sku, isActive: product.isActive,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editProduct) { await API.put(`/products/${editProduct._id}`, form); toast.success('Product updated'); }
      else { await API.post('/products', form); toast.success('Product created'); }
      setShowModal(false);
      fetchProducts();
    } catch (err) { toast.error(err.response?.data?.message || 'Operation failed'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure?')) return;
    try { await API.delete(`/products/${id}`); toast.success('Product deleted'); fetchProducts(); }
    catch (err) { toast.error('Delete failed'); }
  };

  const openTransaction = (product, type) => {
    setTxType(type);
    setShowTransaction(product);
    setTxForm({
      product: product._id, quantity: '', unitPrice: product.price, customerName: '', customerEmail: '',
      notes: '', paymentMethod: 'cash', paymentStatus: 'paid',
    });
  };

  const handleTransaction = async (e) => {
    e.preventDefault();
    try {
      await API.post('/transactions', { ...txForm, type: txType });
      toast.success(`${txType === 'purchase' ? 'Purchase' : 'Sale'} recorded`);
      setShowTransaction(null);
      fetchProducts();
    } catch (err) { toast.error(err.response?.data?.message || 'Transaction failed'); }
  };

  const exportData = products.map((p) => ({
    sku: p.sku, name: p.name, category: p.category?.name || '', price: p.price, stock: p.stock, status: p.isActive ? 'Active' : 'Inactive',
  }));

  if (loading) return <Loading />;

  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-content mb-1">Products</h1>
          <p className="text-muted text-sm">Manage your product catalog</p>
        </div>
        <div className="flex gap-2">
          <ExportButton data={exportData} filename="products" columns={[
            { label: 'SKU', accessor: 'sku' },
            { label: 'Name', accessor: 'name' },
            { label: 'Category', accessor: 'category' },
            { label: 'Price', accessor: 'price' },
            { label: 'Stock', accessor: 'stock' },
            { label: 'Status', accessor: 'status' },
          ]} />
          <button onClick={openCreate} className="btn-primary">Add Product</button>
        </div>
      </div>

      <div className="card mb-4">
        <form onSubmit={handleSearch} className="flex gap-2">
          <input type="text" value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="Search products..." className="input-field" style={{ maxWidth: 220 }} />
          <button type="submit" className="btn-primary">Search</button>
          {search && <button type="button" onClick={() => { setSearchInput(''); setSearch(''); setPage(1); }} className="btn">Clear</button>}
        </form>
      </div>

      <div className="card p-0 table-responsive">
        <div className="table-wrap">
          <table className="w-full">
            <thead>
              <tr className="border-b border-color">
                <th className="text-left py-3 px-4 font-semibold text-content text-sm">SKU</th>
                <th className="text-left py-3 px-4 font-semibold text-content text-sm">Name</th>
                <th className="text-left py-3 px-4 font-semibold text-content text-sm">Category</th>
                <th className="text-right py-3 px-4 font-semibold text-content text-sm">Price</th>
                <th className="text-right py-3 px-4 font-semibold text-content text-sm">Stock</th>
                <th className="text-center py-3 px-4 font-semibold text-content text-sm">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p, idx) => (
                <tr key={p._id} className={`border-b border-color hover:bg-hover ${idx % 2 === 0 ? 'bg-card' : 'bg-card-alt'}`}>
                  <td className="py-3 px-4 text-muted font-mono text-xs">{p.sku}</td>
                  <td className="py-3 px-4 text-content font-medium">{p.name}</td>
                  <td className="py-3 px-4 text-content">{p.category?.name || '-'}</td>
                  <td className="py-3 px-4 text-right text-content">${p.price.toFixed(2)}</td>
                  <td className="py-3 px-4 text-right text-content">{p.stock}</td>
                  <td className="py-3 px-4 text-center">
                    <div className="action-group">
                      <button onClick={() => openTransaction(p, 'sale')} className="btn btn-sm btn-primary">Sell</button>
                      <button onClick={() => openTransaction(p, 'purchase')} className="btn btn-sm">Buy</button>
                      <button onClick={() => openEdit(p)} className="btn btn-sm">Edit</button>
                      <button onClick={() => handleDelete(p._id)} className="btn btn-sm btn-danger">Del</button>
                    </div>
                  </td>
                </tr>
              ))}
              {products.length === 0 && <tr><td colSpan={6} className="text-center py-8 text-muted">No products found</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-4">
          <button disabled={page === 1} onClick={() => setPage(page - 1)} className="btn-outline">Previous</button>
          <span className="text-sm text-muted px-3">Page {page} of {totalPages}</span>
          <button disabled={page === totalPages} onClick={() => setPage(page + 1)} className="btn-primary">Next</button>
        </div>
      )}

      {showModal && (
        <div className="overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <p className="modal-title">{editProduct ? 'Edit Product' : 'Add Product'}</p>
            <form onSubmit={handleSubmit} className="space-y-3">
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" placeholder="Name" required />
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field" placeholder="Description" rows={2} required />
              <div className="grid grid-cols-2 gap-3">
                <input type="number" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="input-field" placeholder="Price" required />
                <input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="input-field" placeholder="Stock" required />
                <input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} className="input-field" placeholder="SKU" required />
                <SearchableSelect
                  options={categories}
                  value={form.category}
                  onChange={(val) => setForm({ ...form, category: val })}
                  placeholder="Select category"
                />
              </div>
              <label className="flex items-center gap-2 text-sm text-content">
                <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
                Active
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn">Cancel</button>
                <button type="submit" className="btn-primary">{editProduct ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showTransaction && (
        <div className="overlay" onClick={() => setShowTransaction(null)}>
          <div className="modal" style={{ maxWidth: '28rem' }} onClick={(e) => e.stopPropagation()}>
            <p className="modal-title capitalize">{txType === 'purchase' ? 'Record Purchase' : 'Record Sale'}</p>
            <p className="text-sm text-muted mb-3">Product: <strong className="text-content">{showTransaction.name}</strong> (Stock: {showTransaction.stock})</p>
            <form onSubmit={handleTransaction} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <input type="number" value={txForm.quantity} onChange={(e) => setTxForm({ ...txForm, quantity: e.target.value })} className="input-field" placeholder="Quantity" required min="1" />
                <input type="number" step="0.01" value={txForm.unitPrice} onChange={(e) => setTxForm({ ...txForm, unitPrice: e.target.value })} className="input-field" placeholder="Unit Price" required />
              </div>
              {txType === 'sale' && (
                <>
                  <input value={txForm.customerName} onChange={(e) => setTxForm({ ...txForm, customerName: e.target.value })} className="input-field" placeholder="Customer name" />
                  <input value={txForm.customerEmail} onChange={(e) => setTxForm({ ...txForm, customerEmail: e.target.value })} className="input-field" placeholder="Customer email" />
                </>
              )}
              {txType === 'purchase' && (
                <input value={txForm.notes} onChange={(e) => setTxForm({ ...txForm, notes: e.target.value })} className="input-field" placeholder="Supplier / Notes" />
              )}
              <div className="grid grid-cols-2 gap-3">
                <select value={txForm.paymentMethod} onChange={(e) => setTxForm({ ...txForm, paymentMethod: e.target.value })} className="input-field">
                  <option value="cash">Cash</option>
                  <option value="credit_card">Credit Card</option>
                  <option value="debit_card">Debit Card</option>
                  <option value="bank_transfer">Bank Transfer</option>
                  <option value="paypal">PayPal</option>
                </select>
                <select value={txForm.paymentStatus} onChange={(e) => setTxForm({ ...txForm, paymentStatus: e.target.value })} className="input-field">
                  <option value="paid">Paid</option>
                  <option value="unpaid">Unpaid</option>
                  <option value="refunded">Refunded</option>
                </select>
              </div>
              {txForm.quantity && txForm.unitPrice && (
                <p className="text-sm text-muted">Total: <strong className="text-content">${(Number(txForm.quantity) * Number(txForm.unitPrice)).toFixed(2)}</strong></p>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowTransaction(null)} className="btn">Cancel</button>
                <button type="submit" className={txType === 'purchase' ? 'btn' : 'btn-primary'}>{txType === 'purchase' ? 'Record Purchase' : 'Record Sale'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default Products;
