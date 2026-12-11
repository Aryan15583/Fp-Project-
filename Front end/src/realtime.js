// Live queue updates. Connects to a Socket.IO server when VITE_SOCKET_URL is set;
// otherwise simulates queue movement so the live badges still update.
import { io } from 'socket.io-client';

export function startRealtime(store) {
  const url = import.meta.env.VITE_SOCKET_URL;
  if (url) {
    const socket = io(url, { transports: ['websocket'] });
    socket.on('queue:update', (q) => { store.queue = q; });
    socket.on('queue:position', (n) => { store.myQueue = n; });
    socket.on('notification', (n) => { store.notes.unshift({ ...n, read: false }); });
    return socket;
  }
  return setInterval(() => {
    if (store.myQueue > 1) {
      store.myQueue -= 1;
      store.notes.unshift({ title: 'Queue update', body: `You are now #${store.myQueue} in line`, at: new Date().toISOString(), read: false });
    }
  }, 45000);
}
