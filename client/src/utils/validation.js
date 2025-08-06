// Validation Utilities for Debate Platform

// Base Validation Class
class Validator {
  constructor() {
    this.errors = [];
  }

  addError(message) {
    this.errors.push(message);
  }

  getErrors() {
    return this.errors;
  }

  hasErrors() {
    return this.errors.length > 0;
  }

  clearErrors() {
    this.errors = [];
  }

  validate() {
    return !this.hasErrors();
  }
}

// Form Validation
export class FormValidator extends Validator {
  constructor(data = {}) {
    super();
    this.data = data;
  }

  required(field, message = null) {
    const value = this.data[field];
    const errorMessage = message || `${field} is required`;
    
    if (!value || (typeof value === 'string' && value.trim() === '')) {
      this.addError(errorMessage);
    }
    
    return this;
  }

  email(field, message = null) {
    const value = this.data[field];
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const errorMessage = message || `${field} must be a valid email address`;
    
    if (value && !emailRegex.test(value)) {
      this.addError(errorMessage);
    }
    
    return this;
  }

  minLength(field, min, message = null) {
    const value = this.data[field];
    const errorMessage = message || `${field} must be at least ${min} characters long`;
    
    if (value && value.length < min) {
      this.addError(errorMessage);
    }
    
    return this;
  }

  maxLength(field, max, message = null) {
    const value = this.data[field];
    const errorMessage = message || `${field} must be no more than ${max} characters long`;
    
    if (value && value.length > max) {
      this.addError(errorMessage);
    }
    
    return this;
  }

  pattern(field, regex, message = null) {
    const value = this.data[field];
    const errorMessage = message || `${field} format is invalid`;
    
    if (value && !regex.test(value)) {
      this.addError(errorMessage);
    }
    
    return this;
  }

  password(field, message = null) {
    const value = this.data[field];
    const minLength = 8;
    const hasUpperCase = /[A-Z]/.test(value);
    const hasLowerCase = /[a-z]/.test(value);
    const hasNumbers = /\d/.test(value);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(value);
    
    const errors = [];
    
    if (value && value.length < minLength) {
      errors.push(`At least ${minLength} characters`);
    }
    if (value && !hasUpperCase) {
      errors.push('One uppercase letter');
    }
    if (value && !hasLowerCase) {
      errors.push('One lowercase letter');
    }
    if (value && !hasNumbers) {
      errors.push('One number');
    }
    if (value && !hasSpecialChar) {
      errors.push('One special character');
    }
    
    if (errors.length > 0) {
      const errorMessage = message || `Password requirements: ${errors.join(', ')}`;
      this.addError(errorMessage);
    }
    
    return this;
  }

  confirmPassword(passwordField, confirmField, message = null) {
    const password = this.data[passwordField];
    const confirm = this.data[confirmField];
    const errorMessage = message || 'Passwords do not match';
    
    if (password && confirm && password !== confirm) {
      this.addError(errorMessage);
    }
    
    return this;
  }

  phone(field, message = null) {
    const value = this.data[field];
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    const errorMessage = message || `${field} must be a valid phone number`;
    
    if (value && !phoneRegex.test(value.replace(/[\s\-\(\)]/g, ''))) {
      this.addError(errorMessage);
    }
    
    return this;
  }

  url(field, message = null) {
    const value = this.data[field];
    const urlRegex = /^https?:\/\/.+/;
    const errorMessage = message || `${field} must be a valid URL`;
    
    if (value && !urlRegex.test(value)) {
      this.addError(errorMessage);
    }
    
    return this;
  }

  numeric(field, message = null) {
    const value = this.data[field];
    const errorMessage = message || `${field} must be a number`;
    
    if (value && isNaN(Number(value))) {
      this.addError(errorMessage);
    }
    
    return this;
  }

  min(field, min, message = null) {
    const value = this.data[field];
    const errorMessage = message || `${field} must be at least ${min}`;
    
    if (value && Number(value) < min) {
      this.addError(errorMessage);
    }
    
    return this;
  }

  max(field, max, message = null) {
    const value = this.data[field];
    const errorMessage = message || `${field} must be no more than ${max}`;
    
    if (value && Number(value) > max) {
      this.addError(errorMessage);
    }
    
    return this;
  }

  date(field, message = null) {
    const value = this.data[field];
    const errorMessage = message || `${field} must be a valid date`;
    
    if (value && isNaN(Date.parse(value))) {
      this.addError(errorMessage);
    }
    
    return this;
  }

  futureDate(field, message = null) {
    const value = this.data[field];
    const errorMessage = message || `${field} must be a future date`;
    
    if (value) {
      const date = new Date(value);
      const now = new Date();
      
      if (date <= now) {
        this.addError(errorMessage);
      }
    }
    
    return this;
  }

  file(field, options = {}, message = null) {
    const file = this.data[field];
    
    if (file) {
      const { maxSize, allowedTypes } = options;
      
      if (maxSize && file.size > maxSize) {
        const errorMessage = message || `File size must be less than ${formatFileSize(maxSize)}`;
        this.addError(errorMessage);
      }
      
      if (allowedTypes && !allowedTypes.includes(file.type)) {
        const errorMessage = message || `File type must be one of: ${allowedTypes.join(', ')}`;
        this.addError(errorMessage);
      }
    }
    
    return this;
  }
}

// Session Validation
export class SessionValidator extends Validator {
  validateSessionData(data) {
    this.clearErrors();
    
    if (!data.title || data.title.trim().length < 3) {
      this.addError('Session title must be at least 3 characters long');
    }
    
    if (!data.type || !['debate', 'ielts'].includes(data.type)) {
      this.addError('Session type must be either "debate" or "ielts"');
    }
    
    if (!data.date) {
      this.addError('Session date is required');
    } else {
      const sessionDate = new Date(data.date);
      const now = new Date();
      if (sessionDate <= now) {
        this.addError('Session date must be in the future');
      }
    }
    
    if (!data.time) {
      this.addError('Session time is required');
    }
    
    if (!data.duration || data.duration < 30 || data.duration > 300) {
      this.addError('Session duration must be between 30 and 300 minutes');
    }
    
    if (!data.maxParticipants || data.maxParticipants < 1 || data.maxParticipants > 50) {
      this.addError('Maximum participants must be between 1 and 50');
    }
    
    if (!data.level || !['beginner', 'intermediate', 'advanced'].includes(data.level)) {
      this.addError('Session level must be beginner, intermediate, or advanced');
    }
    
    return this.validate();
  }

  validateDebateTopic(topic) {
    this.clearErrors();
    
    if (!topic || topic.trim().length < 10) {
      this.addError('Debate topic must be at least 10 characters long');
    }
    
    if (topic && topic.length > 200) {
      this.addError('Debate topic must be no more than 200 characters');
    }
    
    return this.validate();
  }
}

// User Validation
export class UserValidator extends Validator {
  validateRegistration(data) {
    this.clearErrors();
    
    if (!data.name || data.name.trim().length < 2) {
      this.addError('Name must be at least 2 characters long');
    }
    
    if (!data.email) {
      this.addError('Email is required');
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(data.email)) {
        this.addError('Email must be a valid email address');
      }
    }
    
    if (!data.password) {
      this.addError('Password is required');
    } else {
      const passwordValidation = this.validatePassword(data.password);
      if (!passwordValidation.isValid) {
        this.addError(`Password requirements: ${passwordValidation.errors.join(', ')}`);
      }
    }
    
    if (!data.role || !['learner', 'teacher', 'admin'].includes(data.role)) {
      this.addError('Role must be learner, teacher, or admin');
    }
    
    return this.validate();
  }

  validatePassword(password) {
    const minLength = 8;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    
    const errors = [];
    
    if (password.length < minLength) {
      errors.push(`At least ${minLength} characters`);
    }
    if (!hasUpperCase) {
      errors.push('One uppercase letter');
    }
    if (!hasLowerCase) {
      errors.push('One lowercase letter');
    }
    if (!hasNumbers) {
      errors.push('One number');
    }
    if (!hasSpecialChar) {
      errors.push('One special character');
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }

  validateProfile(data) {
    this.clearErrors();
    
    if (data.name && data.name.trim().length < 2) {
      this.addError('Name must be at least 2 characters long');
    }
    
    if (data.email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(data.email)) {
        this.addError('Email must be a valid email address');
      }
    }
    
    if (data.phone) {
      const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
      if (!phoneRegex.test(data.phone.replace(/[\s\-\(\)]/g, ''))) {
        this.addError('Phone number must be valid');
      }
    }
    
    if (data.bio && data.bio.length > 500) {
      this.addError('Bio must be no more than 500 characters');
    }
    
    return this.validate();
  }
}

// File Validation
export class FileValidator extends Validator {
  validateImage(file, options = {}) {
    this.clearErrors();
    
    const {
      maxSize = 5 * 1024 * 1024, // 5MB
      allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
    } = options;
    
    if (!file) {
      this.addError('File is required');
      return this.validate();
    }
    
    if (file.size > maxSize) {
      this.addError(`File size must be less than ${this.formatFileSize(maxSize)}`);
    }
    
    if (!allowedTypes.includes(file.type)) {
      this.addError(`File type must be one of: ${allowedTypes.join(', ')}`);
    }
    
    return this.validate();
  }

  validateDocument(file, options = {}) {
    this.clearErrors();
    
    const {
      maxSize = 10 * 1024 * 1024, // 10MB
      allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
    } = options;
    
    if (!file) {
      this.addError('File is required');
      return this.validate();
    }
    
    if (file.size > maxSize) {
      this.addError(`File size must be less than ${this.formatFileSize(maxSize)}`);
    }
    
    if (!allowedTypes.includes(file.type)) {
      this.addError(`File type must be one of: ${allowedTypes.join(', ')}`);
    }
    
    return this.validate();
  }

  formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }
}

// Real-time Validation
export class RealTimeValidator {
  constructor() {
    this.validators = new Map();
    this.debounceTimers = new Map();
  }

  addValidator(field, validator) {
    this.validators.set(field, validator);
  }

  validateField(field, value, callback, delay = 300) {
    const validator = this.validators.get(field);
    
    if (!validator) {
      callback({ isValid: true, errors: [] });
      return;
    }
    
    // Clear existing timer
    if (this.debounceTimers.has(field)) {
      clearTimeout(this.debounceTimers.get(field));
    }
    
    // Set new timer
    const timer = setTimeout(() => {
      const result = validator(value);
      callback(result);
      this.debounceTimers.delete(field);
    }, delay);
    
    this.debounceTimers.set(field, timer);
  }

  clearTimers() {
    this.debounceTimers.forEach(timer => clearTimeout(timer));
    this.debounceTimers.clear();
  }
}

// Validation Rules
export const validationRules = {
  email: {
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    message: 'Please enter a valid email address'
  },
  
  password: {
    pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
    message: 'Password must contain at least 8 characters, one uppercase letter, one lowercase letter, one number, and one special character'
  },
  
  phone: {
    pattern: /^[\+]?[1-9][\d]{0,15}$/,
    message: 'Please enter a valid phone number'
  },
  
  url: {
    pattern: /^https?:\/\/.+/,
    message: 'Please enter a valid URL starting with http:// or https://'
  },
  
  username: {
    pattern: /^[a-zA-Z0-9_]{3,20}$/,
    message: 'Username must be 3-20 characters long and contain only letters, numbers, and underscores'
  }
};

// Export validation functions
export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePassword = (password) => {
  const minLength = 8;
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumbers = /\d/.test(password);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
  
  const errors = [];
  
  if (password.length < minLength) {
    errors.push(`At least ${minLength} characters`);
  }
  if (!hasUpperCase) {
    errors.push('One uppercase letter');
  }
  if (!hasLowerCase) {
    errors.push('One lowercase letter');
  }
  if (!hasNumbers) {
    errors.push('One number');
  }
  if (!hasSpecialChar) {
    errors.push('One special character');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

export const validatePhone = (phone) => {
  const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
  return phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ''));
};

export const validateUrl = (url) => {
  const urlRegex = /^https?:\/\/.+/;
  return urlRegex.test(url);
};

export const validateFile = (file, options = {}) => {
  const {
    maxSize = 5 * 1024 * 1024,
    allowedTypes = []
  } = options;
  
  const errors = [];
  
  if (file.size > maxSize) {
    errors.push(`File size must be less than ${formatFileSize(maxSize)}`);
  }
  
  if (allowedTypes.length > 0 && !allowedTypes.includes(file.type)) {
    errors.push(`File type must be one of: ${allowedTypes.join(', ')}`);
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

// Helper function for file size formatting
const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// Export all validators
export default {
  FormValidator,
  SessionValidator,
  UserValidator,
  FileValidator,
  RealTimeValidator,
  validationRules,
  validateEmail,
  validatePassword,
  validatePhone,
  validateUrl,
  validateFile
};
