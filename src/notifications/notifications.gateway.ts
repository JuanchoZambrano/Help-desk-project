import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
} from '@nestjs/websockets';

import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  namespace: '/notifications',
  cors: {
    origin: '*',
  },
})
export class NotificationsGateway implements OnGatewayConnection {
  @WebSocketServer()
  server: Server;

  handleConnection(client: Socket) {
    console.log('Cliente conectado:', client.id);
  }

  @SubscribeMessage('register')
  handleRegister(
    @MessageBody() userId: number,
    @ConnectedSocket() client: Socket,
  ) {
    console.log('Evento register recibido:', userId);

    client.join(`user_${userId}`);

    console.log(`Usuario ${userId} unido a su sala`);

    return {
      success: true,
      message: `Usuario ${userId} registrado`,
    };
  }

  sendNotification(userId: number, notification: object) {
    console.log('Enviando notificación a:', userId);

    this.server.to(`user_${userId}`).emit('newNotification', notification);
  }
}
