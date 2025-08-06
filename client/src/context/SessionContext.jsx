import React, { createContext, useContext, useEffect, useState } from 'react';

const SessionContext = createContext();

export const useSessionContext = () => useContext(SessionContext);

export const SessionProvider = ({ children }) => {
  const [sessions, setSessions] = useState([]);
  const [availableSessions, setAvailableSessions] = useState([]);
  const [mySessions, setMySessions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Fetch available sessions for learners
  const fetchAvailableSessions = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('authToken');
      if (!token) return;

      const response = await fetch('http://localhost:3001/api/sessions/available', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setAvailableSessions(data.data);
          setSessions(data.data); // For backward compatibility
        }
      }
    } catch (error) {
      console.error('Error fetching available sessions:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch teacher's own sessions
  const fetchMySessions = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('authToken');
      if (!token) return;

      const response = await fetch('http://localhost:3001/api/sessions/my-sessions', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setMySessions(data.data);
        }
      }
    } catch (error) {
      console.error('Error fetching my sessions:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Create a new session
  const createSession = async (sessionData) => {
    try {
      const token = localStorage.getItem('authToken');
      if (!token) throw new Error('No authentication token');

      const response = await fetch('http://localhost:3001/api/sessions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(sessionData)
      });

      const data = await response.json();
      if (data.success) {
        // Refresh sessions after creating
        await fetchMySessions();
        await fetchAvailableSessions();
        return { success: true, data: data.data };
      } else {
        return { success: false, error: data.error };
      }
    } catch (error) {
      console.error('Error creating session:', error);
      return { success: false, error: 'Failed to create session' };
    }
  };

  // Initialize sessions on mount
  useEffect(() => {
    const token = localStorage.getItem('authToken');
    if (token) {
      fetchAvailableSessions();
    }
  }, []);

  // Refresh sessions every 2 minutes to get status updates
  useEffect(() => {
    const interval = setInterval(() => {
      const token = localStorage.getItem('authToken');
      if (token) {
        fetchAvailableSessions();
      }
    }, 120000); // 2 minutes

    return () => clearInterval(interval);
  }, []);

  const clearSessions = () => {
    setSessions([]);
    setAvailableSessions([]);
    setMySessions([]);
  };

  return (
    <SessionContext.Provider value={{
      sessions,
      availableSessions,
      mySessions,
      isLoading,
      fetchAvailableSessions,
      fetchMySessions,
      createSession,
      clearSessions
    }}>
      {children}
    </SessionContext.Provider>
  );
};
