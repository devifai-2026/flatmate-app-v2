import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { io } from 'socket.io-client';
import { SOCKET_URL } from '../utils/constants';

let socketInstance = null;

export default function useSocket() {
  const { token } = useSelector((s) => s.auth);
  const [socket, setSocket] = useState(socketInstance);

  useEffect(() => {
    if (!token) {
      if (socketInstance) { socketInstance.disconnect(); socketInstance = null; setSocket(null); }
      return;
    }
    if (socketInstance?.connected) { setSocket(socketInstance); return; }
    if (socketInstance) socketInstance.disconnect();

    const s = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: Infinity,
    });

    s.on('connect', () => console.log('[Socket] Connected:', s.id));
    s.on('disconnect', (reason) => {
      console.log('[Socket] Disconnected:', reason);
      if (reason === 'io server disconnect') s.connect();
    });
    s.on('connect_error', (err) => console.log('[Socket] Connection error:', err.message));
    s.on('reconnect', (n) => console.log('[Socket] Reconnected after', n, 'attempts'));
    s.on('ping-check', () => s.emit('pong-check'));

    socketInstance = s;
    setSocket(s);
  }, [token]);

  return socket;
}
