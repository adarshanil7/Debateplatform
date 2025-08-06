import React from 'react';

const LoadingSpinner = ({ 
  size = 'medium', 
  color = 'primary', 
  text = 'Loading...', 
  inline = false 
}) => {
  const getSizeValue = (size) => {
    const sizes = {
      small: '20px',
      medium: '32px',
      large: '48px',
      xl: '64px'
    };
    return sizes[size] || sizes.medium;
  };

  const getColorValue = (color) => {
    const colors = {
      primary: 'var(--primary-500)',
      secondary: 'var(--secondary-500)',
      accent: 'var(--accent-500)',
      warning: 'var(--warning-500)',
      error: 'var(--error-500)',
      gray: 'var(--gray-500)'
    };
    return colors[color] || colors.primary;
  };

  if (inline) {
    return (
      <div style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 'var(--space-2)'
      }}>
        <div style={{
          width: getSizeValue(size),
          height: getSizeValue(size),
          border: '3px solid',
          borderColor: `${getColorValue(color)}20`,
          borderTopColor: getColorValue(color),
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }} />
        {text && (
          <span style={{
            fontSize: 'var(--text-sm)',
            color: 'var(--gray-600)',
            fontWeight: 500
          }}>
            {text}
          </span>
        )}
      </div>
    );
  }

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 'var(--space-4)',
      padding: 'var(--space-8)',
      minHeight: '200px'
    }}>
      <div style={{
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        {/* Outer ring */}
        <div style={{
          width: getSizeValue(size),
          height: getSizeValue(size),
          border: '3px solid',
          borderColor: `${getColorValue(color)}15`,
          borderTopColor: getColorValue(color),
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }} />
        
        {/* Inner ring */}
        <div style={{
          position: 'absolute',
          width: `calc(${getSizeValue(size)} - 12px)`,
          height: `calc(${getSizeValue(size)} - 12px)`,
          border: '2px solid',
          borderColor: 'transparent',
          borderBottomColor: getColorValue(color),
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite reverse'
        }} />
      </div>
      
      {text && (
        <div style={{
          textAlign: 'center'
        }}>
          <p style={{
            fontSize: 'var(--text-base)',
            color: 'var(--gray-700)',
            fontWeight: 500,
            margin: '0 0 var(--space-1) 0'
          }}>
            {text}
          </p>
          <div style={{
            display: 'flex',
            gap: 'var(--space-1)',
            justifyContent: 'center',
            alignItems: 'center'
          }}>
            {[0, 1, 2].map(i => (
              <div
                key={i}
                style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  background: getColorValue(color),
                  animation: `pulse 1.5s ease-in-out ${i * 0.2}s infinite`
                }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '1rem',
    padding: '2rem'
  },
  spinner: {
    border: '3px solid',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
    display: 'inline-block'
  },
  text: {
    fontSize: '0.875rem',
    color: '#64748B',
    fontWeight: '500',
    margin: '0'
  }
};

// Add CSS animation
const style = document.createElement('style');
style.textContent = `
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;
document.head.appendChild(style);

export default LoadingSpinner;
