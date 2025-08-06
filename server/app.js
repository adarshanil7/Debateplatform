// Load environment variables
require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../client/dist')));

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/debate-platform';

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('✅ Connected to MongoDB successfully');
})
.catch((err) => {
  console.error('❌ MongoDB connection error:', err);
});

// User Schema
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 8
  },
  role: {
    type: String,
    enum: ['learner', 'teacher', 'admin', 'superadmin'],
    default: 'learner'
  },
  phone: {
    type: String,
    trim: true
  },
  location: {
    type: String,
    trim: true
  },
  bio: {
    type: String,
    maxlength: 500
  },
  joinDate: {
    type: Date,
    default: Date.now
  },
  isEmailVerified: {
    type: Boolean,
    default: false
  },
  lastLogin: {
    type: Date
  },
  // Speaking time tracking
  totalSpeakingTime: {
    type: Number,
    default: 0
  },
  speakingHistory: [{
    sessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Session'
    },
    duration: Number,
    timestamp: Date
  }],
  // Achievements and certificates
  achievements: [{
    type: {
      type: String,
      enum: ['speaking_time', 'participation', 'improvement', 'certificate']
    },
    title: String,
    description: String,
    earnedAt: {
      type: Date,
      default: Date.now
    },
    certificateUrl: String,
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }],
  // Teacher feedback received
  feedbackReceived: [{
    fromTeacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    sessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Session'
    },
    feedback: String,
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  // Teacher-specific fields
  teacherStatus: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: function() {
      return this.role === 'teacher' ? 'pending' : undefined;
    }
  },
  qualifications: {
    education: String,
    experience: String,
    specialization: String,
    certifications: String,
    teachingPhilosophy: String
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  approvedAt: {
    type: Date
  },
  rejectionReason: {
    type: String
  }
}, {
  timestamps: true
});

const User = mongoose.model('User', userSchema);
const UserActivity = require('./models/UserActivity');
const Session = require('./models/Session');

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Google OAuth configuration
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || 'your-google-client-id';
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET || 'your-google-client-secret';

// Middleware to check if teacher is approved
const checkTeacherApproval = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    if (user.role === 'teacher' && user.teacherStatus !== 'approved') {
      return res.status(403).json({
        success: false,
        error: 'Teacher account pending approval',
        teacherStatus: user.teacherStatus
      });
    }

    next();
  } catch (error) {
    console.error('Teacher approval check error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
};

// Validation middleware
const validateRegistration = (req, res, next) => {
  const { name, email, password, role } = req.body;
  const errors = [];

  // Name validation
  if (!name || name.trim().length < 2) {
    errors.push('Name must be at least 2 characters long');
  }

  // Email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email)) {
    errors.push('Please enter a valid email address');
  }

  // Password validation
  if (!password || password.length < 8) {
    errors.push('Password must be at least 8 characters long');
  } else {
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

    if (!hasUpperCase) errors.push('Password must contain at least one uppercase letter');
    if (!hasLowerCase) errors.push('Password must contain at least one lowercase letter');
    if (!hasNumbers) errors.push('Password must contain at least one number');
    if (!hasSpecialChar) errors.push('Password must contain at least one special character');
  }

  // Role validation
  if (!role || !['learner', 'teacher', 'admin'].includes(role)) {
    errors.push('Role must be learner, teacher, or admin');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: errors
    });
  }

  next();
};

const validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  const errors = [];

  if (!email) {
    errors.push('Email is required');
  }

  if (!password) {
    errors.push('Password is required');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: errors
    });
  }

  next();
};

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      error: 'Access token required'
    });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({
        success: false,
        error: 'Invalid or expired token'
      });
    }
    req.user = user;
    next();
  });
};

// Routes
app.post('/api/auth/register', validateRegistration, async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role,
      phone,
      location,
      bio,
      // Teacher qualification fields
      education,
      experience,
      specialization,
      certifications,
      teachingPhilosophy
    } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: 'User with this email already exists'
      });
    }

    // Hash password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create new user
    const userData = {
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role,
      phone,
      location,
      bio
    };

    // Add teacher qualifications if role is teacher
    if (role === 'teacher') {
      userData.qualifications = {
        education,
        experience,
        specialization,
        certifications,
        teachingPhilosophy
      };
      userData.teacherStatus = 'pending';
    }

    const user = new User(userData);

    await user.save();

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    // Remove password from response
    const userResponse = user.toObject();
    delete userResponse.password;

    const message = role === 'teacher'
      ? 'Teacher application submitted successfully! Your account is pending admin approval.'
      : 'Registration successful';

    res.status(201).json({
      success: true,
      message,
      data: {
        user: userResponse,
        token,
        expiresIn: '24h'
      }
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error during registration'
    });
  }
});

// Login endpoint
app.post('/api/auth/login', validateLogin, async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password'
      });
    }
    
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password'
      });
    }
    
    const token = jwt.sign(
      { userId: user._id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
    
    // Update last login
    user.lastLogin = new Date();
    await user.save();
    
    res.json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          profileImage: user.profileImage,
          avatar: user.avatar
        }
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// Google OAuth endpoint
app.post('/api/auth/google', async (req, res) => {
  try {
    const { code } = req.body;
    console.log('Google OAuth request received with code:', code);

    if (!code) {
      console.log('No authorization code provided');
      return res.status(400).json({
        success: false,
        error: 'Authorization code is required'
      });
    }
    
    // Exchange code for tokens
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        code,
        client_id: GOOGLE_CLIENT_ID,
        client_secret: GOOGLE_CLIENT_SECRET,
        redirect_uri: 'http://localhost:3001/auth/google/callback',
        grant_type: 'authorization_code',
      }),
    });
    
    const tokenData = await tokenResponse.json();
    
    if (!tokenData.access_token) {
      return res.status(400).json({
        success: false,
        error: 'Failed to get access token from Google'
      });
    }
    
    // Get user info from Google
    const userResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: {
        'Authorization': `Bearer ${tokenData.access_token}`,
      },
    });
    
    const googleUser = await userResponse.json();
    
    // Find or create user
    let user = await User.findOne({ email: googleUser.email });
    let isNewUser = false;

    if (!user) {
      // Create new user
      user = new User({
        name: googleUser.name,
        email: googleUser.email,
        password: await bcrypt.hash(Math.random().toString(36), 10), // Random password
        role: 'learner', // Default role
        profileImage: googleUser.picture,
        isEmailVerified: true
      });
      await user.save();
      isNewUser = true;
      console.log('Created new user via Google OAuth:', googleUser.email);
    } else {
      // Update existing user's Google info
      user.name = googleUser.name;
      user.profileImage = googleUser.picture;
      user.isEmailVerified = true;
      user.lastLogin = new Date();
      await user.save();
      console.log('Existing user logged in via Google OAuth:', googleUser.email);
    }
    
    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
    
    res.json({
      success: true,
      message: isNewUser ? 'Account created successfully with Google' : 'Google authentication successful',
      isNewUser: isNewUser,
      data: {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          profileImage: user.profileImage,
          avatar: user.avatar
        }
      }
    });
  } catch (error) {
    console.error('Google auth error:', error);
    res.status(500).json({
      success: false,
      error: 'Google authentication failed'
    });
  }
});

// Token verification endpoint
app.get('/api/auth/verify', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password');
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'User not found'
      });
    }
    
    res.json({
      success: true,
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          profileImage: user.profileImage,
          avatar: user.avatar,
          teacherStatus: user.teacherStatus,
          qualifications: user.qualifications
        }
      }
    });
  } catch (error) {
    console.error('Token verification error:', error);
    res.status(500).json({
      success: false,
      error: 'Token verification failed'
    });
  }
});

// Google OAuth callback route
app.get('/auth/google/callback', (req, res) => {
  const { code, error, error_description } = req.query;

  // Create HTML response that will communicate with the parent window
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
        <title>Google OAuth Callback</title>
        <style>
            body {
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                display: flex;
                justify-content: center;
                align-items: center;
                height: 100vh;
                margin: 0;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
            }
            .container {
                text-align: center;
                padding: 2rem;
                background: rgba(255, 255, 255, 0.1);
                border-radius: 12px;
                backdrop-filter: blur(10px);
                border: 1px solid rgba(255, 255, 255, 0.2);
            }
            .spinner {
                width: 40px;
                height: 40px;
                border: 4px solid rgba(255, 255, 255, 0.3);
                border-top: 4px solid white;
                border-radius: 50%;
                animation: spin 1s linear infinite;
                margin: 0 auto 1rem;
            }
            @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
            }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="spinner"></div>
            <h2>Processing Google Authentication...</h2>
            <p>Please wait while we complete your sign-in.</p>
        </div>
        <script>
            try {
                if (window.opener) {
                    // Send message to the frontend origin (port 3000)
                    const targetOrigin = 'http://localhost:3000';

                    const error = '${error || ''}';
                    const errorDescription = '${error_description || ''}';
                    const code = '${code || ''}';

                    console.log('Callback received:', { error, errorDescription, code });

                    if (error) {
                        window.opener.postMessage({
                            type: 'GOOGLE_OAUTH_ERROR',
                            error: errorDescription || error || 'Authentication failed'
                        }, targetOrigin);
                    } else if (code) {
                        window.opener.postMessage({
                            type: 'GOOGLE_OAUTH_SUCCESS',
                            code: code
                        }, targetOrigin);
                    } else {
                        window.opener.postMessage({
                            type: 'GOOGLE_OAUTH_ERROR',
                            error: 'No authorization code or error received'
                        }, targetOrigin);
                    }
                    window.close();
                } else {
                    document.body.innerHTML = '<div class="container"><h2>Error</h2><p>Unable to communicate with parent window.</p></div>';
                }
            } catch (err) {
                console.error('Callback error:', err);
                if (window.opener) {
                    window.opener.postMessage({
                        type: 'GOOGLE_OAUTH_ERROR',
                        error: 'Callback processing failed: ' + err.message
                    }, 'http://localhost:3000');
                    window.close();
                }
            }
        </script>
    </body>
    </html>
  `;

  res.send(html);
});

// Protected route example
app.get('/api/users/me', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password');
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    res.json({
      success: true,
      data: { user }
    });

  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// Logout route
app.post('/api/auth/logout', authenticateToken, (req, res) => {
  // In a real application, you might want to blacklist the token
  res.json({
    success: true,
    message: 'Logged out successfully'
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Global error handler caught:', err);
  console.error('Request URL:', req.url);
  console.error('Request method:', req.method);
  console.error('Error stack:', err.stack);
  res.status(500).json({
    success: false,
    error: 'Internal server error'
  });
});

// WebSocket Server Setup for Voice Rooms
const http = require('http');
const socketIo = require('socket.io');
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Store active rooms and participants
const activeRooms = new Map();
const userSessions = new Map();

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);

  // Join a room
  socket.on('join-room', ({ roomId, userId }) => {
      socket.join(roomId);
    socket.to(roomId).emit('user-joined', { userId, socketId: socket.id });
  });
      
  // Relay signaling data
  socket.on('signal', ({ roomId, signalData, toSocketId }) => {
    io.to(toSocketId).emit('signal', { signalData, fromSocketId: socket.id });
  });

  // Leave room
  socket.on('leave-room', ({ roomId, userId }) => {
    socket.leave(roomId);
    socket.to(roomId).emit('user-left', { userId, socketId: socket.id });
  });

  socket.on('disconnecting', () => {
    const rooms = Array.from(socket.rooms);
    rooms.forEach((roomId) => {
      if (roomId !== socket.id) {
        socket.to(roomId).emit('user-left', { socketId: socket.id });
      }
    });
  });

  // Voice room join for WebRTC (frontend expects this event)
  socket.on('join_voice_room', async ({ roomId, userId, userName, userRole, profileImage, avatar }) => {
    socket.join(roomId);
    // Send confirmation to the joining user
    socket.emit('room_joined', { roomId, userId, socketId: socket.id });
    // Notify others in the room
    socket.to(roomId).emit('user-joined', { userId, userName, userRole, socketId: socket.id, profileImage, avatar });
    // Record activity
    try {
      const session = await Session.findById(roomId);
      if (session) {
        await recordSessionJoin(userId, roomId, session.title);
      }
    } catch (e) { /* ignore errors for now */ }
  });

  // --- Speaking events ---
  socket.on('start_speaking', ({ roomId, userId }) => {
    socket.to(roomId).emit('user-started-speaking', { userId });
  });
  socket.on('stop_speaking', ({ roomId, userId }) => {
    socket.to(roomId).emit('user-stopped-speaking', { userId });
  });

  // --- Chat messages ---
  socket.on('chat_message', ({ roomId, userId, userName, message, timestamp }) => {
    socket.to(roomId).emit('chat_message', { userId, userName, message, timestamp });
  });
});

// API endpoint to get all live rooms
app.get('/api/rooms/live', (req, res) => {
  const liveRooms = Array.from(activeRooms.entries()).map(([roomId, room]) => ({
    roomId,
    participantCount: room.participants.size,
    isLive: room.isLive,
    startTime: room.sessionStartTime,
    participants: Array.from(room.participants.values()).map(p => ({
      userName: p.userName,
      userRole: p.userRole,
      isMuted: p.isMuted,
      isSpeaking: p.isSpeaking
    }))
  }));
  
  res.json({
    success: true,
    data: liveRooms
  });
});

// API endpoint to get room status
app.get('/api/rooms/:roomId/status', (req, res) => {
  const { roomId } = req.params;
  const room = activeRooms.get(roomId);
  
  if (room) {
    const participants = Array.from(room.participants.values());
    res.json({
      success: true,
      data: {
        roomId,
        isLive: room.isLive,
        participantCount: participants.length,
        participants: participants.map(p => ({
          userName: p.userName,
          userRole: p.userRole,
          isMuted: p.isMuted,
          isSpeaking: p.isSpeaking
        })),
        sessionStartTime: room.sessionStartTime
      }
    });
  } else {
    res.status(404).json({
      success: false,
      error: 'Room not found'
    });
  }
});

// API endpoint to get current user's activity
app.get('/api/activity/me', authenticateToken, async (req, res) => {
  try {
    const activity = await UserActivity.findOne({ userId: req.user.userId });
    res.json({ success: true, data: activity });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to fetch activity' });
  }
});

// Example: Update activity on session join (add this to your join logic)
async function recordSessionJoin(userId, sessionId, sessionTitle) {
  let activity = await UserActivity.findOne({ userId });
  if (!activity) {
    activity = new UserActivity({ userId });
  }
  activity.sessionsJoined += 1;
  activity.lastActive = new Date();
  activity.recentSessions.unshift({ sessionId, title: sessionTitle, joinedAt: new Date() });
  activity.recentSessions = activity.recentSessions.slice(0, 10); // keep last 10
  await activity.save();
}
// Example: Update activity on session create (add this to your create logic)
async function recordSessionCreate(userId) {
  let activity = await UserActivity.findOne({ userId });
  if (!activity) {
    activity = new UserActivity({ userId });
  }
  activity.sessionsCreated += 1;
  activity.lastActive = new Date();
  await activity.save();
}

// Session creation endpoint (protected - requires approved teacher)
app.post('/api/sessions', authenticateToken, checkTeacherApproval, async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      scheduledDate,
      scheduledTime,
      duration,
      level,
      maxParticipants,
      sessionDp,
      isPublic,
      requiresApproval,
      tags
    } = req.body;

    // Get teacher information
    const teacherUser = await User.findById(req.user.userId);
    if (!teacherUser) {
      return res.status(404).json({ success: false, error: 'Teacher not found' });
    }

    const teacher = {
      id: req.user.userId,
      name: teacherUser.name,
      avatar: teacherUser.avatar || teacherUser.profileImage
    };

    // Validate scheduled date/time
    const sessionDateTime = new Date(scheduledDate);
    const [hours, minutes] = scheduledTime.split(':');
    sessionDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);

    if (sessionDateTime <= new Date()) {
      return res.status(400).json({
        success: false,
        error: 'Session must be scheduled for a future date and time'
      });
    }

    const session = new Session({
      title,
      description,
      category,
      scheduledDate: sessionDateTime,
      scheduledTime,
      duration: parseInt(duration),
      level,
      maxParticipants: parseInt(maxParticipants) || 20,
      sessionDp,
      teacher,
      isPublic: isPublic !== false,
      requiresApproval: requiresApproval === true,
      tags: tags || [],
      status: 'scheduled'
    });

    await session.save();
    await recordSessionCreate(req.user.userId);

    res.status(201).json({
      success: true,
      data: session,
      message: 'Session scheduled successfully'
    });
  } catch (err) {
    console.error('Error creating session:', err);
    res.status(500).json({ success: false, error: 'Failed to create session' });
  }
});

// Get all sessions (for admin dashboard)
app.get('/api/sessions/all', authenticateToken, async (req, res) => {
  try {
    // Update all session statuses first
    await Session.updateAllStatuses();

    const sessions = await Session.find()
      .populate('teacher.id', 'name email role teacherStatus')
      .sort({ scheduledDate: -1, scheduledTime: -1 });

    // Filter to only show sessions from approved teachers
    const validSessions = sessions.filter(session => {
      return session.teacher.id &&
             session.teacher.id.role === 'teacher' &&
             session.teacher.id.teacherStatus === 'approved';
    });

    res.json({ success: true, data: validSessions });
  } catch (err) {
    console.error('Error fetching sessions:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch sessions' });
  }
});

// Get active and upcoming sessions (public endpoint)
app.get('/api/sessions/available', async (req, res) => {
  try {
    // Update all session statuses first
    await Session.updateAllStatuses();

    // Check all sessions in the database for debugging
    const allSessions = await Session.find({})
      .populate('teacher.id', 'name email teacherStatus')
      .sort({ scheduledDate: 1, scheduledTime: 1 });

    console.log(`Found ${allSessions.length} total sessions in database`);

    const now = new Date();
    const sessions = await Session.find({
      isPublic: true,
      status: { $in: ['scheduled', 'active'] }
    })
    .populate('teacher.id', 'name email teacherStatus')
    .sort({ scheduledDate: 1, scheduledTime: 1 });

    console.log(`Found ${sessions.length} public sessions with scheduled/active status`);

    // Filter to only show sessions from approved teachers
    const availableSessions = sessions.filter(session => {
      const isApproved = session.teacher.id && session.teacher.id.teacherStatus === 'approved';
      return isApproved;
    }).map(session => {
      // Add computed fields
      const sessionData = session.toObject();
      sessionData.shouldBeActive = session.shouldBeActive;
      sessionData.isUpcoming = session.isUpcoming;
      return sessionData;
    });

    console.log(`Returning ${availableSessions.length} available sessions`);
    res.json({ success: true, data: availableSessions });
  } catch (err) {
    console.error('Error fetching available sessions:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch available sessions' });
  }
});

// Debug endpoint to check all sessions
app.get('/api/debug/sessions', async (req, res) => {
  try {
    const allSessions = await Session.find({}).populate('teacher.id', 'name email teacherStatus');
    const sessionInfo = allSessions.map(session => ({
      id: session._id,
      title: session.title,
      status: session.status,
      isPublic: session.isPublic,
      teacherName: session.teacher?.name,
      teacherStatus: session.teacher?.id?.teacherStatus,
      scheduledDate: session.scheduledDate,
      scheduledTime: session.scheduledTime
    }));

    res.json({
      success: true,
      totalSessions: allSessions.length,
      sessions: sessionInfo
    });
  } catch (error) {
    console.error('Debug sessions error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Debug endpoint to check teachers
app.get('/api/debug/teachers', async (req, res) => {
  try {
    const teachers = await User.find({ role: 'teacher' }).select('name email teacherStatus');
    res.json({
      success: true,
      totalTeachers: teachers.length,
      teachers: teachers
    });
  } catch (error) {
    console.error('Debug teachers error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Test endpoint to create a sample session
app.post('/api/debug/create-test-session', async (req, res) => {
  try {
    // Find an approved teacher
    const teacher = await User.findOne({ role: 'teacher', teacherStatus: 'approved' });

    if (!teacher) {
      return res.json({
        success: false,
        error: 'No approved teacher found. Please create and approve a teacher first.'
      });
    }

    // Create a test session
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(14, 0, 0, 0); // 2 PM tomorrow

    const testSession = new Session({
      title: 'Test Debate Session',
      description: 'This is a test session to verify the system works',
      category: 'debate',
      scheduledDate: tomorrow,
      scheduledTime: '14:00',
      duration: 60,
      level: 'intermediate',
      maxParticipants: 20,
      teacher: {
        id: teacher._id,
        name: teacher.name,
        avatar: teacher.avatar || teacher.profileImage
      },
      isPublic: true,
      requiresApproval: false,
      tags: ['test'],
      status: 'scheduled'
    });

    await testSession.save();

    res.json({
      success: true,
      message: 'Test session created successfully',
      session: {
        id: testSession._id,
        title: testSession.title,
        teacher: testSession.teacher.name,
        scheduledDate: testSession.scheduledDate,
        scheduledTime: testSession.scheduledTime
      }
    });
  } catch (error) {
    console.error('Error creating test session:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get sessions by teacher (for teacher dashboard)
app.get('/api/sessions/my-sessions', authenticateToken, async (req, res) => {
  try {
    const teacherId = req.user.userId;

    // Update all session statuses first
    await Session.updateAllStatuses();

    const sessions = await Session.find({ 'teacher.id': teacherId })
      .sort({ scheduledDate: -1, scheduledTime: -1 });

    res.json({ success: true, data: sessions });
  } catch (err) {
    console.error('Error fetching teacher sessions:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch teacher sessions' });
  }
});

// Delete a session (for admin)
app.delete('/api/sessions/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const session = await Session.findByIdAndDelete(id);
    if (!session) {
      return res.status(404).json({ success: false, error: 'Session not found' });
    }
    res.json({ success: true, message: 'Session deleted successfully' });
  } catch (err) {
    console.error('Error deleting session:', err);
    res.status(500).json({ success: false, error: 'Failed to delete session' });
  }
});

// Test endpoint
app.get('/api/admin/test', authenticateToken, async (req, res) => {
  console.log('Test endpoint reached');
  res.json({ success: true, message: 'Test endpoint working' });
});

// Get pending teacher applications (admin only)
app.get('/api/admin/teacher-applications', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);

    if (!user || !['admin', 'superadmin'].includes(user.role)) {
      return res.status(403).json({
        success: false,
        error: 'Access denied. Admin privileges required.'
      });
    }

    const pendingTeachers = await User.find({
      role: 'teacher',
      teacherStatus: 'pending'
    }).select('-password').sort({ createdAt: -1 });

    res.json({
      success: true,
      data: pendingTeachers
    });
  } catch (error) {
    console.error('Error fetching teacher applications:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch teacher applications'
    });
  }
});

// Approve or reject teacher application (admin only)
app.post('/api/admin/teacher-applications/:teacherId/review', authenticateToken, async (req, res) => {
  try {
    const { teacherId } = req.params;
    const { action, rejectionReason } = req.body; // action: 'approve' or 'reject'

    const admin = await User.findById(req.user.userId);
    if (!admin || !['admin', 'superadmin'].includes(admin.role)) {
      return res.status(403).json({
        success: false,
        error: 'Access denied. Admin privileges required.'
      });
    }

    const teacher = await User.findById(teacherId);
    if (!teacher || teacher.role !== 'teacher') {
      return res.status(404).json({
        success: false,
        error: 'Teacher not found'
      });
    }

    if (action === 'approve') {
      teacher.teacherStatus = 'approved';
      teacher.approvedBy = admin._id;
      teacher.approvedAt = new Date();
      teacher.rejectionReason = undefined;
    } else if (action === 'reject') {
      teacher.teacherStatus = 'rejected';
      teacher.rejectionReason = rejectionReason || 'Application rejected';
      teacher.approvedBy = undefined;
      teacher.approvedAt = undefined;
    } else {
      return res.status(400).json({
        success: false,
        error: 'Invalid action. Use "approve" or "reject"'
      });
    }

    await teacher.save();

    res.json({
      success: true,
      message: `Teacher application ${action}d successfully`,
      data: {
        teacherId: teacher._id,
        status: teacher.teacherStatus,
        reviewedBy: admin.name,
        reviewedAt: new Date()
      }
    });
  } catch (error) {
    console.error('Error reviewing teacher application:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to review teacher application'
    });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});

// Get all users (admin only)
app.get('/api/admin/users', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);

    if (!user || !['admin', 'superadmin'].includes(user.role)) {
      return res.status(403).json({
        success: false,
        error: 'Access denied. Admin privileges required.'
      });
    }

    const allUsers = await User.find({}).select('-password').sort({ createdAt: -1 });

    res.json({
      success: true,
      data: allUsers
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch users'
    });
  }
});

// Update user (admin only)
app.put('/api/admin/users/:userId', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;
    const updates = req.body;

    const admin = await User.findById(req.user.userId);
    if (!admin || !['admin', 'superadmin'].includes(admin.role)) {
      return res.status(403).json({
        success: false,
        error: 'Access denied. Admin privileges required.'
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Prevent admins from modifying other admins (unless superadmin)
    if (user.role === 'admin' && admin.role !== 'superadmin') {
      return res.status(403).json({
        success: false,
        error: 'Cannot modify admin users'
      });
    }

    // Update user fields
    Object.keys(updates).forEach(key => {
      if (key !== '_id' && key !== 'password') {
        user[key] = updates[key];
      }
    });

    await user.save();

    res.json({
      success: true,
      message: 'User updated successfully',
      data: user
    });
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update user'
    });
  }
});

// Delete user (admin only)
app.delete('/api/admin/users/:userId', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;

    const admin = await User.findById(req.user.userId);
    if (!admin || !['admin', 'superadmin'].includes(admin.role)) {
      return res.status(403).json({
        success: false,
        error: 'Access denied. Admin privileges required.'
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Prevent admins from deleting other admins (unless superadmin)
    if (user.role === 'admin' && admin.role !== 'superadmin') {
      return res.status(403).json({
        success: false,
        error: 'Cannot delete admin users'
      });
    }

    // Prevent users from deleting themselves
    if (userId === req.user.userId) {
      return res.status(400).json({
        success: false,
        error: 'Cannot delete your own account'
      });
    }

    await User.findByIdAndDelete(userId);

    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete user'
    });
  }
});

// Speaking time tracking endpoint
app.post('/api/sessions/speaking-time', authenticateToken, async (req, res) => {
  try {
    const { sessionId, duration } = req.body;
    const userId = req.user.userId;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Add to speaking history
    user.speakingHistory.push({
      sessionId,
      duration,
      timestamp: new Date()
    });

    // Update total speaking time
    user.totalSpeakingTime = (user.totalSpeakingTime || 0) + duration;

    // Check for speaking time achievements
    const totalMinutes = Math.floor(user.totalSpeakingTime / (1000 * 60));
    const milestones = [5, 15, 30, 60, 120]; // minutes

    for (const milestone of milestones) {
      if (totalMinutes >= milestone) {
        const existingAchievement = user.achievements.find(a =>
          a.type === 'speaking_time' && a.title.includes(`${milestone} minutes`)
        );

        if (!existingAchievement) {
          user.achievements.push({
            type: 'speaking_time',
            title: `Speaking Champion - ${milestone} Minutes`,
            description: `Congratulations! You've spoken for ${milestone} minutes in total.`,
            earnedAt: new Date()
          });
        }
      }
    }

    await user.save();

    res.json({
      success: true,
      data: {
        totalSpeakingTime: user.totalSpeakingTime,
        newAchievements: user.achievements.filter(a =>
          new Date(a.earnedAt).getTime() > Date.now() - 5000 // Last 5 seconds
        )
      }
    });
  } catch (error) {
    console.error('Error tracking speaking time:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to track speaking time'
    });
  }
});

// Teacher feedback endpoint
app.post('/api/feedback', authenticateToken, async (req, res) => {
  try {
    const { userId, sessionId, feedback, rating } = req.body;
    const teacherId = req.user.userId;

    const teacher = await User.findById(teacherId);
    if (!teacher || teacher.role !== 'teacher' || teacher.teacherStatus !== 'approved') {
      return res.status(403).json({
        success: false,
        error: 'Only approved teachers can provide feedback'
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Add feedback to user
    user.feedbackReceived.push({
      fromTeacher: teacherId,
      sessionId,
      feedback,
      rating,
      createdAt: new Date()
    });

    await user.save();

    res.json({
      success: true,
      message: 'Feedback submitted successfully'
    });
  } catch (error) {
    console.error('Error submitting feedback:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to submit feedback'
    });
  }
});

// Upload certificate/achievement endpoint
app.post('/api/achievements/upload', authenticateToken, async (req, res) => {
  try {
    const { userId, title, description, certificateUrl } = req.body;
    const teacherId = req.user.userId;

    const teacher = await User.findById(teacherId);
    if (!teacher || teacher.role !== 'teacher' || teacher.teacherStatus !== 'approved') {
      return res.status(403).json({
        success: false,
        error: 'Only approved teachers can upload achievements'
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Add achievement
    user.achievements.push({
      type: 'certificate',
      title,
      description,
      certificateUrl,
      uploadedBy: teacherId,
      earnedAt: new Date()
    });

    await user.save();

    res.json({
      success: true,
      message: 'Achievement uploaded successfully'
    });
  } catch (error) {
    console.error('Error uploading achievement:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to upload achievement'
    });
  }
});

// Get user achievements and feedback
app.get('/api/user/achievements', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    const user = await User.findById(userId)
      .populate('achievements.uploadedBy', 'name')
      .populate('feedbackReceived.fromTeacher', 'name');

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    res.json({
      success: true,
      data: {
        achievements: user.achievements || [],
        feedback: user.feedbackReceived || [],
        totalSpeakingTime: user.totalSpeakingTime || 0,
        speakingHistory: user.speakingHistory || []
      }
    });
  } catch (error) {
    console.error('Error fetching achievements:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch achievements'
    });
  }
});

// Get session participants (for teachers to provide feedback)
app.get('/api/sessions/:sessionId/participants', authenticateToken, async (req, res) => {
  try {
    const { sessionId } = req.params;
    const userId = req.user.userId;

    const user = await User.findById(userId);
    if (!user || (user.role !== 'teacher' && user.role !== 'admin')) {
      return res.status(403).json({
        success: false,
        error: 'Access denied. Teachers only.'
      });
    }

    // For now, return users who have speaking history in this session
    // In a real implementation, you'd track session participants
    const participants = await User.find({
      'speakingHistory.sessionId': sessionId
    }).select('name email role');

    res.json({
      success: true,
      data: participants
    });
  } catch (error) {
    console.error('Error fetching session participants:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch session participants'
    });
  }
});

// Create admin user endpoint (for development/setup only)
app.post('/api/admin/create-admin', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: email.toLowerCase() });
    if (existingAdmin) {
      return res.status(400).json({
        success: false,
        error: 'User with this email already exists'
      });
    }

    // Hash password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create admin user
    const admin = new User({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: 'admin',
      isEmailVerified: true
    });

    await admin.save();

    res.status(201).json({
      success: true,
      message: 'Admin user created successfully',
      data: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role
      }
    });
  } catch (error) {
    console.error('Error creating admin user:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create admin user'
    });
  }
});

// Serve React app for all other routes (must be last)
app.get('*', (req, res) => {
  try {
    res.sendFile(path.join(__dirname, '../client/dist/index.html'));
  } catch (error) {
    console.log('Static file serving error (this is normal in development):', error.message);
    res.status(404).json({ success: false, error: 'Page not found' });
  }
});

// Scheduled task to update session statuses every minute
setInterval(async () => {
  try {
    const updatedCount = await Session.updateAllStatuses();
    if (updatedCount > 0) {
      console.log(`Updated ${updatedCount} session statuses`);
    }
  } catch (error) {
    console.error('Error updating session statuses:', error);
  }
}, 60000); // Run every minute

// Start server
const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;

