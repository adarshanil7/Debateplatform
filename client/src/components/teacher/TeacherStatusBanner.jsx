import React from 'react';
import { Clock, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';

const TeacherStatusBanner = ({ user }) => {
  if (!user || user.role !== 'teacher') {
    return null;
  }

  const getStatusConfig = (status) => {
    switch (status) {
      case 'pending':
        return {
          icon: Clock,
          color: '#f59e0b',
          bgColor: '#fef3c7',
          borderColor: '#f59e0b',
          title: 'Application Under Review',
          message: 'Your teacher application is being reviewed by our admin team. You will be notified once approved.',
          action: 'Please wait for admin approval to access teacher features.'
        };
      case 'approved':
        return {
          icon: CheckCircle,
          color: '#10b981',
          bgColor: '#d1fae5',
          borderColor: '#10b981',
          title: 'Teacher Account Approved',
          message: 'Congratulations! Your teacher application has been approved.',
          action: 'You can now create and manage debate sessions.'
        };
      case 'rejected':
        return {
          icon: XCircle,
          color: '#ef4444',
          bgColor: '#fee2e2',
          borderColor: '#ef4444',
          title: 'Application Not Approved',
          message: 'Unfortunately, your teacher application was not approved at this time.',
          action: 'Please contact support for more information or to reapply.'
        };
      default:
        return {
          icon: AlertTriangle,
          color: '#6b7280',
          bgColor: '#f3f4f6',
          borderColor: '#6b7280',
          title: 'Status Unknown',
          message: 'Your teacher status is unclear.',
          action: 'Please contact support for assistance.'
        };
    }
  };

  const config = getStatusConfig(user.teacherStatus);
  const Icon = config.icon;

  return (
    <div
      style={{
        backgroundColor: config.bgColor,
        border: `2px solid ${config.borderColor}`,
        borderRadius: '12px',
        padding: '16px',
        margin: '16px 0',
        display: 'flex',
        alignItems: 'flex-start',
        gap: '12px'
      }}
    >
      <Icon
        size={24}
        style={{ color: config.color, marginTop: '2px', flexShrink: 0 }}
      />
      <div style={{ flex: 1 }}>
        <h3
          style={{
            color: config.color,
            fontSize: '18px',
            fontWeight: '600',
            margin: '0 0 8px 0'
          }}
        >
          {config.title}
        </h3>
        <p
          style={{
            color: '#374151',
            fontSize: '14px',
            margin: '0 0 8px 0',
            lineHeight: '1.5'
          }}
        >
          {config.message}
        </p>
        <p
          style={{
            color: '#6b7280',
            fontSize: '13px',
            margin: '0',
            fontStyle: 'italic'
          }}
        >
          {config.action}
        </p>
      </div>
    </div>
  );
};

export default TeacherStatusBanner;
