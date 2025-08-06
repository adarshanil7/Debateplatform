import React, { useState } from 'react';
import { 
  Calendar, 
  Clock, 
  Users, 
  BookOpen, 
  Plus, 
  Edit, 
  Trash2,
  Play,
  Pause,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

const SessionScheduler = () => {
  const [sessions, setSessions] = useState([
    {
      id: 1,
      title: 'Climate Change Policy Debate',
      topic: 'Environmental Policy',
      date: '2024-01-15',
      startTime: '14:30',
      endTime: '16:00',
      maxParticipants: 12,
      currentParticipants: 6,
      status: 'scheduled',
      roomId: 'climate-change-debate-001',
      description: 'Discussing the impact of climate change policies on economic growth'
    },
    {
      id: 2,
      title: 'IELTS Speaking Practice',
      topic: 'English Language',
      date: '2024-01-16',
      startTime: '10:00',
      endTime: '11:30',
      maxParticipants: 8,
      currentParticipants: 4,
      status: 'live',
      roomId: 'ielts-speaking-001',
      description: 'Practice IELTS speaking test with real-time feedback'
    },
    {
      id: 3,
      title: 'Remote Work Benefits Debate',
      topic: 'Business & Technology',
      date: '2024-01-17',
      startTime: '15:00',
      endTime: '16:30',
      maxParticipants: 10,
      currentParticipants: 0,
      status: 'scheduled',
      roomId: 'remote-work-debate-001',
      description: 'Debating the pros and cons of remote work policies'
    }
  ]);

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingSession, setEditingSession] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    topic: '',
    date: '',
    startTime: '',
    endTime: '',
    maxParticipants: 10,
    description: ''
  });

  const handleCreateSession = () => {
    const newSession = {
      id: Date.now(),
      ...formData,
      currentParticipants: 0,
      status: 'scheduled',
      roomId: `${formData.title.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`
    };

    setSessions([...sessions, newSession]);
    setShowCreateForm(false);
    setFormData({
      title: '',
      topic: '',
      date: '',
      startTime: '',
      endTime: '',
      maxParticipants: 10,
      description: ''
    });
  };

  const handleEditSession = (session) => {
    setEditingSession(session);
    setFormData({
      title: session.title,
      topic: session.topic,
      date: session.date,
      startTime: session.startTime,
      endTime: session.endTime,
      maxParticipants: session.maxParticipants,
      description: session.description
    });
    setShowCreateForm(true);
  };

  const handleUpdateSession = () => {
    setSessions(sessions.map(session => 
      session.id === editingSession.id 
        ? { ...session, ...formData }
        : session
    ));
    setShowCreateForm(false);
    setEditingSession(null);
    setFormData({
      title: '',
      topic: '',
      date: '',
      startTime: '',
      endTime: '',
      maxParticipants: 10,
      description: ''
    });
  };

  const handleDeleteSession = (sessionId) => {
    setSessions(sessions.filter(session => session.id !== sessionId));
  };

  const handleStartSession = (session) => {
    setSessions(sessions.map(s => 
      s.id === session.id ? { ...s, status: 'live' } : s
    ));
  };

  const handleEndSession = (session) => {
    setSessions(sessions.map(s => 
      s.id === session.id ? { ...s, status: 'ended' } : s
    ));
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'scheduled': return '#F59E0B';
      case 'live': return '#10B981';
      case 'ended': return '#6B7280';
      default: return '#6B7280';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'scheduled': return <Clock size={16} />;
      case 'live': return <Play size={16} />;
      case 'ended': return <CheckCircle size={16} />;
      default: return <AlertCircle size={16} />;
    }
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Session Scheduler</h1>
          <p style={styles.subtitle}>Schedule and manage voice room sessions</p>
        </div>
        <button 
          onClick={() => setShowCreateForm(true)}
          style={styles.createButton}
        >
          <Plus size={20} />
          Create Session
        </button>
      </div>

      {/* Create/Edit Form */}
      {showCreateForm && (
        <div style={styles.formOverlay}>
          <div style={styles.formContainer}>
            <div style={styles.formHeader}>
              <h2 style={styles.formTitle}>
                {editingSession ? 'Edit Session' : 'Create New Session'}
              </h2>
              <button 
                onClick={() => {
                  setShowCreateForm(false);
                  setEditingSession(null);
                  setFormData({
                    title: '',
                    topic: '',
                    date: '',
                    startTime: '',
                    endTime: '',
                    maxParticipants: 10,
                    description: ''
                  });
                }}
                style={styles.closeButton}
              >
                ×
              </button>
            </div>
            
            <div style={styles.formGrid}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Session Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  style={styles.input}
                  placeholder="Enter session title"
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Topic</label>
                <input
                  type="text"
                  value={formData.topic}
                  onChange={(e) => setFormData({...formData, topic: e.target.value})}
                  style={styles.input}
                  placeholder="Enter topic"
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Date</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({...formData, date: e.target.value})}
                  style={styles.input}
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Start Time</label>
                <input
                  type="time"
                  value={formData.startTime}
                  onChange={(e) => setFormData({...formData, startTime: e.target.value})}
                  style={styles.input}
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>End Time</label>
                <input
                  type="time"
                  value={formData.endTime}
                  onChange={(e) => setFormData({...formData, endTime: e.target.value})}
                  style={styles.input}
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Max Participants</label>
                <input
                  type="number"
                  value={formData.maxParticipants}
                  onChange={(e) => setFormData({...formData, maxParticipants: parseInt(e.target.value)})}
                  style={styles.input}
                  min="1"
                  max="20"
                />
              </div>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                style={styles.textarea}
                placeholder="Enter session description"
                rows="3"
              />
            </div>

            <div style={styles.formActions}>
              <button 
                onClick={editingSession ? handleUpdateSession : handleCreateSession}
                style={styles.saveButton}
                disabled={!formData.title || !formData.date || !formData.startTime}
              >
                {editingSession ? 'Update Session' : 'Create Session'}
              </button>
              <button 
                onClick={() => {
                  setShowCreateForm(false);
                  setEditingSession(null);
                }}
                style={styles.cancelButton}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sessions List */}
      <div style={styles.sessionsGrid}>
        {sessions.map((session) => (
          <div key={session.id} style={styles.sessionCard}>
            <div style={styles.sessionHeader}>
              <div style={styles.sessionInfo}>
                <h3 style={styles.sessionTitle}>{session.title}</h3>
                <p style={styles.sessionTopic}>{session.topic}</p>
              </div>
              <div style={styles.sessionStatus}>
                <span style={{
                  ...styles.statusBadge,
                  backgroundColor: getStatusColor(session.status) + '20',
                  color: getStatusColor(session.status)
                }}>
                  {getStatusIcon(session.status)}
                  {session.status}
                </span>
              </div>
            </div>

            <div style={styles.sessionDetails}>
              <div style={styles.sessionMeta}>
                <span style={styles.metaItem}>
                  <Calendar size={16} />
                  {new Date(session.date).toLocaleDateString()}
                </span>
                <span style={styles.metaItem}>
                  <Clock size={16} />
                  {session.startTime} - {session.endTime}
                </span>
                <span style={styles.metaItem}>
                  <Users size={16} />
                  {session.currentParticipants}/{session.maxParticipants}
                </span>
              </div>

              <p style={styles.sessionDescription}>{session.description}</p>
            </div>

            <div style={styles.sessionActions}>
              {session.status === 'scheduled' && (
                <button 
                  onClick={() => handleStartSession(session)}
                  style={styles.startButton}
                >
                  <Play size={16} />
                  Start Session
                </button>
              )}
              
              {session.status === 'live' && (
                <button 
                  onClick={() => handleEndSession(session)}
                  style={styles.endButton}
                >
                  <Pause size={16} />
                  End Session
                </button>
              )}

              <button 
                onClick={() => handleEditSession(session)}
                style={styles.editButton}
              >
                <Edit size={16} />
              </button>

              <button 
                onClick={() => handleDeleteSession(session.id)}
                style={styles.deleteButton}
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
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
    margin: '0 0 0.5rem 0'
  },
  subtitle: {
    fontSize: '1.1rem',
    color: '#64748B',
    margin: '0'
  },
  createButton: {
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
  formOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000
  },
  formContainer: {
    backgroundColor: 'white',
    borderRadius: '16px',
    padding: '2rem',
    width: '90%',
    maxWidth: '600px',
    maxHeight: '90vh',
    overflow: 'auto'
  },
  formHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1.5rem'
  },
  formTitle: {
    fontSize: '1.5rem',
    fontWeight: '600',
    color: '#1E293B',
    margin: 0
  },
  closeButton: {
    backgroundColor: 'transparent',
    border: 'none',
    fontSize: '1.5rem',
    color: '#64748B',
    cursor: 'pointer',
    padding: '0.5rem'
  },
  formGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1rem',
    marginBottom: '1rem'
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem'
  },
  label: {
    fontSize: '0.875rem',
    fontWeight: '600',
    color: '#374151'
  },
  input: {
    padding: '0.75rem',
    border: '1px solid #D1D5DB',
    borderRadius: '8px',
    fontSize: '0.875rem',
    fontFamily: 'inherit'
  },
  textarea: {
    padding: '0.75rem',
    border: '1px solid #D1D5DB',
    borderRadius: '8px',
    fontSize: '0.875rem',
    fontFamily: 'inherit',
    resize: 'vertical'
  },
  formActions: {
    display: 'flex',
    gap: '1rem',
    justifyContent: 'flex-end',
    marginTop: '1.5rem'
  },
  saveButton: {
    padding: '0.75rem 1.5rem',
    backgroundColor: '#10B981',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '0.875rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  },
  cancelButton: {
    padding: '0.75rem 1.5rem',
    backgroundColor: 'transparent',
    color: '#64748B',
    border: '1px solid #D1D5DB',
    borderRadius: '8px',
    fontSize: '0.875rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  },
  sessionsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
    gap: '1.5rem'
  },
  sessionCard: {
    backgroundColor: 'white',
    borderRadius: '16px',
    padding: '1.5rem',
    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)',
    border: '1px solid #E2E8F0',
    transition: 'all 0.3s ease'
  },
  sessionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '1rem'
  },
  sessionInfo: {
    flex: '1'
  },
  sessionTitle: {
    fontSize: '1.125rem',
    fontWeight: '600',
    color: '#1E293B',
    margin: '0 0 0.25rem 0'
  },
  sessionTopic: {
    fontSize: '0.875rem',
    color: '#64748B',
    margin: 0
  },
  sessionStatus: {
    display: 'flex',
    alignItems: 'center'
  },
  statusBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.25rem',
    padding: '0.25rem 0.75rem',
    borderRadius: '20px',
    fontSize: '0.75rem',
    fontWeight: '600',
    textTransform: 'capitalize'
  },
  sessionDetails: {
    marginBottom: '1rem'
  },
  sessionMeta: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '1rem',
    marginBottom: '0.75rem'
  },
  metaItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.25rem',
    fontSize: '0.875rem',
    color: '#64748B'
  },
  sessionDescription: {
    fontSize: '0.875rem',
    color: '#374151',
    margin: 0,
    lineHeight: '1.5'
  },
  sessionActions: {
    display: 'flex',
    gap: '0.5rem',
    justifyContent: 'flex-end'
  },
  startButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.25rem',
    padding: '0.5rem 1rem',
    backgroundColor: '#10B981',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    fontSize: '0.75rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  },
  endButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.25rem',
    padding: '0.5rem 1rem',
    backgroundColor: '#EF4444',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    fontSize: '0.75rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  },
  editButton: {
    padding: '0.5rem',
    backgroundColor: 'transparent',
    color: '#3B82F6',
    border: '1px solid #3B82F6',
    borderRadius: '6px',
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  },
  deleteButton: {
    padding: '0.5rem',
    backgroundColor: 'transparent',
    color: '#EF4444',
    border: '1px solid #EF4444',
    borderRadius: '6px',
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  }
};

export default SessionScheduler;
