import { useState, useEffect } from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Sidebar from './components/Layout/Sidebar';
import Navbar from './components/Layout/Navbar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Categories from './pages/Categories';
import Orders from './pages/Orders';
import Customers from './pages/Customers';
import Payments from './pages/Payments';
import Inventory from './pages/Inventory';

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center bg-page"><div className="animate-spin rounded-full h-8 w-8 border-b-2" style={{ borderColor: 'var(--primary)' }} /></div>;
  return user ? children : <Navigate to="/login" />;
}

function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('theme') === 'dark');
  const location = useLocation();
  const { user } = useAuth();
  const isAuthPage = location.pathname === '/login' || !user;

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light');
    localStorage.setItem('theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  const toggleDarkMode = () => setDarkMode((prev) => !prev);

  const Wrapper = ({ children }) => (
    <div className="bg-page p-4 md:p-6">
      <div className="max-w-7xl mx-auto">{children}</div>
    </div>
  );

  return (
    <div className="min-h-screen flex">
      {!isAuthPage && (
        <>
          <div className={`sidebar-overlay ${sidebarOpen ? 'open' : ''}`} onClick={() => setSidebarOpen(false)} />
          <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        </>
      )}
      <div className="flex-1 flex flex-col min-w-0">
        {!isAuthPage && <Navbar onToggle={() => setSidebarOpen(!sidebarOpen)} darkMode={darkMode} onThemeToggle={toggleDarkMode} />}
        <main className="flex-grow">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<PrivateRoute><Wrapper><Dashboard /></Wrapper></PrivateRoute>} />
            <Route path="/products" element={<PrivateRoute><Wrapper><Products /></Wrapper></PrivateRoute>} />
            <Route path="/categories" element={<PrivateRoute><Wrapper><Categories /></Wrapper></PrivateRoute>} />
            <Route path="/orders" element={<PrivateRoute><Wrapper><Orders /></Wrapper></PrivateRoute>} />
            <Route path="/customers" element={<PrivateRoute><Wrapper><Customers /></Wrapper></PrivateRoute>} />
            <Route path="/payments" element={<PrivateRoute><Wrapper><Payments /></Wrapper></PrivateRoute>} />
            <Route path="/inventory" element={<PrivateRoute><Wrapper><Inventory /></Wrapper></PrivateRoute>} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

function App() {
  return <Layout />;
}

export default App;
