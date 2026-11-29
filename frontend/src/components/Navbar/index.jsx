import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Navbar = () => {
  const location = useLocation();
  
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
            className={`navbar-link ${location.pathname.startsWith(view.path) ? 'active' : ''}`}
          >
            {view.label}
          </Link>
        ))}
      </div>
    </nav>
  );
};

export default Navbar;