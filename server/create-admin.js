require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/debate-platform';

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

// User Schema (same as in app.js)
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
  profileImage: {
    type: String
  },
  avatar: {
    type: String
  },
  status: {
    type: String,
    enum: ['active', 'suspended', 'pending'],
    default: 'active'
  },
  isApproved: {
    type: Boolean,
    default: function() {
      return this.role !== 'teacher';
    }
  },
  approvedAt: {
    type: Date
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  statusUpdatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  statusUpdatedAt: {
    type: Date
  },
  qualifications: {
    education: String,
    experience: String,
    specialization: String,
    certifications: String,
    teachingPhilosophy: String
  }
}, {
  timestamps: true
});

const User = mongoose.model('User', userSchema);

async function createAdmin() {
  try {
    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: 'admin@debate.com' });
    if (existingAdmin) {
      console.log('Admin user already exists!');
      process.exit(0);
    }

    // Hash password
    const hashedPassword = await bcrypt.hash('Admin123!', 12);

    // Create admin user
    const admin = new User({
      name: 'Super Admin',
      email: 'admin@debate.com',
      password: hashedPassword,
      role: 'superadmin',
      profileImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
      isEmailVerified: true,
      status: 'active'
    });

    await admin.save();
    console.log('✅ Super Admin user created successfully!');
    console.log('Email: admin@debate.com');
    console.log('Password: Admin123!');
    
    // Create some sample users
    const sampleUsers = [
      {
        name: 'John Smith',
        email: 'john@example.com',
        password: await bcrypt.hash('Password123!', 12),
        role: 'learner',
        profileImage: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face'
      },
      {
        name: 'Sarah Johnson',
        email: 'sarah@example.com',
        password: await bcrypt.hash('Password123!', 12),
        role: 'teacher',
        profileImage: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
        isApproved: false,
        qualifications: {
          education: 'Master\'s in English Literature, Oxford University',
          experience: '5 years teaching English, 2 years debate coaching',
          specialization: 'debate',
          certifications: 'TESOL, Cambridge Certified',
          teachingPhilosophy: 'I believe in fostering critical thinking through structured debate and encouraging students to articulate their thoughts clearly.'
        }
      },
      {
        name: 'Mike Wilson',
        email: 'mike@example.com',
        password: await bcrypt.hash('Password123!', 12),
        role: 'learner',
        profileImage: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face'
      },
      {
        name: 'Dr. Emily Chen',
        email: 'emily@example.com',
        password: await bcrypt.hash('Password123!', 12),
        role: 'teacher',
        profileImage: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
        isApproved: false,
        qualifications: {
          education: 'PhD in Communication Studies, Harvard University',
          experience: '8 years university teaching, IELTS examiner',
          specialization: 'ielts',
          certifications: 'CELTA, IELTS Examiner License',
          teachingPhilosophy: 'My approach focuses on practical communication skills and building confidence in students to express themselves effectively.'
        }
      },
      {
        name: 'Alex Thompson',
        email: 'alex@example.com',
        password: await bcrypt.hash('Password123!', 12),
        role: 'learner',
        profileImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face'
      }
    ];

    await User.insertMany(sampleUsers);
    console.log('✅ Sample users created successfully!');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating admin user:', error);
    process.exit(1);
  }
}

createAdmin();