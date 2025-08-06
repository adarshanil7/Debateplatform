// client/src/App.jsx
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/common/Layout';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/common/ProtectedRoute';

// Public pages
import Login from './pages/public/Login';
import Register from './pages/public/Register';
import Home from './pages/public/Home';
import ProfilePage from './pages/public/ProfilePage';
import SettingsPage from './pages/public/SettingsPage';
import GoogleCallback from './pages/public/GoogleCallback';

// Teacher pages
import TeacherDashboard from './pages/teacher/TeacherDashboard';
import SessionScheduler from './pages/teacher/SessionScheduler';

// Learner pages
import LearnerDashboard from './pages/learner/LearnerDashboard';
import DebateRoom from './pages/learner/DebateRoom';
import VoiceRoom from './components/learner/VoiceRoom';

// Test pages
import TestVoice from './pages/public/TestVoice';

// Admin pages
import SuperAdminDashboard from './pages/admin/SuperAdminDashboard';
import UserManagement from './pages/admin/UserManagement';
import About from './pages/public/About';

function App() {
  console.log('App component rendering...'); // Debug log
  
  return (
    <ThemeProvider>
      <AuthProvider>
        <Layout>
          <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/about" element={<About />} />
        <Route path="/auth/google/callback" element={<GoogleCallback />} />
          
          {/* Protected Routes */}
          <Route path="/profile" element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          } />
          <Route path="/settings" element={
            <ProtectedRoute>
              <SettingsPage />
            </ProtectedRoute>
          } />
        
        {/* Teacher Routes */}
          <Route path="/teacher" element={
            <ProtectedRoute requiredRole="teacher">
              <TeacherDashboard />
            </ProtectedRoute>
          } />
          <Route path="/teacher/dashboard" element={
            <ProtectedRoute requiredRole="teacher">
              <TeacherDashboard />
            </ProtectedRoute>
          } />
          <Route path="/teacher/scheduler" element={
            <ProtectedRoute requiredRole="teacher">
              <SessionScheduler />
            </ProtectedRoute>
          } />
          <Route path="/teacher/session-scheduler" element={
            <ProtectedRoute requiredRole="teacher">
              <SessionScheduler />
            </ProtectedRoute>
          } />
        
        {/* Learner Routes */}
          <Route path="/learner" element={
            <ProtectedRoute requiredRole="learner">
              <LearnerDashboard />
            </ProtectedRoute>
          } />
          <Route path="/learner/dashboard" element={
            <ProtectedRoute requiredRole="learner">
              <LearnerDashboard />
            </ProtectedRoute>
          } />
          <Route path="/debateroom" element={
            <ProtectedRoute requiredRole="learner">
              <DebateRoom />
            </ProtectedRoute>
          } />
          <Route path="/learner/debate-room" element={
            <ProtectedRoute requiredRole="learner">
              <DebateRoom />
            </ProtectedRoute>
          } />
          <Route path="/debate-room" element={
            <ProtectedRoute requiredRole="learner">
              <DebateRoom />
            </ProtectedRoute>
          } />
          <Route path="/voice-room" element={<VoiceRoom />} />
        
        {/* Test Routes */}
          <Route path="/test-voice" element={
            <ProtectedRoute>
              <TestVoice />
            </ProtectedRoute>
          } />
        
        {/* Admin Routes */}
          <Route path="/admin" element={
            <ProtectedRoute requiredRole="admin">
              <SuperAdminDashboard />
            </ProtectedRoute>
          } />
          <Route path="/admin/dashboard" element={
            <ProtectedRoute requiredRole="admin">
              <SuperAdminDashboard />
            </ProtectedRoute>
          } />
          <Route path="/admin/users" element={
            <ProtectedRoute requiredRole="admin">
              <UserManagement />
            </ProtectedRoute>
          } />
          <Route path="/admin/user-management" element={
            <ProtectedRoute requiredRole="admin">
              <UserManagement />
            </ProtectedRoute>
          } />
          <Route path="/SuperAdminDashboard" element={
            <ProtectedRoute requiredRole="admin">
              <SuperAdminDashboard />
            </ProtectedRoute>
          } />
          <Route path="/superadmin" element={
            <ProtectedRoute requiredRole="admin">
              <SuperAdminDashboard />
            </ProtectedRoute>
          } />
          <Route path="/super-admin" element={
            <ProtectedRoute requiredRole="admin">
              <SuperAdminDashboard />
            </ProtectedRoute>
          } />
        
        {/* Fallback route */}
        <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
