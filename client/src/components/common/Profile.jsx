import React, { useState, useRef } from 'react';
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar, 
  Edit, 
  Save, 
  X,
  Camera,
  Settings,
  LogOut
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Profile = ({ user = null }) => {
  const navigate = useNavigate();
  const { login, logout } = useAuth();
  const fileInputRef = useRef();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || 'Alex Thompson',
    email: user?.email || 'alex.thompson@example.com',
    phone: user?.phone || '+1 (555) 123-4567',
    location: user?.location || 'New York, NY',
    bio: user?.bio || 'Passionate learner focused on improving debate and IELTS skills.',
    joinDate: user?.joinDate || 'January 2024',
    role: user?.role || 'Learner',
    profileImage: user?.profileImage || null
  });
  const [previewImage, setPreviewImage] = useState(formData.profileImage);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result);
        setFormData(prev => ({ ...prev, profileImage: reader.result }));
      };
      reader.readAsDataURL(file);
      // TODO: Upload to backend and update user profile with image URL
    }
  };

  const handleSave = () => {
    // Handle save logic here (including profile image upload to backend)
    console.log('Saving profile:', formData);
    // Update user in AuthContext and localStorage
    const updatedUser = {
      ...user,
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      location: formData.location,
      bio: formData.bio,
      profileImage: formData.profileImage,
    };
    login(updatedUser);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setFormData({
      name: user?.name || 'Alex Thompson',
      email: user?.email || 'alex.thompson@example.com',
      phone: user?.phone || '+1 (555) 123-4567',
      location: user?.location || 'New York, NY',
      bio: user?.bio || 'Passionate learner focused on improving debate and IELTS skills.',
      joinDate: user?.joinDate || 'January 2024',
      role: user?.role || 'Learner',
      profileImage: user?.profileImage || null
    });
    setPreviewImage(user?.profileImage || null);
    setIsEditing(false);
  };

  const handleSettings = () => {
    navigate('/settings');
  };

  const handleSignOut = () => {
    logout();
    navigate('/');
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <h1 style={styles.title}>Profile</h1>
        <div style={styles.headerActions}>
          {!isEditing ? (
            <button onClick={() => setIsEditing(true)} style={styles.editButton}>
              <Edit size={16} />
              Edit Profile
            </button>
          ) : (
            <div style={styles.editActions}>
              <button onClick={handleSave} style={styles.saveButton}>
                <Save size={16} />
                Save
              </button>
              <button onClick={handleCancel} style={styles.cancelButton}>
                <X size={16} />
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Profile Content */}
      <div style={styles.content}>
        {/* Profile Picture Section */}
        <div style={styles.profileSection}>
          <div style={styles.profilePicture}>
            <div style={styles.avatar}>
              {previewImage ? (
                <img src={previewImage} alt="Profile" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
              ) : (
                formData.name.charAt(0)
              )}
            </div>
            {isEditing && (
              <button style={styles.cameraButton} onClick={() => fileInputRef.current.click()}>
                <Camera size={16} />
              </button>
            )}
            <input
              type="file"
              accept="image/*"
              ref={fileInputRef}
              style={{ display: 'none' }}
              onChange={handleImageChange}
            />
          </div>
          <div style={styles.profileInfo}>
            <h2 style={styles.name}>{formData.name}</h2>
            <p style={styles.role}>{formData.role.charAt(0).toUpperCase() + formData.role.slice(1)}</p>
            <p style={styles.joinDate}>Member since {formData.joinDate}</p>
          </div>
        </div>

        {/* Profile Details */}
        <div style={styles.detailsSection}>
          <div style={styles.sectionHeader}>
            <h3 style={styles.sectionTitle}>Personal Information</h3>
          </div>
          
          <div style={styles.formGrid}>
            <div style={styles.formGroup}>
              <label style={styles.label}>
                <User size={16} />
                Full Name
              </label>
              {isEditing ? (
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  style={styles.input}
                />
              ) : (
                <p style={styles.value}>{formData.name}</p>
              )}
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>
                <Mail size={16} />
                Email
              </label>
              {isEditing ? (
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  style={styles.input}
                />
              ) : (
                <p style={styles.value}>{formData.email}</p>
              )}
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>
                <Phone size={16} />
                Phone
              </label>
              {isEditing ? (
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  style={styles.input}
                />
              ) : (
                <p style={styles.value}>{formData.phone}</p>
              )}
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>
                <MapPin size={16} />
                Location
              </label>
              {isEditing ? (
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
                  style={styles.input}
                />
              ) : (
                <p style={styles.value}>{formData.location}</p>
              )}
            </div>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>
              <User size={16} />
              Bio
            </label>
            {isEditing ? (
              <textarea
                name="bio"
                value={formData.bio}
                onChange={handleInputChange}
                style={styles.textarea}
                rows="4"
              />
            ) : (
              <p style={styles.value}>{formData.bio}</p>
            )}
          </div>
        </div>

        {/* Statistics */}
        <div style={styles.statsSection}>
          <div style={styles.sectionHeader}>
            <h3 style={styles.sectionTitle}>{formData.role === 'teacher' ? 'Teaching Statistics' : 'Learning Statistics'}</h3>
          </div>
          <div style={styles.statsGrid}>
            {formData.role === 'teacher' ? (
              <>
                <div style={styles.statCard}>
                  <h4 style={styles.statValue}>12</h4>
                  <p style={styles.statLabel}>Sessions Hosted</p>
                </div>
                <div style={styles.statCard}>
                  <h4 style={styles.statValue}>156</h4>
                  <p style={styles.statLabel}>Students Taught</p>
                </div>
                <div style={styles.statCard}>
                  <h4 style={styles.statValue}>8</h4>
                  <p style={styles.statLabel}>Scheduled Debates</p>
                </div>
                <div style={styles.statCard}>
                  <h4 style={styles.statValue}>87%</h4>
                  <p style={styles.statLabel}>Avg. Performance</p>
                </div>
              </>
            ) : (
              <>
                <div style={styles.statCard}>
                  <h4 style={styles.statValue}>24</h4>
                  <p style={styles.statLabel}>Sessions Completed</p>
                </div>
                <div style={styles.statCard}>
                  <h4 style={styles.statValue}>7</h4>
                  <p style={styles.statLabel}>Day Streak</p>
                </div>
                <div style={styles.statCard}>
                  <h4 style={styles.statValue}>1,250</h4>
                  <p style={styles.statLabel}>Achievement Points</p>
                </div>
                <div style={styles.statCard}>
                  <h4 style={styles.statValue}>18.5</h4>
                  <p style={styles.statLabel}>Study Hours</p>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Account Actions */}
        <div style={styles.actionsSection}>
          <div style={styles.sectionHeader}>
            <h3 style={styles.sectionTitle}>Account Actions</h3>
          </div>
          <div style={styles.actionButtons}>
            <button style={styles.actionButton} onClick={handleSettings}>
              <Settings size={16} />
              Account Settings
            </button>
            <button style={styles.actionButton} onClick={handleSignOut}>
              <LogOut size={16} />
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    padding: '2rem',
    backgroundColor: '#F8FAFC',
    minHeight: '100vh',
    fontFamily: 'Poppins, sans-serif'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '2rem'
  },
  title: {
    fontSize: '2.5rem',
    fontWeight: '700',
    color: '#1E293B',
    margin: '0'
  },
  headerActions: {
    display: 'flex',
    gap: '1rem'
  },
  editButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.75rem 1.5rem',
    backgroundColor: '#3B82F6',
    color: 'white',
    border: 'none',
    borderRadius: '12px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  },
  editActions: {
    display: 'flex',
    gap: '0.5rem'
  },
  saveButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.75rem 1.5rem',
    backgroundColor: '#10B981',
    color: 'white',
    border: 'none',
    borderRadius: '12px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  },
  cancelButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.75rem 1.5rem',
    backgroundColor: 'transparent',
    color: '#64748B',
    border: '1px solid #E2E8F0',
    borderRadius: '12px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  },
  content: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2rem'
  },
  profileSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '2rem',
    padding: '2rem',
    backgroundColor: 'white',
    borderRadius: '16px',
    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)',
    border: '1px solid #E2E8F0'
  },
  profilePicture: {
    position: 'relative'
  },
  avatar: {
    width: '120px',
    height: '120px',
    borderRadius: '50%',
    backgroundColor: '#3B82F6',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '3rem',
    fontWeight: '700'
  },
  cameraButton: {
    position: 'absolute',
    bottom: '0',
    right: '0',
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    backgroundColor: '#10B981',
    color: 'white',
    border: 'none',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  },
  profileInfo: {
    flex: '1'
  },
  name: {
    fontSize: '2rem',
    fontWeight: '700',
    color: '#1E293B',
    margin: '0 0 0.5rem 0'
  },
  role: {
    fontSize: '1.125rem',
    color: '#64748B',
    margin: '0 0 0.5rem 0'
  },
  joinDate: {
    fontSize: '0.875rem',
    color: '#94A3B8',
    margin: '0'
  },
  detailsSection: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '16px',
    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)',
    border: '1px solid #E2E8F0'
  },
  sectionHeader: {
    marginBottom: '1.5rem'
  },
  sectionTitle: {
    fontSize: '1.25rem',
    fontWeight: '600',
    color: '#1E293B',
    margin: '0'
  },
  formGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '1.5rem',
    marginBottom: '1.5rem'
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem'
  },
  label: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    fontSize: '0.875rem',
    fontWeight: '600',
    color: '#374151'
  },
  input: {
    padding: '0.75rem',
    border: '1px solid #D1D5DB',
    borderRadius: '8px',
    fontSize: '1rem',
    transition: 'all 0.3s ease',
    fontFamily: 'inherit'
  },
  textarea: {
    padding: '0.75rem',
    border: '1px solid #D1D5DB',
    borderRadius: '8px',
    fontSize: '1rem',
    resize: 'vertical',
    fontFamily: 'inherit',
    transition: 'all 0.3s ease'
  },
  value: {
    fontSize: '1rem',
    color: '#374151',
    margin: '0',
    padding: '0.75rem',
    backgroundColor: '#F8FAFC',
    borderRadius: '8px',
    border: '1px solid #E2E8F0'
  },
  statsSection: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '16px',
    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)',
    border: '1px solid #E2E8F0'
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1rem'
  },
  statCard: {
    padding: '1.5rem',
    backgroundColor: '#F8FAFC',
    borderRadius: '12px',
    border: '1px solid #E2E8F0',
    textAlign: 'center'
  },
  statValue: {
    fontSize: '2rem',
    fontWeight: '700',
    color: '#3B82F6',
    margin: '0 0 0.5rem 0'
  },
  statLabel: {
    fontSize: '0.875rem',
    color: '#64748B',
    margin: '0'
  },
  actionsSection: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '16px',
    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)',
    border: '1px solid #E2E8F0'
  },
  actionButtons: {
    display: 'flex',
    gap: '1rem'
  },
  actionButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.75rem 1.5rem',
    backgroundColor: 'transparent',
    color: '#64748B',
    border: '1px solid #E2E8F0',
    borderRadius: '8px',
    fontSize: '0.875rem',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  }
};

export default Profile;
