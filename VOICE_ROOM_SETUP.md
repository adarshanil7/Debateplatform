# Voice Room Setup Guide

This guide will help you set up the WebRTC voice room feature for the debate platform.

## 🚀 Quick Start

### 1. Install Dependencies

**Server (Backend):**
```bash
cd server
npm install socket.io
```

**Client (Frontend):**
```bash
cd client
npm install socket.io-client
```

### 2. Start the Server

```bash
cd server
npm start
```

The server will start on port 3001 with Socket.IO WebSocket support.

### 3. Start the Client

```bash
cd client
npm run dev
```

The client will start on port 5173.

## 🎯 Features Implemented

### Voice Room Features:
- ✅ **Real-time WebRTC voice communication**
- ✅ **Socket.IO signaling server**
- ✅ **Automatic peer connection management**
- ✅ **Mute/unmute functionality**
- ✅ **Speaking detection**
- ✅ **Participant management**
- ✅ **Chat messaging**
- ✅ **Session scheduling**
- ✅ **Room status monitoring**

### Technical Implementation:
- ✅ **WebRTC peer connections**
- ✅ **STUN servers for NAT traversal**
- ✅ **Audio stream handling**
- ✅ **Real-time participant updates**
- ✅ **Error handling and reconnection**
- ✅ **Clean room management**

## 📁 File Structure

```
debate-platform/
├── server/
│   ├── app.js                    # Socket.IO server + WebRTC signaling
│   └── package.json              # Dependencies
├── client/
│   ├── src/
│   │   ├── components/learner/
│   │   │   └── VoiceRoom.jsx     # WebRTC voice room component
│   │   ├── components/teacher/
│   │   │   └── SessionScheduler.jsx # Session management
│   │   ├── pages/learner/
│   │   │   └── DebateRoom.jsx    # Updated with voice room toggle
│   │   └── services/
│   │       └── socket.js         # Socket.IO client service
│   └── package.json              # Dependencies
└── VOICE_ROOM_SETUP.md          # This guide
```

## 🔧 How It Works

### 1. Server-Side (Socket.IO)
- **Room Management**: Tracks active rooms and participants
- **WebRTC Signaling**: Handles offer/answer/ICE candidate exchange
- **Real-time Events**: Manages participant joins/leaves, mute states, chat
- **Session Control**: Start/stop sessions, participant management

### 2. Client-Side (WebRTC)
- **VoiceRoom Component**: Main voice room interface
- **WebRTC Setup**: Automatic peer connection creation
- **Audio Handling**: Microphone access and audio stream management
- **Real-time Updates**: Live participant status and chat

### 3. Session Scheduling
- **Teacher Interface**: Create and manage voice room sessions
- **Time-based Activation**: Sessions become live at scheduled times
- **Participant Limits**: Control room capacity
- **Session Status**: Track live/ended/scheduled states

## 🎮 Usage

### For Teachers:
1. Navigate to `/teacher/scheduler`
2. Click "Create Session"
3. Fill in session details (title, topic, date, time, max participants)
4. Click "Start Session" when ready
5. Share the room ID with learners

### For Learners:
1. Navigate to `/debateroom` or `/learner/dashboard`
2. Click "Join Voice Room"
3. Allow microphone access when prompted
4. Use mute/unmute controls
5. Chat with other participants

## 🔒 Security Considerations

- **HTTPS Required**: WebRTC requires secure context for microphone access
- **Room Access Control**: Implement authentication for room access
- **Rate Limiting**: Add rate limiting for Socket.IO events
- **Input Validation**: Validate all user inputs on server

## 🚨 Troubleshooting

### Common Issues:

**1. Microphone Access Denied**
```
Error: Failed to access microphone. Please check permissions.
```
**Solution**: Allow microphone access in browser settings

**2. WebSocket Connection Failed**
```
Error: Socket not connected, message not sent
```
**Solution**: Check if server is running on port 3001

**3. Peer Connection Failed**
```
Error: Failed to create peer connection
```
**Solution**: Check STUN server availability, try different network

**4. Audio Not Working**
```
Issue: Can't hear other participants
```
**Solution**: Check browser audio settings, ensure not muted

### Debug Steps:
1. Check browser console for errors
2. Verify server is running: `http://localhost:3001`
3. Test microphone access: `navigator.mediaDevices.getUserMedia({audio: true})`
4. Check Socket.IO connection status
5. Verify STUN servers are accessible

## 🔄 Environment Variables

Create `.env` files if needed:

**Server (.env):**
```env
PORT=3001
CLIENT_URL=http://localhost:5173
MONGODB_URI=mongodb://localhost:27017/debate-platform
JWT_SECRET=your-secret-key
```

**Client (.env):**
```env
REACT_APP_WS_URL=http://localhost:3001
```

## 📊 Monitoring

### Server Logs:
- Connection events: `User connected: socketId`
- Room events: `User joined room roomId`
- Session events: `Session started in room roomId`

### Client Logs:
- WebRTC events: `WebRTC initialized successfully`
- Socket events: `Socket.IO connected`
- Audio events: `Audio stream started`

## 🚀 Production Deployment

### Requirements:
- **HTTPS**: Required for WebRTC
- **STUN/TURN Servers**: For NAT traversal
- **Load Balancing**: For multiple server instances
- **Database**: For persistent session storage
- **Redis**: For Socket.IO adapter (optional)

### Deployment Steps:
1. Set up HTTPS certificates
2. Configure production STUN/TURN servers
3. Set up load balancer
4. Configure environment variables
5. Deploy server and client
6. Test voice room functionality

## 🎯 Next Steps

### Potential Enhancements:
- [ ] **Video Support**: Add video streams
- [ ] **Screen Sharing**: Implement screen sharing
- [ ] **Recording**: Add session recording
- [ ] **Breakout Rooms**: Support multiple sub-rooms
- [ ] **Moderation Tools**: Mute participants, kick users
- [ ] **Analytics**: Track session metrics
- [ ] **Mobile Support**: Optimize for mobile devices

### Performance Optimizations:
- [ ] **WebRTC Optimization**: Use VP8/Opus codecs
- [ ] **Bandwidth Management**: Adaptive bitrate
- [ ] **Connection Pooling**: Reuse peer connections
- [ ] **Caching**: Cache room states
- [ ] **CDN**: Use CDN for static assets

## 📞 Support

If you encounter issues:
1. Check the troubleshooting section above
2. Review browser console logs
3. Verify server logs
4. Test with different browsers
5. Check network connectivity

## 🎉 Success!

Your voice room feature is now ready! Users can:
- Join voice rooms with real-time audio
- Mute/unmute themselves
- See who's speaking
- Chat with other participants
- Schedule sessions (teachers)
- Monitor room status

The implementation uses industry-standard WebRTC and Socket.IO for reliable, scalable voice communication. 