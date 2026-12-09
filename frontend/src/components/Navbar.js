import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: '' },
  { path: '/pets', label: 'My Pets', icon: '' },
  { path: '/diagnosis', label: 'Diagnose', icon: '' },
  { path: '/health-history', label: 'History', icon: '' },
  { path: '/vaccinations', label: 'Vaccines', icon: '' },
  { path: '/appointments', label: 'Appointments', icon: '' },
  { path: '/medical-records', label: 'Records', icon: '' },
  { path: '/care-suggestions', label: 'Care Tips', icon: '' },
  { path: '/forum', label: 'Community', icon: '' },
  { path: '/emergency', label: 'Emergency', icon: '' },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/dashboard">
          <span className="paw-icon"></span>
          <span className="brand-name">Paw Prints</span>
        </Link>
      </div>

      <button className="menu-toggle" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
        {menuOpen ? 'Close' : 'Menu'}
      </button>

      <div className={`navbar-links ${menuOpen ? 'open' : ''}`}>
        {navItems.map(item => (
          <Link
            key={item.path}
            to={item.path}
            className={`nav-link ${location.pathname === item.path ? 'active' : ''} ${item.path === '/emergency' ? 'emergency-link' : ''}`}
            onClick={() => setMenuOpen(false)}
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
          </Link>
        ))}
        {user?.role === 'admin' && (
          <Link to="/admin" className={`nav-link ${location.pathname === '/admin' ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>
            <span className="nav-icon"></span>
            <span className="nav-label">Admin</span>
          </Link>
        )}
      </div>

      <div className="navbar-user">
        <span className="user-name"> {user?.name?.split(' ')[0]}</span>
        <button className="logout-btn" onClick={handleLogout}>Logout</button>
      </div>
    </nav>
  );
}
