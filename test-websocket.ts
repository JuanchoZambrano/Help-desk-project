import { io } from 'socket.io-client';

const socket = io('http://localhost:3000/notifications');

socket.on('connect', () => {
  console.log('Conectado al servidor WebSocket');

  socket.emit('register', 4, (response: any) => {
    console.log('Respuesta del servidor:', response);
  });
});

socket.on('newNotification', (notification) => {
  console.log('¡Nueva notificación recibida!');
  console.log(notification);
});

socket.on('connect_error', (error) => {
  console.error('Error de conexión:', error.message);
});
