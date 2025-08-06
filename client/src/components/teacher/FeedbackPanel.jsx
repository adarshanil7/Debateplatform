import React, { useState, useEffect } from 'react';
import { MessageSquare, Star, Upload, Award, Send, Users } from 'lucide-react';

const FeedbackPanel = ({ sessionId }) => {
  const [participants, setParticipants] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [rating, setRating] = useState(0);
  const [achievementTitle, setAchievementTitle] = useState('');
  const [achievementDescription, setAchievementDescription] = useState('');
  const [certificateUrl, setCertificateUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState('feedback');

  useEffect(() => {
    if (sessionId) {
      fetchSessionParticipants();
    }
  }, [sessionId]);

  const fetchSessionParticipants = async () => {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`http://localhost:3001/api/sessions/${sessionId}/participants`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setParticipants(data.data || []);
        }
      }
    } catch (error) {
      console.error('Error fetching participants:', error);
    }
  };

  const submitFeedback = async () => {
    if (!selectedUser || !feedback.trim()) {
      alert('Please select a user and provide feedback');
      return;
    }

    setIsSubmitting(true);
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch('http://localhost:3001/api/feedback', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userId: selectedUser._id,
          sessionId,
          feedback,
          rating: rating > 0 ? rating : undefined
        })
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          alert('Feedback submitted successfully!');
          setFeedback('');
          setRating(0);
          setSelectedUser(null);
        } else {
          alert('Error: ' + data.error);
        }
      } else {
        alert('Failed to submit feedback');
      }
    } catch (error) {
      console.error('Error submitting feedback:', error);
      alert('Error submitting feedback');
    } finally {
      setIsSubmitting(false);
    }
  };

  const uploadAchievement = async () => {
    if (!selectedUser || !achievementTitle.trim() || !achievementDescription.trim()) {
      alert('Please select a user and provide achievement details');
      return;
    }

    setIsSubmitting(true);
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch('http://localhost:3001/api/achievements/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userId: selectedUser._id,
          title: achievementTitle,
          description: achievementDescription,
          certificateUrl: certificateUrl || undefined
        })
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          alert('Achievement uploaded successfully!');
          setAchievementTitle('');
          setAchievementDescription('');
          setCertificateUrl('');
          setSelectedUser(null);
        } else {
          alert('Error: ' + data.error);
        }
      } else {
        alert('Failed to upload achievement');
      }
    } catch (error) {
      console.error('Error uploading achievement:', error);
      alert('Error uploading achievement');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{
      background: 'white',
      borderRadius: '12px',
      padding: '24px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
      margin: '20px 0'
    }}>
      <h3 style={{ margin: '0 0 20px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Users size={20} />
        Student Feedback & Achievements
      </h3>

      {/* Tab Navigation */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
        <button
          onClick={() => setActiveTab('feedback')}
          style={{
            padding: '8px 16px',
            border: 'none',
            borderRadius: '6px',
            background: activeTab === 'feedback' ? '#3b82f6' : '#f1f5f9',
            color: activeTab === 'feedback' ? 'white' : '#64748b',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '500'
          }}
        >
          <MessageSquare size={16} style={{ marginRight: '4px' }} />
          Feedback
        </button>
        <button
          onClick={() => setActiveTab('achievement')}
          style={{
            padding: '8px 16px',
            border: 'none',
            borderRadius: '6px',
            background: activeTab === 'achievement' ? '#3b82f6' : '#f1f5f9',
            color: activeTab === 'achievement' ? 'white' : '#64748b',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '500'
          }}
        >
          <Award size={16} style={{ marginRight: '4px' }} />
          Achievement
        </button>
      </div>

      {/* User Selection */}
      <div style={{ marginBottom: '20px' }}>
        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#374151' }}>
          Select Student
        </label>
        <select
          value={selectedUser?._id || ''}
          onChange={(e) => {
            const user = participants.find(p => p._id === e.target.value);
            setSelectedUser(user || null);
          }}
          style={{
            width: '100%',
            padding: '12px',
            border: '1px solid #d1d5db',
            borderRadius: '8px',
            fontSize: '14px'
          }}
        >
          <option value="">Choose a student...</option>
          {participants.map(participant => (
            <option key={participant._id} value={participant._id}>
              {participant.name} ({participant.email})
            </option>
          ))}
        </select>
      </div>

      {selectedUser && (
        <div style={{
          background: '#f8fafc',
          padding: '16px',
          borderRadius: '8px',
          marginBottom: '20px'
        }}>
          <h4 style={{ margin: '0 0 8px 0', color: '#1e293b' }}>
            Selected: {selectedUser.name}
          </h4>
          <p style={{ margin: 0, color: '#64748b', fontSize: '14px' }}>
            {selectedUser.email} • {selectedUser.role}
          </p>
        </div>
      )}

      {/* Feedback Tab */}
      {activeTab === 'feedback' && (
        <div>
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#374151' }}>
              Rating (Optional)
            </label>
            <div style={{ display: 'flex', gap: '4px' }}>
              {[1, 2, 3, 4, 5].map(star => (
                <button
                  key={star}
                  onClick={() => setRating(star)}
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    padding: '4px'
                  }}
                >
                  <Star
                    size={24}
                    style={{
                      color: star <= rating ? '#f59e0b' : '#e5e7eb',
                      fill: star <= rating ? '#f59e0b' : 'none'
                    }}
                  />
                </button>
              ))}
            </div>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#374151' }}>
              Feedback
            </label>
            <textarea
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="Provide constructive feedback for the student..."
              rows={4}
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                fontSize: '14px',
                resize: 'vertical'
              }}
            />
          </div>

          <button
            onClick={submitFeedback}
            disabled={isSubmitting || !selectedUser || !feedback.trim()}
            style={{
              background: '#3b82f6',
              color: 'white',
              border: 'none',
              padding: '12px 24px',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: '500',
              cursor: isSubmitting ? 'not-allowed' : 'pointer',
              opacity: isSubmitting || !selectedUser || !feedback.trim() ? 0.5 : 1,
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <Send size={16} />
            {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
          </button>
        </div>
      )}

      {/* Achievement Tab */}
      {activeTab === 'achievement' && (
        <div>
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#374151' }}>
              Achievement Title
            </label>
            <input
              type="text"
              value={achievementTitle}
              onChange={(e) => setAchievementTitle(e.target.value)}
              placeholder="e.g., Excellent Debate Performance"
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                fontSize: '14px'
              }}
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#374151' }}>
              Description
            </label>
            <textarea
              value={achievementDescription}
              onChange={(e) => setAchievementDescription(e.target.value)}
              placeholder="Describe what the student achieved..."
              rows={3}
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                fontSize: '14px',
                resize: 'vertical'
              }}
            />
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#374151' }}>
              Certificate URL (Optional)
            </label>
            <input
              type="url"
              value={certificateUrl}
              onChange={(e) => setCertificateUrl(e.target.value)}
              placeholder="https://example.com/certificate.pdf"
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                fontSize: '14px'
              }}
            />
          </div>

          <button
            onClick={uploadAchievement}
            disabled={isSubmitting || !selectedUser || !achievementTitle.trim() || !achievementDescription.trim()}
            style={{
              background: '#10b981',
              color: 'white',
              border: 'none',
              padding: '12px 24px',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: '500',
              cursor: isSubmitting ? 'not-allowed' : 'pointer',
              opacity: isSubmitting || !selectedUser || !achievementTitle.trim() || !achievementDescription.trim() ? 0.5 : 1,
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <Upload size={16} />
            {isSubmitting ? 'Uploading...' : 'Upload Achievement'}
          </button>
        </div>
      )}
    </div>
  );
};

export default FeedbackPanel;
