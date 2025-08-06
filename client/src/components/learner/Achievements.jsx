import React, { useState, useEffect } from 'react';
import { Award, Clock, Star, Download, Calendar, User, MessageSquare } from 'lucide-react';

const Achievements = () => {
  const [achievements, setAchievements] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [totalSpeakingTime, setTotalSpeakingTime] = useState(0);
  const [speakingHistory, setSpeakingHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchAchievements();
  }, []);

  const fetchAchievements = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch('http://localhost:3001/api/user/achievements', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setAchievements(data.data.achievements || []);
          setFeedback(data.data.feedback || []);
          setTotalSpeakingTime(data.data.totalSpeakingTime || 0);
          setSpeakingHistory(data.data.speakingHistory || []);
        }
      }
    } catch (error) {
      console.error('Error fetching achievements:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatTime = (milliseconds) => {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (hours > 0) {
      return `${hours}h ${minutes}m ${seconds}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${seconds}s`;
    } else {
      return `${seconds}s`;
    }
  };

  const getAchievementIcon = (type) => {
    switch (type) {
      case 'speaking_time':
        return <Clock size={24} style={{ color: '#3b82f6' }} />;
      case 'participation':
        return <Star size={24} style={{ color: '#f59e0b' }} />;
      case 'certificate':
        return <Award size={24} style={{ color: '#10b981' }} />;
      default:
        return <Award size={24} style={{ color: '#6b7280' }} />;
    }
  };

  const getAchievementColor = (type) => {
    switch (type) {
      case 'speaking_time':
        return '#3b82f6';
      case 'participation':
        return '#f59e0b';
      case 'certificate':
        return '#10b981';
      default:
        return '#6b7280';
    }
  };

  if (isLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div className="spinner"></div>
          <span>Loading achievements...</span>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '20px' }}>
      {/* Speaking Time Summary */}
      <div style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        borderRadius: '12px',
        padding: '24px',
        color: 'white',
        marginBottom: '24px'
      }}>
        <h2 style={{ margin: '0 0 16px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Clock size={24} />
          Speaking Time Progress
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
          <div>
            <h3 style={{ margin: '0 0 8px 0', fontSize: '32px', fontWeight: 'bold' }}>
              {formatTime(totalSpeakingTime)}
            </h3>
            <p style={{ margin: 0, opacity: 0.8 }}>Total Speaking Time</p>
          </div>
          <div>
            <h3 style={{ margin: '0 0 8px 0', fontSize: '32px', fontWeight: 'bold' }}>
              {speakingHistory.length}
            </h3>
            <p style={{ margin: 0, opacity: 0.8 }}>Sessions Participated</p>
          </div>
          <div>
            <h3 style={{ margin: '0 0 8px 0', fontSize: '32px', fontWeight: 'bold' }}>
              {speakingHistory.length > 0 ? formatTime(totalSpeakingTime / speakingHistory.length) : '0s'}
            </h3>
            <p style={{ margin: 0, opacity: 0.8 }}>Average per Session</p>
          </div>
        </div>
      </div>

      {/* Achievements Grid */}
      <div style={{ marginBottom: '24px' }}>
        <h2 style={{ margin: '0 0 16px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Award size={24} />
          Achievements & Certificates
        </h2>
        
        {achievements.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '40px',
            background: '#f8fafc',
            borderRadius: '12px',
            color: '#6b7280'
          }}>
            <Award size={48} style={{ margin: '0 auto 16px', opacity: 0.5 }} />
            <p>No achievements yet. Keep participating to earn your first achievement!</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
            {achievements.map((achievement, index) => (
              <div
                key={index}
                style={{
                  background: 'white',
                  border: `2px solid ${getAchievementColor(achievement.type)}`,
                  borderRadius: '12px',
                  padding: '20px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', marginBottom: '12px' }}>
                  <div style={{
                    background: `${getAchievementColor(achievement.type)}20`,
                    borderRadius: '8px',
                    padding: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    {getAchievementIcon(achievement.type)}
                  </div>
                  <div style={{ flex: 1 }}>
                    <h3 style={{ margin: '0 0 4px 0', color: '#1e293b' }}>{achievement.title}</h3>
                    <p style={{ margin: '0 0 8px 0', color: '#64748b', fontSize: '14px' }}>
                      {achievement.description}
                    </p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#6b7280' }}>
                      <Calendar size={12} />
                      <span>{new Date(achievement.earnedAt).toLocaleDateString()}</span>
                      {achievement.uploadedBy && (
                        <>
                          <User size={12} />
                          <span>by {achievement.uploadedBy.name}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                
                {achievement.certificateUrl && (
                  <div style={{ marginTop: '12px' }}>
                    <a
                      href={achievement.certificateUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        color: getAchievementColor(achievement.type),
                        textDecoration: 'none',
                        fontSize: '14px',
                        fontWeight: '500'
                      }}
                    >
                      <Download size={14} />
                      Download Certificate
                    </a>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Teacher Feedback */}
      <div>
        <h2 style={{ margin: '0 0 16px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <MessageSquare size={24} />
          Teacher Feedback
        </h2>
        
        {feedback.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '40px',
            background: '#f8fafc',
            borderRadius: '12px',
            color: '#6b7280'
          }}>
            <MessageSquare size={48} style={{ margin: '0 auto 16px', opacity: 0.5 }} />
            <p>No feedback received yet. Participate in sessions to receive teacher feedback!</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {feedback.map((item, index) => (
              <div
                key={index}
                style={{
                  background: 'white',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  padding: '20px',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                  <div>
                    <h4 style={{ margin: '0 0 4px 0', color: '#1e293b' }}>
                      Feedback from {item.fromTeacher?.name || 'Teacher'}
                    </h4>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#6b7280' }}>
                      <Calendar size={12} />
                      <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  {item.rating && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          size={16}
                          style={{
                            color: i < item.rating ? '#f59e0b' : '#e5e7eb',
                            fill: i < item.rating ? '#f59e0b' : 'none'
                          }}
                        />
                      ))}
                    </div>
                  )}
                </div>
                <p style={{ margin: 0, color: '#374151', lineHeight: '1.6' }}>
                  {item.feedback}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Achievements;
