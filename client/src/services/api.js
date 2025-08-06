// API Service for Debate Platform
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
    this.defaultHeaders = {
      'Content-Type': 'application/json',
    };
  }

  // Helper method to get auth token
  getAuthToken() {
    return localStorage.getItem('authToken');
  }

  // Helper method to set auth headers
  getAuthHeaders() {
    const token = this.getAuthToken();
    return token ? { ...this.defaultHeaders, Authorization: `Bearer ${token}` } : this.defaultHeaders;
  }

  // Generic request method
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      headers: this.getAuthHeaders(),
      ...options,
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return { success: true, data };
    } catch (error) {
      console.error('API Request failed:', error);
      return { 
        success: false, 
        error: error.message || 'Network error occurred' 
      };
    }
  }

  // Authentication APIs
  async login(credentials) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  }

  async register(userData) {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async logout() {
    return this.request('/auth/logout', {
      method: 'POST',
    });
  }

  async refreshToken() {
    return this.request('/auth/refresh', {
      method: 'POST',
    });
  }

  // User APIs
  async getCurrentUser() {
    return this.request('/users/me');
  }

  async updateProfile(userData) {
    return this.request('/users/profile', {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  }

  async getUsers(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/users?${queryString}`);
  }

  // Session APIs
  async getSessions(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/sessions?${queryString}`);
  }

  async getSession(sessionId) {
    return this.request(`/sessions/${sessionId}`);
  }

  async createSession(sessionData) {
    return this.request('/sessions', {
      method: 'POST',
      body: JSON.stringify(sessionData),
    });
  }

  async updateSession(sessionId, sessionData) {
    return this.request(`/sessions/${sessionId}`, {
      method: 'PUT',
      body: JSON.stringify(sessionData),
    });
  }

  async deleteSession(sessionId) {
    return this.request(`/sessions/${sessionId}`, {
      method: 'DELETE',
    });
  }

  async joinSession(sessionId) {
    return this.request(`/sessions/${sessionId}/join`, {
      method: 'POST',
    });
  }

  async leaveSession(sessionId) {
    return this.request(`/sessions/${sessionId}/leave`, {
      method: 'POST',
    });
  }

  // Debate APIs
  async getDebates(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/debates?${queryString}`);
  }

  async getDebate(debateId) {
    return this.request(`/debates/${debateId}`);
  }

  async createDebate(debateData) {
    return this.request('/debates', {
      method: 'POST',
      body: JSON.stringify(debateData),
    });
  }

  async updateDebate(debateId, debateData) {
    return this.request(`/debates/${debateId}`, {
      method: 'PUT',
      body: JSON.stringify(debateData),
    });
  }

  // IELTS APIs
  async getIELTSSessions(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/ielts?${queryString}`);
  }

  async getIELTSSession(sessionId) {
    return this.request(`/ielts/${sessionId}`);
  }

  async createIELTSSession(sessionData) {
    return this.request('/ielts', {
      method: 'POST',
      body: JSON.stringify(sessionData),
    });
  }

  // Analytics APIs
  async getAnalytics(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/analytics?${queryString}`);
  }

  async getUserAnalytics(userId) {
    return this.request(`/analytics/users/${userId}`);
  }

  async getSessionAnalytics(sessionId) {
    return this.request(`/analytics/sessions/${sessionId}`);
  }

  // File Upload APIs
  async uploadFile(file, type = 'general') {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', type);

    return this.request('/upload', {
      method: 'POST',
      headers: {}, // Let browser set Content-Type for FormData
      body: formData,
    });
  }

  // Notification APIs
  async getNotifications() {
    return this.request('/notifications');
  }

  async markNotificationAsRead(notificationId) {
    return this.request(`/notifications/${notificationId}/read`, {
      method: 'PUT',
    });
  }

  async markAllNotificationsAsRead() {
    return this.request('/notifications/read-all', {
      method: 'PUT',
    });
  }

  // Search APIs
  async searchSessions(query, filters = {}) {
    return this.request('/search/sessions', {
      method: 'POST',
      body: JSON.stringify({ query, filters }),
    });
  }

  async searchUsers(query, filters = {}) {
    return this.request('/search/users', {
      method: 'POST',
      body: JSON.stringify({ query, filters }),
    });
  }

  // Error handling utility
  handleError(error) {
    console.error('API Error:', error);
    
    // You can add custom error handling logic here
    // For example, showing toast notifications, logging to external service, etc.
    
    return {
      success: false,
      error: error.message || 'An unexpected error occurred',
      timestamp: new Date().toISOString(),
    };
  }

  // Request interceptor for adding loading states
  async withLoading(requestPromise, setLoading) {
    if (setLoading) {
      setLoading(true);
    }
    
    try {
      const result = await requestPromise;
      return result;
    } finally {
      if (setLoading) {
        setLoading(false);
      }
    }
  }
}

// Create and export a singleton instance
const apiService = new ApiService();

export default apiService;
