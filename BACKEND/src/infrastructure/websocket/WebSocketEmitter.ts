import { Server as SocketServer, Socket } from 'socket.io';
import { Server as HttpServer } from 'http';
import { IWebSocketEmitter } from '../../application/interfaces';
import { config } from '../../shared/config/env';
import { logger } from '../../shared/utils/logger';

export class WebSocketEmitter implements IWebSocketEmitter {
  private static instance: WebSocketEmitter;
  private io: SocketServer | null = null;

  private constructor() {}

  static getInstance(): WebSocketEmitter {
    if (!WebSocketEmitter.instance) {
      WebSocketEmitter.instance = new WebSocketEmitter();
    }
    return WebSocketEmitter.instance;
  }

  initialize(server: HttpServer): void {
    this.io = new SocketServer(server, {
      cors: {
        origin: config.WS_CORS_ORIGIN,
        methods: ['GET', 'POST'],
      },
    });

    this.io.on('connection', (socket: Socket) => {
      logger.info(`WebSocket client connected: ${socket.id}`);

      // Client subscribes to a bundle room
      socket.on('subscribe:bundle', (bundleId: string) => {
        socket.join(`bundle:${bundleId}`);
        logger.info(`Socket ${socket.id} subscribed to bundle:${bundleId}`);
        socket.emit('subscribed', { bundleId, message: 'Subscribed to bundle events' });
      });

      socket.on('unsubscribe:bundle', (bundleId: string) => {
        socket.leave(`bundle:${bundleId}`);
        logger.info(`Socket ${socket.id} unsubscribed from bundle:${bundleId}`);
      });

      socket.on('disconnect', () => {
        logger.info(`WebSocket client disconnected: ${socket.id}`);
      });
    });

    logger.info('✅ WebSocket server initialized');
  }

  emitToRoom(room: string, event: string, data: unknown): void {
    if (!this.io) {
      logger.warn('WebSocket not initialized, cannot emit');
      return;
    }
    this.io.to(room).emit(event, data);
  }

  joinRoom(socketId: string, room: string): void {
    if (!this.io) return;
    const socket = this.io.sockets.sockets.get(socketId);
    socket?.join(room);
  }

  getIO(): SocketServer | null {
    return this.io;
  }
}
