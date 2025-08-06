// client/src/pages/public/Login.jsx
import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, Loader, Eye, EyeOff, Shield } from 'lucide-react';
import Swal from 'sweetalert2';
import { useAuth } from '../../context/AuthContext';
import '../../styles/components.css';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isAuthenticated, getUserRole } = useAuth();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (isAuthenticated()) {
      // Always redirect to home page if already authenticated
      navigate('/');
    }
  }, [isAuthenticated, getUserRole, navigate, location]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        newErrors.email = 'Please enter a valid email address';
      }
    }
    if (!formData.password) {
      newErrors.password = 'Password is required';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsLoading(true);
    try {
      const response = await fetch('http://localhost:3001/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await response.json();
      if (data.success) {
        login(data.data.user, data.data.token);
        await Swal.fire({
          icon: 'success',
          title: 'Welcome back!',
          text: data.message,
          timer: 2000,
          showConfirmButton: false,
          background: '#f8fafc',
          color: '#1e293b'
        });
        // Always redirect to home page after successful login
        setTimeout(() => {
          navigate('/');
        }, 100);
      } else {
        await Swal.fire({
          icon: 'error',
          title: 'Login Failed',
          text: data.error || 'An error occurred during login',
          background: '#fef2f2',
          color: '#dc2626'
        });
      }
    } catch (error) {
      console.error('Login error:', error);
      await Swal.fire({
        icon: 'error',
        title: 'Connection Error',
        text: 'Unable to connect to the server. Please try again.',
        background: '#fef2f2',
        color: '#dc2626'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    console.log('🚀 Starting Google OAuth login...');
    setIsGoogleLoading(true);
    try {
      // Google OAuth configuration
      const clientId = '1011896847257-q7uen8jpijrnmf4prp2281uihhifvarf.apps.googleusercontent.com';
      const redirectUri = 'http://localhost:3001/auth/google/callback';
      const scope = 'email profile';

      const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?` +
        `client_id=${clientId}&` +
        `redirect_uri=${encodeURIComponent(redirectUri)}&` +
        `scope=${encodeURIComponent(scope)}&` +
        `response_type=code&` +
        `access_type=offline`;

      console.log('🔗 Opening Google OAuth URL:', authUrl);

      // Open Google OAuth popup
      const popup = window.open(
        authUrl,
        'google-oauth',
        'width=500,height=600,scrollbars=yes,resizable=yes'
      );

      console.log('📱 Popup window opened:', popup);

      // Listen for messages from the popup
      const handleMessage = async (event) => {
        console.log('📨 Received message from popup:', event.data);
        console.log('🌐 Event origin:', event.origin);

        // Accept messages from both frontend (3000) and backend (3001) origins
        const allowedOrigins = ['http://localhost:3000', 'http://localhost:3001'];
        if (!allowedOrigins.includes(event.origin)) {
          console.log('❌ Origin not allowed, ignoring message. Allowed:', allowedOrigins);
          return;
        }
        console.log('✅ Origin accepted:', event.origin);

        if (event.data.type === 'GOOGLE_OAUTH_SUCCESS') {
          const { code } = event.data;
          console.log('✅ Google OAuth success, code:', code);
          
          try {
            // Send the authorization code to our server
            const response = await fetch('http://localhost:3001/api/auth/google', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ code })
            });
            
            const data = await response.json();
            console.log('Server response:', data);

            if (data.success) {
              console.log('Login successful, calling login function');
              login(data.data.user, data.data.token);
              await Swal.fire({
                icon: 'success',
                title: 'Welcome!',
                text: 'Successfully logged in with Google',
                timer: 2000,
                showConfirmButton: false,
                background: '#f8fafc',
                color: '#1e293b'
              });
              
              // Always redirect to home page after successful Google login
              console.log('Navigating to home page');
              setTimeout(() => {
                navigate('/');
              }, 100);
            } else {
              throw new Error(data.error || 'Google login failed');
            }
          } catch (error) {
            console.error('Google login error:', error);
            await Swal.fire({
              icon: 'error',
              title: 'Login Failed',
              text: error.message || 'Failed to login with Google',
              background: '#f8fafc',
              color: '#1e293b'
            });
          }
        } else if (event.data.type === 'GOOGLE_OAUTH_ERROR') {
          console.error('❌ Google OAuth error:', event.data.error);
          console.error('❌ Full error data:', event.data);
          await Swal.fire({
            icon: 'error',
            title: 'Login Failed',
            text: event.data.error || 'Failed to authenticate with Google',
            background: '#f8fafc',
            color: '#1e293b'
          });
        } else {
          console.log('❓ Unknown message type:', event.data.type);
          console.log('❓ Full message data:', event.data);
        }
        
        window.removeEventListener('message', handleMessage);
        setIsGoogleLoading(false);
      };
      
      window.addEventListener('message', handleMessage);
      
      // Check if popup was blocked
      if (!popup || popup.closed || typeof popup.closed === 'undefined') {
        console.log('🚫 Popup was blocked or failed to open');
        await Swal.fire({
          icon: 'error',
          title: 'Popup Blocked',
          text: 'Please allow popups for this site to use Google Sign-In',
          background: '#f8fafc',
          color: '#1e293b'
        });
        setIsGoogleLoading(false);
      } else {
        console.log('✅ Popup opened successfully, waiting for response...');
      }
    } catch (error) {
      console.error('Google login error:', error);
      await Swal.fire({
        icon: 'error',
        title: 'Login Failed',
        text: 'Failed to initiate Google login',
        background: '#f8fafc',
        color: '#1e293b'
      });
      setIsGoogleLoading(false);
    }
  };

  return (
    <div className="auth-layout">
      <div className="auth-card fade-in">
        <div className="auth-header">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
            <div style={{ 
              width: '64px', 
              height: '64px', 
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              borderRadius: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 32px rgba(102, 126, 234, 0.3)'
            }}>
              <Shield size={32} color="white" />
            </div>
          </div>
          <h1 className="auth-title">Welcome Back!</h1>
          <p className="auth-subtitle">Sign in to continue your learning journey</p>
        </div>

        <form onSubmit={handleSubmit} autoComplete="on">
          <div className="form-group">
            <label className="form-label" htmlFor="login-email">
              <Mail size={16} style={{ display: 'inline', marginRight: '8px' }} />
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleInputChange}
              className={`form-input ${errors.email ? 'error' : ''}`}
              autoFocus
              aria-invalid={!!errors.email}
              aria-describedby="login-email-error"
              disabled={isLoading || isGoogleLoading}
            />
            {errors.email && (
              <div id="login-email-error" className="form-error">
                <Mail size={14} />
                {errors.email}
              </div>
            )}
          </div>

          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <label className="form-label" htmlFor="login-password">
                <Lock size={16} style={{ display: 'inline', marginRight: '8px' }} />
                Password
              </label>
              <Link 
                to="/forgot-password" 
                style={{ 
                  color: '#667eea', 
                  textDecoration: 'none', 
                  fontSize: '14px', 
                  fontWeight: '600' 
                }}
              >
                Forgot password?
              </Link>
            </div>
            <div style={{ position: 'relative' }}>
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleInputChange}
                className={`form-input ${errors.password ? 'error' : ''}`}
                aria-invalid={!!errors.password}
                aria-describedby="login-password-error"
                disabled={isLoading || isGoogleLoading}
                style={{ paddingRight: '50px' }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '16px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: '#64748b',
                  cursor: 'pointer',
                  padding: '4px'
                }}
                disabled={isLoading || isGoogleLoading}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            {errors.password && (
              <div id="login-password-error" className="form-error">
                <Lock size={14} />
                {errors.password}
              </div>
            )}
          </div>

          <button 
            type="submit" 
            className="btn btn-primary btn-full"
            disabled={isLoading || isGoogleLoading}
          >
            {isLoading ? (
              <>
                <div className="loading-spinner"></div>
                Signing In...
              </>
            ) : (
              <>
                <Shield size={18} />
                Sign In
              </>
            )}
          </button>

          <div className="social-divider">Or continue with</div>

          <button
            type="button"
            className="btn btn-google btn-full"
            onClick={handleGoogleLogin}
            disabled={isLoading || isGoogleLoading}
          >
            {isGoogleLoading ? (
              <>
                <div className="loading-spinner"></div>
                Connecting...
              </>
            ) : (
              <>
                <svg width="20" height="20" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                Continue with Google
              </>
            )}
          </button>

          <div className="auth-footer">
            Don't have an account?
            <Link to="/register">Create Account</Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;
