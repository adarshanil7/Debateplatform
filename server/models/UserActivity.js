const mongoose = require('mongoose');

const userActivitySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  sessionsJoined: { type: Number, default: 0 },
  sessionsCreated: { type: Number, default: 0 },
  speakingTime: { type: Number, default: 0 }, // in seconds
  messagesSent: { type: Number, default: 0 },
  lastActive: { type: Date, default: Date.now },
  recentSessions: [{
    sessionId: String,
    title: String,
    joinedAt: Date
  }],
  // Add more fields as needed
}, { timestamps: true });

module.exports = mongoose.model('UserActivity', userActivitySchema); 