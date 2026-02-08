/**
 * Express Application Configuration
 * Sets up middleware and routes
 */

import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';

import { env, isDevelopment } from './config';
import routes from './routes';
import { errorHandler } from './middleware';

/**
 * Create Express application
 */
const createApp = (): Application => {
    const app = express();

    // Security middleware
    app.use(helmet());

    // CORS configuration
    app.use(cors({
        origin: env.FRONTEND_URL.split(','),
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
        allowedHeaders: ['Content-Type', 'Authorization'],
    }));

    // Request logging
    if (isDevelopment) {
        app.use(morgan('dev'));
    } else {
        app.use(morgan('combined'));
    }

    // Rate limiting
    const limiter = rateLimit({
        windowMs: env.RATE_LIMIT_WINDOW_MS,
        max: env.RATE_LIMIT_MAX_REQUESTS,
        message: {
            success: false,
            error: {
                code: 'RATE_LIMIT_EXCEEDED',
                message: 'Too many requests, please try again later'
            }
        },
    });
    app.use('/api', limiter);

    // Body parsing
    app.use(express.json({ limit: '10mb' }));
    app.use(express.urlencoded({ extended: true, limit: '10mb' }));

    // API routes
    app.use('/api', routes);

    // Root endpoint
    app.get('/', (_req: Request, res: Response) => {
        res.json({
            name: 'Onboarding Manager API',
            version: '1.0.0',
            description: 'Schema-driven employee onboarding system',
            documentation: '/api/health',
        });
    });

    // 404 handler
    app.use((_req: Request, res: Response) => {
        res.status(404).json({
            success: false,
            error: {
                code: 'NOT_FOUND',
                message: 'Endpoint not found',
            },
        });
    });

    // Global error handler
    app.use(errorHandler);

    return app;
};

export const app = createApp();

export default app;
