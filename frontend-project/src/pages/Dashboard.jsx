import { useState, useEffect } from 'react';
import Loading from '../components/common/Loader';

function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    import('../api/axios').then(({ default: API }) => {
      API.get('/dashboard')
        .then(({ data }) => setData(data))
        .catch(() => {})
        .finally(() => setLoading(false));
    });
  }, []);

  if (loading) return <Loading />;

  const { stats, recentOrders, revenueByMonth, recentActivities } = data || {};

  const cards = [
    { label: 'Total Orders', value: stats?.totalOrders || 0 },
    { label: 'Total Revenue', value: `$${(stats?.totalRevenue || 0).toLocaleString()}` },
    { label: 'Total Customers', value: stats?.totalCustomers || 0 },
    { label: 'Total Products', value: stats?.totalProducts || 0 },
    { label: 'Pending Orders', value: stats?.pendingOrders || 0 },
    { label: 'Low Stock Items', value: stats?.lowStockProducts || 0 },
  ];

  const formatTime = (t) => {
    const d = new Date(t);
    const diff = Date.now() - d;
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return d.toLocaleDateString();
  };

  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-content mb-1">Dashboard</h1>
        <p className="text-muted text-sm">E-Commerce overview and statistics</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
        {cards.map((card, i) => (
          <div key={card.label} className="stats-card animate-bounce-in" style={{ animationDelay: `${i * 0.06}s` }}>
            <p className="text-xs text-muted mb-1 font-semibold tracking-wide uppercase">{card.label}</p>
            <p className="text-xl font-bold text-content">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 card">
          <h2 className="text-lg font-bold text-content mb-4">Recent Orders</h2>
          {recentOrders?.length > 0 ? (
            <div className="table-wrap">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-color">
                    <th className="text-left py-3 px-4 font-semibold text-content text-sm">Customer</th>
                    <th className="text-right py-3 px-4 font-semibold text-content text-sm">Total</th>
                    <th className="text-center py-3 px-4 font-semibold text-content text-sm">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order, idx) => (
                    <tr key={order._id} className={`border-b border-color hover:bg-hover ${idx % 2 === 0 ? 'bg-card' : 'bg-card-alt'}`}>
                      <td className="py-3 px-4 text-content">{order.customerName}</td>
                      <td className="py-3 px-4 text-right text-content">${order.total.toFixed(2)}</td>
                      <td className="py-3 px-4 text-center">
                        <span className={`status-badge ${order.status}`}>{order.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <p className="text-center py-8 text-muted">No recent orders</p>}
        </div>

        <div className="card">
          <h2 className="text-lg font-bold text-content mb-4">Activity Log</h2>
          {recentActivities?.length > 0 ? (
            <div className="space-y-2">
              {recentActivities.map((act, idx) => (
                <div key={act._id} className={`flex gap-3 p-2 rounded-lg ${idx % 2 === 0 ? 'bg-card' : 'bg-card-alt'}`}>
                  <div className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0" style={{ background: 'var(--primary)' }} />
                  <div>
                    <p className="text-sm text-content leading-snug">
                      <span className="font-semibold">{act.user}</span> {act.description}
                    </p>
                    <p className="text-xs text-muted mt-0.5">{formatTime(act.createdAt)}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : <p className="text-center py-8 text-muted">No recent activity</p>}
          <p className="text-xs text-muted text-center mt-3 pt-3 border-t border-color">Real-time audit trail</p>
        </div>
      </div>

      {revenueByMonth?.length > 0 && (
        <div className="card mt-4">
          <h2 className="text-lg font-bold text-content mb-4">Revenue Overview</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            {revenueByMonth.map((item) => (
              <div key={item._id} className="text-center p-3 rounded-lg bg-card border border-color">
                <p className="text-xs text-muted font-semibold uppercase">{item._id}</p>
                <p className="text-lg font-bold text-content mt-1">${item.revenue.toLocaleString()}</p>
                <p className="text-xs text-muted">{item.count} orders</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

export default Dashboard;
