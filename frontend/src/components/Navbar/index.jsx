import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const isAuth = !!localStorage.getItem('token');
  const username = localStorage.getItem('username') || 'Пользователь';
  const initial = (username[0] || 'U').toUpperCase();

  const logout = () => {
    localStorage.clear();
    navigate('/login');
  };

  const views = [
    { id: 'profile', label: 'Профиль', path: '/profile' },
    { id: 'feed', label: 'Лента', path: '/feed' },
    { id: 'likes', label: 'Лайки', path: '/likes' },
    { id: 'chat', label: 'Чат', path: '/chat' },
  ];

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/feed" className="navbar-brand">
          BandMatch
        </Link>
        <div className="navbar-links">
          {views.map((view) => (
            <Link
              key={view.id}
              to={view.path}
              className={`navbar-link ${location.pathname.startsWith(view.path) ? 'active' : ''}`}
            >
              {view.label}
            </Link>
          ))}
        </div>
        <div className="navbar-spacer">
          {!isAuth ? (
            <Link to="/register" className="btn btn-primary btn-sm">
              Регистрация
            </Link>
          ) : (
            <>
              <Link to="/profile" className="navbar-user">
                <span className="avatar avatar-sm">{initial}</span>
                <span>{username}</span>
              </Link>
              <button onClick={logout} className="btn btn-ghost btn-sm">
                Выйти
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;