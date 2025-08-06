import React, { useState } from 'react';
import { 
  Users, 
  Clock, 
  MessageSquare, 
  Mic, 
  MicOff,
  Video,
  VideoOff,
  Hand,
  Settings,
  MoreVertical,
  Send,
  ThumbsUp,
  ThumbsDown,
  Award,
  Timer,
  Phone,
  PhoneOff
} from 'lucide-react';
import VoiceRoom from '../../components/learner/VoiceRoom';

const DebateRoom = () => {
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isHandRaised, setIsHandRaised] = useState(false);
  const [message, setMessage] = useState('');
  const [activeSpeaker, setActiveSpeaker] = useState('Dr. Sarah Johnson');
  const [showVoiceRoom, setShowVoiceRoom] = useState(false);

  const participants = [
    { id: 1, name: 'Dr. Sarah Johnson', role: 'Teacher', isSpeaking: true, isOnline: true },
    { id: 2, name: 'Alex Thompson', role: 'Student', isSpeaking: false, isOnline: true },
    { id: 3, name: 'Maria Garcia', role: 'Student', isSpeaking: false, isOnline: true },
    { id: 4, name: 'David Chen', role: 'Student', isSpeaking: false, isOnline: true },
    { id: 5, name: 'Emma Wilson', role: 'Student', isSpeaking: false, isOnline: false },
    { id: 6, name: 'James Brown', role: 'Student', isSpeaking: false, isOnline: true }
  ];

  const chatMessages = [
    { id: 1, user: 'Dr. Sarah Johnson', message: 'Welcome everyone! Today we\'ll be discussing climate change policies.', time: '14:30', type: 'teacher' },
    { id: 2, user: 'Alex Thompson', message: 'I think renewable energy should be our primary focus.', time: '14:32', type: 'student' },
    { id: 3, user: 'Maria Garcia', message: 'But what about the economic impact?', time: '14:33', type: 'student' },
    { id: 4, user: 'David Chen', message: 'Good point, Maria. We need to consider both environmental and economic factors.', time: '14:35', type: 'student' }
  ];

  const debateTopics = [
    { id: 1, topic: 'Should governments prioritize renewable energy over fossil fuels?', votes: 8, status: 'active' },
    { id: 2, topic: 'Is remote work better for the environment?', votes: 5, status: 'pending' },
    { id: 3, topic: 'Should electric vehicles be mandatory by 2030?', votes: 12, status: 'active' }
  ];

  const handleSendMessage = () => {
    if (message.trim()) {
      console.log('Sending message:', message);
      setMessage('');
    }
  };

  const handleRaiseHand = () => {
    setIsHandRaised(!isHandRaised);
  };

  const toggleVoiceRoom = () => {
    setShowVoiceRoom(!showVoiceRoom);
  };

  // If voice room is active, show the VoiceRoom component
  if (showVoiceRoom) {
    return (
      <VoiceRoom 
        roomId="climate-change-debate-001"
        sessionTitle="Climate Change Policy Debate"
        onLeave={() => setShowVoiceRoom(false)}
      />
    );
  }

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.sessionInfo}>
          <h1 style={styles.title}>Climate Change Policy Debate</h1>
          <div style={styles.sessionMeta}>
            <span style={styles.sessionType}>Debate Session</span>
            <span style={styles.sessionTime}>
              <Clock size={16} />
              14:30 - 16:00
            </span>
            <span style={styles.sessionParticipants}>
              <Users size={16} />
              6 participants
            </span>
          </div>
        </div>
        <div style={styles.headerActions}>
          <button 
            onClick={toggleVoiceRoom}
            style={styles.voiceRoomButton}
          >
            <Phone size={20} />
            Join Voice Room
          </button>
          <button style={styles.settingsButton}>
            <Settings size={20} />
          </button>
          <button style={styles.moreButton}>
            <MoreVertical size={20} />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div style={styles.mainContent}>
        {/* Video Grid */}
        <div style={styles.videoSection}>
          <div style={styles.videoGrid}>
            {participants.map((participant) => (
              <div key={participant.id} style={styles.videoCard}>
                <div style={styles.videoContainer}>
                  <div style={styles.videoPlaceholder}>
                    <Users size={48} color="#64748B" />
                  </div>
                  {participant.isSpeaking && (
                    <div style={styles.speakingIndicator}>
                      <Mic size={16} color="white" />
                    </div>
                  )}
                  {!participant.isOnline && (
                    <div style={styles.offlineIndicator}>
                      <span>Offline</span>
                    </div>
                  )}
                </div>
                <div style={styles.participantInfo}>
                  <span style={styles.participantName}>{participant.name}</span>
                  <span style={{
                    ...styles.participantRole,
                    backgroundColor: participant.role === 'Teacher' ? '#E0F2FE' : '#FEF3C7',
                    color: participant.role === 'Teacher' ? '#0369A1' : '#92400E'
                  }}>
                    {participant.role}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sidebar */}
        <div style={styles.sidebar}>
          {/* Active Speaker */}
          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>Active Speaker</h3>
            <div style={styles.activeSpeaker}>
              <div style={styles.speakerAvatar}>
                <Users size={24} color="#3B82F6" />
              </div>
              <div style={styles.speakerInfo}>
                <span style={styles.speakerName}>{activeSpeaker}</span>
                <span style={styles.speakerRole}>Teacher</span>
              </div>
              <div style={styles.speakerTimer}>
                <Timer size={16} />
                <span>02:45</span>
              </div>
            </div>
          </div>

          {/* Debate Topics */}
          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>Debate Topics</h3>
            <div style={styles.topicsList}>
              {debateTopics.map((topic) => (
                <div key={topic.id} style={styles.topicCard}>
                  <div style={styles.topicInfo}>
                    <h4 style={styles.topicTitle}>{topic.topic}</h4>
                    <div style={styles.topicMeta}>
                      <span style={styles.topicVotes}>{topic.votes} votes</span>
                      <span style={{
                        ...styles.topicStatus,
                        backgroundColor: topic.status === 'active' ? '#10B981' : '#F59E0B'
                      }}>
                        {topic.status}
                      </span>
                    </div>
                  </div>
                  <div style={styles.topicActions}>
                    <button style={styles.voteButton}>
                      <ThumbsUp size={16} />
                    </button>
                    <button style={styles.voteButton}>
                      <ThumbsDown size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Chat */}
          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>Chat</h3>
            <div style={styles.chatContainer}>
              <div style={styles.chatMessages}>
                {chatMessages.map((msg) => (
                  <div key={msg.id} style={styles.chatMessage}>
                    <div style={styles.messageHeader}>
                      <span style={{
                        ...styles.messageUser,
                        color: msg.type === 'teacher' ? '#3B82F6' : '#64748B'
                      }}>
                        {msg.user}
                      </span>
                      <span style={styles.messageTime}>{msg.time}</span>
                    </div>
                    <p style={styles.messageText}>{msg.message}</p>
                  </div>
                ))}
              </div>
              <div style={styles.chatInput}>
                <input
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Type your message..."
                  style={styles.messageInput}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                />
                <button onClick={handleSendMessage} style={styles.sendButton}>
                  <Send size={16} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div style={styles.controls}>
        <div style={styles.controlGroup}>
          <button 
            onClick={() => setIsMuted(!isMuted)}
            style={{
              ...styles.controlButton,
              ...(isMuted && styles.controlButtonActive)
            }}
          >
            {isMuted ? <MicOff size={20} /> : <Mic size={20} />}
          </button>
          <button 
            onClick={() => setIsVideoOn(!isVideoOn)}
            style={{
              ...styles.controlButton,
              ...(!isVideoOn && styles.controlButtonActive)
            }}
          >
            {isVideoOn ? <Video size={20} /> : <VideoOff size={20} />}
          </button>
          <button 
            onClick={handleRaiseHand}
            style={{
              ...styles.controlButton,
              ...(isHandRaised && styles.controlButtonActive)
            }}
          >
            <Hand size={20} />
          </button>
        </div>
        
        <div style={styles.controlGroup}>
          <button 
            onClick={toggleVoiceRoom}
            style={styles.voiceRoomButton}
          >
            <Phone size={20} />
            Join Voice Room
          </button>
          <button style={styles.leaveButton}>
            Leave Session
          </button>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
    backgroundColor: '#F8FAFC',
    fontFamily: 'Poppins, sans-serif'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1rem 2rem',
    backgroundColor: 'white',
    borderBottom: '1px solid #E2E8F0',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
  },
  sessionInfo: {
    flex: '1'
  },
  title: {
    fontSize: '1.5rem',
    fontWeight: '600',
    color: '#1E293B',
    margin: '0 0 0.5rem 0'
  },
  sessionMeta: {
    display: 'flex',
    gap: '1rem',
    fontSize: '0.875rem',
    color: '#64748B'
  },
  sessionType: {
    backgroundColor: '#FEF3C7',
    color: '#92400E',
    padding: '0.25rem 0.5rem',
    borderRadius: '6px',
    fontWeight: '500'
  },
  sessionTime: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.25rem'
  },
  sessionParticipants: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.25rem'
  },
  headerActions: {
    display: 'flex',
    gap: '0.5rem'
  },
  voiceRoomButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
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
  settingsButton: {
    padding: '0.5rem',
    backgroundColor: 'transparent',
    border: '1px solid #E2E8F0',
    borderRadius: '8px',
    color: '#64748B',
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  },
  moreButton: {
    padding: '0.5rem',
    backgroundColor: 'transparent',
    border: '1px solid #E2E8F0',
    borderRadius: '8px',
    color: '#64748B',
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  },
  mainContent: {
    display: 'flex',
    flex: '1',
    overflow: 'hidden'
  },
  videoSection: {
    flex: '1',
    padding: '1rem',
    overflow: 'auto'
  },
  videoGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1rem',
    maxWidth: '100%'
  },
  videoCard: {
    backgroundColor: 'white',
    borderRadius: '12px',
    overflow: 'hidden',
    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
    border: '1px solid #E2E8F0'
  },
  videoContainer: {
    position: 'relative',
    aspectRatio: '16/9',
    backgroundColor: '#F1F5F9'
  },
  videoPlaceholder: {
    width: '100%',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F1F5F9'
  },
  speakingIndicator: {
    position: 'absolute',
    top: '0.5rem',
    right: '0.5rem',
    backgroundColor: '#10B981',
    color: 'white',
    padding: '0.25rem',
    borderRadius: '50%',
    width: '24px',
    height: '24px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  offlineIndicator: {
    position: 'absolute',
    bottom: '0.5rem',
    left: '0.5rem',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    color: 'white',
    padding: '0.25rem 0.5rem',
    borderRadius: '4px',
    fontSize: '0.75rem'
  },
  participantInfo: {
    padding: '0.75rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem'
  },
  participantName: {
    fontSize: '0.875rem',
    fontWeight: '600',
    color: '#1E293B'
  },
  participantRole: {
    fontSize: '0.75rem',
    padding: '0.125rem 0.375rem',
    borderRadius: '4px',
    fontWeight: '500'
  },
  sidebar: {
    width: '350px',
    backgroundColor: 'white',
    borderLeft: '1px solid #E2E8F0',
    display: 'flex',
    flexDirection: 'column'
  },
  section: {
    padding: '1rem',
    borderBottom: '1px solid #E2E8F0'
  },
  sectionTitle: {
    fontSize: '1rem',
    fontWeight: '600',
    color: '#1E293B',
    margin: '0 0 1rem 0'
  },
  activeSpeaker: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    padding: '1rem',
    backgroundColor: '#F8FAFC',
    borderRadius: '8px',
    border: '1px solid #E2E8F0'
  },
  speakerAvatar: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    backgroundColor: '#EFF6FF',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  speakerInfo: {
    flex: '1',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem'
  },
  speakerName: {
    fontSize: '0.875rem',
    fontWeight: '600',
    color: '#1E293B'
  },
  speakerRole: {
    fontSize: '0.75rem',
    color: '#64748B'
  },
  speakerTimer: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.25rem',
    fontSize: '0.875rem',
    color: '#64748B'
  },
  topicsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem'
  },
  topicCard: {
    padding: '0.75rem',
    backgroundColor: '#F8FAFC',
    borderRadius: '8px',
    border: '1px solid #E2E8F0'
  },
  topicInfo: {
    marginBottom: '0.75rem'
  },
  topicTitle: {
    fontSize: '0.875rem',
    fontWeight: '600',
    color: '#1E293B',
    margin: '0 0 0.5rem 0'
  },
  topicMeta: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  topicVotes: {
    fontSize: '0.75rem',
    color: '#64748B'
  },
  topicStatus: {
    padding: '0.125rem 0.375rem',
    borderRadius: '4px',
    fontSize: '0.75rem',
    fontWeight: '500',
    color: 'white'
  },
  topicActions: {
    display: 'flex',
    gap: '0.5rem'
  },
  voteButton: {
    padding: '0.25rem',
    backgroundColor: 'transparent',
    border: '1px solid #E2E8F0',
    borderRadius: '4px',
    color: '#64748B',
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  },
  chatContainer: {
    display: 'flex',
    flexDirection: 'column',
    height: '300px'
  },
  chatMessages: {
    flex: '1',
    overflow: 'auto',
    padding: '0.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem'
  },
  chatMessage: {
    padding: '0.5rem',
    backgroundColor: '#F8FAFC',
    borderRadius: '8px',
    border: '1px solid #E2E8F0'
  },
  messageHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '0.25rem'
  },
  messageUser: {
    fontSize: '0.75rem',
    fontWeight: '600'
  },
  messageTime: {
    fontSize: '0.75rem',
    color: '#64748B'
  },
  messageText: {
    fontSize: '0.875rem',
    color: '#374151',
    margin: '0'
  },
  chatInput: {
    display: 'flex',
    gap: '0.5rem',
    padding: '0.75rem',
    borderTop: '1px solid #E2E8F0'
  },
  messageInput: {
    flex: '1',
    padding: '0.5rem',
    border: '1px solid #D1D5DB',
    borderRadius: '6px',
    fontSize: '0.875rem',
    fontFamily: 'inherit'
  },
  sendButton: {
    padding: '0.5rem',
    backgroundColor: '#3B82F6',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  },
  controls: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1rem 2rem',
    backgroundColor: 'white',
    borderTop: '1px solid #E2E8F0',
    boxShadow: '0 -1px 3px rgba(0, 0, 0, 0.1)'
  },
  controlGroup: {
    display: 'flex',
    gap: '0.5rem'
  },
  controlButton: {
    width: '48px',
    height: '48px',
    backgroundColor: 'transparent',
    border: '1px solid #E2E8F0',
    borderRadius: '50%',
    color: '#64748B',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  controlButtonActive: {
    backgroundColor: '#EF4444',
    color: 'white',
    borderColor: '#EF4444'
  },
  leaveButton: {
    padding: '0.75rem 1.5rem',
    backgroundColor: '#EF4444',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '0.875rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  }
};

export default DebateRoom; 