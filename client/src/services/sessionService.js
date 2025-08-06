// Mock session data with teacher-specific sessions
let sessions = [
  {
    id: 1,
    title: 'Beginner Debate: Is AI a Threat?',
    description: 'A friendly debate for beginners to practice structured arguments. We will discuss the potential risks and rewards of artificial intelligence.',
    date: '2024-08-15',
    time: '18:00',
    duration: '90',
    maxParticipants: '10',
    level: 'beginner',
    topic: 'Artificial Intelligence',
    category: 'debate',
    status: 'active',
    teacherId: 'teacher1',
    teacher: {
      name: 'Dr. Evelyn Reed',
      avatar: 'https://randomuser.me/api/portraits/women/44.jpg',
    },
  },
  {
    id: 2,
    title: 'IELTS Speaking: Part 2 Cue Cards',
    description: 'Intensive practice for IELTS Speaking Part 2. Each participant will get a chance to speak for 2 minutes on a given topic.',
    date: '2024-08-16',
    time: '19:30',
    duration: '60',
    maxParticipants: '8',
    level: 'intermediate',
    topic: 'IELTS',
    category: 'ielts',
    status: 'upcoming',
    teacherId: 'teacher2',
    teacher: {
      name: 'John Smith',
      avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
    },
  },
  {
    id: 3,
    title: 'Advanced Debate: Economic Policies',
    description: 'A high-level debate on modern economic policies. Participants are expected to have prior knowledge of the topic.',
    date: '2024-08-17',
    time: '20:00',
    duration: '120',
    maxParticipants: '12',
    level: 'advanced',
    topic: 'Economics',
    category: 'debate',
    status: 'upcoming',
    teacherId: 'teacher1',
    teacher: {
      name: 'Dr. Evelyn Reed',
      avatar: 'https://randomuser.me/api/portraits/women/44.jpg',
    },
  },
];

// Load sessions from localStorage on initialization
const loadSessionsFromStorage = () => {
  try {
    const stored = localStorage.getItem('debate-platform-sessions');
    if (stored) {
      const parsed = JSON.parse(stored);
      sessions = [...sessions, ...parsed];
    }
  } catch (error) {
    console.error('Error loading sessions from storage:', error);
  }
};

// Save sessions to localStorage
const saveSessionsToStorage = () => {
  try {
    // Only save user-created sessions (not the default ones)
    const userSessions = sessions.filter(s => s.id > 3);
    localStorage.setItem('debate-platform-sessions', JSON.stringify(userSessions));
  } catch (error) {
    console.error('Error saving sessions to storage:', error);
  }
};

// Initialize sessions
loadSessionsFromStorage();

sessions.unshift({
  id: 999,
  title: 'Test Voice Room',
  description: 'A public test room for voice features.',
  date: new Date().toISOString().slice(0, 10),
  time: '12:00',
  duration: '120',
  maxParticipants: '10',
  level: 'beginner',
  topic: 'Testing',
  category: 'debate',
  status: 'active',
  teacherId: 'test-teacher',
  teacher: {
    name: 'Test Teacher',
    avatar: 'https://randomuser.me/api/portraits/men/99.jpg',
  },
});

export const sessionService = {
  getSessions: (teacherId = null) => {
    // If teacherId is provided, return only that teacher's sessions
    if (teacherId) {
      return Promise.resolve(sessions.filter(s => s.teacherId === teacherId));
    }
    // Otherwise return all sessions
    return Promise.resolve(sessions);
  },
  
  addSession: (session, teacherId, teacherName, teacherAvatar) => {
    // Create new session with proper teacher info
    const newSession = {
      ...session,
      id: Date.now(),
      status: session.status || 'upcoming',
      teacherId: teacherId,
      teacher: {
        name: teacherName || 'Teacher',
        avatar: teacherAvatar || 'https://randomuser.me/api/portraits/men/46.jpg',
      },
      sessionDp: session.sessionDp || '',
      createdAt: new Date().toISOString()
    };
    
    sessions = [newSession, ...sessions];
    saveSessionsToStorage();
    return Promise.resolve(newSession);
  },
  
  updateSession: (sessionId, updates) => {
    const index = sessions.findIndex(s => s.id === sessionId);
    if (index !== -1) {
      sessions[index] = { ...sessions[index], ...updates };
      if (updates.sessionDp !== undefined) {
        sessions[index].sessionDp = updates.sessionDp;
      }
      saveSessionsToStorage();
      return Promise.resolve(sessions[index]);
    }
    return Promise.reject(new Error('Session not found'));
  },
  
  deleteSession: (sessionId) => {
    sessions = sessions.filter(s => s.id !== sessionId);
    saveSessionsToStorage();
    return Promise.resolve(true);
  },
  
  getSessionById: (sessionId) => {
    const session = sessions.find(s => s.id.toString() === sessionId.toString());
    return Promise.resolve(session);
  }
}; 