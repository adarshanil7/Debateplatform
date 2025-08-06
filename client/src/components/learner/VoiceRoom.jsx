import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Video, PhoneOff, UserPlus, Send, MessageCircle, Users, Crown, Star } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { sessionService } from '../../services/sessionService';
import socketService from '../../services/socket';
import { useAuth } from '../../context/AuthContext';
import '../../styles/components.css';

// --- Speaking Detection Hook ---
function useSpeakingDetection(stream, onStart, onStop) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  useEffect(() => {
    if (!stream) return;
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const source = audioContext.createMediaStreamSource(stream);
    const analyser = audioContext.createAnalyser();
    analyser.fftSize = 512;
    source.connect(analyser);
    const dataArray = new Uint8Array(analyser.fftSize);
    let speaking = false;
    let raf;
    function checkVolume() {
      analyser.getByteTimeDomainData(dataArray);
      let sum = 0;
      for (let i = 0; i < dataArray.length; i++) {
        const value = dataArray[i] - 128;
        sum += value * value;
      }
      const volume = Math.sqrt(sum / dataArray.length);
      if (volume > 10) {
        if (!speaking) {
          setIsSpeaking(true);
          speaking = true;
          onStart && onStart();
        }
      } else {
        if (speaking) {
          setIsSpeaking(false);
          speaking = false;
          onStop && onStop();
        }
      }
      raf = requestAnimationFrame(checkVolume);
    }
    checkVolume();
    return () => {
      cancelAnimationFrame(raf);
      audioContext.close();
    };
  }, [stream, onStart, onStop]);
  return isSpeaking;
}

export default function VoiceRoom(props) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [muted, setMuted] = useState(true);
  const [participants, setParticipants] = useState([]);
  const [canJoin, setCanJoin] = useState(false);
  const [error, setError] = useState('');
  const [joined, setJoined] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showChat, setShowChat] = useState(true);
  const [chatMessages, setChatMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const localStreamRef = useRef(null);
  const peersRef = useRef({});
  const socketRef = useRef(null);
  const chatRef = useRef(null);
  const userId = useRef(user?.id || Math.random().toString(36).slice(2));
  const userName = useRef(user?.name || 'User');
  const userRole = useRef(user?.role || 'learner');
  const [localSpeaking, setLocalSpeaking] = useState(false);

  // Get room info from URL or props
  const urlParams = new URLSearchParams(location.search);
  const roomId = props.roomId || urlParams.get('room') || 'default-room';
  const sessionTitle = props.sessionTitle || urlParams.get('title') || 'Voice Chat';
  const sessionDate = props.sessionDate || urlParams.get('date');
  const sessionTime = props.sessionTime || urlParams.get('time');
  const sessionDuration = props.sessionDuration || urlParams.get('duration') || 60;
  const sessionDp = props.sessionDp || urlParams.get('sessionDp') || '';

  // Check authentication first
  useEffect(() => {
    if (authLoading) return;
    
    if (!isAuthenticated()) {
      setError('You must be logged in to join voice rooms');
      setLoading(false);
      return;
    }

    // Update user info from auth context
    if (user) {
      userId.current = user.id;
      userName.current = user.name;
      userRole.current = user.role;
    }

    async function checkAccess() {
      setCanJoin(true);
      setLoading(false);
    }
    checkAccess();
  }, [authLoading, isAuthenticated, user]);

  // Show loading while checking authentication
  if (authLoading) {
    return <div style={styles.loading}>Checking authentication...</div>;
  }

  // Show error if not authenticated
  if (!isAuthenticated()) {
    return (
      <div style={styles.error}>
        <h2>Authentication Required</h2>
        <p>You must be logged in to join voice rooms.</p>
        <button 
          onClick={() => navigate('/login', { state: { from: location } })}
          style={styles.loginButton}
        >
          Go to Login
        </button>
      </div>
    );
  }

  // Join room and set up WebRTC
  useEffect(() => {
    if (!canJoin || joined) return;
    let socket, localStream;
    let cleanup = () => {};
    async function joinRoom() {
      try {
        console.log('🚀 Starting room join process...');
        
        // 1. Get user media
        console.log('🎤 Requesting microphone access...');
        localStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        localStreamRef.current = localStream;
        console.log('✅ Microphone access granted');
        
        // 2. Connect to socket
        console.log('🔌 Connecting to socket...');
        socket = socketService;
        socket.connect();
        socketRef.current = socket;
        console.log('✅ Socket connected');
        
        // 3. Join room with real user info
        console.log('🎯 Joining voice room...', {
          roomId,
          userId: userId.current,
          userName: userName.current,
          userRole: userRole.current
        });
        
        await socket.joinVoiceRoom(roomId, userId.current, userName.current, userRole.current, user?.profileImage, user?.avatar);
        console.log('✅ Successfully joined voice room');
        setJoined(true);
        
        // 4. Handle participants
        socket.on('user-joined', ({ userId: newUserId, userName: newUserName, userRole: newUserRole, socketId, profileImage, avatar }) => {
          console.log('👤 User joined:', { newUserId, newUserName, newUserRole, socketId });
          if (newUserId && newUserName && newUserId !== userId.current && !peersRef.current[socketId]) {
            createPeer(socket, socketId, localStream, true);
            setParticipants(prev => ([...prev, { 
              id: newUserId, 
              name: newUserName, 
              role: newUserRole, 
              muted: false, 
              socketId, 
              isSpeaking: false, 
              profileImage, 
              avatar 
            }]));
          }
        });
        
        socket.on('user-left', ({ socketId }) => {
          console.log('👋 User left:', socketId);
          if (peersRef.current[socketId]) {
            peersRef.current[socketId].close();
            delete peersRef.current[socketId];
            setParticipants(prev => prev.filter(p => p.socketId !== socketId));
          }
        });

        // 5. Handle chat messages
        socket.on('chat_message', ({ userId: msgUserId, userName: msgUserName, message, timestamp }) => {
          console.log('💬 Chat message received:', { msgUserName, message });
          setChatMessages(prev => [...prev, { userId: msgUserId, userName: msgUserName, message, timestamp }]);
        });

        // 6. Handle speaking events
        socket.on('user-started-speaking', ({ userId: speakingId }) => {
          console.log('🗣️ User started speaking:', speakingId);
          setParticipants(prev => prev.map(p => p.id === speakingId ? { ...p, isSpeaking: true } : p));
        });
        socket.on('user-stopped-speaking', ({ userId: speakingId }) => {
          console.log('🔇 User stopped speaking:', speakingId);
          setParticipants(prev => prev.map(p => p.id === speakingId ? { ...p, isSpeaking: false } : p));
        });

        // 7. Handle signaling
        socket.on('signal', async ({ signalData, fromSocketId }) => {
          console.log('📡 Signal received:', { fromSocketId, type: signalData.sdp ? 'SDP' : 'ICE' });
          let peer = peersRef.current[fromSocketId];
          if (!peer) {
            peer = createPeer(socket, fromSocketId, localStream, false);
          }
          if (signalData.sdp) {
            await peer.setRemoteDescription(new RTCSessionDescription(signalData.sdp));
            if (signalData.sdp.type === 'offer') {
              const answer = await peer.createAnswer();
              await peer.setLocalDescription(answer);
              socket.emit('signal', { roomId, signalData: { sdp: peer.localDescription }, toSocketId: fromSocketId });
            }
          } else if (signalData.candidate) {
            await peer.addIceCandidate(new RTCIceCandidate(signalData.candidate));
          }
        });

        // 8. Add self to participants
        console.log('👤 Adding self to participants list');
        setParticipants([{ 
          id: userId.current, 
          name: userName.current, 
          role: userRole.current, 
          muted, 
          socketId: socket.socket.id, 
          isSpeaking: false, 
          profileImage: user?.profileImage || user?.avatar, 
          avatar: user?.avatar || user?.profileImage
        }]);

        // 9. Clean up
        cleanup = () => {
          console.log('🧹 Cleaning up room connection...');
          Object.values(peersRef.current).forEach(peer => peer.close());
          peersRef.current = {};
          if (localStream) {
            localStream.getTracks().forEach(track => track.stop());
          }
          if (socket) {
            socket.leaveVoiceRoom();
            socket.disconnect();
          }
        };
      } catch (err) {
        console.error('❌ Error joining room:', err);
        setError('Could not join the room: ' + err.message);
      }
    }
    joinRoom();
    return cleanup;
  }, [canJoin, joined, muted, roomId, userId, userName, userRole]);

  // Speaking detection for local user
  const isSpeaking = useSpeakingDetection(localStreamRef.current, () => {
    setLocalSpeaking(true);
    if (socketRef.current) {
      socketRef.current.emit('start_speaking', { roomId, userId: userId.current });
    }
    setParticipants(prev => prev.map(p => p.id === userId.current ? { ...p, isSpeaking: true } : p));
  }, () => {
    setLocalSpeaking(false);
    if (socketRef.current) {
      socketRef.current.emit('stop_speaking', { roomId, userId: userId.current });
    }
    setParticipants(prev => prev.map(p => p.id === userId.current ? { ...p, isSpeaking: false } : p));
  });

  // WebRTC peer connection helper
  function createPeer(socket, remoteSocketId, localStream, isInitiator) {
    const peer = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] });
    localStream.getTracks().forEach(track => peer.addTrack(track, localStream));
    peer.onicecandidate = (event) => {
      if (event.candidate) {
        socket.emit('signal', { roomId, signalData: { candidate: event.candidate }, toSocketId: remoteSocketId });
      }
    };
    peer.ontrack = (event) => {
      let audio = document.getElementById('audio-' + remoteSocketId);
      if (!audio) {
        audio = document.createElement('audio');
        audio.id = 'audio-' + remoteSocketId;
        audio.autoplay = true;
        document.body.appendChild(audio);
      }
      audio.srcObject = event.streams[0];
    };
    if (isInitiator) {
      peer.onnegotiationneeded = async () => {
        const offer = await peer.createOffer();
        await peer.setLocalDescription(offer);
        socket.emit('signal', { roomId, signalData: { sdp: peer.localDescription }, toSocketId: remoteSocketId });
      };
    }
    peersRef.current[remoteSocketId] = peer;
    return peer;
  }

  // Mute/unmute logic
  const handleMuteToggle = () => {
    setMuted(m => {
      if (localStreamRef.current) {
        localStreamRef.current.getAudioTracks().forEach(track => {
          track.enabled = m;
        });
      }
      setParticipants(prev =>
        prev.map(p =>
          p.id === userId.current ? { ...p, muted: !m } : p
        )
      );
      return !m;
    });
  };

  // Send chat message
  const handleSendMessage = () => {
    console.log('🔍 handleSendMessage called with:', newMessage);
    console.log('🔍 socketRef.current:', socketRef.current);
    console.log('🔍 socketRef.current?.socket:', socketRef.current?.socket);
    
    if (newMessage.trim() && socketRef.current?.socket) {
      console.log('💬 Sending chat message:', newMessage.trim());
      socketRef.current.socket.emit('chat_message', {
        roomId,
        userId: userId.current,
        userName: userName.current,
        message: newMessage.trim(),
        timestamp: new Date().toISOString()
      });
      // Add the message to local chat immediately
      setChatMessages(prev => [...prev, {
        userId: userId.current,
        userName: userName.current,
        message: newMessage.trim(),
        timestamp: new Date().toISOString()
      }]);
      setNewMessage('');
    } else {
      console.error('❌ Cannot send message:', {
        messageEmpty: !newMessage.trim(),
        socketExists: !!socketRef.current,
        socketConnected: !!socketRef.current?.socket
      });
    }
  };

  // Leave room logic
  const handleLeave = () => {
    if (socketRef.current) {
      socketRef.current.leaveVoiceRoom();
      socketRef.current.disconnect();
    }
    Object.values(peersRef.current).forEach(peer => peer.close());
    peersRef.current = {};
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => track.stop());
    }
    navigate('/');
  };

  // Scroll chat to bottom
  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [chatMessages]);

  if (loading) return <div style={styles.loading}>Loading...</div>;
  if (error) return <div style={styles.error}>{error}</div>;
  if (!canJoin) return <div style={styles.error}>Room not open yet.</div>;

  return (
    <div style={styles.container}>
      {/* Header */}
      <div className="voice-room-header">
        <div className="header-content">
          <div className="session-info">
            {sessionDp && (
              <div className="session-avatar">
                <img src={sessionDp} alt="Session" className="session-avatar-img" />
                <div className="session-live-indicator">
                  <div className="live-dot"></div>
                  LIVE
                </div>
              </div>
            )}
            <div className="session-details">
              <h1 className="session-title">{sessionTitle}</h1>
              <p className="session-subtitle">
                <Users size={16} />
                {participants.length} participant{participants.length !== 1 ? 's' : ''} 
                {sessionDate && sessionTime && (
                  <>
                    <span className="separator">•</span>
                    {sessionDate} at {sessionTime}
                  </>
                )}
              </p>
            </div>
          </div>
          
          <div className="header-actions">
            <button 
              className={`header-btn chat-toggle ${showChat ? 'active' : ''}`}
              onClick={() => setShowChat(!showChat)}
            >
              <MessageCircle size={18} />
              <span>{showChat ? 'Hide Chat' : 'Show Chat'}</span>
            </button>
            <button className="header-btn leave-btn" onClick={handleLeave}>
              <PhoneOff size={18} />
              <span>Leave</span>
            </button>
          </div>
        </div>
      </div>

      <div style={styles.mainContent}>
        {/* Participants Panel */}
        <div style={styles.participantsPanel}>
          <div style={styles.panelHeader}>
            <Users size={20} />
            <span>Participants ({participants.length})</span>
          </div>
          <div style={styles.participantsList}>
            {participants
              .filter(p => p.id && p.name)
              .map(p => (
                <div key={p.id} className={`participant-card ${p.isSpeaking ? 'speaking' : ''}`}>
                  <div className="participant-avatar-container">
                    <div className={`participant-avatar ${p.isSpeaking ? 'speaking-pulse' : ''}`}>
                      {p.profileImage || p.avatar ? (
                        <img 
                          src={p.profileImage || p.avatar} 
                          alt={p.name} 
                          className="participant-avatar-img"
                          onError={(e) => {
                            e.target.style.display = 'none';
                            e.target.nextSibling.style.display = 'flex';
                          }}
                        />
                      ) : null}
                      <div 
                        className={`avatar-fallback ${p.profileImage || p.avatar ? 'hidden' : ''}`}
                        style={{
                          background: p.role === 'teacher' 
                            ? 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' 
                            : 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)'
                        }}
                      >
                        {p.name.charAt(0).toUpperCase()}
                      </div>
                      
                      {/* Role Icon */}
                      {p.role === 'teacher' && (
                        <div className="role-icon teacher-icon">
                          <Crown size={12} />
                        </div>
                      )}
                      
                      {/* Speaking Indicator */}
                      {p.isSpeaking && (
                        <div className="speaking-indicator">
                          <div className="speaking-wave"></div>
                          <div className="speaking-wave"></div>
                          <div className="speaking-wave"></div>
                        </div>
                      )}
                      
                      {/* Status Indicator */}
                      <div className={`status-indicator ${p.muted ? 'muted' : 'unmuted'}`}>
                        {p.muted ? <MicOff size={10} /> : <Mic size={10} />}
                      </div>
                    </div>
                  </div>
                  
                  <div className="participant-info">
                    <div className="participant-name">
                      <span className="name-text">{p.name}</span>
                      <span className={`role-badge ${p.role === 'teacher' ? 'teacher' : 'learner'}`}>
                        {p.role === 'teacher' ? (
                          <>
                            <Crown size={10} />
                            TEACHER
                          </>
                        ) : (
                          <>
                            <Star size={10} />
                            LEARNER
                          </>
                        )}
                      </span>
                    </div>
                    <div className={`participant-status ${p.muted ? 'muted' : 'unmuted'}`}>
                      {p.muted ? (
                        <>
                          <MicOff size={12} />
                          <span>Muted</span>
                        </>
                      ) : (
                        <>
                          <Mic size={12} />
                          <span>Speaking</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>

        {/* Chat Panel */}
        {showChat && (
          <div style={styles.chatPanel}>
            <div style={styles.chatHeader}>
              <MessageCircle size={20} />
              <span>Chat</span>
            </div>
            <div style={styles.chatMessages} ref={chatRef}>
              {chatMessages.map((msg, index) => (
                <div key={index} style={styles.chatMessage}>
                  <div style={styles.messageHeader}>
                    <span style={styles.messageAuthor}>{msg.userName}</span>
                    <span style={styles.messageTime}>
                      {new Date(msg.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                  <div style={styles.messageText}>{msg.message}</div>
                </div>
              ))}
            </div>
            <div style={styles.chatInput}>
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="Type a message..."
                style={styles.messageInput}
              />
              <button onClick={handleSendMessage} style={styles.sendButton}>
                <Send size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="voice-controls">
        <div className="control-group">
          <button 
            className={`control-btn mute-btn ${muted ? 'muted' : 'unmuted'} ${localSpeaking ? 'speaking' : ''}`}
            onClick={handleMuteToggle}
          >
            <div className="btn-icon">
              {muted ? <MicOff size={24} /> : <Mic size={24} />}
            </div>
            {localSpeaking && !muted && (
              <div className="speaking-rings">
                <div className="ring ring-1"></div>
                <div className="ring ring-2"></div>
                <div className="ring ring-3"></div>
              </div>
            )}
          </button>
          <span className="control-label">
            {muted ? 'Click to Unmute' : 'Click to Mute'}
          </span>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    display: 'flex',
    flexDirection: 'column',
    fontFamily: 'Poppins, sans-serif',
  },
  loading: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    fontSize: '18px',
    color: 'white'
  },
  error: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    fontSize: '18px',
    color: 'white',
    background: 'rgba(239, 68, 68, 0.9)'
  },
  header: {
    background: 'rgba(255, 255, 255, 0.1)',
    backdropFilter: 'blur(10px)',
    padding: '1rem 2rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '1px solid rgba(255, 255, 255, 0.2)'
  },
  headerInfo: {
    color: 'white'
  },
  roomTitle: {
    fontSize: '1.5rem',
    fontWeight: '700',
    margin: '0 0 0.25rem 0'
  },
  roomSubtitle: {
    fontSize: '0.875rem',
    opacity: '0.8',
    margin: '0'
  },
  headerActions: {
    display: 'flex',
    gap: '1rem'
  },
  chatToggle: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.5rem 1rem',
    background: 'rgba(255, 255, 255, 0.2)',
    border: 'none',
    borderRadius: '8px',
    color: 'white',
    cursor: 'pointer',
    fontSize: '0.875rem'
  },
  leaveButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.5rem 1rem',
    background: '#ef4444',
    border: 'none',
    borderRadius: '8px',
    color: 'white',
    cursor: 'pointer',
    fontSize: '0.875rem'
  },
  mainContent: {
    display: 'flex',
    flex: '1',
    gap: '1rem',
    padding: '1rem 2rem'
  },
  participantsPanel: {
    background: 'rgba(255, 255, 255, 0.1)',
    backdropFilter: 'blur(10px)',
    borderRadius: '12px',
    width: '300px',
    display: 'flex',
    flexDirection: 'column'
  },
  panelHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '1rem',
    color: 'white',
    borderBottom: '1px solid rgba(255, 255, 255, 0.2)',
    fontWeight: '600'
  },
  participantsList: {
    flex: '1',
    padding: '1rem',
    overflowY: 'auto'
  },
  participantItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    padding: '0.75rem',
    background: 'rgba(255, 255, 255, 0.1)',
    borderRadius: '8px',
    marginBottom: '0.5rem'
  },
  participantAvatar: {
    position: 'relative',
    width: '40px',
    height: '40px'
  },
  participantAvatarImg: {
    width: '100%',
    height: '100%',
    borderRadius: '50%',
    objectFit: 'cover'
  },
  avatarFallback: {
    width: '100%',
    height: '100%',
    borderRadius: '50%',
    background: '#60a5fa',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '600',
    fontSize: '1rem'
  },
  speakingIndicator: {
    position: 'absolute',
    bottom: '0',
    right: '0',
    width: '12px',
    height: '12px',
    background: '#10b981',
    borderRadius: '50%',
    border: '2px solid white'
  },
  participantInfo: {
    flex: '1',
    color: 'white'
  },
  participantName: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    fontWeight: '600',
    marginBottom: '0.25rem'
  },
  roleBadge: {
    padding: '0.125rem 0.5rem',
    borderRadius: '4px',
    fontSize: '0.75rem',
    fontWeight: '600',
    color: 'white'
  },
  participantStatus: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.25rem',
    fontSize: '0.75rem',
    opacity: '0.8'
  },
  chatPanel: {
    background: 'rgba(255, 255, 255, 0.1)',
    backdropFilter: 'blur(10px)',
    borderRadius: '12px',
    flex: '1',
    display: 'flex',
    flexDirection: 'column'
  },
  chatHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '1rem',
    color: 'white',
    borderBottom: '1px solid rgba(255, 255, 255, 0.2)',
    fontWeight: '600'
  },
  chatMessages: {
    flex: '1',
    padding: '1rem',
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem'
  },
  chatMessage: {
    background: 'rgba(255, 255, 255, 0.1)',
    borderRadius: '8px',
    padding: '0.75rem'
  },
  messageHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '0.5rem'
  },
  messageAuthor: {
    color: 'white',
    fontWeight: '600',
    fontSize: '0.875rem'
  },
  messageTime: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: '0.75rem'
  },
  messageText: {
    color: 'white',
    fontSize: '0.875rem',
    lineHeight: '1.4'
  },
  chatInput: {
    display: 'flex',
    gap: '0.5rem',
    padding: '1rem',
    borderTop: '1px solid rgba(255, 255, 255, 0.2)'
  },
  messageInput: {
    flex: '1',
    padding: '0.75rem',
    border: 'none',
    borderRadius: '8px',
    background: 'rgba(255, 255, 255, 0.2)',
    color: 'white',
    fontSize: '0.875rem'
  },
  sendButton: {
    padding: '0.75rem',
    background: '#10b981',
    border: 'none',
    borderRadius: '8px',
    color: 'white',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  controls: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '1rem 2rem 2rem 2rem'
  },
  controlButton: {
    width: '60px',
    height: '60px',
    border: 'none',
    borderRadius: '50%',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.3s ease'
  },
  muteButton: {
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)'
  },
  controlLabel: {
    color: 'white',
    fontSize: '0.875rem',
    fontWeight: '500'
  },
  loginButton: {
    padding: '0.75rem 1.5rem',
    background: '#4f46e5',
    border: 'none',
    borderRadius: '8px',
    color: 'white',
    cursor: 'pointer',
    fontSize: '0.875rem',
    fontWeight: '600',
    marginTop: '1rem'
  }
}; 