/**
 * Server Entry Point
 * Starts the Express server with graceful shutdown
 */

import app from './app';
import { env, testConnection, closePool } from './config';

/**
 * Start server
 */
const startServer = async (): Promise<void> => {
    try {
        // Test database connection
        const dbConnected = await testConnection();
        if (!dbConnected) {
            console.error('⚠️  Failed to connect to database. Server will start anyway.');
        }

        // Start Express server
        const server = app.listen(env.PORT, () => {
            console.log(`
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║   🚀 Onboarding Manager API Server                       ║
║                                                           ║
║   Environment: ${env.NODE_ENV.padEnd(40)}║
║   Port: ${env.PORT.toString().padEnd(48)}║
║   URL: http://localhost:${env.PORT.toString().padEnd(34)}║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
      `);
        });

        // Graceful shutdown handlers
        const gracefulShutdown = async (signal: string) => {
            console.log(`\n${signal} received. Starting graceful shutdown...`);

            server.close(async () => {
                console.log('✅ HTTP server closed');
                await closePool();
                console.log('✅ Database pool closed');
                process.exit(0);
            });

            // Force close after 30 seconds
            setTimeout(() => {
                console.error('⚠️  Forced shutdown after timeout');
                process.exit(1);
            }, 30000);
        };

        process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
        process.on('SIGINT', () => gracefulShutdown('SIGINT'));

    } catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
};

// Start the server
startServer();
