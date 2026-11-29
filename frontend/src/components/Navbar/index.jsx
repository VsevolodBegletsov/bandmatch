import React from 'react';

const Navbar = ({ currentView, onViewChange }) => {
  const views = [
    { id: 'profile', label: 'Профиль' },
    { id: 'feed', label: 'Лента' },
    { id: 'chat', label: 'Чат' },
  ];

  return (
    <nav style={{ background: '#333', padding: '16px', color: 'white' }}>
      <div style={{ display: 'flex', gap: '16px' }}>
        {views.map((view) => (
          <button
            key={view.id}
            onClick={() => onViewChange(view.id)}
            style={{
              background: currentView === view.id ? '#555' : 'transparent',
              color: currentView === view.id ? 'white' : '#aaa',
              border: 'none',
              cursor: 'pointer',
              padding: '8px 16px',
            }}
          >
            {view.label}
          </button>
        ))}
      </div>
    </nav>
  );
};

export default Navbar;
