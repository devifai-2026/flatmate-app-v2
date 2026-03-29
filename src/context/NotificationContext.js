import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useSelector } from 'react-redux';
import api from '../services/api';

const NotificationContext = createContext({ unreadCount: 0, refreshCount: () => {}, increment: () => {} });

export function NotificationProvider({ children }) {
  const { token } = useSelector((s) => s.auth);
  const [unreadCount, setUnreadCount] = useState(0);

  const refreshCount = useCallback(() => {
    if (!token) return;
    api.get('/notifications/unread-count')
      .then((r) => setUnreadCount(r.data.data?.count || r.data.count || 0))
      .catch(() => {});
  }, [token]);

  useEffect(() => { refreshCount(); }, [refreshCount]);

  const increment = useCallback(() => setUnreadCount((c) => c + 1), []);

  return (
    <NotificationContext.Provider value={{ unreadCount, refreshCount, increment, setUnreadCount }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  return useContext(NotificationContext);
}
