import React, { useState } from 'react';
import { 
  Users, 
  Calendar, 
  BookOpen, 
  BarChart3, 
  MessageSquare, 
  Clock, 
  TrendingUp,
  Plus,
  Search,
  Filter,
  MoreVertical,
  GraduationCap,
  Settings,
  Play,
  Pause,
  CheckCircle
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import TeacherStatusBanner from '../../components/teacher/TeacherStatusBanner';
import '../../styles/components.css';

const TeacherDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');

  const stats = [
    { title: 'Active Sessions', value: '12', icon: BookOpen, color: '#3B82F6', change: '+2', bg: 'rgba(59, 130, 246, 0.1)' },
    { title: 'Total Students', value: '156', icon: Users, color: '#10B981', change: '+8', bg: 'rgba(16, 185, 129, 0.1)' },
    { title: 'Scheduled Debates', value: '8', icon: Calendar, color: '#F59E0B', change: '+3', bg: 'rgba(245, 158, 11, 0.1)' },
    { title: 'Avg. Performance', value: '87%', icon: TrendingUp, color: '#8B5CF6', change: '+5%', bg: 'rgba(139, 92, 246, 0.1)' }
  ];

  const recentSessions = [
    { id: 1, title: 'IELTS Speaking Practice', type: 'IELTS', students: 12, time: '2:30 PM', status: 'active' },
    { id: 2, title: 'Climate Change Debate', type: 'Debate', students: 8, time: '4:00 PM', status: 'upcoming' },
    { id: 3, title: 'Academic Writing', type: 'IELTS', students: 15, time: '10:00 AM', status: 'completed' },
    { id: 4, title: 'Technology Ethics', type: 'Debate', students: 10, time: '1:00 PM', status: 'upcoming' }
  ];

  const quickActions = [
    { title: 'Create Session', icon: Plus, color: '#3B82F6', action: 'create' },
    { title: 'Schedule Debate', icon: Calendar, color: '#10B981', action: 'schedule' },
    { title: 'View Analytics', icon: BarChart3, color: '#F59E0B', action: 'analytics' },
    { title: 'Student Messages', icon: MessageSquare, color: '#8B5CF6', action: 'messages' }
  ];

  return (
    <div className="dashboard-layout">
      <div className="dashboard-container">
        {/* Header */}
        <div className="dashboard-header">
          <div className="dashboard-title-section">
            <h1>Teacher Dashboard</h1>
            <p>Welcome back, Sarah! Ready to inspire your students today?</p>
          </div>
          <div className="dashboard-actions">
            <button className="btn btn-secondary">
              <BarChart3 size={20} />
              Analytics
            </button>
            <button
              className="btn btn-primary"
              disabled={user?.teacherStatus !== 'approved'}
              style={{
                opacity: user?.teacherStatus !== 'approved' ? 0.5 : 1,
                cursor: user?.teacherStatus !== 'approved' ? 'not-allowed' : 'pointer'
              }}
            >
              <Plus size={20} />
              New Session
            </button>
          </div>
        </div>

        {/* Teacher Status Banner */}
        <TeacherStatusBanner user={user} />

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
          {/* Recent Sessions */}
          <div className="section-card">
            <div className="section-header">
              <h2 className="section-title">Recent Sessions</h2>
              <div className="section-actions">
                <button className="btn-icon">
                  <Search size={16} />
                </button>
                <button className="btn-icon">
                  <Filter size={16} />
                </button>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {recentSessions.map((session) => (
                <div key={session.id} className="item-card">
                  <div className="item-header">
                    <div>
                      <h3 className="item-title">{session.title}</h3>
                      <p className="item-subtitle">{session.students} students enrolled</p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span className={`item-badge ${
                        session.status === 'active' ? 'badge-success' : 
                        session.status === 'upcoming' ? 'badge-warning' : 'badge-secondary'
                      }`}>
                        {session.status === 'active' && <Play size={12} />}
                        {session.status === 'upcoming' && <Clock size={12} />}
                        {session.status === 'completed' && <CheckCircle size={12} />}
                        {session.status}
                      </span>
                      <button className="btn-icon">
                        <MoreVertical size={16} />
                      </button>
                    </div>
                  </div>
                  <div className="item-meta">
                    <span className="item-badge badge-primary">{session.type}</span>
                    <span style={{ fontSize: '14px', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Clock size={14} />
                      {session.time}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="section-card">
            <div className="section-header">
              <h2 className="section-title">Quick Actions</h2>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
              {quickActions.map((action, index) => (
                <button key={index} className="action-card">
                  <div className="action-icon" style={{ backgroundColor: action.color + '20' }}>
                    <action.icon size={24} color={action.color} />
                  </div>
                  <span className="action-title">{action.title}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Today's Schedule */}
        <div className="section-card" style={{ gridColumn: '1 / -1' }}>
          <div className="section-header">
            <h2 className="section-title">Today's Schedule</h2>
            <div className="section-actions">
              <button className="btn-icon">
                <Search size={16} />
              </button>
              <button className="btn-icon">
                <Filter size={16} />
              </button>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="item-card">
              <div className="item-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '12px',
                    background: 'rgba(16, 185, 129, 0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <Clock size={24} color="#10B981" />
                  </div>
                  <div>
                    <h3 className="item-title">IELTS Speaking Practice</h3>
                    <p className="item-subtitle">Advanced level students • Room 3</p>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span className="item-badge badge-success">
                    <Play size={12} />
                    Active
                  </span>
                  <span style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>09:00 - 10:30</span>
                </div>
              </div>
            </div>
            <div className="item-card">
              <div className="item-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '12px',
                    background: 'rgba(245, 158, 11, 0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <MessageSquare size={24} color="#F59E0B" />
                  </div>
                  <div>
                    <h3 className="item-title">Debate: AI in Education</h3>
                    <p className="item-subtitle">Intermediate level • Main Hall</p>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span className="item-badge badge-warning">
                    <Clock size={12} />
                    Upcoming
                  </span>
                  <span style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>11:00 - 12:30</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard; 