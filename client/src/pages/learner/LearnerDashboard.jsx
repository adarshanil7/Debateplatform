import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  Target, 
  Trophy, 
  Clock, 
  Users, 
  TrendingUp,
  Play,
  Calendar,
  Award,
  Star,
  ChevronRight,
  Search,
  Filter,
  GraduationCap,
  Zap,
  BarChart3
} from 'lucide-react';
import { useSessionContext } from '../../context/SessionContext';
import Achievements from '../../components/learner/Achievements';
import '../../styles/components.css';

const LearnerDashboard = () => {
  const sessionContext = useSessionContext();
  const {
    availableSessions = [],
    isLoading = false,
    fetchAvailableSessions = () => {}
  } = sessionContext || {};
  const [activeTab, setActiveTab] = useState('overview');
  const [userStats, setUserStats] = useState({
    sessionsCompleted: 0,
    totalSpeakingTime: 0,
    achievements: 0,
    currentStreak: 0
  });

  // Fetch user statistics
  useEffect(() => {
    fetchUserStats();
  }, []);

  const fetchUserStats = async () => {
    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        console.log('No auth token found, skipping stats fetch');
        return;
      }

      const response = await fetch('http://localhost:3001/api/user/achievements', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setUserStats({
            sessionsCompleted: data.data.speakingHistory?.length || 0,
            totalSpeakingTime: data.data.totalSpeakingTime || 0,
            achievements: data.data.achievements?.length || 0,
            currentStreak: calculateStreak(data.data.speakingHistory || [])
          });
        } else {
          console.log('API returned error:', data.error);
        }
      } else {
        console.log('HTTP error:', response.status);
      }
    } catch (error) {
      console.error('Error fetching user stats:', error);
      // Set default stats on error
      setUserStats({
        sessionsCompleted: 0,
        totalSpeakingTime: 0,
        achievements: 0,
        currentStreak: 0
      });
    }
  };

  const calculateStreak = (speakingHistory) => {
    if (!speakingHistory.length) return 0;

    const today = new Date();
    const oneDayMs = 24 * 60 * 60 * 1000;
    let streak = 0;

    // Sort by timestamp descending
    const sortedHistory = speakingHistory.sort((a, b) =>
      new Date(b.timestamp) - new Date(a.timestamp)
    );

    let currentDate = new Date(today);
    currentDate.setHours(0, 0, 0, 0);

    for (const session of sortedHistory) {
      const sessionDate = new Date(session.timestamp);
      sessionDate.setHours(0, 0, 0, 0);

      const daysDiff = Math.floor((currentDate - sessionDate) / oneDayMs);

      if (daysDiff === streak) {
        streak++;
        currentDate = new Date(sessionDate);
      } else if (daysDiff > streak) {
        break;
      }
    }

    return streak;
  };

  const formatTime = (milliseconds) => {
    const minutes = Math.floor(milliseconds / (1000 * 60));
    return `${minutes} min`;
  };

  const stats = [
    {
      title: 'Sessions Completed',
      value: userStats.sessionsCompleted.toString(),
      icon: BookOpen,
      color: '#3B82F6',
      change: '+' + Math.max(0, userStats.sessionsCompleted - 20),
      bg: 'rgba(59, 130, 246, 0.1)'
    },
    {
      title: 'Current Streak',
      value: `${userStats.currentStreak} days`,
      icon: Target,
      color: '#10B981',
      change: userStats.currentStreak > 0 ? '+1' : '0',
      bg: 'rgba(16, 185, 129, 0.1)'
    },
    {
      title: 'Achievements',
      value: userStats.achievements.toString(),
      icon: Trophy,
      color: '#F59E0B',
      change: '+' + Math.max(0, userStats.achievements - 5),
      bg: 'rgba(245, 158, 11, 0.1)'
    },
    {
      title: 'Speaking Time',
      value: formatTime(userStats.totalSpeakingTime),
      icon: Clock,
      color: '#8B5CF6',
      change: '+' + Math.floor(userStats.totalSpeakingTime / (1000 * 60 * 10)) + ' min',
      bg: 'rgba(139, 92, 246, 0.1)'
    }
  ];

  // Use real available sessions only
  const displaySessions = Array.isArray(availableSessions) ? availableSessions : [];

  const formatSessionTime = (session) => {
    if (!session || !session.scheduledDate) return 'TBD';

    try {
      const sessionDate = new Date(session.scheduledDate);
      const today = new Date();
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      if (sessionDate.toDateString() === today.toDateString()) {
        return 'Today';
      } else if (sessionDate.toDateString() === tomorrow.toDateString()) {
        return 'Tomorrow';
      } else {
        return sessionDate.toLocaleDateString();
      }
    } catch (error) {
      console.error('Error formatting session time:', error);
      return 'TBD';
    }
  };

  const getSessionStatus = (session) => {
    if (!session) return 'Unknown';
    if (session.status === 'active') return 'Live Now';
    if (session.isUpcoming) return 'Starting Soon';
    return 'Scheduled';
  };

  // Show loading state if context is not ready
  if (!sessionContext) {
    return (
      <div className="dashboard-layout">
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div className="spinner"></div>
            <span>Loading dashboard...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-layout">
      <div className="dashboard-container">
        {/* Header */}
        <div className="dashboard-header">
          <div className="dashboard-title-section">
            <h1>My Learning Tracking</h1>
            <p>Track your progress, achievements, and speaking development</p>
          </div>
          <div className="dashboard-actions">
            <button className="btn btn-secondary">
              <BarChart3 size={20} />
              View Analytics
            </button>
            <button
              className="btn btn-primary"
              onClick={() => window.location.href = '/'}
            >
              <Play size={20} />
              Browse Voice Rooms
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div style={{
          display: 'flex',
          gap: '8px',
          marginBottom: '24px',
          borderBottom: '1px solid #e2e8f0',
          paddingBottom: '16px'
        }}>
          <button
            onClick={() => setActiveTab('overview')}
            style={{
              padding: '8px 16px',
              border: 'none',
              borderRadius: '6px',
              background: activeTab === 'overview' ? '#3b82f6' : 'transparent',
              color: activeTab === 'overview' ? 'white' : '#64748b',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500'
            }}
          >
            <BarChart3 size={16} style={{ marginRight: '4px' }} />
            Progress Overview
          </button>
          <button
            onClick={() => setActiveTab('achievements')}
            style={{
              padding: '8px 16px',
              border: 'none',
              borderRadius: '6px',
              background: activeTab === 'achievements' ? '#3b82f6' : 'transparent',
              color: activeTab === 'achievements' ? 'white' : '#64748b',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500'
            }}
          >
            <Award size={16} style={{ marginRight: '4px' }} />
            Achievements & Feedback
          </button>
          <button
            onClick={() => setActiveTab('history')}
            style={{
              padding: '8px 16px',
              border: 'none',
              borderRadius: '6px',
              background: activeTab === 'history' ? '#3b82f6' : 'transparent',
              color: activeTab === 'history' ? 'white' : '#64748b',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500'
            }}
          >
            <Clock size={16} style={{ marginRight: '4px' }} />
            Learning History
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <>
            {/* Stats Cards */}
        <div className="stats-grid">
          {stats.map((stat, index) => (
            <div key={index} className="stat-card" style={{ '--stat-color': stat.color, '--stat-bg': stat.bg }}>
              <div className="stat-header">
                <div className="stat-icon" style={{ backgroundColor: stat.bg }}>
                  <stat.icon size={24} color={stat.color} />
                </div>
                <div className="stat-change">
                  {stat.change}
                </div>
              </div>
              <h3 className="stat-value">{stat.value}</h3>
              <p className="stat-title">{stat.title}</p>
            </div>
          ))}
        </div>

        {/* Main Content */}
        <div className="content-grid">
          {/* Recent Learning Activity */}
          <div className="section-card">
            <div className="section-header">
              <h2 className="section-title">Recent Learning Activity</h2>
              <div className="section-actions">
                <button
                  className="btn btn-primary"
                  onClick={() => window.location.href = '/'}
                >
                  <Play size={16} />
                  Join Voice Room
                </button>
              </div>
            </div>
            <div>
              {userStats.sessionsCompleted === 0 ? (
                <div style={{
                  textAlign: 'center',
                  padding: '48px 24px',
                  color: '#64748b'
                }}>
                  <GraduationCap size={48} style={{ marginBottom: '16px', opacity: 0.5 }} />
                  <h3 style={{ margin: '0 0 8px 0', fontSize: '18px', fontWeight: '600' }}>Start Your Learning Journey</h3>
                  <p style={{ margin: '0 0 16px 0', fontSize: '14px' }}>Join voice rooms to begin tracking your progress!</p>
                  <button
                    className="btn btn-primary"
                    onClick={() => window.location.href = '/'}
                  >
                    <Play size={16} />
                    Browse Voice Rooms
                  </button>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div style={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    borderRadius: '12px',
                    padding: '20px',
                    color: 'white'
                  }}>
                    <h3 style={{ margin: '0 0 12px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Clock size={20} />
                      Speaking Progress
                    </h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '16px' }}>
                      <div>
                        <div style={{ fontSize: '24px', fontWeight: 'bold' }}>{formatTime(userStats.totalSpeakingTime)}</div>
                        <div style={{ fontSize: '14px', opacity: 0.8 }}>Total Speaking Time</div>
                      </div>
                      <div>
                        <div style={{ fontSize: '24px', fontWeight: 'bold' }}>{userStats.sessionsCompleted}</div>
                        <div style={{ fontSize: '14px', opacity: 0.8 }}>Sessions Joined</div>
                      </div>
                      <div>
                        <div style={{ fontSize: '24px', fontWeight: 'bold' }}>{userStats.currentStreak}</div>
                        <div style={{ fontSize: '14px', opacity: 0.8 }}>Day Streak</div>
                      </div>
                    </div>
                  </div>

                  <div style={{
                    background: '#f8fafc',
                    borderRadius: '12px',
                    padding: '20px',
                    textAlign: 'center'
                  }}>
                    <h4 style={{ margin: '0 0 8px 0', color: '#374151' }}>Ready for your next session?</h4>
                    <p style={{ margin: '0 0 16px 0', color: '#6b7280', fontSize: '14px' }}>
                      Join live voice rooms with expert teachers
                    </p>
                    <button
                      className="btn btn-primary"
                      onClick={() => window.location.href = '/'}
                    >
                      <Play size={16} />
                      Browse Voice Rooms
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>


        </div>

        {/* Progress Section */}
        <div className="progress-section">
          <h2 className="section-title" style={{ marginBottom: '24px' }}>Learning Progress</h2>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: '85%' }}></div>
          </div>
          <div className="progress-stats">
            <div className="progress-stat">
              <span className="progress-label">This Week</span>
              <span className="progress-value">85%</span>
            </div>
            <div className="progress-stat">
              <span className="progress-label">This Month</span>
              <span className="progress-value">78%</span>
            </div>
            <div className="progress-stat">
              <span className="progress-label">Overall</span>
              <span className="progress-value">92%</span>
            </div>
          </div>
        </div>
          </>
        )}

        {/* Achievements Tab */}
        {activeTab === 'achievements' && (
          <Achievements />
        )}

        {/* Learning History Tab */}
        {activeTab === 'history' && (
          <div style={{ padding: '20px' }}>
            <h2 style={{ margin: '0 0 20px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Clock size={24} />
              Learning History
            </h2>

            {userStats.sessionsCompleted === 0 ? (
              <div style={{
                textAlign: 'center',
                padding: '60px 20px',
                background: '#f8fafc',
                borderRadius: '12px',
                color: '#6b7280'
              }}>
                <Clock size={48} style={{ margin: '0 auto 16px', opacity: 0.5 }} />
                <h3 style={{ margin: '0 0 8px 0', fontSize: '18px', fontWeight: '600' }}>No Learning History Yet</h3>
                <p style={{ margin: '0 0 20px 0', fontSize: '14px' }}>
                  Start joining voice rooms to build your learning history!
                </p>
                <button
                  className="btn btn-primary"
                  onClick={() => window.location.href = '/'}
                >
                  <Play size={16} />
                  Browse Voice Rooms
                </button>
              </div>
            ) : (
              <div style={{
                background: 'white',
                borderRadius: '12px',
                padding: '24px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
              }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '24px' }}>
                  <div style={{ textAlign: 'center', padding: '16px', background: '#f0f9ff', borderRadius: '8px' }}>
                    <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#0369a1' }}>{userStats.sessionsCompleted}</div>
                    <div style={{ fontSize: '14px', color: '#64748b' }}>Total Sessions</div>
                  </div>
                  <div style={{ textAlign: 'center', padding: '16px', background: '#f0fdf4', borderRadius: '8px' }}>
                    <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#059669' }}>{formatTime(userStats.totalSpeakingTime)}</div>
                    <div style={{ fontSize: '14px', color: '#64748b' }}>Speaking Time</div>
                  </div>
                  <div style={{ textAlign: 'center', padding: '16px', background: '#fefce8', borderRadius: '8px' }}>
                    <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#ca8a04' }}>{userStats.currentStreak}</div>
                    <div style={{ fontSize: '14px', color: '#64748b' }}>Day Streak</div>
                  </div>
                </div>

                <div style={{ textAlign: 'center', color: '#6b7280' }}>
                  <p style={{ margin: 0, fontSize: '14px' }}>
                    Detailed session history will be available as you participate in more voice rooms.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default LearnerDashboard; 