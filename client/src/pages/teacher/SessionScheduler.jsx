import React, { useState, useEffect } from 'react';
import { 
  Calendar, 
  Clock, 
  Users, 
  BookOpen, 
  MessageSquare, 
  Plus,
  Save,
  X,
  Edit,
  Trash2,
  Search,
  Filter
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { sessionService } from '../../services/sessionService';

const SessionScheduler = () => {
  const { user } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    time: '',
    duration: '90',
    maxParticipants: '12',
    level: 'intermediate',
    topic: '',
    category: 'debate',
    sessionDp: '', // New field for session DP
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Load teacher's sessions on component mount
  useEffect(() => {
    loadTeacherSessions();
  }, []);

  const loadTeacherSessions = async () => {
    try {
      // Get sessions for the current teacher
      const teacherSessions = await sessionService.getSessions(user?.id || 'teacher1');
      setSessions(teacherSessions);
    } catch (err) {
      console.error('Failed to load sessions:', err);
      setError('Failed to load sessions');
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, files } = e.target;
    if (type === 'file') {
      const file = files[0];
      if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setFormData(prev => ({ ...prev, sessionDp: reader.result }));
        };
        reader.readAsDataURL(file);
      }
    } else {
    setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const validateForm = () => {
    if (!formData.title || !formData.date || !formData.time) {
      setError('Title, date, and time are required.');
      return false;
    }
    setError('');
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    
    try {
      // Create session with teacher information
      await sessionService.addSession(
        formData, 
        user?.id || 'teacher1', 
        user?.name || 'Teacher',
        user?.avatar || 'https://randomuser.me/api/portraits/men/46.jpg'
      );
      
      // Reset form
      setFormData({
        title: '', description: '', date: '', time: '', duration: '90', maxParticipants: '12', level: 'intermediate', topic: '', category: 'debate'
      });
      setShowForm(false);
      setMessage('Session created successfully!');
      
      // Reload sessions
      await loadTeacherSessions();
      
      setTimeout(() => setMessage(''), 2000);
    } catch (err) {
      setError('Failed to create session: ' + err.message);
    }
  };

  const handleDeleteSession = async (sessionId) => {
    try {
      await sessionService.deleteSession(sessionId);
      await loadTeacherSessions();
      setMessage('Session deleted successfully!');
      setTimeout(() => setMessage(''), 2000);
    } catch (err) {
      setError('Failed to delete session: ' + err.message);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}><Calendar size={32} style={{marginRight:8}}/>Session Scheduler</h1>
          <p style={styles.subtitle}>Create and manage your debate and IELTS sessions with ease.</p>
        </div>
        <div style={styles.headerActions}>
          <button 
            style={showForm ? styles.activeTabButton : styles.tabButton}
            onClick={() => setShowForm(v => !v)}
          >
            <Plus size={20} />
            {showForm ? 'Close Form' : 'Create Session'}
          </button>
        </div>
      </div>

      {message && <div style={styles.successMessage}>{message}</div>}
      {error && <div style={styles.errorMessage}>{error}</div>}

      {showForm && (
        <form onSubmit={handleSubmit} style={styles.formCard}>
          <h2 style={styles.sectionTitle}><BookOpen size={20} style={{marginRight:6}}/>Session Details</h2>
          
          <div style={styles.formGrid}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Session Title *</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                style={styles.input}
                placeholder="Enter session title"
                required
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Category</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                style={styles.select}
              >
                <option value="debate">Debate</option>
                <option value="ielts">IELTS</option>
                <option value="discussion">Discussion</option>
                <option value="grooming">Grooming</option>
              </select>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Date *</label>
              <input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleInputChange}
                style={styles.input}
                required
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Time *</label>
              <input
                type="time"
                name="time"
                value={formData.time}
                onChange={handleInputChange}
                style={styles.input}
                required
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Duration (minutes)</label>
              <input
                type="number"
                name="duration"
                value={formData.duration}
                onChange={handleInputChange}
                style={styles.input}
                min="30"
                max="300"
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Max Participants</label>
              <input
                type="number"
                name="maxParticipants"
                value={formData.maxParticipants}
                onChange={handleInputChange}
                style={styles.input}
                min="1"
                max="50"
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Level</label>
              <select
                name="level"
                value={formData.level}
                onChange={handleInputChange}
                style={styles.select}
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Topic</label>
              <input
                type="text"
                name="topic"
                value={formData.topic}
                onChange={handleInputChange}
                style={styles.input}
                placeholder="Enter topic"
              />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Session Display Picture (optional)</label>
              <input
                type="file"
                name="sessionDp"
                accept="image/*"
                onChange={handleInputChange}
                style={styles.input}
              />
              {formData.sessionDp && (
                <img src={formData.sessionDp} alt="Session DP Preview" style={{ width: 48, height: 48, borderRadius: 8, marginTop: 8 }} />
              )}
            </div>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              style={styles.textarea}
              placeholder="Enter session description"
              rows="3"
            />
          </div>

          <div style={styles.formActions}>
            <button type="submit" style={styles.submitButton}>
              <Save size={16} />
              Create Session
            </button>
            <button 
              type="button" 
              onClick={() => setShowForm(false)}
              style={styles.cancelButton}
            >
              <X size={16} />
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Sessions List */}
      <div style={styles.sessionsSection}>
        <h2 style={styles.sectionTitle}>Your Sessions</h2>
        <div style={styles.sessionsGrid}>
          {sessions.map(session => (
            <div key={session.id} style={styles.sessionCard}>
              <div style={styles.sessionHeader}>
                <span style={{...styles.statusBadge, ...styles.statusActive}}>{session.status}</span>
                <button 
                  onClick={() => handleDeleteSession(session.id)}
                  style={styles.deleteButton}
                  title="Delete session"
                >
                  <Trash2 size={16} />
                </button>
              </div>
              <h3 style={styles.sessionTitle}>{session.title}</h3>
              <p style={styles.sessionDescription}>{session.description}</p>
              <div style={styles.sessionMeta}>
                <span style={styles.metaItem}>
                  <Calendar size={14} /> {session.date}
                </span>
                <span style={styles.metaItem}>
                  <Clock size={14} /> {session.time}
                </span>
                <span style={styles.metaItem}>
                  <Users size={14} /> {session.maxParticipants} max
                </span>
              </div>
              <div style={styles.sessionTags}>
                <span style={styles.tag}>{session.category}</span>
                <span style={styles.tag}>{session.level}</span>
              </div>
            </div>
          ))}
        </div>
        {sessions.length === 0 && (
          <div style={styles.emptyState}>
            <BookOpen size={48} style={{color: '#9ca3af', marginBottom: 16}} />
            <p style={styles.emptyText}>No sessions created yet. Create your first session above!</p>
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: 1200,
    margin: '0 auto',
    padding: '24px',
    fontFamily: 'Inter, sans-serif',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '32px',
    flexWrap: 'wrap',
    gap: '16px',
  },
  title: {
    fontSize: '32px',
    fontWeight: 700,
    color: '#1f2937',
    margin: 0,
    display: 'flex',
    alignItems: 'center',
  },
  subtitle: {
    fontSize: '16px',
    color: '#6b7280',
    margin: '8px 0 0 0',
  },
  headerActions: {
    display: 'flex',
    gap: '12px',
  },
  tabButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '12px 20px',
    backgroundColor: '#f3f4f6',
    border: '1px solid #d1d5db',
    borderRadius: '8px',
    color: '#374151',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: 500,
    transition: 'all 0.2s',
  },
  activeTabButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '12px 20px',
    backgroundColor: '#3b82f6',
    border: '1px solid #3b82f6',
    borderRadius: '8px',
    color: 'white',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: 500,
    transition: 'all 0.2s',
  },
  successMessage: {
    padding: '12px 16px',
    backgroundColor: '#d1fae5',
    border: '1px solid #a7f3d0',
    borderRadius: '8px',
    color: '#065f46',
    marginBottom: '24px',
  },
  errorMessage: {
    padding: '12px 16px',
    backgroundColor: '#fee2e2',
    border: '1px solid #fecaca',
    borderRadius: '8px',
    color: '#991b1b',
    marginBottom: '24px',
  },
  formCard: {
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: '24px',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
    marginBottom: '32px',
    border: '1px solid #e5e7eb',
  },
  sectionTitle: {
    fontSize: '20px',
    fontWeight: 600,
    color: '#1f2937',
    margin: '0 0 24px 0',
    display: 'flex',
    alignItems: 'center',
  },
  formGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '20px',
    marginBottom: '24px',
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
  },
  label: {
    fontSize: '14px',
    fontWeight: 500,
    color: '#374151',
    marginBottom: '8px',
  },
  input: {
    padding: '12px 16px',
    border: '1px solid #d1d5db',
    borderRadius: '8px',
    fontSize: '14px',
    transition: 'border-color 0.2s',
  },
  select: {
    padding: '12px 16px',
    border: '1px solid #d1d5db',
    borderRadius: '8px',
    fontSize: '14px',
    backgroundColor: 'white',
  },
  textarea: {
    padding: '12px 16px',
    border: '1px solid #d1d5db',
    borderRadius: '8px',
    fontSize: '14px',
    resize: 'vertical',
    minHeight: '100px',
  },
  formActions: {
    display: 'flex',
    gap: '12px',
    justifyContent: 'flex-end',
  },
  submitButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '12px 24px',
    backgroundColor: '#3b82f6',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  },
  cancelButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '12px 24px',
    backgroundColor: '#f3f4f6',
    color: '#374151',
    border: '1px solid #d1d5db',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  },
  sessionsSection: {
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: '24px',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
    border: '1px solid #e5e7eb',
  },
  sessionsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '20px',
  },
  sessionCard: {
    border: '1px solid #e5e7eb',
    borderRadius: '12px',
    padding: '20px',
    backgroundColor: '#fafafa',
    transition: 'transform 0.2s, box-shadow 0.2s',
  },
  sessionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '12px',
  },
  statusBadge: {
    padding: '4px 8px',
    borderRadius: '6px',
    fontSize: '12px',
    fontWeight: 500,
  },
  statusActive: {
    backgroundColor: '#d1fae5',
    color: '#065f46',
  },
  deleteButton: {
    background: 'none',
    border: 'none',
    color: '#ef4444',
    cursor: 'pointer',
    padding: '4px',
    borderRadius: '4px',
    transition: 'background-color 0.2s',
  },
  sessionTitle: {
    fontSize: '18px',
    fontWeight: 600,
    color: '#1f2937',
    margin: '0 0 8px 0',
  },
  sessionDescription: {
    fontSize: '14px',
    color: '#6b7280',
    margin: '0 0 16px 0',
    lineHeight: '1.5',
  },
  sessionMeta: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '12px',
    marginBottom: '12px',
  },
  metaItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    fontSize: '12px',
    color: '#6b7280',
  },
  sessionTags: {
    display: 'flex',
    gap: '8px',
  },
  tag: {
    padding: '4px 8px',
    backgroundColor: '#e5e7eb',
    color: '#374151',
    borderRadius: '6px',
    fontSize: '12px',
    fontWeight: 500,
  },
  emptyState: {
    textAlign: 'center',
    padding: '48px 24px',
    color: '#9ca3af',
  },
  emptyText: {
    fontSize: '16px',
    margin: 0,
  },
};

export default SessionScheduler; 