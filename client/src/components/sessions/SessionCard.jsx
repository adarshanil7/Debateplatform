import React from 'react';
import { Clock, Users, BarChart2, Calendar } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function SessionCard({ session }) {
  const navigate = useNavigate();
  const {
    title,
    category,
    date,
    time,
    level,
    maxParticipants,
    teacher,
    id,
  } = session;

  const handleJoin = () => {
    // Navigate to the voice room with session info
    navigate(`/voice-room?room=${id}&title=${encodeURIComponent(title)}&date=${date}&time=${time}&duration=${session.duration}`);
  };

  const categoryStyles = {
    debate: { background: '#e0e7ff', color: '#4338ca' },
    ielts: { background: '#d1fae5', color: '#047857' },
    grooming: { background: '#feefc3', color: '#b45309' },
    other: { background: '#e5e7eb', color: '#374151' },
  };

  const levelStyles = {
    beginner: { background: '#dbeafe', color: '#1e40af' },
    intermediate: { background: '#d1fae5', color: '#047857' },
    advanced: { background: '#fee2e2', color: '#991b1b' },
  };
  
  const getCategoryIcon = (category) => {
    const icons = {
      debate: '⚡',
      ielts: '📚',
      discussion: '💬',
      grooming: '✨',
      other: '🎯'
    };
    return icons[category] || icons.other;
  };

  const getLevelColor = (level) => {
    const colors = {
      beginner: 'var(--accent-500)',
      intermediate: 'var(--warning-500)',
      advanced: 'var(--error-500)'
    };
    return colors[level] || colors.beginner;
  };

  return (
    <div className="session-card" onClick={handleJoin} tabIndex={0} role="button">
      {/* Header with tags */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--space-4)' }}>
        <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 'var(--space-1)',
            padding: 'var(--space-1) var(--space-3)',
            background: 'var(--primary-100)',
            color: 'var(--primary-700)',
            borderRadius: 'var(--radius-full)',
            fontSize: 'var(--text-xs)',
            fontWeight: 600,
            textTransform: 'capitalize'
          }}>
            {getCategoryIcon(category)} {category}
          </span>
        </div>
        <div style={{
          width: 12,
          height: 12,
          borderRadius: '50%',
          background: getLevelColor(level),
          boxShadow: `0 0 0 3px ${getLevelColor(level)}20`,
          title: `${level} level`
        }} />
      </div>

      {/* Title */}
      <h3 style={{
        fontSize: 'var(--text-xl)',
        fontWeight: 700,
        color: 'var(--gray-800)',
        margin: '0 0 var(--space-4) 0',
        lineHeight: 1.3,
        fontFamily: 'var(--font-family-heading)'
      }}>
        {title}
      </h3>

      {/* Meta information */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
        gap: 'var(--space-3)',
        marginBottom: 'var(--space-5)',
        fontSize: 'var(--text-sm)',
        color: 'var(--gray-600)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
          <Calendar size={16} color="var(--primary-500)" />
          <span>{date}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
          <Clock size={16} color="var(--primary-500)" />
          <span>{time}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
          <Users size={16} color="var(--primary-500)" />
          <span>{maxParticipants} max</span>
        </div>
      </div>

      {/* Footer */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 'var(--space-4)',
        borderTop: '1px solid var(--gray-200)'
      }}>
        {/* Teacher info */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--space-3)'
        }}>
          <div style={{
            width: 40,
            height: 40,
            borderRadius: '50%',
            background: `url(${session.sessionDp || teacher.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(teacher.name)}&background=3b82f6&color=fff`}) center/cover`,
            border: '2px solid var(--primary-200)',
            boxShadow: 'var(--shadow-sm)'
          }} />
          <div>
            <div style={{
              fontSize: 'var(--text-sm)',
              fontWeight: 600,
              color: 'var(--gray-700)'
            }}>
              {teacher.name}
            </div>
            <div style={{
              fontSize: 'var(--text-xs)',
              color: 'var(--gray-500)',
              textTransform: 'capitalize'
            }}>
              {level} Level
            </div>
          </div>
        </div>

        {/* Join button */}
        <button 
          className="btn btn--primary"
          onClick={e => { e.stopPropagation(); handleJoin(); }}
          style={{
            padding: 'var(--space-2) var(--space-4)',
            fontSize: 'var(--text-sm)',
            minHeight: 'auto'
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M15 10l4.553-2.276A1 1 0 0 1 21 8.618v6.764a1 1 0 0 1-1.447.894L15 14M5 18h8a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2z"/>
          </svg>
          Join
        </button>
      </div>
    </div>
  );
}

const styles = {
  card: {
    background: '#fff',
    borderRadius: 16,
    padding: 24,
    boxShadow: '0 4px 16px rgba(0,0,0,0.05)',
    border: '1px solid #f0f0f0',
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
    cursor: 'pointer',
    transition: 'transform 0.2s, box-shadow 0.2s',
  },
  header: {
    display: 'flex',
    gap: 8,
  },
  tag: {
    padding: '4px 10px',
    borderRadius: 12,
    fontSize: 12,
    fontWeight: 600,
    textTransform: 'capitalize',
  },
  title: {
    fontSize: 18,
    fontWeight: 700,
    color: '#1e293b',
    margin: 0,
    flex: 1,
  },
  meta: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px 16px',
    fontSize: 14,
    color: '#64748b',
  },
  metaItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
  },
  footer: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 16,
    borderTop: '1px solid #f0f0f0',
  },
  teacherInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    fontSize: 14,
    fontWeight: 500,
    color: '#374151',
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: '50%',
    objectFit: 'cover',
  },
  joinBtn: {
    background: 'linear-gradient(90deg, #667eea 60%, #764ba2 100%)',
    color: 'white',
    border: 'none',
    padding: '8px 18px',
    borderRadius: 8,
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'background 0.2s',
  },
};
