import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

function Navbar({ onToggle, darkMode, onThemeToggle }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const initial = user?.name ? user.name.charAt(0).toUpperCase() : 'A';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="navbar">
      <div className="navbar-left">
        <button onClick={onToggle} className="hamburger" aria-label="Toggle menu">
          <span /><span /><span />
        </button>
        <Link to="/" className="navbar-brand">E-Commerce</Link>
      </div>
      <div className="navbar-right">
        <button onClick={onThemeToggle} className="theme-toggle" title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}>
          {darkMode ? '☀' : '☾'}
        </button>
        <span className="badge">{initial}</span>
        <span className="navbar-user">{user?.name || 'User'}</span>
        <button onClick={handleLogout} className="btn-logout">Logout</button>
      </div>
    </div>
  );
}

export default Navbar;
