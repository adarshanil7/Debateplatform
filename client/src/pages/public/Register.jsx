import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Loader, User, Mail, Lock, Eye, EyeOff, UserCheck, Shield, GraduationCap, FileText, Award } from 'lucide-react';
import Swal from 'sweetalert2';
import { useAuth } from '../../context/AuthContext';
import '../../styles/components.css';

const Register = () => {
  const navigate = useNavigate();
  const { login, isAuthenticated, getUserRole } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'learner',
    // Teacher qualification fields
    education: '',
    experience: '',
    specialization: '',
    certifications: '',
    teachingPhilosophy: ''
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    if (isAuthenticated()) {
      // Always redirect to home page if already authenticated
      navigate('/');
    }
  }, [isAuthenticated, getUserRole, navigate]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (type === 'checkbox') {
      setAcceptedTerms(checked);
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
      if (errors[name]) {
        setErrors(prev => ({ ...prev, [name]: '' }));
      }
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name) {
      newErrors.name = 'Name is required';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters long';
    }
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
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters long';
    }
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    if (!formData.role) {
      newErrors.role = 'Please select a role';
    }
    
    // Teacher qualification validation
    if (formData.role === 'teacher') {
      if (!formData.education) {
        newErrors.education = 'Education background is required for teachers';
      }
      if (!formData.experience) {
        newErrors.experience = 'Teaching experience is required';
      }
      if (!formData.specialization) {
        newErrors.specialization = 'Area of specialization is required';
      }
      if (!formData.teachingPhilosophy) {
        newErrors.teachingPhilosophy = 'Teaching philosophy is required';
      }
    }
    
    if (!acceptedTerms) {
      newErrors.terms = 'You must accept the terms and conditions';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsLoading(true);
    try {
      const response = await fetch('http://localhost:3001/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          role: formData.role,
          // Include teacher qualifications if role is teacher
          ...(formData.role === 'teacher' && {
            qualifications: {
              education: formData.education,
              experience: formData.experience,
              specialization: formData.specialization,
              certifications: formData.certifications,
              teachingPhilosophy: formData.teachingPhilosophy
            }
          })
        }),
      });
      const data = await response.json();
      if (data.success) {
        if (formData.role === 'teacher') {
          // Teacher registration - pending approval
          await Swal.fire({
            icon: 'info',
            title: 'Registration Submitted!',
            html: `
              <div style="text-align: left; margin: 20px 0;">
                <p><strong>Thank you for applying to become a teacher on Debate Platform!</strong></p>
                <p>Your application has been submitted and is now under review by our admin team.</p>
                <p><strong>What happens next:</strong></p>
                <ul style="text-align: left; margin: 10px 0;">
                  <li>Our team will review your qualifications</li>
                  <li>You'll receive an email notification once approved</li>
                  <li>After approval, you can access the teacher dashboard</li>
                </ul>
                <p>This process typically takes 1-2 business days.</p>
              </div>
            `,
            confirmButtonText: 'Got it!',
            background: '#f8fafc',
            color: '#1e293b'
          });
          navigate('/login');
        } else {
          // Regular user registration - immediate access
          login(data.data.user, data.data.token);
          await Swal.fire({
            icon: 'success',
            title: 'Welcome to Debate Platform!',
            text: data.message,
            timer: 3000,
            showConfirmButton: false,
            background: '#f8fafc',
            color: '#1e293b'
          });
          setTimeout(() => {
            navigate('/');
          }, 100);
        }
      } else {
        await Swal.fire({
          icon: 'error',
          title: 'Registration Failed',
          text: data.error || 'An error occurred during registration',
          background: '#fef2f2',
          color: '#dc2626'
        });
      }
    } catch (error) {
      console.error('Registration error:', error);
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

  const handleGoogleSignup = async () => {
    if (!acceptedTerms) {
      await Swal.fire({
        icon: 'warning',
        title: 'Terms Required',
        text: 'Please accept the terms and conditions to continue',
        background: '#f8fafc',
        color: '#1e293b'
      });
      return;
    }

    console.log('🚀 Starting Google OAuth registration...');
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
              console.log('Google OAuth successful, calling login function');
              login(data.data.user, data.data.token);

              if (data.isNewUser) {
                // New account created
                await Swal.fire({
                  icon: 'success',
                  title: 'Welcome to Debate Platform!',
                  text: 'Account created successfully with Google',
                  timer: 3000,
                  showConfirmButton: false,
                  background: '#f8fafc',
                  color: '#1e293b'
                });
              } else {
                // Existing user logged in
                await Swal.fire({
                  icon: 'info',
                  title: 'Welcome Back!',
                  text: 'You already have an account. You have been logged in.',
                  timer: 3000,
                  showConfirmButton: false,
                  background: '#f0f9ff',
                  color: '#1e293b'
                });
              }

              // Always redirect to home page after successful Google signup/login
              console.log('Navigating to home page');
              setTimeout(() => {
                navigate('/');
              }, 100);
            } else {
              await Swal.fire({
                icon: 'error',
                title: 'Registration Failed',
                text: data.error || 'Failed to create account with Google',
                background: '#fef2f2',
                color: '#dc2626'
              });
            }
          } catch (error) {
            console.error('Google signup error:', error);
            await Swal.fire({
              icon: 'error',
              title: 'Connection Error',
              text: 'Unable to connect to the server. Please try again.',
              background: '#fef2f2',
              color: '#dc2626'
            });
          } finally {
            setIsGoogleLoading(false);
            popup?.close();
            window.removeEventListener('message', handleMessage);
          }
        } else if (event.data.type === 'GOOGLE_OAUTH_ERROR') {
          console.error('❌ Google OAuth error:', event.data.error);
          console.error('❌ Full error data:', event.data);
          await Swal.fire({
            icon: 'error',
            title: 'Google Sign-Up Failed',
            text: event.data.error || 'Failed to sign up with Google',
            background: '#fef2f2',
            color: '#dc2626'
          });
          setIsGoogleLoading(false);
          popup?.close();
          window.removeEventListener('message', handleMessage);
        } else {
          console.log('❓ Unknown message type:', event.data.type);
          console.log('❓ Full message data:', event.data);
        }
      };

      window.addEventListener('message', handleMessage);

      // Check if popup was blocked
      if (!popup || popup.closed || typeof popup.closed === 'undefined') {
        console.log('🚫 Popup was blocked or failed to open');
        await Swal.fire({
          icon: 'error',
          title: 'Popup Blocked',
          text: 'Please allow popups for this site to use Google Sign-Up',
          background: '#f8fafc',
          color: '#1e293b'
        });
        setIsGoogleLoading(false);
      } else {
        console.log('✅ Popup opened successfully, waiting for response...');
      }
    } catch (error) {
      console.error('Google signup error:', error);
      await Swal.fire({
        icon: 'error',
        title: 'Sign-Up Failed',
        text: 'Failed to initiate Google sign-up',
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
              <UserCheck size={32} color="white" />
            </div>
          </div>
          <h1 className="auth-title">Create Account</h1>
          <p className="auth-subtitle">Join our community and start your learning journey</p>
        </div>

        <form onSubmit={handleSubmit} autoComplete="on">
          <div className="form-group">
            <label className="form-label" htmlFor="register-name">
              <User size={16} style={{ display: 'inline', marginRight: '8px' }} />
              Full Name
            </label>
            <input
              id="register-name"
              type="text"
              name="name"
              placeholder="Enter your full name"
              value={formData.name}
              onChange={handleInputChange}
              className={`form-input ${errors.name ? 'error' : ''}`}
              autoFocus
              aria-invalid={!!errors.name}
              aria-describedby="register-name-error"
              disabled={isLoading || isGoogleLoading}
            />
            {errors.name && (
              <div id="register-name-error" className="form-error">
                <User size={14} />
                {errors.name}
              </div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="register-email">
              <Mail size={16} style={{ display: 'inline', marginRight: '8px' }} />
              Email Address
            </label>
            <input
              id="register-email"
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleInputChange}
              className={`form-input ${errors.email ? 'error' : ''}`}
              aria-invalid={!!errors.email}
              aria-describedby="register-email-error"
              disabled={isLoading || isGoogleLoading}
            />
            {errors.email && (
              <div id="register-email-error" className="form-error">
                <Mail size={14} />
                {errors.email}
              </div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="register-password">
              <Lock size={16} style={{ display: 'inline', marginRight: '8px' }} />
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <input
                id="register-password"
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Create a strong password"
                value={formData.password}
                onChange={handleInputChange}
                className={`form-input ${errors.password ? 'error' : ''}`}
                aria-invalid={!!errors.password}
                aria-describedby="register-password-error"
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
              <div id="register-password-error" className="form-error">
                <Lock size={14} />
                {errors.password}
              </div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="register-confirm-password">
              <Lock size={16} style={{ display: 'inline', marginRight: '8px' }} />
              Confirm Password
            </label>
            <div style={{ position: 'relative' }}>
              <input
                id="register-confirm-password"
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                placeholder="Confirm your password"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                className={`form-input ${errors.confirmPassword ? 'error' : ''}`}
                aria-invalid={!!errors.confirmPassword}
                aria-describedby="register-confirm-password-error"
                disabled={isLoading || isGoogleLoading}
                style={{ paddingRight: '50px' }}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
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
                {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            {errors.confirmPassword && (
              <div id="register-confirm-password-error" className="form-error">
                <Lock size={14} />
                {errors.confirmPassword}
              </div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="register-role">
              <UserCheck size={16} style={{ display: 'inline', marginRight: '8px' }} />
              Account Type
            </label>
            <select
              id="register-role"
              name="role"
              value={formData.role}
              onChange={handleInputChange}
              className={`form-select ${errors.role ? 'error' : ''}`}
              aria-invalid={!!errors.role}
              aria-describedby="register-role-error"
              disabled={isLoading || isGoogleLoading}
            >
              <option value="learner">🎓 Learner - Join debates and improve skills</option>
              <option value="teacher">👨‍🏫 Teacher - Apply to create and manage sessions (requires approval)</option>
            </select>
            {errors.role && (
              <div id="register-role-error" className="form-error">
                <UserCheck size={14} />
                {errors.role}
              </div>
            )}
          </div>

          {/* Teacher Qualification Fields */}
          {formData.role === 'teacher' && (
            <div className="teacher-qualifications" style={{ 
              background: 'rgba(59, 130, 246, 0.05)', 
              padding: '24px', 
              borderRadius: '12px', 
              border: '1px solid rgba(59, 130, 246, 0.2)',
              marginBottom: '24px'
            }}>
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '8px', 
                marginBottom: '20px',
                color: '#3B82F6',
                fontWeight: '600'
              }}>
                <GraduationCap size={20} />
                <span>Teacher Qualifications</span>
              </div>
              
              <div className="form-group">
                <label className="form-label" htmlFor="register-education">
                  <Award size={16} style={{ display: 'inline', marginRight: '8px' }} />
                  Education Background *
                </label>
                <input
                  id="register-education"
                  type="text"
                  name="education"
                  placeholder="e.g., Master's in English Literature, PhD in Communication"
                  value={formData.education}
                  onChange={handleInputChange}
                  className={`form-input ${errors.education ? 'error' : ''}`}
                  aria-invalid={!!errors.education}
                  aria-describedby="register-education-error"
                  disabled={isLoading || isGoogleLoading}
                />
                {errors.education && (
                  <div id="register-education-error" className="form-error">
                    <Award size={14} />
                    {errors.education}
                  </div>
                )}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="register-experience">
                  <User size={16} style={{ display: 'inline', marginRight: '8px' }} />
                  Teaching Experience *
                </label>
                <input
                  id="register-experience"
                  type="text"
                  name="experience"
                  placeholder="e.g., 5 years teaching English, 3 years debate coaching"
                  value={formData.experience}
                  onChange={handleInputChange}
                  className={`form-input ${errors.experience ? 'error' : ''}`}
                  aria-invalid={!!errors.experience}
                  aria-describedby="register-experience-error"
                  disabled={isLoading || isGoogleLoading}
                />
                {errors.experience && (
                  <div id="register-experience-error" className="form-error">
                    <User size={14} />
                    {errors.experience}
                  </div>
                )}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="register-specialization">
                  <FileText size={16} style={{ display: 'inline', marginRight: '8px' }} />
                  Area of Specialization *
                </label>
                <select
                  id="register-specialization"
                  name="specialization"
                  value={formData.specialization}
                  onChange={handleInputChange}
                  className={`form-select ${errors.specialization ? 'error' : ''}`}
                  aria-invalid={!!errors.specialization}
                  aria-describedby="register-specialization-error"
                  disabled={isLoading || isGoogleLoading}
                >
                  <option value="">Select your specialization</option>
                  <option value="english">English Language & Literature</option>
                  <option value="debate">Debate & Public Speaking</option>
                  <option value="communication">Communication Studies</option>
                  <option value="ielts">IELTS/TOEFL Preparation</option>
                  <option value="business">Business English</option>
                  <option value="academic">Academic Writing</option>
                  <option value="other">Other</option>
                </select>
                {errors.specialization && (
                  <div id="register-specialization-error" className="form-error">
                    <FileText size={14} />
                    {errors.specialization}
                  </div>
                )}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="register-certifications">
                  <Shield size={16} style={{ display: 'inline', marginRight: '8px' }} />
                  Certifications (Optional)
                </label>
                <input
                  id="register-certifications"
                  type="text"
                  name="certifications"
                  placeholder="e.g., TESOL, CELTA, Cambridge Certified"
                  value={formData.certifications}
                  onChange={handleInputChange}
                  className="form-input"
                  disabled={isLoading || isGoogleLoading}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="register-philosophy">
                  <FileText size={16} style={{ display: 'inline', marginRight: '8px' }} />
                  Teaching Philosophy *
                </label>
                <textarea
                  id="register-philosophy"
                  name="teachingPhilosophy"
                  placeholder="Briefly describe your teaching approach and philosophy (min 50 characters)"
                  value={formData.teachingPhilosophy}
                  onChange={handleInputChange}
                  className={`form-textarea ${errors.teachingPhilosophy ? 'error' : ''}`}
                  aria-invalid={!!errors.teachingPhilosophy}
                  aria-describedby="register-philosophy-error"
                  disabled={isLoading || isGoogleLoading}
                  rows="4"
                  style={{
                    minHeight: '100px',
                    resize: 'vertical',
                    fontFamily: 'inherit'
                  }}
                />
                {errors.teachingPhilosophy && (
                  <div id="register-philosophy-error" className="form-error">
                    <FileText size={14} />
                    {errors.teachingPhilosophy}
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="form-checkbox">
            <input
              type="checkbox"
              id="register-terms"
              checked={acceptedTerms}
              onChange={handleInputChange}
              name="terms"
              disabled={isLoading || isGoogleLoading}
            />
            <label htmlFor="register-terms">
              I agree to the <a href="/terms" target="_blank" rel="noopener noreferrer">Terms of Service</a> and <a href="/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</a>
            </label>
            {errors.terms && (
              <div className="form-error">
                <Shield size={14} />
                {errors.terms}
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
                Creating Account...
              </>
            ) : (
              <>
                <UserCheck size={18} />
                Create Account
              </>
            )}
          </button>

          <div className="social-divider">Or continue with</div>

          <button
            type="button"
            className="btn btn-google btn-full"
            onClick={handleGoogleSignup}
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
            Already have an account?
            <Link to="/login">Sign In</Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Register;
