import React, { useState, useEffect } from 'react';
import { X, AlertCircle, CheckCircle, Info, AlertTriangle } from 'lucide-react';

const ErrorToast = ({ 
  message, 
  type = 'error', 
  duration = 5000, 
  onClose, 
  show = true 
}) => {
  const [isVisible, setIsVisible] = useState(show);

  useEffect(() => {
    setIsVisible(show);
    if (show && duration > 0) {
      const timer = setTimeout(() => {
        setIsVisible(false);
        onClose?.();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [show, duration, onClose]);

  const getIcon = () => {
    switch (type) {
      case 'success':
        return <CheckCircle size={20} />;
      case 'warning':
        return <AlertTriangle size={20} />;
      case 'info':
        return <Info size={20} />;
      default:
        return <AlertCircle size={20} />;
    }
  };

  const getStyles = () => {
    const baseStyles = {
      container: {
        position: 'fixed',
        top: '20px',
        right: '20px',
        zIndex: 1000,
        transform: isVisible ? 'translateX(0)' : 'translateX(100%)',
        transition: 'transform 0.3s ease-in-out',
        maxWidth: '400px',
        minWidth: '300px'
      },
      toast: {
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        padding: '1rem 1.25rem',
        borderRadius: '12px',
        boxShadow: '0 10px 25px rgba(0, 0, 0, 0.15)',
        border: '1px solid',
        fontFamily: 'Poppins, sans-serif'
      },
      icon: {
        flexShrink: 0
      },
      content: {
        flex: '1',
        minWidth: 0
      },
      message: {
        fontSize: '0.875rem',
        fontWeight: '500',
        margin: '0',
        lineHeight: '1.4'
      },
      closeButton: {
        background: 'none',
        border: 'none',
        color: 'inherit',
        cursor: 'pointer',
        padding: '0.25rem',
        borderRadius: '4px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'all 0.2s ease'
      }
    };

    const typeStyles = {
      error: {
        backgroundColor: '#FEF2F2',
        borderColor: '#FECACA',
        color: '#DC2626',
        iconColor: '#DC2626'
      },
      success: {
        backgroundColor: '#F0FDF4',
        borderColor: '#BBF7D0',
        color: '#16A34A',
        iconColor: '#16A34A'
      },
      warning: {
        backgroundColor: '#FFFBEB',
        borderColor: '#FED7AA',
        color: '#D97706',
        iconColor: '#D97706'
      },
      info: {
        backgroundColor: '#EFF6FF',
        borderColor: '#BFDBFE',
        color: '#2563EB',
        iconColor: '#2563EB'
      }
    };

    return {
      ...baseStyles,
      toast: {
        ...baseStyles.toast,
        ...typeStyles[type]
      },
      icon: {
        ...baseStyles.icon,
        color: typeStyles[type].iconColor
      }
    };
  };

  const styles = getStyles();

  if (!isVisible) return null;

  return (
    <div style={styles.container}>
      <div style={styles.toast}>
        <div style={styles.icon}>
          {getIcon()}
        </div>
        <div style={styles.content}>
          <p style={styles.message}>{message}</p>
        </div>
        <button
          onClick={() => {
            setIsVisible(false);
            onClose?.();
          }}
          style={styles.closeButton}
          onMouseEnter={(e) => {
            e.target.style.backgroundColor = 'rgba(0, 0, 0, 0.1)';
          }}
          onMouseLeave={(e) => {
            e.target.style.backgroundColor = 'transparent';
          }}
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
};

export default ErrorToast;
