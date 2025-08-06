// Socket.IO Service for Real-time Communication and Voice Rooms
import { io } from 'socket.io-client';

class SocketService {
  constructor() {
    this.socket = null;
    this.isConnected = false;
    this.eventListeners = new Map();
    this.roomId = null;
    this.userId = null;
    this.userName = null;
    this.userRole = null;
  }

  connect() {
    if (this.socket && this.isConnected) {
      console.log('Socket already connected');
      return;
    }

    try {
      // Hardcode the WebSocket URL to ensure connection works
      const wsUrl = 'http://localhost:3001';
      console.log('🔌 Connecting to WebSocket server:', wsUrl);
      
      this.socket = io(wsUrl, {
        transports: ['websocket', 'polling'],
        timeout: 20000,
        forceNew: true
      });

      this.socket.on('connect', () => {
        console.log('%c✅ WebSocket connected successfully!', 'color: green; font-weight: bold; font-size: 14px;');
        this.isConnected = true;
        this.emit('client_connected', {
          timestamp: new Date().toISOString(),
          userAgent: navigator.userAgent
        });
      });

      this.socket.on('disconnect', (reason) => {
        console.log('❌ Disconnected from WebSocket server:', reason);
        this.isConnected = false;
      });

      this.socket.on('connect_error', (error) => {
        console.error('❌ WebSocket connection error:', error);
        this.isConnected = false;
      });

      // Handle all incoming events
      this.socket.onAny((eventName, ...args) => {
        console.log(`📨 Received event: ${eventName}`, args);
        
        // Call registered listeners
        if (this.eventListeners.has(eventName)) {
          this.eventListeners.get(eventName).forEach(callback => {
            try {
              callback(...args);
            } catch (error) {
              console.error(`Error in event listener for ${eventName}:`, error);
            }
          });
        }
      });

    } catch (error) {
      console.error('❌ Failed to connect to WebSocket:', error);
      throw error;
    }
  }

  disconnect() {
    if (this.socket) {
      console.log('🔌 Disconnecting from WebSocket server');
      try {
        this.socket.disconnect();
      } catch (error) {
        console.warn('Error disconnecting socket:', error);
      }
      this.socket = null;
      this.isConnected = false;
      if (this.eventListeners) {
        this.eventListeners.clear();
      }
    }
  }

  emit(event, data) {
    if (this.socket && this.isConnected) {
      console.log(`📤 Emitting event: ${event}`, data);
      this.socket.emit(event, data);
    } else {
      console.warn('⚠️ Socket not connected, cannot emit event:', event);
    }
  }

  on(event, callback) {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, []);
    }
    this.eventListeners.get(event).push(callback);
  }

  off(event, callback) {
    if (this.eventListeners && this.eventListeners.has(event)) {
      const listeners = this.eventListeners.get(event);
      if (listeners) {
        const index = listeners.indexOf(callback);
        if (index > -1) {
          listeners.splice(index, 1);
        }
      }
    }
  }

  // Voice room methods
  async joinVoiceRoom(roomId, userId, userName, userRole, profileImage, avatar) {
    this.roomId = roomId;
    this.userId = userId;
    this.userName = userName;
    this.userRole = userRole;

    console.log('🎤 Joining voice room:', {
      roomId,
      userId,
      userName,
      userRole,
      profileImage,
      avatar
    });

    return new Promise((resolve, reject) => {
      // Ensure we're connected first
      if (!this.socket || !this.isConnected) {
        this.connect();
      }

      // Set up one-time listeners for this specific join attempt
      const handleRoomJoined = (data) => {
        clearTimeout(timeout);
        if (this.socket) {
          this.socket.off('room_joined', handleRoomJoined);
          this.socket.off('room_join_error', handleRoomJoinError);
        }
        console.log('✅ Successfully joined voice room:', data);
        resolve(data);
      };

      const handleRoomJoinError = (error) => {
        clearTimeout(timeout);
        if (this.socket) {
          this.socket.off('room_joined', handleRoomJoined);
          this.socket.off('room_join_error', handleRoomJoinError);
        }
        console.error('❌ Failed to join voice room:', error);
        reject(error);
      };

      // Set up timeout
      const timeout = setTimeout(() => {
        if (this.socket) {
          this.socket.off('room_joined', handleRoomJoined);
          this.socket.off('room_join_error', handleRoomJoinError);
        }
        reject(new Error('Timeout waiting for room join confirmation'));
      }, 10000); // Increased timeout to 10 seconds

      // Listen for events
      this.socket.on('room_joined', handleRoomJoined);
      this.socket.on('room_join_error', handleRoomJoinError);

      // Emit join request
      this.emit('join_voice_room', {
        roomId,
        userId,
        userName,
        userRole,
        profileImage,
        avatar,
        timestamp: new Date().toISOString()
      });
    });
  }

  leaveVoiceRoom() {
    if (this.roomId) {
      console.log('👋 Leaving voice room:', this.roomId);
      this.emit('leave_voice_room', {
        roomId: this.roomId,
        userId: this.userId,
        timestamp: new Date().toISOString()
      });
      this.roomId = null;
      this.userId = null;
      this.userName = null;
      this.userRole = null;
    }
  }

  // WebRTC signaling methods
  sendOffer(to, offer) {
    this.emit('offer', {
      to,
      from: this.socket.id,
      offer,
      roomId: this.roomId
    });
  }

  sendAnswer(to, answer) {
    this.emit('answer', {
      to,
      from: this.socket.id,
      answer,
      roomId: this.roomId
    });
  }

  sendIceCandidate(to, candidate) {
    this.emit('ice_candidate', {
      to,
      from: this.socket.id,
      candidate,
      roomId: this.roomId
    });
  }

  // Voice room control methods
  toggleMute(roomId, isMuted) {
    this.emit('toggle_mute', {
      roomId,
      userId: this.userId,
      userName: this.userName,
      isMuted,
      timestamp: new Date().toISOString()
    });
  }

  startSpeaking(roomId) {
    this.emit('start_speaking', {
      roomId,
      userId: this.userId,
      userName: this.userName,
      timestamp: new Date().toISOString()
    });
  }

  stopSpeaking(roomId) {
    this.emit('stop_speaking', {
      roomId,
      userId: this.userId,
      userName: this.userName,
      timestamp: new Date().toISOString()
    });
  }

  // Chat methods
  sendChatMessage(roomId, message) {
    this.emit('chat_message', {
      roomId,
      userId: this.userId,
      userName: this.userName,
      userRole: this.userRole,
      message,
      timestamp: new Date().toISOString()
    });
  }

  // Session control methods
  startSession(roomId) {
    this.emit('start_session', {
      roomId,
      userId: this.userId,
      userName: this.userName,
      timestamp: new Date().toISOString()
    });
  }

  endSession(roomId) {
    this.emit('end_session', {
      roomId,
      userId: this.userId,
      userName: this.userName,
      timestamp: new Date().toISOString()
    });
  }

  // Utility methods
  getConnectionStatus() {
    return {
      isConnected: this.isConnected,
      socketId: this.socket?.id,
      roomId: this.roomId,
      userId: this.userId
    };
  }

  getRoomInfo() {
    return {
      roomId: this.roomId,
      userId: this.userId,
      userName: this.userName,
      userRole: this.userRole
    };
  }
}

// Create singleton instance
const socketService = new SocketService();

export default socketService;

