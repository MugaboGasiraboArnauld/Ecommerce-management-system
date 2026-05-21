import { useState, useEffect } from 'react';
import Loading from '../components/common/Loader';
import SearchableSelect from '../components/common/SearchableSelect';
import ExportButton from '../components/common/ExportButton';
import toast from 'react-hot-toast';
import API from '../api/axios';

function Payments() {
  const [payments, setPayments] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    order: '', amount: '', method: 'credit_card', status: 'pending', transactionId: '',
  });

  const fetchPayments = async () => {
    const params = { page, limit: 10 };
    if (statusFilter) params.status = statusFilter;
    const { data } = await API.get('/payments', { params });
    setPayments(data.payments);
    setTotalPages(data.pages);
  };

  const fetchOrders = async () => {
    try {
      const { data } = await API.get('/orders', { params: { limit: 100 } });
      setOrders(data.orders);
    } catch (err) {}
  };

  useEffect(() => {
    setLoading(true);
    Promise.all([fetchPayments(), fetchOrders()]).catch(() => {}).finally(() => setLoading(false));
  }, [page, statusFilter]);

  const handleStatusChange = async (payment, newStatus) => {
    try {
      await API.put(`/payments/${payment._id}`, { status: newStatus });
      toast.success('Payment status updated');
      fetchPayments();
    } catch (err) { toast.error('Update failed'); }
  };

  const openCreate = () => {
    setForm({ order: '', amount: '', method: 'credit_card', status: 'pending', transactionId: '' });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.order || !form.amount) return toast.error('Select an order and enter amount');
    try {
      await API.post('/payments', form);
      toast.success('Payment recorded');
      setShowModal(false);
      fetchPayments();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to record payment'); }
  };

  const exportData = payments.map((p) => ({
    transactionId: p.transactionId || p._id.slice(-8),
    customer: p.order?.customerName || 'N/A',
    method: p.method.replace('_', ' '),
    amount: p.amount,
    status: p.status,
    date: new Date(p.createdAt).toLocaleDateString(),
  }));

  if (loading) return <Loading />;

  return (
    <>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-bold text-content mb-1">Payments</h1>
          <p className="text-muted text-sm">Monitor and record payment transactions</p>
        </div>
        <div className="flex gap-2">
          <ExportButton data={exportData} filename="payments" columns={[
            { label: 'Transaction ID', accessor: 'transactionId' },
            { label: 'Customer', accessor: 'customer' },
            { label: 'Method', accessor: 'method' },
            { label: 'Amount', accessor: 'amount' },
            { label: 'Status', accessor: 'status' },
            { label: 'Date', accessor: 'date' },
          ]} />
          <button onClick={openCreate} className="btn-primary">Record Payment</button>
        </div>
      </div>

      <div className="card mb-4">
        <div className="flex gap-2 flex-wrap">
          {['', 'pending', 'completed', 'failed', 'refunded'].map((s) => (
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
                <th className="text-left py-3 px-4 font-semibold text-content text-sm">Transaction</th>
                <th className="text-left py-3 px-4 font-semibold text-content text-sm">Customer</th>
                <th className="text-left py-3 px-4 font-semibold text-content text-sm">Method</th>
                <th className="text-right py-3 px-4 font-semibold text-content text-sm">Amount</th>
                <th className="text-center py-3 px-4 font-semibold text-content text-sm">Status</th>
                <th className="text-right py-3 px-4 font-semibold text-content text-sm">Date</th>
                <th className="text-center py-3 px-4 font-semibold text-content text-sm">Actions</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((p, idx) => (
                <tr key={p._id} className={`border-b border-color hover:bg-hover ${idx % 2 === 0 ? 'bg-card' : 'bg-card-alt'}`}>
                  <td className="py-3 px-4 text-muted font-mono text-xs">{p.transactionId || p._id.slice(-8)}</td>
                  <td className="py-3 px-4 text-content">{p.order?.customerName || 'N/A'}</td>
                  <td className="py-3 px-4 capitalize text-content">{p.method.replace('_', ' ')}</td>
                  <td className="py-3 px-4 text-right text-content">${p.amount.toFixed(2)}</td>
                  <td className="py-3 px-4 text-center">
                    <span className={`status-badge ${p.status === 'completed' ? 'returned' : p.status === 'pending' ? 'pending' : 'overdue'}`}>{p.status}</span>
                  </td>
                  <td className="py-3 px-4 text-right text-muted text-xs">{new Date(p.createdAt).toLocaleDateString()}</td>
                  <td className="py-3 px-4 text-center">
                    <div className="action-group">
                      {p.status === 'pending' && (
                        <>
                          <button onClick={() => handleStatusChange(p, 'completed')} className="btn btn-sm">Complete</button>
                          <button onClick={() => handleStatusChange(p, 'failed')} className="btn btn-sm btn-danger">Fail</button>
                        </>
                      )}
                      {p.status === 'completed' && (
                        <button onClick={() => handleStatusChange(p, 'refunded')} className="btn btn-sm">Refund</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {payments.length === 0 && <tr><td colSpan={7} className="text-center py-8 text-muted">No payments found</td></tr>}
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
          <div className="modal" style={{ maxWidth: '28rem' }} onClick={(e) => e.stopPropagation()}>
            <p className="modal-title">Record Payment</p>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <p className="text-xs text-muted mb-1">Select Order</p>
                <SearchableSelect
                  options={orders.map((o) => ({ _id: o._id, name: `#${o._id.slice(-6)} — ${o.customerName} ($${o.total.toFixed(2)})` }))}
                  value={form.order}
                  onChange={(val) => {
                    const order = orders.find((o) => o._id === val);
                    setForm({ ...form, order: val, amount: order ? order.total : form.amount });
                  }}
                  labelKey="name"
                  placeholder="Search order..."
                />
              </div>
              <input type="number" step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className="input-field" placeholder="Amount" required />
              <select value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })} className="input-field">
                <option value="credit_card">Credit Card</option>
                <option value="debit_card">Debit Card</option>
                <option value="paypal">PayPal</option>
                <option value="bank_transfer">Bank Transfer</option>
                <option value="cash">Cash</option>
              </select>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="input-field">
                <option value="pending">Pending</option>
                <option value="completed">Completed</option>
                <option value="failed">Failed</option>
                <option value="refunded">Refunded</option>
              </select>
              <input value={form.transactionId} onChange={(e) => setForm({ ...form, transactionId: e.target.value })} className="input-field" placeholder="Transaction ID (optional)" />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn">Cancel</button>
                <button type="submit" className="btn-primary">Save Payment</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default Payments;
