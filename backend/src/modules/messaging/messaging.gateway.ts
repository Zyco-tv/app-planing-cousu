import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class MessagingGateway {
  @WebSocketServer()
  server: Server;

  @SubscribeMessage('join_room')
  handleJoinRoom(
    @MessageBody() data: { room: string },
    @ConnectedSocket() client: Socket,
  ) {
    client.join(data.room);
    return { event: 'joined', room: data.room };
  }

  @SubscribeMessage('send_message')
  handleMessage(
    @MessageBody() data: { room: string; message: string },
    @ConnectedSocket() client: Socket,
  ) {
    this.server.to(data.room).emit('new_message', data);
    return data;
  }

  notifyShiftCreated(userId: string, shiftData: any) {
    this.server.to(userId).emit('shift_created', shiftData);
  }

  notifyShiftUpdated(userId: string, shiftData: any) {
    this.server.to(userId).emit('shift_updated', shiftData);
  }
}
