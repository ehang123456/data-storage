import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { message } from 'antd';
import supabase from '../lib/supabase';

// Create context for session management
const SessionContext = createContext();

// Session provider component
export const SessionProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastActivity, setLastActivity] = useState(Date.now());

  // Update last activity on user interaction
  const updateActivity = useCallback(() => {
    setLastActivity(Date.now());
  }, []);

  // Initialize session
  const initSession = useCallback(async () => {
    try {
      setLoading(true);
      
      // For demo purposes, we'll create a default admin user if none exists
      const { data, error } = await supabase
        .from('users_68459')
        .select('*')
        .eq('email', 'admin@example.com')
        .single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      if (!data) {
        // Create default admin user
        const { data: newUser, error: insertError } = await supabase
          .from('users_68459')
          .insert([
            {
              email: 'admin@example.com',
              name: '系统管理员',
              role: 'admin'
            }
          ])
          .select()
          .single();

        if (insertError) throw insertError;
        setUser(newUser);
      } else {
        setUser(data);
      }
    } catch (err) {
      console.error('Session initialization error:', err);
      message.error('会话初始化失败: ' + err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Login function
  const login = useCallback(async (email, password, mfaToken = null) => {
    try {
      // In a real app, this would be a real authentication call
      const { data, error } = await supabase
        .from('users_68459')
        .select('*')
        .eq('email', email)
        .single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      if (!data) {
        // Create a new user for demo purposes
        const { data: newUser, error: insertError } = await supabase
          .from('users_68459')
          .insert([
            {
              email: email,
              name: email.split('@')[0],
              role: 'user' // Default role
            }
          ])
          .select()
          .single();

        if (insertError) throw insertError;
        setUser(newUser);
        return { success: true, user: newUser };
      } else {
        setUser(data);
        return { success: true, user: data };
      }
    } catch (err) {
      console.error('Login error:', err);
      return { success: false, error: err.message };
    }
  }, []);

  // Logout function
  const logout = useCallback(async () => {
    try {
      setUser(null);
      message.success('已成功登出');
      return { success: true };
    } catch (err) {
      console.error('Logout error:', err);
      message.error('登出失败: ' + err.message);
      return { success: false, error: err.message };
    }
  }, []);

  // Check session validity
  const checkSession = useCallback(() => {
    // In a real app, this would check the session validity
    return user !== null;
  }, [user]);

  // Set up activity tracking
  useEffect(() => {
    // Initialize session
    initSession();

    // Set up event listeners for activity tracking
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
    const handlers = events.map(event => {
      const handler = () => updateActivity();
      window.addEventListener(event, handler);
      return { event, handler };
    });

    // Clean up event listeners
    return () => {
      handlers.forEach(({ event, handler }) => {
        window.removeEventListener(event, handler);
      });
    };
  }, [initSession, updateActivity]);

  // Session timeout check
  useEffect(() => {
    const sessionTimeout = 30 * 60 * 1000; // 30 minutes
    const checkInterval = setInterval(() => {
      if (user && Date.now() - lastActivity > sessionTimeout) {
        logout();
        message.warning('会话已过期，请重新登录');
      }
    }, 60 * 1000); // Check every minute

    return () => clearInterval(checkInterval);
  }, [user, lastActivity, logout]);

  return (
    <SessionContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        checkSession,
        updateActivity
      }}
    >
      {children}
    </SessionContext.Provider>
  );
};

// Custom hook to use session context
export const useSession = () => {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error('useSession must be used within a SessionProvider');
  }
  return context;
};

export default SessionContext;