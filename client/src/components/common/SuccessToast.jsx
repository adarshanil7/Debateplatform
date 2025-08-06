import React from 'react';

const SuccessToast = ({ message, show }) => {
  if (!show) return null;
  return (
    <div style={{
      position: 'fixed',
      top: 32,
      right: 32,
      zIndex: 9999,
      background: 'linear-gradient(90deg, #10B981, #3B82F6)',
      color: 'white',
      padding: '18px 32px',
      borderRadius: '12px',
      boxShadow: '0 4px 16px rgba(16,185,129,0.18)',
      fontWeight: 700,
      fontSize: 18,
      letterSpacing: 1,
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      animation: 'fadeIn 0.3s',
    }}>
      <span role="img" aria-label="success">✅</span>
      {message}
    </div>
  );
};

export default SuccessToast; 