import 'dotenv/config';
import http from 'http';
import { createApp } from './presentation/app';
import { config } from './shared/config/env';
import { db } from './infrastructure/database/Database';
import { WebSocketEmitter } from './infrastructure/websocket/WebSocketEmitter';
import { runMigrations } from './infrastructure/database/migrations/runner';
import { logger } from './shared/utils/logger';

async function bootstrap(): Promise<void> {
  try {
    // Connect to infrastructure services
    await db.connect();
    await runMigrations();

    const app = createApp();
    const server = http.createServer(app);

    // Initialize WebSocket
    WebSocketEmitter.getInstance().initialize(server);

    server.listen(config.PORT, () => {
      logger.info(`
╔════════════════════════════════════════════╗
║      Enterprise ETL Backend Started       ║
╠════════════════════════════════════════════╣
║  Port:        ${String(config.PORT).padEnd(28)}║
║  Environment: ${config.NODE_ENV.padEnd(28)}║
║  API:         /api/${config.API_VERSION.padEnd(24)}║
║  Docs:        /api-docs${' '.repeat(19)}║
╚════════════════════════════════════════════╝
      `);
    });

    // Graceful shutdown
    const shutdown = async (signal: string): Promise<void> => {
      logger.info(`Received ${signal}, shutting down gracefully...`);
      server.close(async () => {
        await db.disconnect();
        logger.info('Server closed');
        process.exit(0);
      });
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('uncaughtException', (error) => {
      logger.error('Uncaught Exception:', error);
      process.exit(1);
    });
    process.on('unhandledRejection', (reason) => {
      logger.error('Unhandled Rejection:', reason);
    });
  } catch (error) {
    logger.error('Failed to start application:', error);
    process.exit(1);
  }
}

bootstrap();
