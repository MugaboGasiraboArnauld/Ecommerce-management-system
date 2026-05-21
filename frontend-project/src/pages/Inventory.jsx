import { useState, useEffect } from 'react';
import Loading from '../components/common/Loader';
import SearchableSelect from '../components/common/SearchableSelect';
import ExportButton from '../components/common/ExportButton';
import toast from 'react-hot-toast';
import API from '../api/axios';

function Inventory() {
  const [products, setProducts] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filter, setFilter] = useState('all');
  const [showAdjust, setShowAdjust] = useState(false);
  const [adjustForm, setAdjustForm] = useState({ product: '', quantity: '', reason: '' });

  const fetchProducts = async () => {
    const params = { page, limit: 50, isActive: true };
    if (filter === 'low') { params.minStock = 1; params.maxStock = 10; }
    const { data } = await API.get('/products', { params });
    setProducts(data.products);
    setTotalPages(data.pages);
  };

  const fetchAllProducts = async () => {
    try {
      const { data } = await API.get('/products', { params: { limit: 200, isActive: true } });
      setAllProducts(data.products);
    } catch (err) {}
  };

  useEffect(() => {
    setLoading(true);
    Promise.all([fetchProducts(), fetchAllProducts()]).catch(() => {}).finally(() => setLoading(false));
  }, [page, filter]);

  const updateStock = async (id, stock) => {
    try { await API.put(`/products/${id}`, { stock }); toast.success('Stock updated'); fetchProducts(); }
    catch (err) { toast.error('Update failed'); }
  };

  const handleAdjust = async (e) => {
    e.preventDefault();
    if (!adjustForm.product || !adjustForm.quantity) return toast.error('Select a product and enter quantity');
    try {
      const product = allProducts.find((p) => p._id === adjustForm.product);
      const qty = Number(adjustForm.quantity);
      if (qty >= 0) {
        await API.post('/transactions', { type: 'purchase', product: adjustForm.product, quantity: qty, unitPrice: product.price, notes: adjustForm.reason || 'Stock adjustment' });
      } else {
        const absQty = Math.abs(qty);
        if (product.stock < absQty) return toast.error('Insufficient stock for this adjustment');
        await API.post('/transactions', { type: 'sale', product: adjustForm.product, quantity: absQty, unitPrice: product.price, customerName: adjustForm.reason || 'Adjustment', notes: 'Stock adjustment' });
      }
      toast.success('Stock adjusted');
      setShowAdjust(false);
      setAdjustForm({ product: '', quantity: '', reason: '' });
      fetchProducts();
    } catch (err) { toast.error(err.response?.data?.message || 'Adjustment failed'); }
  };

  const stockTotal = products.reduce((s, p) => s + p.stock, 0);
  const lowStockCount = products.filter((p) => p.stock > 0 && p.stock <= 10).length;
  const outOfStockCount = products.filter((p) => p.stock === 0).length;

  const exportData = products.map((p) => ({
    sku: p.sku, name: p.name, price: p.price, stock: p.stock,
    status: p.stock === 0 ? 'Out of Stock' : p.stock <= 10 ? 'Low Stock' : 'In Stock',
  }));

  if (loading) return <Loading />;

  return (
    <>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-bold text-content mb-1">Inventory</h1>
          <p className="text-muted text-sm">Manage product stock levels</p>
        </div>
        <div className="flex gap-2">
          <ExportButton data={exportData} filename="inventory" columns={[
            { label: 'SKU', accessor: 'sku' },
            { label: 'Name', accessor: 'name' },
            { label: 'Price', accessor: 'price' },
            { label: 'Stock', accessor: 'stock' },
            { label: 'Status', accessor: 'status' },
          ]} />
          <button onClick={() => setShowAdjust(true)} className="btn-primary">Adjust Stock</button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
        <div className="stats-card"><p className="text-xs text-muted mb-1 font-semibold tracking-wide uppercase">Total Stock</p><p className="text-xl font-bold text-content">{stockTotal}</p></div>
        <div className="stats-card"><p className="text-xs text-muted mb-1 font-semibold tracking-wide uppercase">Low Stock</p><p className="text-xl font-bold text-content">{lowStockCount}</p></div>
        <div className="stats-card"><p className="text-xs text-muted mb-1 font-semibold tracking-wide uppercase">Out of Stock</p><p className="text-xl font-bold text-content">{outOfStockCount}</p></div>
      </div>

      <div className="card mb-4">
        <div className="flex gap-2 flex-wrap">
          {['all', 'low'].map((f) => (
            <button key={f} onClick={() => { setFilter(f); setPage(1); }}
              className={filter === f ? 'btn-primary' : 'btn'}
              style={filter !== f ? { background: 'var(--bg2)', color: 'var(--text2)', borderColor: 'var(--border)' } : {}}>
              {f === 'all' ? 'All Items' : 'Low Stock'}
            </button>
          ))}
        </div>
      </div>

      <div className="card p-0 table-responsive">
        <div className="table-wrap">
          <table className="w-full">
            <thead>
              <tr className="border-b border-color">
                <th className="text-left py-3 px-4 font-semibold text-content text-sm">SKU</th>
                <th className="text-left py-3 px-4 font-semibold text-content text-sm">Product</th>
                <th className="text-right py-3 px-4 font-semibold text-content text-sm">Price</th>
                <th className="text-right py-3 px-4 font-semibold text-content text-sm">Stock</th>
                <th className="text-center py-3 px-4 font-semibold text-content text-sm">Status</th>
                <th className="text-center py-3 px-4 font-semibold text-content text-sm">Adjust</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p, idx) => (
                <tr key={p._id} className={`border-b border-color hover:bg-hover ${idx % 2 === 0 ? 'bg-card' : 'bg-card-alt'}`}>
                  <td className="py-3 px-4 text-muted font-mono text-xs">{p.sku}</td>
                  <td className="py-3 px-4 text-content font-medium">{p.name}</td>
                  <td className="py-3 px-4 text-right text-content">${p.price.toFixed(2)}</td>
                  <td className="py-3 px-4 text-right text-content font-bold">{p.stock}</td>
                  <td className="py-3 px-4 text-center">
                    <span className={`status-badge ${p.stock === 0 ? 'overdue' : p.stock <= 10 ? 'pending' : 'returned'}`}>
                      {p.stock === 0 ? 'Out of Stock' : p.stock <= 10 ? 'Low Stock' : 'In Stock'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <div className="action-group">
                      <button onClick={() => updateStock(p._id, Math.max(0, p.stock - 1))} className="btn btn-sm" disabled={p.stock === 0} style={{ minWidth: 22, padding: '2px 5px' }}>-</button>
                      <button onClick={() => updateStock(p._id, p.stock + 1)} className="btn btn-sm btn-primary" style={{ minWidth: 22, padding: '2px 5px' }}>+</button>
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

      {showAdjust && (
        <div className="overlay" onClick={() => setShowAdjust(false)}>
          <div className="modal" style={{ maxWidth: '28rem' }} onClick={(e) => e.stopPropagation()}>
            <p className="modal-title">Adjust Stock Level</p>
            <form onSubmit={handleAdjust} className="space-y-3">
              <div>
                <p className="text-xs text-muted mb-1">Select Product</p>
                <SearchableSelect
                  options={allProducts}
                  value={adjustForm.product}
                  onChange={(val) => setAdjustForm({ ...adjustForm, product: val })}
                  placeholder="Search product..."
                />
              </div>
              <input type="number" value={adjustForm.quantity} onChange={(e) => setAdjustForm({ ...adjustForm, quantity: e.target.value })} className="input-field" placeholder="Quantity (+ to add, - to remove)" required />
              <input value={adjustForm.reason} onChange={(e) => setAdjustForm({ ...adjustForm, reason: e.target.value })} className="input-field" placeholder="Reason / Notes" />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAdjust(false)} className="btn">Cancel</button>
                <button type="submit" className="btn-primary">Save Adjustment</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default Inventory;
