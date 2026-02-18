// Messaging interface
export interface IMessagePublisher {
  publish(queue: string, message: unknown): Promise<void>;
  publishBatch(queue: string, messages: unknown[]): Promise<void>;
}

// WebSocket interface
export interface IWebSocketEmitter {
  emitToRoom(room: string, event: string, data: unknown): void;
  joinRoom(socketId: string, room: string): void;
}

// Cache interface
export interface ICacheService {
  get<T>(key: string): Promise<T | null>;
  set(key: string, value: unknown, ttlSeconds?: number): Promise<void>;
  del(key: string): Promise<void>;
  exists(key: string): Promise<boolean>;
}

// ETL transformation strategy interface
export interface ITransformStrategy {
  transform(rawData: Record<string, unknown>): Record<string, unknown>;
}

// External API interface
export interface IExternalApiClient {
  processRecord(data: Record<string, unknown>): Promise<Record<string, unknown>>;
}
