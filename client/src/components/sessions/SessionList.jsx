import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  Grid, 
  List, 
  Calendar,
  Clock,
  Users,
  BookOpen,
  MessageSquare
} from 'lucide-react';
import SessionCard from './SessionCard.jsx';

const SessionList = ({ sessions = [], onSessionClick }) => {
  const [filteredSessions, setFilteredSessions] = useState(sessions);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedLevel, setSelectedLevel] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [viewMode, setViewMode] = useState('grid');
  const [sortBy, setSortBy] = useState('date');

  useEffect(() => {
    filterSessions();
  }, [sessions, searchTerm, selectedType, selectedLevel, selectedStatus, sortBy]);

  const filterSessions = () => {
    let filtered = [...sessions];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(session =>
        session.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        session.teacher.toLowerCase().includes(searchTerm.toLowerCase()) ||
        session.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Type filter
    if (selectedType !== 'all') {
      filtered = filtered.filter(session => session.type === selectedType);
    }

    // Level filter
    if (selectedLevel !== 'all') {
      filtered = filtered.filter(session => session.level === selectedLevel);
    }

    // Status filter
    if (selectedStatus !== 'all') {
      filtered = filtered.filter(session => session.status === selectedStatus);
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'date':
          return new Date(a.date) - new Date(b.date);
        case 'title':
          return a.title.localeCompare(b.title);
        case 'teacher':
          return a.teacher.localeCompare(b.teacher);
        case 'participants':
          return b.participants - a.participants;
        default:
          return 0;
      }
    });

    setFilteredSessions(filtered);
  };

  const handleSessionClick = (session) => {
    if (onSessionClick) {
      onSessionClick(session);
    }
  };

  const getTypeIcon = (type) => {
    return type === 'IELTS' ? <BookOpen size={16} /> : <MessageSquare size={16} />;
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <h2 style={styles.title}>Available Sessions</h2>
          <span style={styles.count}>{filteredSessions.length} sessions found</span>
        </div>
        <div style={styles.headerRight}>
          <div style={styles.viewToggle}>
            <button
              onClick={() => setViewMode('grid')}
              style={{
                ...styles.viewButton,
                ...(viewMode === 'grid' && styles.viewButtonActive)
              }}
            >
              <Grid size={16} />
            </button>
            <button
              onClick={() => setViewMode('list')}
              style={{
                ...styles.viewButton,
                ...(viewMode === 'list' && styles.viewButtonActive)
              }}
            >
              <List size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div style={styles.filters}>
        <div style={styles.searchContainer}>
          <Search size={20} color="#64748B" />
          <input
            type="text"
            placeholder="Search sessions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={styles.searchInput}
          />
        </div>

        <div style={styles.filterGroup}>
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            style={styles.filterSelect}
          >
            <option value="all">All Types</option>
            <option value="debate">Debate</option>
            <option value="IELTS">IELTS</option>
          </select>

          <select
            value={selectedLevel}
            onChange={(e) => setSelectedLevel(e.target.value)}
            style={styles.filterSelect}
          >
            <option value="all">All Levels</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            style={styles.filterSelect}
          >
            <option value="all">All Status</option>
            <option value="upcoming">Upcoming</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            style={styles.filterSelect}
          >
            <option value="date">Sort by Date</option>
            <option value="title">Sort by Title</option>
            <option value="teacher">Sort by Teacher</option>
            <option value="participants">Sort by Participants</option>
          </select>
        </div>
      </div>

      {/* Sessions Grid/List */}
      {filteredSessions.length === 0 ? (
        <div style={styles.emptyState}>
          <div style={styles.emptyIcon}>
            <Calendar size={48} color="#94A3B8" />
          </div>
          <h3 style={styles.emptyTitle}>No sessions found</h3>
          <p style={styles.emptyText}>
            Try adjusting your search criteria or filters to find more sessions.
          </p>
        </div>
      ) : (
        <div style={{
          ...styles.sessionsContainer,
          ...(viewMode === 'list' && styles.sessionsList)
        }}>
          {filteredSessions.map((session) => (
            <div
              key={session.id}
              onClick={() => handleSessionClick(session)}
              style={viewMode === 'list' ? styles.listItem : undefined}
            >
              <SessionCard session={session} />
            </div>
          ))}
        </div>
      )}

      {/* Quick Stats */}
      {filteredSessions.length > 0 && (
        <div style={styles.stats}>
          <div style={styles.statItem}>
            <Users size={16} color="#64748B" />
            <span style={styles.statText}>
              {filteredSessions.reduce((sum, session) => sum + session.participants, 0)} total participants
            </span>
          </div>
          <div style={styles.statItem}>
            <Clock size={16} color="#64748B" />
            <span style={styles.statText}>
              {filteredSessions.reduce((sum, session) => sum + session.duration, 0)} total minutes
            </span>
          </div>
          <div style={styles.statItem}>
            <MessageSquare size={16} color="#64748B" />
            <span style={styles.statText}>
              {filteredSessions.filter(s => s.type === 'debate').length} debate sessions
            </span>
          </div>
          <div style={styles.statItem}>
            <BookOpen size={16} color="#64748B" />
            <span style={styles.statText}>
              {filteredSessions.filter(s => s.type === 'IELTS').length} IELTS sessions
            </span>
          </div>
        </div>
      )}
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
  headerLeft: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem'
  },
  title: {
    fontSize: '2rem',
    fontWeight: '700',
    color: '#1E293B',
    margin: '0'
  },
  count: {
    fontSize: '0.875rem',
    color: '#64748B'
  },
  headerRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem'
  },
  viewToggle: {
    display: 'flex',
    backgroundColor: '#E2E8F0',
    borderRadius: '8px',
    padding: '0.25rem'
  },
  viewButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '36px',
    height: '36px',
    border: 'none',
    backgroundColor: 'transparent',
    color: '#64748B',
    borderRadius: '6px',
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  },
  viewButtonActive: {
    backgroundColor: 'white',
    color: '#3B82F6',
    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
  },
  filters: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
    marginBottom: '2rem',
    padding: '1.5rem',
    backgroundColor: 'white',
    borderRadius: '12px',
    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.05)',
    border: '1px solid #E2E8F0'
  },
  searchContainer: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center'
  },
  searchInput: {
    width: '100%',
    padding: '0.75rem 1rem 0.75rem 2.5rem',
    border: '1px solid #D1D5DB',
    borderRadius: '8px',
    fontSize: '1rem',
    fontFamily: 'inherit',
    outline: 'none',
    transition: 'all 0.3s ease'
  },
  filterGroup: {
    display: 'flex',
    gap: '1rem',
    flexWrap: 'wrap'
  },
  filterSelect: {
    padding: '0.5rem 1rem',
    border: '1px solid #D1D5DB',
    borderRadius: '6px',
    fontSize: '0.875rem',
    backgroundColor: 'white',
    cursor: 'pointer',
    outline: 'none',
    transition: 'all 0.3s ease',
    minWidth: '120px'
  },
  sessionsContainer: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
    gap: '1.5rem',
    marginBottom: '2rem'
  },
  sessionsList: {
    gridTemplateColumns: '1fr',
    gap: '1rem'
  },
  listItem: {
    backgroundColor: 'white',
    borderRadius: '12px',
    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.05)',
    border: '1px solid #E2E8F0',
    overflow: 'hidden'
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '4rem 2rem',
    textAlign: 'center'
  },
  emptyIcon: {
    marginBottom: '1rem'
  },
  emptyTitle: {
    fontSize: '1.5rem',
    fontWeight: '600',
    color: '#374151',
    margin: '0 0 0.5rem 0'
  },
  emptyText: {
    fontSize: '1rem',
    color: '#6B7280',
    margin: '0'
  },
  stats: {
    display: 'flex',
    justifyContent: 'center',
    gap: '2rem',
    padding: '1.5rem',
    backgroundColor: 'white',
    borderRadius: '12px',
    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.05)',
    border: '1px solid #E2E8F0'
  },
  statItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem'
  },
  statText: {
    fontSize: '0.875rem',
    color: '#64748B',
    fontWeight: '500'
  }
};

export default SessionList;
