import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(null);

  const getDefaultProfileImage = (role, name) => {
    // Generate a default profile image based on role and name
    const defaultImages = {
      teacher: [
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
        'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
        'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
        'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face'
      ],
      learner: [
        'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&h=150&fit=crop&crop=face',
        'https://images.unsplash.com/photo-1544725176-7c40e5a71c5e?w=150&h=150&fit=crop&crop=face',
        'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&h=150&fit=crop&crop=face',
        'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&h=150&fit=crop&crop=face'
      ]
    };
    
    const images = defaultImages[role] || defaultImages.learner;
    const nameHash = name ? name.split('').reduce((a, b) => a + b.charCodeAt(0), 0) : 0;
    return images[nameHash % images.length];
  };

  useEffect(() => {
    // Check for existing user data and token on app load
    const userData = localStorage.getItem('userData');
    const authToken = localStorage.getItem('authToken');
    
    if (userData && authToken) {
      try {
        const parsedUser = JSON.parse(userData);
        // Add default profile image if none exists
        const enhancedUser = {
          ...parsedUser,
          profileImage: parsedUser.profileImage || getDefaultProfileImage(parsedUser.role, parsedUser.name),
          avatar: parsedUser.avatar || getDefaultProfileImage(parsedUser.role, parsedUser.name)
        };
        setUser(enhancedUser);
        setToken(authToken);
        
        // Update localStorage with enhanced user data
        localStorage.setItem('userData', JSON.stringify(enhancedUser));
        
        // Verify token is still valid
        verifyToken(authToken);
      } catch (error) {
        console.error('Error parsing user data:', error);
        localStorage.removeItem('userData');
        localStorage.removeItem('authToken');
      }
    }
    setLoading(false);
  }, []);

  const verifyToken = async (authToken) => {
    try {
      const response = await fetch('http://localhost:3001/api/auth/verify', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error('Token invalid');
      }
      
      const data = await response.json();
      if (data.success) {
        setUser(data.data.user);
        setToken(authToken);
      } else {
        throw new Error('Token verification failed');
      }
    } catch (error) {
      console.error('Token verification failed:', error);
      logout();
    }
  };

  const login = (userData, authToken) => {
    // Add default profile image if none exists
    const enhancedUserData = {
      ...userData,
      profileImage: userData.profileImage || getDefaultProfileImage(userData.role, userData.name),
      avatar: userData.avatar || getDefaultProfileImage(userData.role, userData.name)
    };
    
    setUser(enhancedUserData);
    setToken(authToken);
    localStorage.setItem('userData', JSON.stringify(enhancedUserData));
    localStorage.setItem('authToken', authToken);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('userData');
    localStorage.removeItem('authToken');
  };

  const isAuthenticated = () => {
    return user !== null && token !== null;
  };

  const getUserRole = () => {
    return user?.role || null;
  };

  const getAuthHeaders = () => {
    return {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
  };

  const value = {
    user,
    token,
    login,
    logout,
    isAuthenticated,
    getUserRole,
    getAuthHeaders,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

