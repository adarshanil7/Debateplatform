// Authentication Service for Debate Platform
import apiService from './api.js';

class AuthService {
  constructor() {
    this.tokenKey = 'authToken';
    this.refreshTokenKey = 'refreshToken';
    this.userKey = 'userData';
    this.tokenExpiryKey = 'tokenExpiry';
  }

  // Token Management
  setToken(token, expiresIn = 3600) {
    const expiryTime = Date.now() + (expiresIn * 1000);
    localStorage.setItem(this.tokenKey, token);
    localStorage.setItem(this.tokenExpiryKey, expiryTime.toString());
  }

  getToken() {
    const token = localStorage.getItem(this.tokenKey);
    const expiry = localStorage.getItem(this.tokenExpiryKey);
    
    if (!token || !expiry) return null;
    
    // Check if token is expired
    if (Date.now() > parseInt(expiry)) {
      this.clearTokens();
      return null;
    }
    
    return token;
  }

  setRefreshToken(token) {
    localStorage.setItem(this.refreshTokenKey, token);
  }

  getRefreshToken() {
    return localStorage.getItem(this.refreshTokenKey);
  }

  clearTokens() {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.refreshTokenKey);
    localStorage.removeItem(this.tokenExpiryKey);
  }

  // User Data Management
  setUser(userData) {
    localStorage.setItem(this.userKey, JSON.stringify(userData));
  }

  getUser() {
    const userData = localStorage.getItem(this.userKey);
    return userData ? JSON.parse(userData) : null;
  }

  clearUser() {
    localStorage.removeItem(this.userKey);
  }

  // Authentication Status
  isAuthenticated() {
    return !!this.getToken();
  }

  isTokenExpired() {
    const expiry = localStorage.getItem(this.tokenExpiryKey);
    if (!expiry) return true;
    return Date.now() > parseInt(expiry);
  }

  // Login
  async login(credentials) {
    try {
      const response = await apiService.login(credentials);
      
      if (response.success) {
        const { token, refreshToken, user, expiresIn } = response.data;
        
        this.setToken(token, expiresIn);
        this.setRefreshToken(refreshToken);
        this.setUser(user);
        
        return {
          success: true,
          user,
          message: 'Login successful'
        };
      } else {
        return {
          success: false,
          error: response.error || 'Login failed'
        };
      }
    } catch (error) {
      return {
        success: false,
        error: 'Network error during login'
      };
    }
  }

  // Register
  async register(userData) {
    try {
      const response = await apiService.register(userData);
      
      if (response.success) {
        const { token, refreshToken, user, expiresIn } = response.data;
        
        this.setToken(token, expiresIn);
        this.setRefreshToken(refreshToken);
        this.setUser(user);
        
        return {
          success: true,
          user,
          message: 'Registration successful'
        };
      } else {
        return {
          success: false,
          error: response.error || 'Registration failed'
        };
      }
    } catch (error) {
      return {
        success: false,
        error: 'Network error during registration'
      };
    }
  }

  // Logout
  async logout() {
    try {
      // Call logout API to invalidate token on server
      await apiService.logout();
    } catch (error) {
      console.warn('Logout API call failed:', error);
    } finally {
      // Clear local storage regardless of API call success
      this.clearTokens();
      this.clearUser();
    }
    
    return {
      success: true,
      message: 'Logged out successfully'
    };
  }

  // Refresh Token
  async refreshToken() {
    const refreshToken = this.getRefreshToken();
    
    if (!refreshToken) {
      return {
        success: false,
        error: 'No refresh token available'
      };
    }

    try {
      const response = await apiService.refreshToken();
      
      if (response.success) {
        const { token, refreshToken: newRefreshToken, expiresIn } = response.data;
        
        this.setToken(token, expiresIn);
        this.setRefreshToken(newRefreshToken);
        
        return {
          success: true,
          message: 'Token refreshed successfully'
        };
      } else {
        // If refresh fails, clear all auth data
        this.clearTokens();
        this.clearUser();
        
        return {
          success: false,
          error: 'Token refresh failed'
        };
      }
    } catch (error) {
      this.clearTokens();
      this.clearUser();
      
      return {
        success: false,
        error: 'Network error during token refresh'
      };
    }
  }

  // Update Profile
  async updateProfile(profileData) {
    try {
      const response = await apiService.updateProfile(profileData);
      
      if (response.success) {
        const { user } = response.data;
        this.setUser(user);
        
        return {
          success: true,
          user,
          message: 'Profile updated successfully'
        };
      } else {
        return {
          success: false,
          error: response.error || 'Profile update failed'
        };
      }
    } catch (error) {
      return {
        success: false,
        error: 'Network error during profile update'
      };
    }
  }

  // Get Current User
  async getCurrentUser() {
    try {
      const response = await apiService.getCurrentUser();
      
      if (response.success) {
        const { user } = response.data;
        this.setUser(user);
        
        return {
          success: true,
          user
        };
      } else {
        return {
          success: false,
          error: response.error || 'Failed to get user data'
        };
      }
    } catch (error) {
      return {
        success: false,
        error: 'Network error while fetching user data'
      };
    }
  }

  // Password Reset
  async requestPasswordReset(email) {
    try {
      const response = await apiService.request('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      
      return response;
    } catch (error) {
      return {
        success: false,
        error: 'Network error during password reset request'
      };
    }
  }

  async resetPassword(token, newPassword) {
    try {
      const response = await apiService.request('/auth/reset-password/confirm', {
        method: 'POST',
        body: JSON.stringify({ token, newPassword }),
      });
      
      return response;
    } catch (error) {
      return {
        success: false,
        error: 'Network error during password reset'
      };
    }
  }

  // Email Verification
  async verifyEmail(token) {
    try {
      const response = await apiService.request('/auth/verify-email', {
        method: 'POST',
        body: JSON.stringify({ token }),
      });
      
      return response;
    } catch (error) {
      return {
        success: false,
        error: 'Network error during email verification'
      };
    }
  }

  async resendVerificationEmail(email) {
    try {
      const response = await apiService.request('/auth/resend-verification', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      
      return response;
    } catch (error) {
      return {
        success: false,
        error: 'Network error during verification email resend'
      };
    }
  }

  // Role-based Access Control
  hasRole(role) {
    const user = this.getUser();
    return user && user.roles && user.roles.includes(role);
  }

  hasAnyRole(roles) {
    const user = this.getUser();
    return user && user.roles && roles.some(role => user.roles.includes(role));
  }

  isAdmin() {
    return this.hasRole('admin') || this.hasRole('superadmin');
  }

  isTeacher() {
    return this.hasRole('teacher');
  }

  isLearner() {
    return this.hasRole('learner');
  }

  // Session Management
  startSession() {
    const sessionStart = Date.now();
    localStorage.setItem('sessionStart', sessionStart.toString());
  }

  getSessionDuration() {
    const sessionStart = localStorage.getItem('sessionStart');
    if (!sessionStart) return 0;
    return Date.now() - parseInt(sessionStart);
  }

  // Auto-logout on inactivity
  setupInactivityLogout(timeoutMinutes = 30) {
    let inactivityTimer;
    
    const resetTimer = () => {
      clearTimeout(inactivityTimer);
      inactivityTimer = setTimeout(() => {
        this.logout();
      }, timeoutMinutes * 60 * 1000);
    };

    // Reset timer on user activity
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
    events.forEach(event => {
      document.addEventListener(event, resetTimer, true);
    });

    // Start the timer
    resetTimer();
  }

  // Security Utilities
  validatePassword(password) {
    const minLength = 8;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

    const errors = [];
    
    if (password.length < minLength) {
      errors.push(`Password must be at least ${minLength} characters long`);
    }
    if (!hasUpperCase) {
      errors.push('Password must contain at least one uppercase letter');
    }
    if (!hasLowerCase) {
      errors.push('Password must contain at least one lowercase letter');
    }
    if (!hasNumbers) {
      errors.push('Password must contain at least one number');
    }
    if (!hasSpecialChar) {
      errors.push('Password must contain at least one special character');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Token Auto-refresh
  setupTokenRefresh() {
    const checkTokenExpiry = () => {
      if (this.isTokenExpired() && this.getRefreshToken()) {
        this.refreshToken();
      }
    };

    // Check every 5 minutes
    setInterval(checkTokenExpiry, 5 * 60 * 1000);
  }
}

// Create and export a singleton instance
const authService = new AuthService();

export default authService;
