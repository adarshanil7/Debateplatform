import React, { useState } from 'react';
import { 
  Users, 
  Shield, 
  Search, 
  Filter, 
  Plus, 
  Edit, 
  Trash2, 
  Eye,
  MoreVertical,
  Download,
  Upload,
  Ban,
  CheckCircle,
  AlertCircle,
  Clock,
  Mail,
  Phone,
  Calendar
} from 'lucide-react';

const UserManagement = () => {
  const [activeTab, setActiveTab] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [showAddUser, setShowAddUser] = useState(false);

  const users = [
    {
      id: 1,
      name: 'Sarah Johnson',
      email: 'sarah.j@example.com',
      role: 'Teacher',
      status: 'active',
      joinDate: '2024-01-15',
      lastActive: '2 hours ago',
      sessions: 24,
      rating: 4.8,
      avatar: 'SJ'
    },
    {
      id: 2,
      name: 'Michael Chen',
      email: 'michael.c@example.com',
      role: 'Teacher',
      status: 'pending',
      joinDate: '2024-01-14',
      lastActive: '1 day ago',
      sessions: 0,
      rating: 0,
      avatar: 'MC'
    },
    {
      id: 3,
      name: 'Alex Thompson',
      email: 'alex.t@example.com',
      role: 'Learner',
      status: 'active',
      joinDate: '2024-01-13',
      lastActive: '30 minutes ago',
      sessions: 12,
      rating: 4.2,
      avatar: 'AT'
    },
    {
      id: 4,
      name: 'Emily Davis',
      email: 'emily.d@example.com',
      role: 'Learner',
      status: 'suspended',
      joinDate: '2024-01-12',
      lastActive: '3 days ago',
      sessions: 8,
      rating: 3.9,
      avatar: 'ED'
    },
    {
      id: 5,
      name: 'David Wilson',
      email: 'david.w@example.com',
      role: 'Teacher',
      status: 'active',
      joinDate: '2024-01-11',
      lastActive: '1 hour ago',
      sessions: 18,
      rating: 4.6,
      avatar: 'DW'
    },
    {
      id: 6,
      name: 'Maria Garcia',
      email: 'maria.g@example.com',
      role: 'Learner',
      status: 'active',
      joinDate: '2024-01-10',
      lastActive: '5 minutes ago',
      sessions: 15,
      rating: 4.5,
      avatar: 'MG'
    }
  ];

  const stats = [
    { title: 'Total Users', value: '2,847', change: '+12%', color: '#3B82F6' },
    { title: 'Active Users', value: '2,156', change: '+8%', color: '#10B981' },
    { title: 'Pending Approval', value: '23', change: '-5%', color: '#F59E0B' },
    { title: 'Suspended Users', value: '12', change: '+2%', color: '#EF4444' }
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return '#10B981';
      case 'pending': return '#F59E0B';
      case 'suspended': return '#EF4444';
      default: return '#6B7280';
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'Teacher': return '#E0F2FE';
      case 'Learner': return '#FEF3C7';
      case 'Admin': return '#F3E8FF';
      default: return '#F1F5F9';
    }
  };

  const getRoleTextColor = (role) => {
    switch (role) {
      case 'Teacher': return '#0369A1';
      case 'Learner': return '#92400E';
      case 'Admin': return '#7C3AED';
      default: return '#64748B';
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTab = activeTab === 'all' || user.role.toLowerCase() === activeTab;
    return matchesSearch && matchesTab;
  });

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>User Management</h1>
          <p style={styles.subtitle}>Manage all users, roles, and permissions</p>
        </div>
        <div style={styles.headerActions}>
          <button style={styles.secondaryButton}>
            <Download size={20} />
            Export
          </button>
          <button style={styles.primaryButton} onClick={() => setShowAddUser(true)}>
            <Plus size={20} />
            Add User
          </button>
        </div>
      </div>

      {/* Stats */}
      <div style={styles.statsGrid}>
        {stats.map((stat, index) => (
          <div key={index} style={styles.statCard}>
            <div style={styles.statHeader}>
              <div style={{...styles.statIcon, backgroundColor: stat.color + '20'}}>
                <Users size={24} color={stat.color} />
              </div>
              <div style={styles.statChange}>
                <span style={{...styles.changeText, color: stat.change.startsWith('+') ? '#10B981' : '#EF4444'}}>
                  {stat.change}
                </span>
              </div>
            </div>
            <h3 style={styles.statValue}>{stat.value}</h3>
            <p style={styles.statTitle}>{stat.title}</p>
          </div>
        ))}
      </div>

      {/* Filters and Search */}
      <div style={styles.filtersSection}>
        <div style={styles.tabFilters}>
          <button 
            style={activeTab === 'all' ? styles.activeTab : styles.tab}
            onClick={() => setActiveTab('all')}
          >
            All Users
          </button>
          <button 
            style={activeTab === 'teacher' ? styles.activeTab : styles.tab}
            onClick={() => setActiveTab('teacher')}
          >
            Teachers
          </button>
          <button 
            style={activeTab === 'learner' ? styles.activeTab : styles.tab}
            onClick={() => setActiveTab('learner')}
          >
            Learners
          </button>
          <button 
            style={activeTab === 'admin' ? styles.activeTab : styles.tab}
            onClick={() => setActiveTab('admin')}
          >
            Admins
          </button>
        </div>
        
        <div style={styles.searchSection}>
          <div style={styles.searchBox}>
            <Search size={20} color="#64748B" />
            <input
              type="text"
              placeholder="Search users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={styles.searchInput}
            />
          </div>
          <button style={styles.filterButton}>
            <Filter size={20} />
          </button>
        </div>
      </div>

      {/* Users Table */}
      <div style={styles.tableSection}>
        <div style={styles.tableHeader}>
          <div style={styles.tableHeaderRow}>
            <div style={styles.checkboxCell}>
              <input type="checkbox" style={styles.checkbox} />
            </div>
            <div style={styles.nameCell}>Name</div>
            <div style={styles.emailCell}>Email</div>
            <div style={styles.roleCell}>Role</div>
            <div style={styles.statusCell}>Status</div>
            <div style={styles.sessionsCell}>Sessions</div>
            <div style={styles.ratingCell}>Rating</div>
            <div style={styles.lastActiveCell}>Last Active</div>
            <div style={styles.actionsCell}>Actions</div>
          </div>
        </div>
        
        <div style={styles.tableBody}>
          {filteredUsers.map((user) => (
            <div key={user.id} style={styles.tableRow}>
              <div style={styles.checkboxCell}>
                <input type="checkbox" style={styles.checkbox} />
              </div>
              <div style={styles.nameCell}>
                <div style={styles.userInfo}>
                  <div style={styles.userAvatar}>
                    {user.avatar}
                  </div>
                  <div style={styles.userDetails}>
                    <span style={styles.userName}>{user.name}</span>
                    <span style={styles.userJoinDate}>Joined {user.joinDate}</span>
                  </div>
                </div>
              </div>
              <div style={styles.emailCell}>
                <span style={styles.emailText}>{user.email}</span>
              </div>
              <div style={styles.roleCell}>
                <span style={{
                  ...styles.roleBadge,
                  backgroundColor: getRoleColor(user.role),
                  color: getRoleTextColor(user.role)
                }}>
                  {user.role}
                </span>
              </div>
              <div style={styles.statusCell}>
                <span style={{
                  ...styles.statusBadge,
                  backgroundColor: getStatusColor(user.status)
                }}>
                  {user.status}
                </span>
              </div>
              <div style={styles.sessionsCell}>
                <span style={styles.sessionsText}>{user.sessions}</span>
              </div>
              <div style={styles.ratingCell}>
                {user.rating > 0 ? (
                  <span style={styles.ratingText}>{user.rating} ⭐</span>
                ) : (
                  <span style={styles.noRatingText}>No rating</span>
                )}
              </div>
              <div style={styles.lastActiveCell}>
                <span style={styles.lastActiveText}>{user.lastActive}</span>
              </div>
              <div style={styles.actionsCell}>
                <div style={styles.actionButtons}>
                  <button style={styles.actionButton} title="View Details">
                    <Eye size={16} />
                  </button>
                  <button style={styles.actionButton} title="Edit User">
                    <Edit size={16} />
                  </button>
                  <button style={styles.actionButton} title="More Options">
                    <MoreVertical size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedUsers.length > 0 && (
        <div style={styles.bulkActions}>
          <div style={styles.bulkInfo}>
            <span>{selectedUsers.length} users selected</span>
          </div>
          <div style={styles.bulkButtons}>
            <button style={styles.bulkButton}>
              <CheckCircle size={16} />
              Approve
            </button>
            <button style={styles.bulkButton}>
              <Ban size={16} />
              Suspend
            </button>
            <button style={styles.bulkButton}>
              <Trash2 size={16} />
              Delete
            </button>
          </div>
        </div>
      )}

      {/* Pagination */}
      <div style={styles.pagination}>
        <div style={styles.paginationInfo}>
          <span>Showing 1-10 of {filteredUsers.length} users</span>
        </div>
        <div style={styles.paginationControls}>
          <button style={styles.paginationButton}>Previous</button>
          <button style={styles.paginationButton}>1</button>
          <button style={styles.paginationButton}>2</button>
          <button style={styles.paginationButton}>3</button>
          <button style={styles.paginationButton}>Next</button>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    padding: '2rem',
    backgroundColor: '#F8FAFC',
    minHeight: '100vh',
    fontFamily: 'Poppins, sans-serif'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '2rem'
  },
  title: {
    fontSize: '2.5rem',
    fontWeight: '700',
    color: '#1E293B',
    margin: '0 0 0.5rem 0'
  },
  subtitle: {
    fontSize: '1.1rem',
    color: '#64748B',
    margin: '0'
  },
  headerActions: {
    display: 'flex',
    gap: '1rem'
  },
  primaryButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.75rem 1.5rem',
    backgroundColor: '#3B82F6',
    color: 'white',
    border: 'none',
    borderRadius: '12px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 14px rgba(59, 130, 246, 0.3)'
  },
  secondaryButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.75rem 1.5rem',
    backgroundColor: 'transparent',
    color: '#64748B',
    border: '1px solid #E2E8F0',
    borderRadius: '12px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '1.5rem',
    marginBottom: '2rem'
  },
  statCard: {
    backgroundColor: 'white',
    padding: '1.5rem',
    borderRadius: '16px',
    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)',
    border: '1px solid #E2E8F0',
    transition: 'all 0.3s ease'
  },
  statHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1rem'
  },
  statIcon: {
    width: '48px',
    height: '48px',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  statChange: {
    fontSize: '0.875rem',
    fontWeight: '600'
  },
  changeText: {
    color: '#10B981'
  },
  statValue: {
    fontSize: '2rem',
    fontWeight: '700',
    color: '#1E293B',
    margin: '0 0 0.5rem 0'
  },
  statTitle: {
    fontSize: '0.875rem',
    color: '#64748B',
    margin: '0'
  },
  filtersSection: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '2rem',
    gap: '2rem'
  },
  tabFilters: {
    display: 'flex',
    gap: '0.5rem'
  },
  tab: {
    padding: '0.75rem 1.5rem',
    backgroundColor: 'transparent',
    color: '#64748B',
    border: '1px solid #E2E8F0',
    borderRadius: '8px',
    fontSize: '0.875rem',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  },
  activeTab: {
    padding: '0.75rem 1.5rem',
    backgroundColor: '#3B82F6',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '0.875rem',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  },
  searchSection: {
    display: 'flex',
    gap: '1rem',
    alignItems: 'center'
  },
  searchBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    padding: '0.75rem 1rem',
    backgroundColor: 'white',
    border: '1px solid #E2E8F0',
    borderRadius: '8px',
    minWidth: '300px'
  },
  searchInput: {
    border: 'none',
    outline: 'none',
    fontSize: '0.875rem',
    flex: '1',
    fontFamily: 'inherit'
  },
  filterButton: {
    padding: '0.75rem',
    backgroundColor: 'transparent',
    border: '1px solid #E2E8F0',
    borderRadius: '8px',
    color: '#64748B',
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  },
  tableSection: {
    backgroundColor: 'white',
    borderRadius: '16px',
    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)',
    border: '1px solid #E2E8F0',
    overflow: 'hidden',
    marginBottom: '2rem'
  },
  tableHeader: {
    backgroundColor: '#F8FAFC',
    borderBottom: '1px solid #E2E8F0'
  },
  tableHeaderRow: {
    display: 'grid',
    gridTemplateColumns: '50px 2fr 2fr 1fr 1fr 1fr 1fr 1fr 100px',
    padding: '1rem',
    alignItems: 'center',
    fontSize: '0.875rem',
    fontWeight: '600',
    color: '#374151'
  },
  tableBody: {
    display: 'flex',
    flexDirection: 'column'
  },
  tableRow: {
    display: 'grid',
    gridTemplateColumns: '50px 2fr 2fr 1fr 1fr 1fr 1fr 1fr 100px',
    padding: '1rem',
    alignItems: 'center',
    borderBottom: '1px solid #F1F5F9',
    transition: 'all 0.3s ease'
  },
  checkboxCell: {
    display: 'flex',
    justifyContent: 'center'
  },
  checkbox: {
    width: '16px',
    height: '16px'
  },
  nameCell: {
    display: 'flex',
    alignItems: 'center'
  },
  userInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem'
  },
  userAvatar: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    backgroundColor: '#3B82F6',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '600',
    fontSize: '0.875rem'
  },
  userDetails: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem'
  },
  userName: {
    fontSize: '0.875rem',
    fontWeight: '600',
    color: '#1E293B'
  },
  userJoinDate: {
    fontSize: '0.75rem',
    color: '#64748B'
  },
  emailCell: {
    fontSize: '0.875rem',
    color: '#374151'
  },
  emailText: {
    color: '#3B82F6'
  },
  roleCell: {
    display: 'flex',
    alignItems: 'center'
  },
  roleBadge: {
    padding: '0.25rem 0.75rem',
    borderRadius: '20px',
    fontSize: '0.75rem',
    fontWeight: '600',
    textTransform: 'capitalize'
  },
  statusCell: {
    display: 'flex',
    alignItems: 'center'
  },
  statusBadge: {
    padding: '0.25rem 0.75rem',
    borderRadius: '20px',
    fontSize: '0.75rem',
    fontWeight: '600',
    color: 'white',
    textTransform: 'capitalize'
  },
  sessionsCell: {
    fontSize: '0.875rem',
    color: '#374151'
  },
  sessionsText: {
    fontWeight: '500'
  },
  ratingCell: {
    fontSize: '0.875rem'
  },
  ratingText: {
    color: '#F59E0B',
    fontWeight: '500'
  },
  noRatingText: {
    color: '#9CA3AF',
    fontStyle: 'italic'
  },
  lastActiveCell: {
    fontSize: '0.875rem',
    color: '#64748B'
  },
  lastActiveText: {
    fontSize: '0.75rem'
  },
  actionsCell: {
    display: 'flex',
    justifyContent: 'center'
  },
  actionButtons: {
    display: 'flex',
    gap: '0.25rem'
  },
  actionButton: {
    padding: '0.5rem',
    backgroundColor: 'transparent',
    border: 'none',
    color: '#64748B',
    cursor: 'pointer',
    borderRadius: '4px',
    transition: 'all 0.3s ease'
  },
  bulkActions: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1rem 1.5rem',
    backgroundColor: '#F8FAFC',
    border: '1px solid #E2E8F0',
    borderRadius: '12px',
    marginBottom: '2rem'
  },
  bulkInfo: {
    fontSize: '0.875rem',
    color: '#64748B'
  },
  bulkButtons: {
    display: 'flex',
    gap: '0.5rem'
  },
  bulkButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.5rem 1rem',
    backgroundColor: 'white',
    border: '1px solid #E2E8F0',
    borderRadius: '6px',
    fontSize: '0.875rem',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  },
  pagination: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1rem 0'
  },
  paginationInfo: {
    fontSize: '0.875rem',
    color: '#64748B'
  },
  paginationControls: {
    display: 'flex',
    gap: '0.5rem'
  },
  paginationButton: {
    padding: '0.5rem 0.75rem',
    backgroundColor: 'white',
    border: '1px solid #E2E8F0',
    borderRadius: '6px',
    fontSize: '0.875rem',
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  }
};

export default UserManagement; 