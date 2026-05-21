import { useState, useEffect, useCallback } from 'react';
import Loading from '../components/common/Loader';
import ExportButton from '../components/common/ExportButton';
import toast from 'react-hot-toast';
import API from '../api/axios';

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerData, setCustomerData] = useState({ orders: [], transactions: [] });

  const fetchCustomers = useCallback(async () => {
    const params = { page, limit: 10 };
    if (search) params.search = search;
    const { data } = await API.get('/customers', { params });
    setCustomers(data.customers);
    setTotalPages(data.pages);
  }, [page, search]);

  useEffect(() => {
    setLoading(true);
    fetchCustomers().catch(() => {}).finally(() => setLoading(false));
  }, [fetchCustomers]);

  const handleSearch = (e) => { e.preventDefault(); setSearch(searchInput); setPage(1); };

  const viewDetails = async (customer) => {
    try {
      const [ordersRes, txRes] = await Promise.all([
        API.get(`/customers/${customer.email}/orders`),
        API.get('/transactions', { params: { limit: 50 } }),
      ]);
      const customerTx = txRes.data.transactions.filter(
        (t) => t.customerName?.toLowerCase() === customer.name?.toLowerCase() || t.customerEmail?.toLowerCase() === customer.email?.toLowerCase()
      );
      setCustomerData({ orders: ordersRes.data, transactions: customerTx });
      setSelectedCustomer(customer);
    } catch (err) { toast.error('Failed to load details'); }
  };

  const exportData = customers.map((c) => ({
    name: c.name,
    email: c.email,
    orders: c.totalOrders,
    spent: (c.totalSpent || 0).toFixed(2),
    lastOrder: c.lastOrder ? new Date(c.lastOrder).toLocaleDateString() : '-',
  }));

  if (loading) return <Loading />;

  return (
    <>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-bold text-content mb-1">Customers</h1>
          <p className="text-muted text-sm">View customer information, orders, and supply history</p>
        </div>
        <ExportButton data={exportData} filename="customers" columns={[
          { label: 'Name', accessor: 'name' },
          { label: 'Email', accessor: 'email' },
          { label: 'Orders', accessor: 'orders' },
          { label: 'Total Spent', accessor: 'spent' },
          { label: 'Last Order', accessor: 'lastOrder' },
        ]} />
      </div>

      <div className="card mb-4">
        <form onSubmit={handleSearch} className="flex gap-2">
          <input type="text" value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="Search by name or email..." className="input-field" style={{ maxWidth: 220 }} />
          <button type="submit" className="btn-primary">Search</button>
          {search && <button type="button" onClick={() => { setSearchInput(''); setSearch(''); setPage(1); }} className="btn">Clear</button>}
        </form>
      </div>

      <div className="card p-0 table-responsive">
        <div className="table-wrap">
          <table className="w-full">
            <thead>
              <tr className="border-b border-color">
                <th className="text-left py-3 px-4 font-semibold text-content text-sm">Name</th>
                <th className="text-left py-3 px-4 font-semibold text-content text-sm">Email</th>
                <th className="text-center py-3 px-4 font-semibold text-content text-sm">Orders</th>
                <th className="text-right py-3 px-4 font-semibold text-content text-sm">Total Spent</th>
                <th className="text-right py-3 px-4 font-semibold text-content text-sm">Last Order</th>
                <th className="text-center py-3 px-4 font-semibold text-content text-sm">Actions</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c, idx) => (
                <tr key={c.email} className={`border-b border-color hover:bg-hover ${idx % 2 === 0 ? 'bg-card' : 'bg-card-alt'}`}>
                  <td className="py-3 px-4 text-content font-medium">{c.name}</td>
                  <td className="py-3 px-4 text-muted">{c.email}</td>
                  <td className="py-3 px-4 text-center text-content">{c.totalOrders}</td>
                  <td className="py-3 px-4 text-right text-content">${(c.totalSpent || 0).toFixed(2)}</td>
                  <td className="py-3 px-4 text-right text-muted text-xs">{c.lastOrder ? new Date(c.lastOrder).toLocaleDateString() : '-'}</td>
                  <td className="py-3 px-4 text-center">
                    <div className="action-group">
                      <button onClick={() => viewDetails(c)} className="btn btn-sm">View</button>
                    </div>
                  </td>
                </tr>
              ))}
              {customers.length === 0 && <tr><td colSpan={6} className="text-center py-8 text-muted">No customers found</td></tr>}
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

      {selectedCustomer && (
        <div className="overlay" onClick={() => setSelectedCustomer(null)}>
          <div className="modal" style={{ maxWidth: '40rem', maxHeight: '85vh', overflow: 'auto' }} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="modal-title mb-0">{selectedCustomer.name}</p>
                <p className="text-sm text-muted">{selectedCustomer.email}</p>
              </div>
              <button onClick={() => setSelectedCustomer(null)} className="btn btn-sm">Close</button>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="stats-card" style={{ padding: 10 }}>
                <p className="text-xs text-muted">Total Orders</p>
                <p className="text-lg font-bold text-content">{selectedCustomer.totalOrders}</p>
              </div>
              <div className="stats-card" style={{ padding: 10 }}>
                <p className="text-xs text-muted">Total Spent</p>
                <p className="text-lg font-bold" style={{ color: 'var(--primary)' }}>${(selectedCustomer.totalSpent || 0).toFixed(2)}</p>
              </div>
            </div>

            {customerData.transactions.length > 0 && (
              <div className="mb-4">
                <p className="text-xs text-muted mb-2 font-semibold uppercase tracking-wide">Supply / Purchase History</p>
                {customerData.transactions.map((t, idx) => (
                  <div key={t._id} className={`flex items-center justify-between p-2 rounded-lg mb-1 ${idx % 2 === 0 ? 'bg-card' : 'bg-card-alt'} border border-color`}>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`status-badge ${t.type === 'purchase' ? 'returned' : 'pending'}`} style={{ fontSize: '0.6rem' }}>
                          {t.type === 'purchase' ? 'BOUGHT' : 'SOLD'}
                        </span>
                        <span className="text-sm text-content font-medium">{t.product?.name || 'Unknown'}</span>
                      </div>
                      <p className="text-xs text-muted mt-1">{t.quantity} x ${t.unitPrice?.toFixed(2)} = ${t.total?.toFixed(2)}</p>
                    </div>
                    <span className="text-xs text-muted">{new Date(t.createdAt).toLocaleDateString()}</span>
                  </div>
                ))}
              </div>
            )}

            <div>
              <p className="text-xs text-muted mb-2 font-semibold uppercase tracking-wide">Order History ({customerData.orders.length})</p>
              {customerData.orders.length > 0 ? (
                <div className="space-y-2">
                  {customerData.orders.map((order, idx) => (
                    <div key={order._id} className={`flex items-center justify-between p-3 rounded-lg ${idx % 2 === 0 ? 'bg-card' : 'bg-card-alt'} border border-color`}>
                      <div>
                        <p className="font-bold text-content">${order.total.toFixed(2)}</p>
                        <p className="text-xs text-muted">{new Date(order.createdAt).toLocaleDateString()} — {order.items?.length || 0} item(s)</p>
                      </div>
                      <span className={`status-badge ${order.status}`}>{order.status}</span>
                    </div>
                  ))}
                </div>
              ) : <p className="text-sm text-muted">No orders found</p>}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Customers;
