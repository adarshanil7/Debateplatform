// client/src/pages/public/Home.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import SessionCard from '../../components/sessions/SessionCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function Home() {
  const { getUserRole } = useAuth();
  const navigate = useNavigate();
  const [sessions, setSessions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    async function fetchSessions() {
      try {
        // Get only available sessions from approved teachers
        const token = localStorage.getItem('authToken');

        // Try to fetch sessions regardless of authentication status
        const headers = {
          'Content-Type': 'application/json'
        };

        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }

        const response = await fetch('http://localhost:3001/api/sessions/available', {
          headers
        });

        if (response.ok) {
          const data = await response.json();
          if (data.success) {
            console.log('Fetched sessions:', data.data);
            setSessions(data.data || []);
          } else {
            console.error('API error:', data.error);
            setSessions([]);
          }
        } else {
          console.error('HTTP error:', response.status);
          setSessions([]);
        }
      } catch (err) {
        console.error("Failed to fetch sessions", err);
        setSessions([]);
      } finally {
        setIsLoading(false);
      }
    }
    fetchSessions();
  }, []);

  const filteredSessions = sessions.filter(session => {
    if (filter === 'all') return true;
    return session.category === filter;
  });

  const groupedSessions = filteredSessions.reduce((acc, session) => {
    (acc[session.category] = acc[session.category] || []).push(session);
    return acc;
  }, {});

  if (isLoading) {
    return <LoadingSpinner size="large" text="Loading sessions..." />;
  }
  
  return (
    <div className="w-full">
      {/* Hero Section */}
      <div className="card card--hero">
        <div style={{ flex: 1, minWidth: '300px' }}>
          <h1 className="card__section-title" style={{ marginBottom: 'var(--space-4)' }}>
            Live Voice Rooms 🎙️
          </h1>
          <p style={{
            fontSize: 'var(--text-xl)',
            color: 'var(--gray-600)',
            marginBottom: 'var(--space-6)',
            lineHeight: 1.6
          }}>
            Join real-time voice conversations with expert teachers. Practice speaking, debate, and improve your communication skills!
          </p>
          {getUserRole && getUserRole() === 'teacher' && (
            <button
              onClick={() => navigate('/teacher/scheduler')}
              className="btn btn--primary"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--space-2)' }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="16"></line>
                <line x1="8" y1="12" x2="16" y2="12"></line>
              </svg>
              Create New Session
            </button>
          )}
        </div>
        <div style={{ 
          minWidth: '200px', 
          textAlign: 'center',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <div style={{
            width: '150px',
            height: '150px',
            background: 'linear-gradient(135deg, var(--primary-400) 0%, var(--secondary-400) 100%)',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '4rem',
            boxShadow: 'var(--shadow-xl)'
          }}>
            🎯
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="card" style={{ padding: 'var(--space-6)', marginBottom: 'var(--space-8)' }}>
        <div style={{
          display: 'flex',
          gap: 'var(--space-3)',
          justifyContent: 'center',
          flexWrap: 'wrap'
        }}>
          <FilterButton 
            active={filter === 'all'} 
            onClick={() => setFilter('all')}
            icon="🌟"
          >
            All Sessions
          </FilterButton>
          <FilterButton 
            active={filter === 'debate'} 
            onClick={() => setFilter('debate')}
            icon="⚡"
          >
            Debates
          </FilterButton>
          <FilterButton 
            active={filter === 'ielts'} 
            onClick={() => setFilter('ielts')}
            icon="📚"
          >
            IELTS
          </FilterButton>
          <FilterButton 
            active={filter === 'discussion'} 
            onClick={() => setFilter('discussion')}
            icon="💬"
          >
            Discussions
          </FilterButton>
        </div>
      </div>

      {/* Sessions */}
      {Object.entries(groupedSessions).map(([category, sessionList]) => (
        <div key={category} className="card">
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: 'var(--space-3)', 
            marginBottom: 'var(--space-6)' 
          }}>
            <h2 className="card__section-title" style={{ margin: 0 }}>
              {category.charAt(0).toUpperCase() + category.slice(1)} Sessions
            </h2>
            <span style={{
              background: 'var(--primary-100)',
              color: 'var(--primary-700)',
              padding: 'var(--space-1) var(--space-3)',
              borderRadius: 'var(--radius-full)',
              fontSize: 'var(--text-sm)',
              fontWeight: 600
            }}>
              {sessionList.length}
            </span>
          </div>
          <div className="session-list">
            {sessionList.map(session => (
              <SessionCard key={session.id} session={session} />
            ))}
          </div>
        </div>
      ))}
      
      {/* Empty State */}
      {Object.keys(groupedSessions).length === 0 && (
        <div className="card text-center" style={{ padding: 'var(--space-12)' }}>
          <div style={{ fontSize: '4rem', marginBottom: 'var(--space-4)' }}>
            {filter === 'all' ? '📭' : '🔍'}
          </div>
          <h3 style={{
            fontSize: 'var(--text-2xl)',
            fontWeight: 600,
            color: 'var(--gray-700)',
            marginBottom: 'var(--space-4)'
          }}>
            No voice rooms available
          </h3>
          <p style={{
            fontSize: 'var(--text-lg)',
            color: 'var(--gray-500)',
            marginBottom: 'var(--space-6)',
            maxWidth: '500px',
            margin: '0 auto var(--space-6)'
          }}>
            {filter === 'all'
              ? "No voice rooms are currently active. Teachers will create rooms when they're ready to host sessions!"
              : `No ${filter} voice rooms available. Try a different category or check back later.`
            }
          </p>
          {getUserRole && getUserRole() === 'teacher' && (
            <button
              onClick={() => navigate('/teacher/scheduler')}
              className="btn btn--primary"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--space-2)' }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="16"></line>
                <line x1="8" y1="12" x2="16" y2="12"></line>
              </svg>
              Create First Session
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// Filter Button Component
function FilterButton({ active, onClick, icon, children }) {
  return (
    <button
      onClick={onClick}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 'var(--space-2)',
        padding: 'var(--space-3) var(--space-5)',
        background: active 
          ? 'linear-gradient(135deg, var(--primary-500) 0%, var(--primary-600) 100%)' 
          : 'var(--gray-100)',
        color: active ? 'white' : 'var(--gray-700)',
        border: active ? 'none' : '2px solid var(--gray-200)',
        borderRadius: 'var(--radius-full)',
        fontSize: 'var(--text-sm)',
        fontWeight: 600,
        cursor: 'pointer',
        transition: 'var(--transition-normal)',
        boxShadow: active ? 'var(--shadow-md)' : 'var(--shadow-sm)',
        fontFamily: 'var(--font-family-primary)'
      }}
      onMouseEnter={(e) => {
        if (!active) {
          e.target.style.background = 'var(--gray-200)';
          e.target.style.transform = 'translateY(-1px)';
          e.target.style.boxShadow = 'var(--shadow-md)';
        }
      }}
      onMouseLeave={(e) => {
        if (!active) {
          e.target.style.background = 'var(--gray-100)';
          e.target.style.transform = 'translateY(0)';
          e.target.style.boxShadow = 'var(--shadow-sm)';
        }
      }}
    >
      <span style={{ fontSize: '1.1em' }}>{icon}</span>
      {children}
    </button>
  );
}
