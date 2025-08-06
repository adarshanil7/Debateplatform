// Modern UI Components Library for Debato Platform
import React from 'react';

// Button Component
export const Button = ({ 
  variant = 'primary', 
  size = 'medium', 
  children, 
  loading = false, 
  disabled = false, 
  fullWidth = false,
  icon,
  ...props 
}) => {
  const baseClasses = 'btn';
  const variantClasses = {
    primary: 'btn--primary',
    secondary: 'btn--secondary',
    outline: 'btn--outline'
  };
  
  const sizeStyles = {
    small: { padding: 'var(--space-2) var(--space-4)', fontSize: 'var(--text-sm)' },
    medium: { padding: 'var(--space-3) var(--space-6)', fontSize: 'var(--text-base)' },
    large: { padding: 'var(--space-4) var(--space-8)', fontSize: 'var(--text-lg)' }
  };

  const className = `${baseClasses} ${variantClasses[variant]} ${fullWidth ? 'btn--full' : ''} ${loading ? 'btn--loading' : ''}`;

  return (
    <button
      className={className}
      style={{
        ...sizeStyles[size],
        opacity: disabled ? 0.6 : 1,
        pointerEvents: disabled ? 'none' : 'auto'
      }}
      disabled={disabled || loading}
      {...props}
    >
      {icon && <span style={{ marginRight: 'var(--space-2)' }}>{icon}</span>}
      {children}
    </button>
  );
};

// Card Component
export const Card = ({ children, variant = 'default', className = '', ...props }) => {
  const variantClasses = {
    default: 'card',
    hero: 'card card--hero'
  };

  return (
    <div className={`${variantClasses[variant]} ${className}`} {...props}>
      {children}
    </div>
  );
};

// Input Component
export const Input = ({ 
  label, 
  error, 
  helperText, 
  icon, 
  fullWidth = true,
  ...props 
}) => {
  return (
    <div className={`form-group ${fullWidth ? 'w-full' : ''}`}>
      {label && <label className="form-label">{label}</label>}
      <div style={{ position: 'relative' }}>
        {icon && (
          <div style={{
            position: 'absolute',
            left: 'var(--space-3)',
            top: '50%',
            transform: 'translateY(-50%)',
            color: 'var(--gray-400)',
            zIndex: 1
          }}>
            {icon}
          </div>
        )}
        <input
          className="form-input"
          style={{
            paddingLeft: icon ? 'var(--space-10)' : 'var(--space-4)',
            borderColor: error ? 'var(--error-500)' : undefined
          }}
          {...props}
        />
      </div>
      {error && <div className="form-error">{error}</div>}
      {helperText && !error && (
        <div style={{ 
          fontSize: 'var(--text-sm)', 
          color: 'var(--gray-500)', 
          marginTop: 'var(--space-1)' 
        }}>
          {helperText}
        </div>
      )}
    </div>
  );
};

// Select Component
export const Select = ({ 
  label, 
  error, 
  helperText, 
  options = [], 
  fullWidth = true,
  ...props 
}) => {
  return (
    <div className={`form-group ${fullWidth ? 'w-full' : ''}`}>
      {label && <label className="form-label">{label}</label>}
      <select
        className="form-select"
        style={{
          borderColor: error ? 'var(--error-500)' : undefined
        }}
        {...props}
      >
        {options.map((option, index) => (
          <option key={index} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && <div className="form-error">{error}</div>}
      {helperText && !error && (
        <div style={{ 
          fontSize: 'var(--text-sm)', 
          color: 'var(--gray-500)', 
          marginTop: 'var(--space-1)' 
        }}>
          {helperText}
        </div>
      )}
    </div>
  );
};

// Textarea Component
export const Textarea = ({ 
  label, 
  error, 
  helperText, 
  fullWidth = true,
  rows = 4,
  ...props 
}) => {
  return (
    <div className={`form-group ${fullWidth ? 'w-full' : ''}`}>
      {label && <label className="form-label">{label}</label>}
      <textarea
        className="form-textarea"
        rows={rows}
        style={{
          borderColor: error ? 'var(--error-500)' : undefined,
          resize: 'vertical',
          minHeight: `${rows * 1.5}rem`
        }}
        {...props}
      />
      {error && <div className="form-error">{error}</div>}
      {helperText && !error && (
        <div style={{ 
          fontSize: 'var(--text-sm)', 
          color: 'var(--gray-500)', 
          marginTop: 'var(--space-1)' 
        }}>
          {helperText}
        </div>
      )}
    </div>
  );
};

// Badge Component
export const Badge = ({ 
  children, 
  variant = 'primary', 
  size = 'medium',
  icon,
  ...props 
}) => {
  const variants = {
    primary: { background: 'var(--primary-100)', color: 'var(--primary-700)' },
    secondary: { background: 'var(--secondary-100)', color: 'var(--secondary-700)' },
    accent: { background: 'var(--accent-100)', color: 'var(--accent-700)' },
    warning: { background: 'var(--warning-100)', color: 'var(--warning-700)' },
    error: { background: 'var(--error-100)', color: 'var(--error-700)' },
    gray: { background: 'var(--gray-100)', color: 'var(--gray-700)' }
  };

  const sizes = {
    small: { padding: 'var(--space-1) var(--space-2)', fontSize: 'var(--text-xs)' },
    medium: { padding: 'var(--space-1) var(--space-3)', fontSize: 'var(--text-sm)' },
    large: { padding: 'var(--space-2) var(--space-4)', fontSize: 'var(--text-base)' }
  };

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 'var(--space-1)',
        borderRadius: 'var(--radius-full)',
        fontWeight: 600,
        ...variants[variant],
        ...sizes[size]
      }}
      {...props}
    >
      {icon && <span>{icon}</span>}
      {children}
    </span>
  );
};

// Avatar Component
export const Avatar = ({ 
  src, 
  alt, 
  size = 'medium', 
  name, 
  online = false,
  ...props 
}) => {
  const sizes = {
    small: '32px',
    medium: '40px',
    large: '56px',
    xl: '80px'
  };

  const fallbackUrl = name 
    ? `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=3b82f6&color=fff&size=${sizes[size].replace('px', '')}`
    : null;

  return (
    <div style={{ position: 'relative', display: 'inline-block' }} {...props}>
      <div
        style={{
          width: sizes[size],
          height: sizes[size],
          borderRadius: '50%',
          background: `url(${src || fallbackUrl}) center/cover`,
          border: '2px solid var(--gray-200)',
          boxShadow: 'var(--shadow-sm)'
        }}
        title={alt || name}
      />
      {online && (
        <span style={{
          position: 'absolute',
          bottom: '2px',
          right: '2px',
          width: '12px',
          height: '12px',
          background: 'var(--accent-500)',
          borderRadius: '50%',
          border: '2px solid white',
          boxShadow: 'var(--shadow-sm)'
        }} />
      )}
    </div>
  );
};

// Toast Component
export const Toast = ({ 
  type = 'info', 
  title, 
  message, 
  onClose, 
  autoClose = true,
  duration = 5000 
}) => {
  const [visible, setVisible] = React.useState(true);

  React.useEffect(() => {
    if (autoClose) {
      const timer = setTimeout(() => {
        setVisible(false);
        onClose && onClose();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [autoClose, duration, onClose]);

  if (!visible) return null;

  const types = {
    success: { 
      background: 'var(--accent-50)', 
      border: 'var(--accent-200)', 
      color: 'var(--accent-800)',
      icon: '✓'
    },
    error: { 
      background: 'var(--error-50)', 
      border: 'var(--error-200)', 
      color: 'var(--error-800)',
      icon: '✕'
    },
    warning: { 
      background: 'var(--warning-50)', 
      border: 'var(--warning-200)', 
      color: 'var(--warning-800)',
      icon: '⚠'
    },
    info: { 
      background: 'var(--primary-50)', 
      border: 'var(--primary-200)', 
      color: 'var(--primary-800)',
      icon: 'ℹ'
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 'var(--space-4)',
        right: 'var(--space-4)',
        zIndex: 'var(--z-toast)',
        background: types[type].background,
        border: `1px solid ${types[type].border}`,
        borderRadius: 'var(--radius-lg)',
        padding: 'var(--space-4)',
        boxShadow: 'var(--shadow-lg)',
        maxWidth: '400px',
        animation: 'slideIn 0.3s ease-out'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-3)' }}>
        <span style={{ 
          fontSize: 'var(--text-lg)', 
          color: types[type].color,
          flexShrink: 0
        }}>
          {types[type].icon}
        </span>
        <div style={{ flex: 1 }}>
          {title && (
            <div style={{ 
              fontWeight: 600, 
              color: types[type].color,
              marginBottom: 'var(--space-1)'
            }}>
              {title}
            </div>
          )}
          <div style={{ 
            fontSize: 'var(--text-sm)', 
            color: types[type].color,
            opacity: 0.8
          }}>
            {message}
          </div>
        </div>
        {onClose && (
          <button
            onClick={() => {
              setVisible(false);
              onClose();
            }}
            style={{
              background: 'none',
              border: 'none',
              color: types[type].color,
              cursor: 'pointer',
              padding: 'var(--space-1)',
              borderRadius: 'var(--radius-sm)',
              opacity: 0.7,
              transition: 'var(--transition-fast)'
            }}
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
};

// Modal Component
export const Modal = ({ 
  isOpen, 
  onClose, 
  title, 
  children, 
  size = 'medium',
  ...props 
}) => {
  const sizes = {
    small: { maxWidth: '400px' },
    medium: { maxWidth: '600px' },
    large: { maxWidth: '800px' },
    xl: { maxWidth: '1200px' }
  };

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 'var(--z-modal)',
        padding: 'var(--space-4)'
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: 'white',
          borderRadius: 'var(--radius-xl)',
          boxShadow: 'var(--shadow-2xl)',
          width: '100%',
          ...sizes[size],
          maxHeight: '90vh',
          overflow: 'auto'
        }}
        onClick={e => e.stopPropagation()}
        {...props}
      >
        {title && (
          <div style={{
            padding: 'var(--space-6) var(--space-6) var(--space-4)',
            borderBottom: '1px solid var(--gray-200)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <h2 style={{
              margin: 0,
              fontSize: 'var(--text-xl)',
              fontWeight: 700,
              color: 'var(--gray-800)'
            }}>
              {title}
            </h2>
            <button
              onClick={onClose}
              style={{
                background: 'none',
                border: 'none',
                fontSize: 'var(--text-xl)',
                color: 'var(--gray-400)',
                cursor: 'pointer',
                padding: 'var(--space-2)',
                borderRadius: 'var(--radius-md)',
                transition: 'var(--transition-fast)'
              }}
            >
              ✕
            </button>
          </div>
        )}
        <div style={{ padding: 'var(--space-6)' }}>
          {children}
        </div>
      </div>
    </div>
  );
};