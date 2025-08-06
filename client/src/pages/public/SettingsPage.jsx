import React, { useState } from 'react';

const getUser = () => {
  try {
    return JSON.parse(localStorage.getItem('userData')) || {};
  } catch {
    return {};
  }
};

const SettingsPage = () => {
  const user = getUser();
  const [email, setEmail] = useState(user.email || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [notifications, setNotifications] = useState(true);
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
  const [message, setMessage] = useState('');

  const handleSave = (e) => {
    e.preventDefault();
    if (password && password !== confirmPassword) {
      setMessage('Passwords do not match.');
      return;
    }
    // Update user in localStorage
    const updatedUser = { ...user, email };
    localStorage.setItem('userData', JSON.stringify(updatedUser));
    if (password) {
      // For demo: just show a message
      setMessage('Password updated (demo only).');
    } else {
      setMessage('Settings saved!');
    }
    setPassword('');
    setConfirmPassword('');
  };

  const handleThemeToggle = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    document.body.className = newTheme === 'dark' ? 'dark-theme' : '';
  };

  const handleDeleteAccount = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userData');
    setMessage('Account deleted. Logging out...');
    setTimeout(() => window.location.href = '/', 1200);
  };

  return (
    <div style={{ padding: '2rem', background: 'linear-gradient(135deg, #f8fafc 60%, #e9d8fd 100%)', minHeight: '80vh', borderRadius: 16, boxShadow: '0 4px 24px rgba(102,126,234,0.10)', maxWidth: 700, margin: '32px auto' }}>
      <h1 style={{ fontSize: 32, color: '#667eea', marginBottom: 24 }}>Account Settings</h1>
      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        <div>
          <label style={{ fontWeight: 600 }}>Email</label>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} style={inputStyle} required />
        </div>
        <div>
          <label style={{ fontWeight: 600 }}>New Password</label>
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} style={inputStyle} placeholder="Leave blank to keep current" />
        </div>
        <div>
          <label style={{ fontWeight: 600 }}>Confirm Password</label>
          <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} style={inputStyle} placeholder="Repeat new password" />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <input type="checkbox" checked={notifications} onChange={() => setNotifications(n => !n)} />
          <span>Enable notifications</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button type="button" onClick={handleThemeToggle} style={themeButtonStyle}>
            {theme === 'light' ? '🌞 Light Mode' : '🌙 Dark Mode'}
          </button>
        </div>
        <button type="submit" style={saveButtonStyle}>Save Settings</button>
      </form>
      <button onClick={handleDeleteAccount} style={deleteButtonStyle}>Delete Account</button>
      {message && <div style={{ marginTop: 18, color: '#10B981', fontWeight: 600 }}>{message}</div>}
    </div>
  );
};

const inputStyle = {
  width: '100%',
  padding: '10px',
  borderRadius: 8,
  border: '1px solid #e2e8f0',
  fontSize: 16,
  marginTop: 6
};

const saveButtonStyle = {
  background: 'linear-gradient(90deg, #667eea 60%, #10B981 100%)',
  color: 'white',
  border: 'none',
  borderRadius: 8,
  padding: '12px 0',
  fontWeight: 700,
  fontSize: 18,
  marginTop: 12,
  cursor: 'pointer',
  boxShadow: '0 2px 8px rgba(16,185,129,0.10)'
};

const deleteButtonStyle = {
  background: 'linear-gradient(90deg, #ef4444 60%, #f59e0b 100%)',
  color: 'white',
  border: 'none',
  borderRadius: 8,
  padding: '12px 0',
  fontWeight: 700,
  fontSize: 16,
  marginTop: 32,
  width: '100%',
  cursor: 'pointer',
  boxShadow: '0 2px 8px rgba(239,68,68,0.10)'
};

const themeButtonStyle = {
  background: '#e0e7ff',
  color: '#3730a3',
  border: 'none',
  borderRadius: 8,
  padding: '8px 18px',
  fontWeight: 600,
  fontSize: 16,
  cursor: 'pointer',
  boxShadow: '0 2px 8px rgba(102,126,234,0.10)'
};

export default SettingsPage; 