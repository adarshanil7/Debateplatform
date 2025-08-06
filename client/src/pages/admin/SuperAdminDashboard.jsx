import React, { useState, useEffect } from 'react';
import {
  Users,
  Shield,
  Settings,
  BarChart3,
  Activity,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Eye,
  Edit,
  Trash2,
  Plus,
  Search,
  Filter,
  Download,
  MoreVertical,
  Server,
  Database,
  Lock,
  Mic,
  Calendar,
  Clock,
  UserCheck,
  Play,
  Pause,
  X,
  CheckCircle
} from 'lucide-react';
import '../../styles/components.css';

const SuperAdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [voiceRooms, setVoiceRooms] = useState([]);
  const [filteredVoiceRooms, setFilteredVoiceRooms] = useState([]);
  const [voiceRoomFilters, setVoiceRoomFilters] = useState({
    teacher: '',
    category: '',
    status: 'all', // all, active, scheduled
    date: ''
  });
  const [isLoadingVoiceRooms, setIsLoadingVoiceRooms] = useState(false);

  // Teacher applications state
  const [teacherApplications, setTeacherApplications] = useState([]);
  const [isLoadingTeachers, setIsLoadingTeachers] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [showTeacherModal, setShowTeacherModal] = useState(false);

  // All users state
  const [allUsers, setAllUsers] = useState([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [userFilters, setUserFilters] = useState({
    role: 'all', // all, learner, teacher, admin
    status: 'all', // all, active, pending, rejected
    search: ''
  });
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showUserModal, setShowUserModal] = useState(false);

  // Fetch teacher applications from API
  const fetchTeacherApplications = async () => {
    setIsLoadingTeachers(true);
    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        console.error('No auth token found');
        return;
      }

      const response = await fetch('http://localhost:3001/api/admin/teacher-applications', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      if (!response.ok) {
        const errorText = await response.text();
        console.error('HTTP Error:', response.status, errorText);
        return;
      }

      const data = await response.json();
      console.log('Teacher applications response:', data);

      if (data.success) {
        setTeacherApplications(data.data);
      } else {
        console.error('Failed to fetch teacher applications:', data.error);
      }
    } catch (error) {
      console.error('Error fetching teacher applications:', error);
    } finally {
      setIsLoadingTeachers(false);
    }
  };

  // Approve or reject teacher application
  const reviewTeacherApplication = async (teacherId, action, rejectionReason = '') => {
    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        console.error('No auth token found');
        return { success: false, error: 'No authentication token' };
      }

      const response = await fetch(`http://localhost:3001/api/admin/teacher-applications/${teacherId}/review`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ action, rejectionReason })
      });
      const data = await response.json();
      if (data.success) {
        // Refresh teacher applications
        await fetchTeacherApplications();
        setShowTeacherModal(false);
        setSelectedTeacher(null);
        return { success: true, message: data.message };
      } else {
        return { success: false, error: data.error };
      }
    } catch (error) {
      console.error('Error reviewing teacher application:', error);
      return { success: false, error: 'Network error' };
    }
  };

  // Fetch all users from API
  const fetchAllUsers = async () => {
    setIsLoadingUsers(true);
    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        console.error('No auth token found');
        return;
      }

      const response = await fetch('http://localhost:3001/api/admin/users', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('HTTP Error fetching users:', response.status, errorText);
        return;
      }

      const data = await response.json();
      console.log('Users response:', data);

      if (data.success) {
        setAllUsers(data.data);
      } else {
        console.error('Failed to fetch users:', data.error);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setIsLoadingUsers(false);
    }
  };

  // Delete user
  const deleteUser = async (userId) => {
    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        console.error('No auth token found');
        return { success: false, error: 'No authentication token' };
      }

      const response = await fetch(`http://localhost:3001/api/admin/users/${userId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      if (data.success) {
        await fetchAllUsers(); // Refresh users list
        return { success: true, message: data.message };
      } else {
        return { success: false, error: data.error };
      }
    } catch (error) {
      console.error('Error deleting user:', error);
      return { success: false, error: 'Network error' };
    }
  };

  // Update user role/status
  const updateUser = async (userId, updates) => {
    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        console.error('No auth token found');
        return { success: false, error: 'No authentication token' };
      }

      const response = await fetch(`http://localhost:3001/api/admin/users/${userId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(updates)
      });

      const data = await response.json();
      if (data.success) {
        await fetchAllUsers(); // Refresh users list
        return { success: true, message: data.message };
      } else {
        return { success: false, error: data.error };
      }
    } catch (error) {
      console.error('Error updating user:', error);
      return { success: false, error: 'Network error' };
    }
  };

  // Apply user filters
  const applyUserFilters = () => {
    let filtered = allUsers;

    // Filter by role
    if (userFilters.role !== 'all') {
      filtered = filtered.filter(user => user.role === userFilters.role);
    }

    // Filter by status
    if (userFilters.status !== 'all') {
      if (userFilters.status === 'pending') {
        filtered = filtered.filter(user => user.teacherStatus === 'pending');
      } else if (userFilters.status === 'rejected') {
        filtered = filtered.filter(user => user.teacherStatus === 'rejected');
      } else if (userFilters.status === 'active') {
        filtered = filtered.filter(user => !user.teacherStatus || user.teacherStatus === 'approved');
      }
    }

    // Filter by search
    if (userFilters.search) {
      const searchLower = userFilters.search.toLowerCase();
      filtered = filtered.filter(user =>
        user.name.toLowerCase().includes(searchLower) ||
        user.email.toLowerCase().includes(searchLower)
      );
    }

    setFilteredUsers(filtered);
  };

  const systemStats = [
    { title: 'Total Users', value: allUsers.length.toString(), icon: Users, color: '#3B82F6', change: '+12%', trend: 'up', bg: 'rgba(59, 130, 246, 0.1)' },
    { title: 'Pending Teachers', value: teacherApplications.length.toString(), icon: TrendingUp, color: '#F59E0B', change: '+3', trend: 'up', bg: 'rgba(245, 158, 11, 0.1)' },
    { title: 'Active Sessions', value: voiceRooms.length.toString(), icon: Activity, color: '#10B981', change: '+8%', trend: 'up', bg: 'rgba(16, 185, 129, 0.1)' },
    { title: 'System Health', value: '98.5%', icon: Shield, color: '#8B5CF6', change: '+0.5%', trend: 'up', bg: 'rgba(139, 92, 246, 0.1)' }
  ];



  // Get recent users from allUsers (real data)
  const recentUsers = allUsers.slice(0, 5).map(user => ({
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.teacherStatus || 'active',
    joinDate: new Date(user.createdAt).toLocaleDateString()
  }));

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return '#10B981';
      case 'pending': return '#F59E0B';
      case 'suspended': return '#EF4444';
      default: return '#6B7280';
    }
  };

  const getAlertColor = (type) => {
    switch (type) {
      case 'warning': return '#F59E0B';
      case 'error': return '#EF4444';
      case 'success': return '#10B981';
      case 'info': return '#3B82F6';
      default: return '#6B7280';
    }
  };

  const quickActions = [
    { title: 'Add User', icon: Plus, color: '#3B82F6', action: 'add_user' },
    { title: 'System Settings', icon: Settings, color: '#10B981', action: 'settings' },
    { title: 'View Analytics', icon: BarChart3, color: '#F59E0B', action: 'analytics' },
    { title: 'Security Audit', icon: Shield, color: '#8B5CF6', action: 'security' }
  ];

  const getSpecializationLabel = (spec) => {
    const labels = {
      'english': 'English Language & Literature',
      'debate': 'Debate & Public Speaking',
      'communication': 'Communication Studies',
      'ielts': 'IELTS/TOEFL Preparation',
      'business': 'Business English',
      'academic': 'Academic Writing',
      'other': 'Other'
    };
    return labels[spec] || spec;
  };

  // Fetch voice rooms from database
  const fetchVoiceRooms = async () => {
    setIsLoadingVoiceRooms(true);
    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        console.error('No auth token found');
        return;
      }

      const response = await fetch('http://localhost:3001/api/sessions/all', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      if (!response.ok) {
        const errorText = await response.text();
        console.error('HTTP Error fetching sessions:', response.status, errorText);
        return;
      }

      const data = await response.json();
      console.log('Sessions response:', data);

      if (data.success) {
        // Show only real sessions from database
        setVoiceRooms(data.data || []);
        setFilteredVoiceRooms(data.data || []);
      } else {
        console.error('Failed to fetch sessions:', data.error);
        setVoiceRooms([]);
        setFilteredVoiceRooms([]);
      }
    } catch (error) {
      console.error('Error fetching voice rooms:', error);
    } finally {
      setIsLoadingVoiceRooms(false);
    }
  };

  // Filter voice rooms based on current filters
  const applyVoiceRoomFilters = () => {
    let filtered = [...voiceRooms];

    if (voiceRoomFilters.teacher) {
      filtered = filtered.filter(room => 
        room.teacher.name.toLowerCase().includes(voiceRoomFilters.teacher.toLowerCase())
      );
    }

    if (voiceRoomFilters.category) {
      filtered = filtered.filter(room => 
        room.category && room.category.toLowerCase().includes(voiceRoomFilters.category.toLowerCase())
      );
    }

    if (voiceRoomFilters.date) {
      filtered = filtered.filter(room => room.date === voiceRoomFilters.date);
    }

    if (voiceRoomFilters.status !== 'all') {
      const now = new Date();
      const currentDate = now.toISOString().split('T')[0];
      const currentTime = now.toTimeString().split(' ')[0].substring(0, 5);

      filtered = filtered.filter(room => {
        const isToday = room.date === currentDate;
        const isPast = room.date < currentDate || (isToday && room.time < currentTime);
        const isActive = isToday && !isPast;

        if (voiceRoomFilters.status === 'active') return isActive;
        if (voiceRoomFilters.status === 'scheduled') return !isPast && !isActive;
        return true;
      });
    }

    setFilteredVoiceRooms(filtered);
  };

  useEffect(() => {
    fetchVoiceRooms();
    fetchTeacherApplications();
    fetchAllUsers();
  }, []);

  useEffect(() => {
    applyVoiceRoomFilters();
  }, [voiceRoomFilters, voiceRooms]);

  useEffect(() => {
    applyUserFilters();
  }, [userFilters, allUsers]);

  const handleApproveTeacher = async (teacherId) => {
    try {
      const result = await reviewTeacherApplication(teacherId, 'approve');
      if (result.success) {
        alert('Teacher approved successfully!');
      } else {
        alert('Error approving teacher: ' + result.error);
      }
    } catch (error) {
      console.error('Error approving teacher:', error);
      alert('Error approving teacher. Please try again.');
    }
  };

  const handleRejectTeacher = async (teacherId) => {
    const rejectionReason = prompt('Please provide a reason for rejection (optional):');
    if (rejectionReason !== null) { // User didn't cancel
      try {
        const result = await reviewTeacherApplication(teacherId, 'reject', rejectionReason);
        if (result.success) {
          alert('Teacher application rejected.');
        } else {
          alert('Error rejecting teacher: ' + result.error);
        }
      } catch (error) {
        console.error('Error rejecting teacher:', error);
        alert('Error rejecting teacher. Please try again.');
      }
    }
  };

  // User management handlers
  const handleDeleteUser = async (userId, userName) => {
    if (window.confirm(`Are you sure you want to delete user "${userName}"? This action cannot be undone.`)) {
      try {
        const result = await deleteUser(userId);
        if (result.success) {
          alert('User deleted successfully!');
        } else {
          alert('Error deleting user: ' + result.error);
        }
      } catch (error) {
        console.error('Error deleting user:', error);
        alert('Error deleting user. Please try again.');
      }
    }
  };

  const handleUpdateUserRole = async (userId, newRole) => {
    try {
      const result = await updateUser(userId, { role: newRole });
      if (result.success) {
        alert('User role updated successfully!');
      } else {
        alert('Error updating user role: ' + result.error);
      }
    } catch (error) {
      console.error('Error updating user role:', error);
      alert('Error updating user role. Please try again.');
    }
  };

  const handleToggleUserStatus = async (userId, currentStatus) => {
    const newStatus = currentStatus === 'approved' ? 'rejected' : 'approved';
    try {
      const result = await updateUser(userId, { teacherStatus: newStatus });
      if (result.success) {
        alert(`User status updated to ${newStatus}!`);
      } else {
        alert('Error updating user status: ' + result.error);
      }
    } catch (error) {
      console.error('Error updating user status:', error);
      alert('Error updating user status. Please try again.');
    }
  };

  // Voice room action handlers
  const handleJoinVoiceRoom = (roomId, title) => {
    window.open(`/voice-room?room=${roomId}&title=${encodeURIComponent(title)}&admin=true`, '_blank');
  };

  const handleEditVoiceRoom = (roomId) => {
    console.log('Editing voice room:', roomId);
    // In a real app, this would open an edit modal or navigate to edit page
    alert('Edit functionality would be implemented here');
  };

  const handleDeleteVoiceRoom = async (roomId, title) => {
    if (window.confirm(`Are you sure you want to delete the voice room "${title}"?`)) {
      try {
        const response = await fetch(`http://localhost:3001/api/sessions/${roomId}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        const data = await response.json();
        if (data.success) {
          alert('Voice room deleted successfully');
          fetchVoiceRooms(); // Refresh the list
        } else {
          alert('Failed to delete voice room');
        }
      } catch (error) {
        console.error('Error deleting voice room:', error);
        alert('Error deleting voice room');
      }
    }
  };

  const handleFilterChange = (filterType, value) => {
    setVoiceRoomFilters(prev => ({
      ...prev,
      [filterType]: value
    }));
  };

  const clearFilters = () => {
    setVoiceRoomFilters({
      teacher: '',
      category: '',
      status: 'all',
      date: ''
    });
  };

  const getVoiceRoomStatus = (room) => {
    const now = new Date();
    const currentDate = now.toISOString().split('T')[0];
    const currentTime = now.toTimeString().split(' ')[0].substring(0, 5);
    
    const isToday = room.date === currentDate;
    const isPast = room.date < currentDate || (isToday && room.time < currentTime);
    const isActive = isToday && !isPast;
    
    if (isActive) return { status: 'active', color: '#10B981', text: 'Active' };
    if (isPast) return { status: 'past', color: '#6B7280', text: 'Completed' };
    return { status: 'scheduled', color: '#F59E0B', text: 'Scheduled' };
  };

  return (
    <div className="dashboard-layout">
      <div className="dashboard-container">
        {/* Header */}
        <div className="dashboard-header">
          <div className="dashboard-title-section">
            <h1>Super Admin Dashboard</h1>
            <p>Complete system overview and administrative controls</p>
          </div>
          <div className="dashboard-actions">
            <button className="btn btn-secondary">
              <Download size={20} />
              Export Data
            </button>
            <button className="btn btn-primary">
              <Plus size={20} />
              Add User
            </button>
          </div>
        </div>

        {/* System Stats */}
        <div className="stats-grid">
          {systemStats.map((stat, index) => (
            <div key={index} className="stat-card" style={{ '--stat-color': stat.color, '--stat-bg': stat.bg }}>
              <div className="stat-header">
                <div className="stat-icon" style={{ backgroundColor: stat.bg }}>
                  <stat.icon size={24} color={stat.color} />
                </div>
                <div className="stat-change" style={{ 
                  color: stat.trend === 'up' ? '#10B981' : '#EF4444' 
                }}>
                  {stat.change}
                </div>
              </div>
              <h3 className="stat-value">{stat.value}</h3>
              <p className="stat-title">{stat.title}</p>
            </div>
          ))}
        </div>

        {/* Main Content */}
        <div className="content-grid">
          {/* Recent Users */}
          <div className="section-card">
            <div className="section-header">
              <h2 className="section-title">Recent Users</h2>
              <div className="section-actions">
                <button className="btn-icon">
                  <Search size={16} />
                </button>
                <button className="btn-icon">
                  <Filter size={16} />
                </button>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {recentUsers.map((user) => (
                <div key={user.id} className="item-card">
                  <div className="item-header">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        fontWeight: '600',
                        fontSize: '18px'
                      }}>
                        {user.name.charAt(0)}
                      </div>
                      <div>
                        <h3 className="item-title">{user.name}</h3>
                        <p className="item-subtitle">{user.email}</p>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span className={`item-badge ${
                        user.status === 'active' ? 'badge-success' : 
                        user.status === 'pending' ? 'badge-warning' : 'badge-danger'
                      }`}>
                        {user.status}
                      </span>
                      <button className="btn-icon">
                        <MoreVertical size={16} />
                      </button>
                    </div>
                  </div>
                  <div className="item-meta">
                    <span className="item-badge badge-primary">{user.role}</span>
                    <span style={{ fontSize: '14px', color: '#64748b' }}>
                      Joined {user.joinDate}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Pending Teacher Applications */}
          <div className="section-card">
            <div className="section-header">
              <h2 className="section-title">Pending Teacher Applications</h2>
              <span className="item-badge badge-warning">{teacherApplications.length} pending</span>
            </div>
            {isLoadingTeachers ? (
              <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div className="spinner"></div>
                  <span>Loading teacher applications...</span>
                </div>
              </div>
            ) : teacherApplications.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
                <UserCheck size={48} style={{ margin: '0 auto 16px', opacity: 0.5 }} />
                <p>No pending teacher applications</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {teacherApplications.map((teacher) => (
                <div key={teacher._id} className="item-card" style={{ padding: '20px' }}>
                  <div className="item-header" style={{ marginBottom: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        fontWeight: '600',
                        fontSize: '18px'
                      }}>
                        {teacher.name.charAt(0)}
                      </div>
                      <div>
                        <h3 className="item-title">{teacher.name}</h3>
                        <p className="item-subtitle">{teacher.email}</p>
                        <p className="item-subtitle" style={{ fontSize: '12px', color: '#6b7280' }}>
                          Applied: {new Date(teacher.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <button
                        className="btn btn-primary"
                        style={{ padding: '8px 16px', fontSize: '14px' }}
                        onClick={() => {
                          setSelectedTeacher(teacher);
                          setShowTeacherModal(true);
                        }}
                      >
                        <Eye size={14} />
                        Review
                      </button>
                      <button
                        className="btn btn-success"
                        style={{ padding: '8px 16px', fontSize: '14px' }}
                        onClick={() => handleApproveTeacher(teacher._id)}
                      >
                        <CheckCircle size={14} />
                        Approve
                      </button>
                      <button
                        className="btn btn-danger"
                        style={{ padding: '8px 16px', fontSize: '14px' }}
                        onClick={() => handleRejectTeacher(teacher._id)}
                      >
                        <X size={14} />
                        Reject
                      </button>
                    </div>
                  </div>
                  
                  <div style={{ 
                    background: 'rgba(248, 250, 252, 0.8)', 
                    padding: '16px', 
                    borderRadius: '8px',
                    marginBottom: '12px'
                  }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', marginBottom: '12px' }}>
                      <div>
                        <strong style={{ fontSize: '12px', color: '#64748b', textTransform: 'uppercase' }}>Education</strong>
                        <p style={{ margin: '4px 0 0 0', fontSize: '14px', color: '#1e293b' }}>
                          {teacher.qualifications?.education || 'Not provided'}
                        </p>
                      </div>
                      <div>
                        <strong style={{ fontSize: '12px', color: '#64748b', textTransform: 'uppercase' }}>Experience</strong>
                        <p style={{ margin: '4px 0 0 0', fontSize: '14px', color: '#1e293b' }}>
                          {teacher.qualifications?.experience || 'Not provided'}
                        </p>
                      </div>
                      <div>
                        <strong style={{ fontSize: '12px', color: '#64748b', textTransform: 'uppercase' }}>Specialization</strong>
                        <p style={{ margin: '4px 0 0 0', fontSize: '14px', color: '#1e293b' }}>
                          {teacher.qualifications?.specialization ? getSpecializationLabel(teacher.qualifications.specialization) : 'Not provided'}
                        </p>
                      </div>
                      {teacher.qualifications?.certifications && (
                        <div>
                          <strong style={{ fontSize: '12px', color: '#64748b', textTransform: 'uppercase' }}>Certifications</strong>
                          <p style={{ margin: '4px 0 0 0', fontSize: '14px', color: '#1e293b' }}>{teacher.qualifications.certifications}</p>
                        </div>
                      )}
                    </div>
                    <div>
                      <strong style={{ fontSize: '12px', color: '#64748b', textTransform: 'uppercase' }}>Teaching Philosophy</strong>
                      <p style={{ margin: '4px 0 0 0', fontSize: '14px', color: '#1e293b', lineHeight: '1.5' }}>
                        {teacher.qualifications?.teachingPhilosophy || 'Not provided'}
                      </p>
                    </div>
                  </div>
                  
                  <div className="item-meta">
                    <span style={{ fontSize: '14px', color: '#64748b' }}>
                      Applied on {new Date(teacher.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
              </div>
            )}
          </div>
        </div>

        {/* All Users Management */}
        <div className="section-card" style={{ gridColumn: '1 / -1' }}>
          <div className="section-header">
            <h2 className="section-title">
              <Users size={20} style={{ marginRight: '8px' }} />
              User Management
            </h2>
            <div className="section-actions">
              <span className="item-badge badge-info">{filteredUsers.length} users</span>
              <button className="btn-icon" onClick={fetchAllUsers} disabled={isLoadingUsers}>
                <Download size={16} />
              </button>
            </div>
          </div>

          {/* User Filters */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '12px',
            marginBottom: '20px',
            padding: '16px',
            background: 'rgba(248, 250, 252, 0.5)',
            borderRadius: '8px'
          }}>
            <div>
              <label style={{ fontSize: '12px', fontWeight: '600', color: '#64748b', marginBottom: '4px', display: 'block' }}>
                Role
              </label>
              <select
                value={userFilters.role}
                onChange={(e) => setUserFilters(prev => ({ ...prev, role: e.target.value }))}
                style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #e2e8f0' }}
              >
                <option value="all">All Roles</option>
                <option value="learner">Learners</option>
                <option value="teacher">Teachers</option>
                <option value="admin">Admins</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: '12px', fontWeight: '600', color: '#64748b', marginBottom: '4px', display: 'block' }}>
                Status
              </label>
              <select
                value={userFilters.status}
                onChange={(e) => setUserFilters(prev => ({ ...prev, status: e.target.value }))}
                style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #e2e8f0' }}
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="pending">Pending</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: '12px', fontWeight: '600', color: '#64748b', marginBottom: '4px', display: 'block' }}>
                Search
              </label>
              <input
                type="text"
                placeholder="Search by name or email..."
                value={userFilters.search}
                onChange={(e) => setUserFilters(prev => ({ ...prev, search: e.target.value }))}
                style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #e2e8f0' }}
              />
            </div>
            <div style={{ display: 'flex', alignItems: 'end' }}>
              <button
                onClick={() => setUserFilters({ role: 'all', status: 'all', search: '' })}
                className="btn btn-secondary"
                style={{ width: '100%', padding: '8px 12px', fontSize: '14px' }}
              >
                <X size={14} />
                Clear
              </button>
            </div>
          </div>

          {/* Users List */}
          {isLoadingUsers ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div className="spinner"></div>
                <span>Loading users...</span>
              </div>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
              <Users size={48} style={{ margin: '0 auto 16px', opacity: 0.5 }} />
              <p>No users found</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '16px' }}>
              {filteredUsers.map((user) => (
                <div key={user._id} className="item-card" style={{ padding: '20px' }}>
                  <div className="item-header" style={{ marginBottom: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: '50%',
                        background: user.role === 'admin' ? 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)' :
                                   user.role === 'teacher' ? 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)' :
                                   'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        fontWeight: '600',
                        fontSize: '18px'
                      }}>
                        {user.name.charAt(0)}
                      </div>
                      <div style={{ flex: 1 }}>
                        <h3 className="item-title">{user.name}</h3>
                        <p className="item-subtitle">{user.email}</p>
                        <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                          <span className={`item-badge ${
                            user.role === 'admin' ? 'badge-danger' :
                            user.role === 'teacher' ? 'badge-primary' : 'badge-success'
                          }`}>
                            {user.role}
                          </span>
                          {user.role === 'teacher' && (
                            <span className={`item-badge ${
                              user.teacherStatus === 'approved' ? 'badge-success' :
                              user.teacherStatus === 'pending' ? 'badge-warning' : 'badge-danger'
                            }`}>
                              {user.teacherStatus || 'approved'}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <button
                        className="btn btn-primary"
                        style={{ padding: '6px 12px', fontSize: '12px' }}
                        onClick={() => {
                          setSelectedUser(user);
                          setShowUserModal(true);
                        }}
                      >
                        <Eye size={12} />
                        View
                      </button>
                      {user.role === 'teacher' && user.teacherStatus && (
                        <button
                          className={`btn ${user.teacherStatus === 'approved' ? 'btn-warning' : 'btn-success'}`}
                          style={{ padding: '6px 12px', fontSize: '12px' }}
                          onClick={() => handleToggleUserStatus(user._id, user.teacherStatus)}
                        >
                          {user.teacherStatus === 'approved' ? 'Suspend' : 'Approve'}
                        </button>
                      )}
                      <button
                        className="btn btn-danger"
                        style={{ padding: '6px 12px', fontSize: '12px' }}
                        onClick={() => handleDeleteUser(user._id, user.name)}
                      >
                        <Trash2 size={12} />
                        Delete
                      </button>
                    </div>
                  </div>

                  <div className="item-meta">
                    <span style={{ fontSize: '12px', color: '#64748b' }}>
                      Joined: {new Date(user.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Teacher Voice Rooms */}
        <div className="section-card" style={{ gridColumn: '1 / -1' }}>
          <div className="section-header">
            <h2 className="section-title">
              <Mic size={20} style={{ marginRight: '8px' }} />
              Teacher Voice Rooms
            </h2>
            <div className="section-actions">
              <span className="item-badge badge-info">{filteredVoiceRooms.length} rooms</span>
              <button className="btn-icon" onClick={fetchVoiceRooms} disabled={isLoadingVoiceRooms}>
                <Download size={16} />
              </button>
            </div>
          </div>

          {/* Filters */}
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
            gap: '12px', 
            marginBottom: '20px',
            padding: '16px',
            background: 'rgba(248, 250, 252, 0.5)',
            borderRadius: '8px'
          }}>
            <div>
              <label style={{ fontSize: '12px', fontWeight: '600', color: '#64748b', marginBottom: '4px', display: 'block' }}>
                Teacher
              </label>
              <input
                type="text"
                placeholder="Search by teacher name"
                value={voiceRoomFilters.teacher}
                onChange={(e) => handleFilterChange('teacher', e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #e2e8f0',
                  borderRadius: '6px',
                  fontSize: '14px'
                }}
              />
            </div>
            <div>
              <label style={{ fontSize: '12px', fontWeight: '600', color: '#64748b', marginBottom: '4px', display: 'block' }}>
                Category
              </label>
              <input
                type="text"
                placeholder="Search by category"
                value={voiceRoomFilters.category}
                onChange={(e) => handleFilterChange('category', e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #e2e8f0',
                  borderRadius: '6px',
                  fontSize: '14px'
                }}
              />
            </div>
            <div>
              <label style={{ fontSize: '12px', fontWeight: '600', color: '#64748b', marginBottom: '4px', display: 'block' }}>
                Status
              </label>
              <select
                value={voiceRoomFilters.status}
                onChange={(e) => handleFilterChange('status', e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #e2e8f0',
                  borderRadius: '6px',
                  fontSize: '14px'
                }}
              >
                <option value="all">All Rooms</option>
                <option value="active">Active</option>
                <option value="scheduled">Scheduled</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: '12px', fontWeight: '600', color: '#64748b', marginBottom: '4px', display: 'block' }}>
                Date
              </label>
              <input
                type="date"
                value={voiceRoomFilters.date}
                onChange={(e) => handleFilterChange('date', e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #e2e8f0',
                  borderRadius: '6px',
                  fontSize: '14px'
                }}
              />
            </div>
            <div style={{ display: 'flex', alignItems: 'end' }}>
              <button 
                onClick={clearFilters}
                className="btn btn-secondary"
                style={{ width: '100%', padding: '8px 12px', fontSize: '14px' }}
              >
                <X size={14} />
                Clear
              </button>
            </div>
          </div>

          {/* Voice Rooms List */}
          {isLoadingVoiceRooms ? (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <div style={{ fontSize: '14px', color: '#64748b' }}>Loading voice rooms...</div>
            </div>
          ) : filteredVoiceRooms.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <Mic size={48} color="#cbd5e1" style={{ marginBottom: '16px' }} />
              <div style={{ fontSize: '16px', fontWeight: '600', color: '#64748b', marginBottom: '8px' }}>
                No voice rooms found
              </div>
              <div style={{ fontSize: '14px', color: '#94a3b8' }}>
                {voiceRooms.length === 0 ? 'No teachers have created voice rooms yet' : 'Try adjusting your filters'}
              </div>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))', gap: '16px' }}>
              {filteredVoiceRooms.map((room) => {
                const roomStatus = getVoiceRoomStatus(room);
                return (
                  <div key={room._id} className="item-card" style={{ padding: '20px' }}>
                    <div className="item-header" style={{ marginBottom: '16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{
                          width: '48px',
                          height: '48px',
                          borderRadius: '12px',
                          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'white'
                        }}>
                          <Mic size={20} />
                        </div>
                        <div style={{ flex: 1 }}>
                          <h3 className="item-title" style={{ marginBottom: '4px' }}>{room.title}</h3>
                          <p className="item-subtitle">{room.teacher.name}</p>
                        </div>
                        <span 
                          className="item-badge"
                          style={{ 
                            backgroundColor: roomStatus.color + '20',
                            color: roomStatus.color,
                            border: `1px solid ${roomStatus.color}40`
                          }}
                        >
                          {roomStatus.text}
                        </span>
                      </div>
                    </div>

                    <div style={{ marginBottom: '16px' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <Calendar size={14} color="#64748b" />
                          <span style={{ fontSize: '14px', color: '#64748b' }}>{room.date}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <Clock size={14} color="#64748b" />
                          <span style={{ fontSize: '14px', color: '#64748b' }}>{room.time}</span>
                        </div>
                      </div>
                      
                      {room.category && (
                        <div style={{ marginBottom: '8px' }}>
                          <span className="item-badge badge-primary" style={{ fontSize: '12px' }}>
                            {room.category}
                          </span>
                        </div>
                      )}
                      
                      {room.description && (
                        <p style={{ 
                          fontSize: '14px', 
                          color: '#64748b', 
                          lineHeight: '1.4',
                          marginBottom: '12px',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden'
                        }}>
                          {room.description}
                        </p>
                      )}

                      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '12px', color: '#64748b' }}>
                        {room.duration && (
                          <span>Duration: {room.duration} min</span>
                        )}
                        {room.maxParticipants && (
                          <span>Max: {room.maxParticipants} participants</span>
                        )}
                        {room.level && (
                          <span>Level: {room.level}</span>
                        )}
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                      <button 
                        className="btn btn-primary"
                        style={{ padding: '8px 16px', fontSize: '14px' }}
                        onClick={() => handleJoinVoiceRoom(room._id, room.title)}
                      >
                        <Play size={14} />
                        Join
                      </button>
                      <button 
                        className="btn btn-secondary"
                        style={{ padding: '8px 16px', fontSize: '14px' }}
                        onClick={() => handleEditVoiceRoom(room._id)}
                      >
                        <Edit size={14} />
                        Edit
                      </button>
                      <button 
                        className="btn btn-danger"
                        style={{ padding: '8px 16px', fontSize: '14px' }}
                        onClick={() => handleDeleteVoiceRoom(room._id, room.title)}
                      >
                        <Trash2 size={14} />
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="section-card" style={{ gridColumn: '1 / -1' }}>
          <div className="section-header">
            <h2 className="section-title">Quick Actions</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
            {quickActions.map((action, index) => (
              <button key={index} className="action-card">
                <div className="action-icon" style={{ backgroundColor: action.color + '20' }}>
                  <action.icon size={24} color={action.color} />
                </div>
                <span className="action-title">{action.title}</span>
              </button>
            ))}
          </div>
        </div>

        {/* System Health */}
        <div className="section-card" style={{ gridColumn: '1 / -1' }}>
          <div className="section-header">
            <h2 className="section-title">System Health</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '24px' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' }}>
                <Server size={24} color="#10B981" />
                <span style={{ marginLeft: '8px', fontWeight: '600', color: '#1e293b' }}>CPU Usage</span>
              </div>
              <div className="progress-bar" style={{ marginBottom: '8px' }}>
                <div className="progress-fill" style={{ width: '65%', background: '#10B981' }}></div>
              </div>
              <span style={{ fontSize: '14px', fontWeight: '600', color: '#10B981' }}>65%</span>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' }}>
                <Database size={24} color="#F59E0B" />
                <span style={{ marginLeft: '8px', fontWeight: '600', color: '#1e293b' }}>Memory</span>
              </div>
              <div className="progress-bar" style={{ marginBottom: '8px' }}>
                <div className="progress-fill" style={{ width: '78%', background: '#F59E0B' }}></div>
              </div>
              <span style={{ fontSize: '14px', fontWeight: '600', color: '#F59E0B' }}>78%</span>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' }}>
                <Activity size={24} color="#3B82F6" />
                <span style={{ marginLeft: '8px', fontWeight: '600', color: '#1e293b' }}>Disk Space</span>
              </div>
              <div className="progress-bar" style={{ marginBottom: '8px' }}>
                <div className="progress-fill" style={{ width: '45%', background: '#3B82F6' }}></div>
              </div>
              <span style={{ fontSize: '14px', fontWeight: '600', color: '#3B82F6' }}>45%</span>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' }}>
                <Shield size={24} color="#8B5CF6" />
                <span style={{ marginLeft: '8px', fontWeight: '600', color: '#1e293b' }}>Security</span>
              </div>
              <div className="progress-bar" style={{ marginBottom: '8px' }}>
                <div className="progress-fill" style={{ width: '92%', background: '#8B5CF6' }}></div>
              </div>
              <span style={{ fontSize: '14px', fontWeight: '600', color: '#8B5CF6' }}>92%</span>
            </div>
          </div>
        </div>
      </div>

      {/* User Detail Modal */}
      {showUserModal && selectedUser && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '24px',
            maxWidth: '600px',
            width: '90%',
            maxHeight: '80vh',
            overflow: 'auto'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ margin: 0, color: '#1e293b' }}>User Details</h2>
              <button
                onClick={() => {
                  setShowUserModal(false);
                  setSelectedUser(null);
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '24px',
                  cursor: 'pointer',
                  color: '#6b7280'
                }}
              >
                ×
              </button>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <h3 style={{ color: '#374151', marginBottom: '8px' }}>{selectedUser.name}</h3>
              <p style={{ color: '#6b7280', margin: 0 }}>{selectedUser.email}</p>
              <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                <span className={`item-badge ${
                  selectedUser.role === 'admin' ? 'badge-danger' :
                  selectedUser.role === 'teacher' ? 'badge-primary' : 'badge-success'
                }`}>
                  {selectedUser.role}
                </span>
                {selectedUser.role === 'teacher' && selectedUser.teacherStatus && (
                  <span className={`item-badge ${
                    selectedUser.teacherStatus === 'approved' ? 'badge-success' :
                    selectedUser.teacherStatus === 'pending' ? 'badge-warning' : 'badge-danger'
                  }`}>
                    {selectedUser.teacherStatus}
                  </span>
                )}
              </div>
              <p style={{ color: '#6b7280', margin: '8px 0 0 0', fontSize: '14px' }}>
                Joined: {new Date(selectedUser.createdAt).toLocaleDateString()}
              </p>
            </div>

            {selectedUser.qualifications && (
              <div style={{ marginBottom: '20px' }}>
                <h4 style={{ color: '#374151', marginBottom: '12px' }}>Teacher Qualifications</h4>
                <div style={{ display: 'grid', gap: '12px' }}>
                  <div>
                    <strong style={{ color: '#6b7280', fontSize: '12px', textTransform: 'uppercase' }}>Education</strong>
                    <p style={{ margin: '4px 0 0 0', color: '#1e293b' }}>
                      {selectedUser.qualifications.education || 'Not provided'}
                    </p>
                  </div>
                  <div>
                    <strong style={{ color: '#6b7280', fontSize: '12px', textTransform: 'uppercase' }}>Experience</strong>
                    <p style={{ margin: '4px 0 0 0', color: '#1e293b' }}>
                      {selectedUser.qualifications.experience || 'Not provided'}
                    </p>
                  </div>
                  <div>
                    <strong style={{ color: '#6b7280', fontSize: '12px', textTransform: 'uppercase' }}>Specialization</strong>
                    <p style={{ margin: '4px 0 0 0', color: '#1e293b' }}>
                      {selectedUser.qualifications.specialization ?
                        getSpecializationLabel(selectedUser.qualifications.specialization) : 'Not provided'}
                    </p>
                  </div>
                  {selectedUser.qualifications.certifications && (
                    <div>
                      <strong style={{ color: '#6b7280', fontSize: '12px', textTransform: 'uppercase' }}>Certifications</strong>
                      <p style={{ margin: '4px 0 0 0', color: '#1e293b' }}>
                        {selectedUser.qualifications.certifications}
                      </p>
                    </div>
                  )}
                  {selectedUser.qualifications.teachingPhilosophy && (
                    <div>
                      <strong style={{ color: '#6b7280', fontSize: '12px', textTransform: 'uppercase' }}>Teaching Philosophy</strong>
                      <p style={{ margin: '4px 0 0 0', color: '#1e293b', lineHeight: '1.5' }}>
                        {selectedUser.qualifications.teachingPhilosophy}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
              <button
                className="btn btn-secondary"
                onClick={() => {
                  setShowUserModal(false);
                  setSelectedUser(null);
                }}
              >
                Close
              </button>
              <select
                onChange={(e) => {
                  if (e.target.value && e.target.value !== selectedUser.role) {
                    handleUpdateUserRole(selectedUser._id, e.target.value);
                  }
                }}
                value=""
                className="btn btn-primary"
                style={{ minWidth: '120px' }}
              >
                <option value="">Change Role</option>
                <option value="learner">Learner</option>
                <option value="teacher">Teacher</option>
                <option value="admin">Admin</option>
              </select>
              {selectedUser.role === 'teacher' && selectedUser.teacherStatus && (
                <button
                  className={`btn ${selectedUser.teacherStatus === 'approved' ? 'btn-warning' : 'btn-success'}`}
                  onClick={() => handleToggleUserStatus(selectedUser._id, selectedUser.teacherStatus)}
                >
                  {selectedUser.teacherStatus === 'approved' ? 'Suspend' : 'Approve'}
                </button>
              )}
              <button
                className="btn btn-danger"
                onClick={() => {
                  handleDeleteUser(selectedUser._id, selectedUser.name);
                  setShowUserModal(false);
                  setSelectedUser(null);
                }}
              >
                <Trash2 size={16} />
                Delete User
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Teacher Review Modal */}
      {showTeacherModal && selectedTeacher && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '24px',
            maxWidth: '600px',
            width: '90%',
            maxHeight: '80vh',
            overflow: 'auto'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ margin: 0, color: '#1e293b' }}>Teacher Application Review</h2>
              <button
                onClick={() => {
                  setShowTeacherModal(false);
                  setSelectedTeacher(null);
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '24px',
                  cursor: 'pointer',
                  color: '#6b7280'
                }}
              >
                ×
              </button>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <h3 style={{ color: '#374151', marginBottom: '8px' }}>{selectedTeacher.name}</h3>
              <p style={{ color: '#6b7280', margin: 0 }}>{selectedTeacher.email}</p>
              <p style={{ color: '#6b7280', margin: '4px 0 0 0', fontSize: '14px' }}>
                Applied: {new Date(selectedTeacher.createdAt).toLocaleDateString()}
              </p>
            </div>

            {selectedTeacher.qualifications && (
              <div style={{ marginBottom: '20px' }}>
                <h4 style={{ color: '#374151', marginBottom: '12px' }}>Qualifications</h4>
                <div style={{ display: 'grid', gap: '12px' }}>
                  <div>
                    <strong style={{ color: '#6b7280', fontSize: '12px', textTransform: 'uppercase' }}>Education</strong>
                    <p style={{ margin: '4px 0 0 0', color: '#1e293b' }}>
                      {selectedTeacher.qualifications.education || 'Not provided'}
                    </p>
                  </div>
                  <div>
                    <strong style={{ color: '#6b7280', fontSize: '12px', textTransform: 'uppercase' }}>Experience</strong>
                    <p style={{ margin: '4px 0 0 0', color: '#1e293b' }}>
                      {selectedTeacher.qualifications.experience || 'Not provided'}
                    </p>
                  </div>
                  <div>
                    <strong style={{ color: '#6b7280', fontSize: '12px', textTransform: 'uppercase' }}>Specialization</strong>
                    <p style={{ margin: '4px 0 0 0', color: '#1e293b' }}>
                      {selectedTeacher.qualifications.specialization ?
                        getSpecializationLabel(selectedTeacher.qualifications.specialization) : 'Not provided'}
                    </p>
                  </div>
                  {selectedTeacher.qualifications.certifications && (
                    <div>
                      <strong style={{ color: '#6b7280', fontSize: '12px', textTransform: 'uppercase' }}>Certifications</strong>
                      <p style={{ margin: '4px 0 0 0', color: '#1e293b' }}>
                        {selectedTeacher.qualifications.certifications}
                      </p>
                    </div>
                  )}
                  <div>
                    <strong style={{ color: '#6b7280', fontSize: '12px', textTransform: 'uppercase' }}>Teaching Philosophy</strong>
                    <p style={{ margin: '4px 0 0 0', color: '#1e293b', lineHeight: '1.5' }}>
                      {selectedTeacher.qualifications.teachingPhilosophy || 'Not provided'}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button
                className="btn btn-secondary"
                onClick={() => {
                  setShowTeacherModal(false);
                  setSelectedTeacher(null);
                }}
              >
                Close
              </button>
              <button
                className="btn btn-success"
                onClick={() => handleApproveTeacher(selectedTeacher._id)}
              >
                <CheckCircle size={16} />
                Approve
              </button>
              <button
                className="btn btn-danger"
                onClick={() => handleRejectTeacher(selectedTeacher._id)}
              >
                <X size={16} />
                Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SuperAdminDashboard; 