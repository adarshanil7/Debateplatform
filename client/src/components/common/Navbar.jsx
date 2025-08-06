// client/src/components/common/Navbar.jsx
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ThemeToggle } from '../../context/ThemeContext';
import ProfileDropdown from './ProfileDropdown';
import { useState, useEffect, useRef } from 'react';

const Navbar = () => {
  const location = useLocation();
  const { isAuthenticated, getUserRole, user } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const avatarRef = useRef();

  // Close dropdown on route change
  useEffect(() => { 
    setDropdownOpen(false); 
    setMobileMenuOpen(false);
  }, [location]);

  const role = getUserRole();
  
  return (
    <nav className="navbar">
      <Link to="/" className="navbar__brand">
        🎯 Debato
      </Link>
      
      {/* Desktop Navigation */}
      <div className="navbar__links" style={{ display: window.innerWidth <= 768 ? 'none' : 'flex' }}>
        <NavLink to="/" label="Home" location={location} />
        <NavLink to="/about" label="About" location={location} />
        
        {/* Role-based navigation */}
        {role === 'learner' && (
          <>
            <NavLink to="/learner/dashboard" label="My Learning" location={location} />
            <NavLink to="/" label="Voice Rooms" location={location} />
          </>
        )}
        
        {role === 'teacher' && (
          <>
            <NavLink to="/teacher/dashboard" label="Dashboard" location={location} />
            <NavLink to="/teacher/scheduler" label="Create Session" location={location} />
          </>
        )}
        
        {role === 'admin' && (
          <NavLink to="/admin/dashboard" label="Admin" location={location} />
        )}
        
        {isAuthenticated() && <NavLink to="/settings" label="Settings" location={location} />}
        
        {/* Theme Toggle */}
        <ThemeToggle style={{ 
          background: 'rgba(255, 255, 255, 0.1)', 
          border: '2px solid rgba(255, 255, 255, 0.2)',
          color: 'white'
        }} />
        
        {/* Authentication links */}
        {!isAuthenticated() && (
          <>
            <NavLink to="/login" label="Login" location={location} />
            <Link to="/register" className="navbar__cta">
              Get Started
            </Link>
          </>
        )}
        
        {/* User avatar */}
        {isAuthenticated() && (
          <div style={{ position: 'relative', marginLeft: '1rem' }}>
            <div
              ref={avatarRef}
              onClick={() => setDropdownOpen(v => !v)}
              style={{
                width: 44,
                height: 44,
                borderRadius: '50%',
                cursor: 'pointer',
                border: '3px solid rgba(255, 255, 255, 0.3)',
                boxShadow: dropdownOpen ? '0 0 0 3px rgba(255, 255, 255, 0.5)' : 'var(--shadow-md)',
                transition: 'var(--transition-fast)',
                background: `url(${
                  user?.profileImage ||
                  user?.avatar ||
                  `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'User')}&background=3b82f6&color=fff&size=44`
                }) center/cover`,
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              {/* Online indicator */}
              <span style={{
                position: 'absolute',
                bottom: 2,
                right: 2,
                width: 12,
                height: 12,
                background: 'var(--accent-500)',
                borderRadius: '50%',
                border: '2px solid white',
                boxShadow: 'var(--shadow-sm)',
                zIndex: 2,
              }} />
            </div>
            <ProfileDropdown show={dropdownOpen} onClose={() => setDropdownOpen(false)} />
          </div>
        )}
      </div>

      {/* Mobile menu button */}
      <button
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        style={{
          display: window.innerWidth <= 768 ? 'flex' : 'none',
          alignItems: 'center',
          justifyContent: 'center',
          width: 44,
          height: 44,
          background: 'rgba(255, 255, 255, 0.1)',
          border: 'none',
          borderRadius: 'var(--radius-lg)',
          color: 'white',
          cursor: 'pointer',
          transition: 'var(--transition-fast)'
        }}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="3" y1="6" x2="21" y2="6"></line>
          <line x1="3" y1="12" x2="21" y2="12"></line>
          <line x1="3" y1="18" x2="21" y2="18"></line>
        </svg>
      </button>

      {/* Mobile Navigation Menu */}
      {mobileMenuOpen && (
        <div style={{
          position: 'absolute',
          top: '100%',
          left: 0,
          right: 0,
          background: 'linear-gradient(135deg, var(--primary-600) 0%, var(--primary-700) 50%, var(--secondary-600) 100%)',
          backdropFilter: 'blur(12px)',
          borderTop: '1px solid rgba(255, 255, 255, 0.1)',
          padding: 'var(--space-4)',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--space-2)',
          zIndex: 'var(--z-dropdown)'
        }}>
          <MobileNavLink to="/" label="Home" location={location} onClick={() => setMobileMenuOpen(false)} />
          <MobileNavLink to="/about" label="About" location={location} onClick={() => setMobileMenuOpen(false)} />
          
          {role === 'learner' && (
            <>
              <MobileNavLink to="/learner/dashboard" label="My Learning" location={location} onClick={() => setMobileMenuOpen(false)} />
              <MobileNavLink to="/" label="Voice Rooms" location={location} onClick={() => setMobileMenuOpen(false)} />
            </>
          )}
          
          {role === 'teacher' && (
            <>
              <MobileNavLink to="/teacher/dashboard" label="Dashboard" location={location} onClick={() => setMobileMenuOpen(false)} />
              <MobileNavLink to="/teacher/scheduler" label="Create Session" location={location} onClick={() => setMobileMenuOpen(false)} />
            </>
          )}
          
          {role === 'admin' && (
            <MobileNavLink to="/admin/dashboard" label="Admin" location={location} onClick={() => setMobileMenuOpen(false)} />
          )}
          
          {isAuthenticated() && <MobileNavLink to="/settings" label="Settings" location={location} onClick={() => setMobileMenuOpen(false)} />}
          
          {!isAuthenticated() && (
            <>
              <MobileNavLink to="/login" label="Login" location={location} onClick={() => setMobileMenuOpen(false)} />
              <Link 
                to="/register" 
                className="btn btn--secondary"
                style={{ marginTop: 'var(--space-2)' }}
                onClick={() => setMobileMenuOpen(false)}
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
};

function NavLink({ to, label, location }) {
  const isActive = location.pathname === to;
  return (
    <Link
      to={to}
      className={`navbar__link ${isActive ? 'navbar__link--active' : ''}`}
    >
      {label}
    </Link>
  );
}

function MobileNavLink({ to, label, location, onClick }) {
  const isActive = location.pathname === to;
  return (
    <Link
      to={to}
      onClick={onClick}
      style={{
        color: isActive ? 'white' : 'rgba(255, 255, 255, 0.8)',
        fontWeight: isActive ? 600 : 500,
        textDecoration: 'none',
        fontSize: 'var(--text-base)',
        padding: 'var(--space-3) var(--space-4)',
        borderRadius: 'var(--radius-lg)',
        background: isActive ? 'rgba(255, 255, 255, 0.15)' : 'transparent',
        transition: 'var(--transition-fast)',
        display: 'block'
      }}
    >
      {label}
    </Link>
  );
}

export default Navbar;
