import { useState, useEffect } from 'react';
import Loading from '../components/common/Loader';
import SearchableSelect from '../components/common/SearchableSelect';
import ExportButton from '../components/common/ExportButton';
import toast from 'react-hot-toast';
import API from '../api/axios';

const statuses = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

function Orders() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    customerName: '', customerEmail: '', customerPhone: '',
    shippingAddress: { street: '', city: '', state: '', zip: '', country: 'US' },
    items: [], subtotal: 0, tax: 0, shippingCost: 0, total: 0,
    status: 'pending', paymentStatus: 'unpaid', paymentMethod: 'credit_card',
  });
  const [currentProduct, setCurrentProduct] = useState('');
  const [currentQty, setCurrentQty] = useState(1);

  const fetchOrders = async () => {
    const params = { page, limit: 10 };
    if (statusFilter) params.status = statusFilter;
    const { data } = await API.get('/orders', { params });
    setOrders(data.orders);
    setTotalPages(data.pages);
  };

  const fetchProducts = async () => {
    try {
      const { data } = await API.get('/products', { params: { limit: 200, isActive: true } });
      setProducts(data.products);
    } catch (err) {}
  };

  useEffect(() => {
    setLoading(true);
    Promise.all([fetchOrders(), fetchProducts()]).catch(() => {}).finally(() => setLoading(false));
  }, [page, statusFilter]);

  const handleStatusChange = async (id, status) => {
    try {
      await API.put(`/orders/${id}`, { status });
      toast.success('Order status updated');
      fetchOrders();
      if (selectedOrder?._id === id) setSelectedOrder({ ...selectedOrder, status });
    } catch (err) { toast.error('Update failed'); }
  };

  const openCreate = () => {
    setForm({
      customerName: '', customerEmail: '', customerPhone: '',
      shippingAddress: { street: '', city: '', state: '', zip: '', country: 'US' },
      items: [], subtotal: 0, tax: 0, shippingCost: 0, total: 0,
      status: 'pending', paymentStatus: 'unpaid', paymentMethod: 'credit_card',
    });
    setCurrentProduct('');
    setCurrentQty(1);
    setShowModal(true);
  };

  const addItem = () => {
    if (!currentProduct) return toast.error('Select a product');
    const product = products.find((p) => p._id === currentProduct);
    if (!product) return;
    const existing = form.items.findIndex((i) => i.product === currentProduct);
    if (existing >= 0) {
      const updated = [...form.items];
      updated[existing] = { ...updated[existing], quantity: updated[existing].quantity + Number(currentQty) };
      recalcTotal(updated);
    } else {
      recalcTotal([...form.items, { product: currentProduct, name: product.name, quantity: Number(currentQty), price: product.price }]);
    }
    setCurrentProduct('');
    setCurrentQty(1);
  };

  const removeItem = (idx) => {
    recalcTotal(form.items.filter((_, i) => i !== idx));
  };

  const recalcTotal = (items) => {
    const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
    const tax = subtotal * 0.08;
    const shipping = subtotal > 100 ? 0 : 10;
    const total = subtotal + tax + shipping;
    setForm({ ...form, items, subtotal, tax, shippingCost: shipping, total });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.items.length === 0) return toast.error('Add at least one item');
    if (!form.customerName || !form.customerEmail) return toast.error('Customer info required');
    try {
      await API.post('/orders', form);
      toast.success('Order created');
      setShowModal(false);
      fetchOrders();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to create order'); }
  };

  const exportData = orders.map((o) => ({
    customer: o.customerName,
    email: o.customerEmail,
    total: o.total,
    status: o.status,
    payment: o.paymentStatus,
    date: new Date(o.createdAt).toLocaleDateString(),
  }));

  if (loading) return <Loading />;

  return (
    <>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-bold text-content mb-1">Orders</h1>
          <p className="text-muted text-sm">Track and manage customer orders</p>
        </div>
        <div className="flex gap-2">
          <ExportButton data={exportData} filename="orders" columns={[
            { label: 'Customer', accessor: 'customer' },
            { label: 'Email', accessor: 'email' },
            { label: 'Total', accessor: 'total' },
            { label: 'Status', accessor: 'status' },
            { label: 'Payment', accessor: 'payment' },
            { label: 'Date', accessor: 'date' },
          ]} />
          <button onClick={openCreate} className="btn-primary">Create Order</button>
        </div>
      </div>

      <div className="card mb-4">
        <div className="flex gap-2 flex-wrap">
          {['', ...statuses].map((s) => (
            <button key={s} onClick={() => { setStatusFilter(s); setPage(1); }}
              className={`btn capitalize ${statusFilter === s ? 'btn-primary' : ''}`}
              style={statusFilter !== s ? { background: 'var(--bg2)', color: 'var(--text2)', borderColor: 'var(--border)' } : {}}>
              {s || 'All'}
            </button>
          ))}
        </div>
      </div>

      <div className="card p-0 table-responsive">
        <div className="table-wrap">
          <table className="w-full">
            <thead>
              <tr className="border-b border-color">
                <th className="text-left py-3 px-4 font-semibold text-content text-sm">Customer</th>
                <th className="text-left py-3 px-4 font-semibold text-content text-sm">Email</th>
                <th className="text-right py-3 px-4 font-semibold text-content text-sm">Total</th>
                <th className="text-center py-3 px-4 font-semibold text-content text-sm">Status</th>
                <th className="text-center py-3 px-4 font-semibold text-content text-sm">Payment</th>
                <th className="text-right py-3 px-4 font-semibold text-content text-sm">Date</th>
                <th className="text-center py-3 px-4 font-semibold text-content text-sm">Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order, idx) => (
                <tr key={order._id} className={`border-b border-color hover:bg-hover ${idx % 2 === 0 ? 'bg-card' : 'bg-card-alt'}`}>
                  <td className="py-3 px-4 text-content font-medium">{order.customerName}</td>
                  <td className="py-3 px-4 text-muted">{order.customerEmail}</td>
                  <td className="py-3 px-4 text-right text-content">${order.total.toFixed(2)}</td>
                  <td className="py-3 px-4 text-center"><span className={`status-badge ${order.status}`}>{order.status}</span></td>
                  <td className="py-3 px-4 text-center"><span className={`status-badge ${order.paymentStatus === 'paid' ? 'returned' : 'pending'}`}>{order.paymentStatus}</span></td>
                  <td className="py-3 px-4 text-right text-muted text-xs">{new Date(order.createdAt).toLocaleDateString()}</td>
                  <td className="py-3 px-4 text-center">
                    <div className="action-group">
                      <button onClick={() => setSelectedOrder(order)} className="btn btn-sm">View</button>
                    </div>
                  </td>
                </tr>
              ))}
              {orders.length === 0 && <tr><td colSpan={7} className="text-center py-8 text-muted">No orders found</td></tr>}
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

      {selectedOrder && (
        <div className="overlay" onClick={() => setSelectedOrder(null)}>
          <div className="modal" style={{ maxWidth: '36rem' }} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <p className="modal-title mb-0">Order Details</p>
              <button onClick={() => setSelectedOrder(null)} className="btn btn-sm">Close</button>
            </div>
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div>
                <p className="text-xs text-muted mb-1">Customer</p>
                <p className="font-bold text-content">{selectedOrder.customerName}</p>
                <p className="text-sm text-muted">{selectedOrder.customerEmail}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted mb-1">Total</p>
                <p className="text-2xl font-bold" style={{ color: 'var(--primary)' }}>${selectedOrder.total.toFixed(2)}</p>
              </div>
            </div>
            {selectedOrder.shippingAddress?.street && (
              <div className="mb-4">
                <p className="text-xs text-muted mb-1">Shipping Address</p>
                <p className="text-sm text-content">{selectedOrder.shippingAddress.street}, {selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.state} {selectedOrder.shippingAddress.zip}</p>
              </div>
            )}
            <div className="mb-4">
              <p className="text-xs text-muted mb-2">Items</p>
              {selectedOrder.items?.map((item, i) => (
                <div key={i} className="flex justify-between text-sm py-1 border-b border-color">
                  <span className="text-content">{item.name || item.product?.name} x{item.quantity}</span>
                  <span className="font-medium text-content">${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div>
              <p className="text-xs text-muted mb-2">Update Status</p>
              <div className="flex gap-2 flex-wrap">
                {statuses.map((s) => (
                  <button key={s} onClick={() => handleStatusChange(selectedOrder._id, s)}
                    className={`btn btn-sm capitalize ${selectedOrder.status === s ? 'btn-primary' : ''}`}
                    style={selectedOrder.status !== s ? { background: 'var(--bg2)', color: 'var(--text2)', borderColor: 'var(--border)' } : {}}>{s}</button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {showModal && (
        <div className="overlay" onClick={() => setShowModal(false)}>
          <div className="modal" style={{ maxWidth: '36rem', maxHeight: '90vh', overflow: 'auto' }} onClick={(e) => e.stopPropagation()}>
            <p className="modal-title">Create Order</p>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} className="input-field" placeholder="Customer name" required />
                <input type="email" value={form.customerEmail} onChange={(e) => setForm({ ...form, customerEmail: e.target.value })} className="input-field" placeholder="Customer email" required />
              </div>
              <input value={form.customerPhone} onChange={(e) => setForm({ ...form, customerPhone: e.target.value })} className="input-field" placeholder="Phone (optional)" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input value={form.shippingAddress.street} onChange={(e) => setForm({ ...form, shippingAddress: { ...form.shippingAddress, street: e.target.value } })} className="input-field" placeholder="Street" />
                <input value={form.shippingAddress.city} onChange={(e) => setForm({ ...form, shippingAddress: { ...form.shippingAddress, city: e.target.value } })} className="input-field" placeholder="City" />
                <input value={form.shippingAddress.state} onChange={(e) => setForm({ ...form, shippingAddress: { ...form.shippingAddress, state: e.target.value } })} className="input-field" placeholder="State" />
                <input value={form.shippingAddress.zip} onChange={(e) => setForm({ ...form, shippingAddress: { ...form.shippingAddress, zip: e.target.value } })} className="input-field" placeholder="ZIP" />
              </div>

              <div className="border-t border-color pt-3">
                <p className="text-xs text-muted mb-2 font-semibold">Order Items</p>
                {form.items.map((item, i) => (
                  <div key={i} className="flex items-center justify-between text-sm py-1 border-b border-color">
                    <span className="text-content">{item.name} x{item.quantity}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-content font-medium">${(item.price * item.quantity).toFixed(2)}</span>
                      <button type="button" onClick={() => removeItem(i)} className="btn btn-sm btn-danger" style={{ padding: '1px 6px' }}>x</button>
                    </div>
                  </div>
                ))}
                {form.items.length === 0 && <p className="text-sm text-muted">No items added</p>}
              </div>

              <div className="flex gap-2 items-end">
                <div style={{ flex: 1 }}>
                  <SearchableSelect
                    options={products}
                    value={currentProduct}
                    onChange={setCurrentProduct}
                    placeholder="Search product..."
                  />
                </div>
                <input type="number" value={currentQty} onChange={(e) => setCurrentQty(e.target.value)} className="input-field" style={{ maxWidth: 70 }} placeholder="Qty" min="1" />
                <button type="button" onClick={addItem} className="btn-primary" style={{ whiteSpace: 'nowrap' }}>Add</button>
              </div>

              <div className="flex justify-end text-sm">
                <div className="text-right">
                  <p className="text-muted">Subtotal: <span className="text-content font-medium">${form.subtotal.toFixed(2)}</span></p>
                  <p className="text-muted">Tax (8%): <span className="text-content">${form.tax.toFixed(2)}</span></p>
                  <p className="text-muted">Shipping: <span className="text-content">{form.shippingCost === 0 ? 'Free' : `$${form.shippingCost.toFixed(2)}`}</span></p>
                  <p className="text-lg font-bold" style={{ color: 'var(--primary)' }}>Total: ${form.total.toFixed(2)}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select value={form.paymentMethod} onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })} className="input-field">
                  <option value="credit_card">Credit Card</option>
                  <option value="debit_card">Debit Card</option>
                  <option value="paypal">PayPal</option>
                  <option value="bank_transfer">Bank Transfer</option>
                  <option value="cash">Cash</option>
                </select>
                <select value={form.paymentStatus} onChange={(e) => setForm({ ...form, paymentStatus: e.target.value })} className="input-field">
                  <option value="unpaid">Unpaid</option>
                  <option value="paid">Paid</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn">Cancel</button>
                <button type="submit" className="btn-primary">Create Order</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default Orders;
