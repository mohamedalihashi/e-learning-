import { createServer } from 'node:http';
import { Server } from 'socket.io';
import { env } from './config/env';
import { createApp } from './app';
import { logger } from './lib/logger';
import { prisma } from './lib/prisma';

const app = createApp();
const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: env.WEB_ORIGIN,
    credentials: true
  }
});

io.on('connection', (socket) => {
  socket.emit('ready', { message: 'Realtime foundation connected.' });
});

httpServer.listen(env.PORT, () => {
  logger.info({ port: env.PORT }, 'Horseed Academy API listening');
});

async function shutdown(signal: string) {
  logger.info({ signal }, 'Shutting down API');
  io.close();
  httpServer.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));
