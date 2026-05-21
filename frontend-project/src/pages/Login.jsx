import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) navigate('/', { replace: true });
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) { toast.error('Please fill in all fields'); return; }
    setLoading(true);
    try {
      await login(email, password);
      toast.success('Login successful — notification sent to your email');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-page flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-content">E-Commerce</h1>
          <p className="text-muted text-sm mt-1">Management Platform</p>
        </div>
        <form onSubmit={handleSubmit} className="card" style={{ background: 'var(--bg)', border: '1px solid var(--border)' }}>
          <p className="text-content font-bold text-lg mb-1">Welcome back</p>
          <p className="text-muted text-sm mb-5">Sign in to your account</p>
          <div className="space-y-3">
            <div>
              <label className="block text-sm text-content font-medium mb-1">Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input-field" placeholder="admin@example.com" required />
            </div>
            <div>
              <label className="block text-sm text-content font-medium mb-1">Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="input-field" placeholder="Enter your password" required />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full" style={{ paddingTop: 8, paddingBottom: 8 }}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </div>
          <p className="text-center text-muted text-xs mt-5">Smart E-Commerce Management Platform</p>
        </form>
      </div>
    </div>
  );
}

export default Login;
