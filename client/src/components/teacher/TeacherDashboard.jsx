import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';

export default function TeacherDashboard() {
  const { user } = useAuth();
  const [activity, setActivity] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchActivity() {
      try {
        const token = localStorage.getItem('authToken');
        const res = await fetch('http://localhost:3001/api/activity/me', {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        setActivity(data.data);
      } catch (err) {
        setActivity(null);
      } finally {
        setLoading(false);
      }
    }
    fetchActivity();
  }, []);

  if (loading) return <div>Loading activity...</div>;
  if (!activity) return <div>No activity data found.</div>;

  return (
    <div style={{ padding: 32 }}>
      <h1>Welcome, {user?.name || 'Teacher'}!</h1>
      <h2>Your Activity</h2>
      <ul>
        <li>Sessions Created: {activity.sessionsCreated}</li>
        <li>Sessions Joined: {activity.sessionsJoined}</li>
        <li>Speaking Time: {Math.round(activity.speakingTime / 60)} min</li>
        <li>Messages Sent: {activity.messagesSent}</li>
        <li>Last Active: {activity.lastActive ? new Date(activity.lastActive).toLocaleString() : 'N/A'}</li>
      </ul>
      <h3>Recent Sessions</h3>
      <ul>
        {activity.recentSessions && activity.recentSessions.length > 0 ? (
          activity.recentSessions.map((s, i) => (
            <li key={i}>{s.title} (joined {new Date(s.joinedAt).toLocaleString()})</li>
          ))
        ) : (
          <li>No recent sessions</li>
        )}
      </ul>
    </div>
  );
}
