const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  category: {
    type: String,
    enum: ['debate', 'ielts', 'english', 'discussion'],
    required: true
  },
  // Scheduling fields
  scheduledDate: { type: Date, required: true },
  scheduledTime: { type: String, required: true }, // Format: "HH:MM"
  duration: { type: Number, required: true }, // Duration in minutes
  timezone: { type: String, default: 'UTC' },

  // Session status
  status: {
    type: String,
    enum: ['scheduled', 'active', 'completed', 'cancelled'],
    default: 'scheduled'
  },

  // Participant management
  maxParticipants: { type: Number, default: 20 },
  currentParticipants: { type: Number, default: 0 },
  participants: [{
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    joinedAt: { type: Date },
    leftAt: { type: Date },
    speakingTime: { type: Number, default: 0 }
  }],

  // Teacher information
  teacher: {
    id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    avatar: { type: String }
  },

  // Session settings
  level: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    default: 'intermediate'
  },
  isPublic: { type: Boolean, default: true },
  requiresApproval: { type: Boolean, default: false },

  // Session metadata
  sessionDp: { type: String }, // Session display picture
  tags: [{ type: String }],

  // Timing tracking
  actualStartTime: { type: Date },
  actualEndTime: { type: Date },

  // Statistics
  totalSpeakingTime: { type: Number, default: 0 },
  averageParticipation: { type: Number, default: 0 }
}, {
  timestamps: true
});

// Virtual field to check if session should be active
sessionSchema.virtual('shouldBeActive').get(function() {
  const now = new Date();
  const sessionDateTime = new Date(this.scheduledDate);
  const [hours, minutes] = this.scheduledTime.split(':');
  sessionDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);

  const sessionEndTime = new Date(sessionDateTime.getTime() + (this.duration * 60 * 1000));

  return now >= sessionDateTime && now <= sessionEndTime;
});

// Virtual field to check if session is upcoming (within 15 minutes)
sessionSchema.virtual('isUpcoming').get(function() {
  const now = new Date();
  const sessionDateTime = new Date(this.scheduledDate);
  const [hours, minutes] = this.scheduledTime.split(':');
  sessionDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);

  const timeDiff = sessionDateTime.getTime() - now.getTime();
  return timeDiff > 0 && timeDiff <= (15 * 60 * 1000); // 15 minutes
});

// Method to update session status based on current time
sessionSchema.methods.updateStatus = function() {
  const now = new Date();
  const sessionDateTime = new Date(this.scheduledDate);
  const [hours, minutes] = this.scheduledTime.split(':');
  sessionDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);

  const sessionEndTime = new Date(sessionDateTime.getTime() + (this.duration * 60 * 1000));

  if (now < sessionDateTime) {
    this.status = 'scheduled';
  } else if (now >= sessionDateTime && now <= sessionEndTime) {
    if (this.status !== 'cancelled') {
      this.status = 'active';
      if (!this.actualStartTime) {
        this.actualStartTime = now;
      }
    }
  } else if (now > sessionEndTime) {
    if (this.status === 'active') {
      this.status = 'completed';
      if (!this.actualEndTime) {
        this.actualEndTime = now;
      }
    }
  }

  return this.status;
};

// Static method to update all session statuses
sessionSchema.statics.updateAllStatuses = async function() {
  const sessions = await this.find({
    status: { $in: ['scheduled', 'active'] }
  });

  const updates = [];
  for (const session of sessions) {
    const oldStatus = session.status;
    session.updateStatus();
    if (oldStatus !== session.status) {
      updates.push(session.save());
    }
  }

  await Promise.all(updates);
  return updates.length;
};

module.exports = mongoose.model('Session', sessionSchema);