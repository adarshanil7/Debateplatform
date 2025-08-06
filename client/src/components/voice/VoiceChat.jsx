import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Volume2, VolumeX, Users, Clock, Phone, PhoneOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const VoiceChat = ({ sessionId, onSpeakingTimeUpdate }) => {
  const { user } = useAuth();
  const [isConnected, setIsConnected] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speakingTime, setSpeakingTime] = useState(0);
  const [participants, setParticipants] = useState([]);
  const [audioLevel, setAudioLevel] = useState(0);
  
  const localStreamRef = useRef(null);
  const peerConnectionsRef = useRef({});
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const speakingStartTimeRef = useRef(null);
  const speakingIntervalRef = useRef(null);
  const socketRef = useRef(null);

  // Initialize WebRTC and Socket connection
  useEffect(() => {
    if (sessionId && user) {
      initializeVoiceChat();
    }
    
    return () => {
      cleanup();
    };
  }, [sessionId, user]);

  const initializeVoiceChat = async () => {
    try {
      // Connect to Socket.IO server
      const socket = new WebSocket(`ws://localhost:3001?sessionId=${sessionId}&userId=${user.id}`);
      socketRef.current = socket;

      socket.onopen = () => {
        console.log('Connected to voice chat server');
        setIsConnected(true);
      };

      socket.onmessage = (event) => {
        const data = JSON.parse(event.data);
        handleSocketMessage(data);
      };

      socket.onclose = () => {
        console.log('Disconnected from voice chat server');
        setIsConnected(false);
      };

      // Get user media
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        } 
      });
      
      localStreamRef.current = stream;
      
      // Setup audio analysis for speaking detection
      setupAudioAnalysis(stream);
      
    } catch (error) {
      console.error('Error initializing voice chat:', error);
      alert('Could not access microphone. Please check permissions.');
    }
  };

  const setupAudioAnalysis = (stream) => {
    try {
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
      analyserRef.current = audioContextRef.current.createAnalyser();
      
      const source = audioContextRef.current.createMediaStreamSource(stream);
      source.connect(analyserRef.current);
      
      analyserRef.current.fftSize = 256;
      const bufferLength = analyserRef.current.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      
      const checkAudioLevel = () => {
        if (!analyserRef.current) return;
        
        analyserRef.current.getByteFrequencyData(dataArray);
        const average = dataArray.reduce((a, b) => a + b) / bufferLength;
        setAudioLevel(average);
        
        const speakingThreshold = 30;
        const currentlySpeaking = average > speakingThreshold && !isMuted;
        
        if (currentlySpeaking && !isSpeaking) {
          startSpeaking();
        } else if (!currentlySpeaking && isSpeaking) {
          stopSpeaking();
        }
        
        requestAnimationFrame(checkAudioLevel);
      };
      
      checkAudioLevel();
    } catch (error) {
      console.error('Error setting up audio analysis:', error);
    }
  };

  const startSpeaking = () => {
    setIsSpeaking(true);
    speakingStartTimeRef.current = Date.now();
    
    // Notify other participants
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify({
        type: 'speaking_start',
        userId: user.id,
        userName: user.name
      }));
    }
  };

  const stopSpeaking = () => {
    setIsSpeaking(false);
    
    if (speakingStartTimeRef.current) {
      const speakingDuration = Date.now() - speakingStartTimeRef.current;
      const newSpeakingTime = speakingTime + speakingDuration;
      setSpeakingTime(newSpeakingTime);
      
      // Update parent component
      if (onSpeakingTimeUpdate) {
        onSpeakingTimeUpdate(newSpeakingTime);
      }
      
      // Save to database
      saveSpeakingTime(speakingDuration);
    }
    
    // Notify other participants
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify({
        type: 'speaking_stop',
        userId: user.id
      }));
    }
  };

  const saveSpeakingTime = async (duration) => {
    try {
      const token = localStorage.getItem('authToken');
      await fetch('http://localhost:3001/api/sessions/speaking-time', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          sessionId,
          duration,
          timestamp: new Date().toISOString()
        })
      });
    } catch (error) {
      console.error('Error saving speaking time:', error);
    }
  };

  const handleSocketMessage = (data) => {
    switch (data.type) {
      case 'participants_update':
        setParticipants(data.participants);
        break;
      case 'user_speaking':
        setParticipants(prev => prev.map(p => 
          p.userId === data.userId ? { ...p, isSpeaking: true } : { ...p, isSpeaking: false }
        ));
        break;
      case 'user_stopped_speaking':
        setParticipants(prev => prev.map(p => 
          p.userId === data.userId ? { ...p, isSpeaking: false } : p
        ));
        break;
      default:
        console.log('Unknown message type:', data.type);
    }
  };

  const toggleMute = () => {
    if (localStreamRef.current) {
      const audioTrack = localStreamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = isMuted;
        setIsMuted(!isMuted);
      }
    }
  };

  const leaveVoiceChat = () => {
    cleanup();
    setIsConnected(false);
  };

  const cleanup = () => {
    if (speakingIntervalRef.current) {
      clearInterval(speakingIntervalRef.current);
    }
    
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => track.stop());
    }
    
    if (audioContextRef.current) {
      audioContextRef.current.close();
    }
    
    if (socketRef.current) {
      socketRef.current.close();
    }
    
    Object.values(peerConnectionsRef.current).forEach(pc => pc.close());
    peerConnectionsRef.current = {};
  };

  const formatTime = (milliseconds) => {
    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  return (
    <div style={{
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      borderRadius: '12px',
      padding: '20px',
      color: 'white',
      margin: '20px 0'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Volume2 size={20} />
          Voice Chat
          {isConnected && <span style={{ color: '#10b981', fontSize: '12px' }}>● Connected</span>}
        </h3>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Clock size={16} />
            <span style={{ fontSize: '14px' }}>{formatTime(speakingTime)}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Users size={16} />
            <span style={{ fontSize: '14px' }}>{participants.length}</span>
          </div>
        </div>
      </div>

      {/* Audio Level Indicator */}
      <div style={{ marginBottom: '16px' }}>
        <div style={{ 
          height: '4px', 
          background: 'rgba(255,255,255,0.2)', 
          borderRadius: '2px',
          overflow: 'hidden'
        }}>
          <div style={{
            height: '100%',
            width: `${Math.min(audioLevel * 2, 100)}%`,
            background: isSpeaking ? '#10b981' : '#6b7280',
            transition: 'width 0.1s ease'
          }} />
        </div>
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginBottom: '16px' }}>
        <button
          onClick={toggleMute}
          style={{
            background: isMuted ? '#ef4444' : 'rgba(255,255,255,0.2)',
            border: 'none',
            borderRadius: '50%',
            width: '48px',
            height: '48px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            cursor: 'pointer',
            transition: 'all 0.2s ease'
          }}
        >
          {isMuted ? <MicOff size={20} /> : <Mic size={20} />}
        </button>
        
        <button
          onClick={leaveVoiceChat}
          style={{
            background: '#ef4444',
            border: 'none',
            borderRadius: '50%',
            width: '48px',
            height: '48px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            cursor: 'pointer',
            transition: 'all 0.2s ease'
          }}
        >
          <PhoneOff size={20} />
        </button>
      </div>

      {/* Participants */}
      {participants.length > 0 && (
        <div>
          <h4 style={{ margin: '0 0 8px 0', fontSize: '14px', opacity: 0.8 }}>Participants</h4>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {participants.map(participant => (
              <div
                key={participant.userId}
                style={{
                  background: 'rgba(255,255,255,0.1)',
                  padding: '4px 8px',
                  borderRadius: '12px',
                  fontSize: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  border: participant.isSpeaking ? '1px solid #10b981' : '1px solid transparent'
                }}
              >
                {participant.isSpeaking && <div style={{ width: '6px', height: '6px', background: '#10b981', borderRadius: '50%' }} />}
                {participant.userName}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default VoiceChat;
