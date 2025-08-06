import React, { useRef, useEffect, useState } from 'react';
import { User, Settings, HelpCircle, Moon, LogOut, ChevronRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const menuItems = [
  {
    label: 'Edit Profile',
    icon: <User size={20} />, 
    action: 'profile',
  },
  {
    label: 'Settings & Privacy',
    icon: <Settings size={20} />, 
    action: 'settings',
  },
  {
    label: 'Help & Support',
    icon: <HelpCircle size={20} />, 
    action: 'help',
  },
  {
    label: 'Display & Accessibility',
    icon: <Moon size={20} />, 
    action: 'display',
  },
  {
    label: 'Logout',
    icon: <LogOut size={20} />, 
    action: 'logout',
  },
];

export default function ProfileDropdown({ show, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const ref = useRef();

  useEffect(() => {
    function handleClickOutside(event) {
      if (ref.current && !ref.current.contains(event.target)) {
        onClose();
      }
    }
    if (show) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [show, onClose]);

  const handleMenuClick = (action) => {
    switch (action) {
      case 'profile':
        navigate('/profile');
        onClose();
        break;
      case 'settings':
        navigate('/settings');
        onClose();
        break;
      case 'help':
        navigate('/help');
        onClose();
        break;
      case 'display':
        // Could open a modal or theme switcher
        onClose();
        break;
      case 'logout':
        logout();
        navigate('/');
        onClose();
        break;
      default:
        onClose();
    }
  };

  if (!show) return null;

  return (
    <div ref={ref} style={styles.dropdown}>
      <div style={styles.profileHeader}>
        <img
          src={
            user?.profileImage ||
            user?.avatar ||
            `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'User')}&background=764ba2&color=fff`
          }
          alt="avatar"
          style={styles.avatarLarge}
        />
        <div style={styles.userName}>{user?.name || 'User'}</div>
      </div>
      <div style={styles.divider} />
      <div>
        {menuItems.map((item, idx) => (
          <div
            key={item.label}
            style={styles.menuItem}
            onClick={() => handleMenuClick(item.action)}
            tabIndex={0}
            role="button"
            onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && handleMenuClick(item.action)}
          >
            <span style={styles.menuIcon}>{item.icon}</span>
            <span style={styles.menuLabel}>{item.label}</span>
            <ChevronRight size={18} style={{ marginLeft: 'auto', color: '#b0b0b0' }} />
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  dropdown: {
    position: 'absolute',
    top: 56,
    right: 0,
    minWidth: 270,
    background: '#fff',
    borderRadius: 14,
    boxShadow: '0 4px 24px rgba(44, 62, 80, 0.13)',
    padding: '18px 0 8px 0',
    zIndex: 1000,
    border: '1px solid #f0f0f0',
  },
  profileHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: 14,
    padding: '0 22px 10px 22px',
  },
  avatarLarge: {
    width: 48,
    height: 48,
    borderRadius: '50%',
    objectFit: 'cover',
    border: '2px solid #764ba2',
  },
  userName: {
    fontWeight: 700,
    fontSize: 18,
    color: '#22223b',
  },
  divider: {
    height: 1,
    background: '#ececec',
    margin: '10px 0',
  },
  menuItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 14,
    padding: '10px 22px',
    cursor: 'pointer',
    fontSize: 16,
    color: '#22223b',
    transition: 'background 0.15s',
    border: 'none',
    outline: 'none',
  },
  menuIcon: {
    color: '#764ba2',
    background: '#f3eaff',
    borderRadius: '50%',
    width: 32,
    height: 32,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuLabel: {
    flex: 1,
    fontWeight: 500,
  },
}; 