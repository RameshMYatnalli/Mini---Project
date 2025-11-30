// src/components/panels/Sidebar.js
import React, { useState } from 'react';

const defaultMenuItems = [
  { key: 'Home', icon: 'fa-home' },
  { key: 'Post', icon: 'fa-comment-dots' },
  { key: 'Meetings', icon: 'fa-handshake' },
  { key: 'Mentees', icon: 'fa-user-friends' },
  { key: 'Chat', icon: 'fa-comments' },
  { key: 'Profile', icon: 'fa-user-circle' },
];

const Sidebar = ({ active = 'Home', onSelect, items }) => {
  const [hovered, setHovered] = useState(null);

  const colors = {
    surface: '#ffffff',
    border: 'rgba(0,0,0,0.06)',
    textMuted: '#64748b',
    primary: '#4e7efc',
    primaryLight: '#eaf1ff',
    hoverBg: '#f5f8ff',
    logoutBg: '#fff1f2',
    logoutBorder: '#ffe4e6',
    logoutText: '#e11d48',
  };

  return (
    <aside
      style={{
        width: 240,
        padding: '0.75rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.25rem',
        background: colors.surface,
        border: `1px solid ${colors.border}`,
        borderRadius: 16,
        boxShadow: '0 6px 16px rgba(0,0,0,0.05)',
        position: 'sticky',
        top: '1rem',
        height: 'calc(100vh - 2rem)',
      }}
    >
      {(items || defaultMenuItems).map((item) => {
        const isActive = active === item.key;
        const isHover = hovered === item.key;
        return (
          <button
            key={item.key}
            type="button"
            onMouseEnter={() => setHovered(item.key)}
            onMouseLeave={() => setHovered(null)}
            onClick={() => onSelect && onSelect(item.key)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.7rem 1rem',
              borderRadius: 12,
              border: `1px solid ${isActive ? colors.primary : 'transparent'}`,
              background: isActive
                ? colors.primaryLight
                : isHover
                ? colors.hoverBg
                : 'transparent',
              color: isActive ? colors.primary : colors.textMuted,
              cursor: 'pointer',
              textAlign: 'left',
              transition:
                'background 150ms ease, border-color 150ms ease, color 150ms ease',
            }}
          >
            <i className={`fas ${item.icon}`}></i>
            <span>{item.key}</span>
          </button>
        );
      })}

      <div style={{ marginTop: 'auto' }}>
        <button
          type="button"
          onClick={() => {
            try {
              localStorage.removeItem('token');
            } catch {}
            window.location.href = '/login';
          }}
          onMouseEnter={() => setHovered('Logout')}
          onMouseLeave={() => setHovered(null)}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            padding: '0.7rem 1rem',
            borderRadius: 12,
            border: `1px solid ${colors.logoutBorder}`,
            background:
              hovered === 'Logout' ? colors.logoutBorder : colors.logoutBg,
            color: colors.logoutText,
            cursor: 'pointer',
            transition: 'background 150ms ease',
          }}
        >
          <i className="fas fa-sign-out-alt"></i>
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;



