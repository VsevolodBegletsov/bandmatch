import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const isAuth = !!localStorage.getItem('token');
  const logout = () => {
    localStorage.clear();
    navigate('/login');
  };
  
  const views = [
    { id: 'profile', label: 'Профиль', path: '/profile' },
    { id: 'feed', label: 'Лента', path: '/feed' },
    { id: 'chat', label: 'Чат', path: '/chat' },
  ];

  return (
    <nav className="navbar">
      <div className="navbar-links">
        {views.map((view) => (
          <Link
            key={view.id}
            to={view.path}
            className={`navbar-link ${location.pathname.startsWith(view.path) ? 'active' : ''}`} style={{ fontSize: 16, padding: '10px 18px' }}
          >
            {view.label}
          </Link>
        ))}
{!isAuth ? (
        <Link to="/register" className="navbar-link" style={{ marginLeft: 'auto', color: '#fff', background: '#c00', fontWeight: 'bold', fontSize: 16, padding: '10px 18px' }}>Регистрация</Link>
      ) : (
        <Link to={`/profile?edit=${localStorage.getItem('profile_id')}`} style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8, color: '#fff', textDecoration: 'none' }}>
          <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#c00', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{(localStorage.getItem('username') || 'U')[0].toUpperCase()}</div>
          <span>{localStorage.getItem('username') || 'Пользователь'}</span>
        </Link>
      )}
      {isAuth && <button onClick={logout} style={{ background: '#2a2a2a', color: '#fff', border: '1px solid #444', borderRadius: 8, padding: '8px 12px', cursor: 'pointer', marginLeft: 8 }}>Выйти</button>}
      </div>
    </nav>
  );
};

export default Navbar;