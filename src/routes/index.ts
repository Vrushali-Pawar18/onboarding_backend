/**
 * Routes Barrel Export
 * Aggregates all route modules
 */

import { Router } from 'express';
import employeeRoutes from './employeeRoutes';
import schemaRoutes from './schemaRoutes';

const router = Router();

// Health check endpoint
router.get('/health', (_req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
    });
});

// Mount route modules
router.use('/employees', employeeRoutes);
router.use('/schema', schemaRoutes);

export default router;
