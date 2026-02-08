/**
 * Environment Configuration
 * Centralizes all environment variables with validation
 */

import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from the backend root directory
// This works whether running from src or dist
const envPath = path.resolve(process.cwd(), '.env');
dotenv.config({ path: envPath });

/**
 * Environment variable schema
 */
interface EnvironmentConfig {
    NODE_ENV: 'development' | 'production' | 'test';
    PORT: number;
    DATABASE_URL: string;
    FRONTEND_URL: string;
    RATE_LIMIT_WINDOW_MS: number;
    RATE_LIMIT_MAX_REQUESTS: number;
}

/**
 * Validates and retrieves environment variable
 */
const getEnvVar = (key: string, defaultValue?: string): string => {
    const value = process.env[key] ?? defaultValue;
    if (value === undefined) {
        throw new Error(`Missing required environment variable: ${key}`);
    }
    return value;
};

/**
 * Parses integer environment variable
 */
const getEnvNumber = (key: string, defaultValue: number): number => {
    const value = process.env[key];
    if (value === undefined) return defaultValue;
    const parsed = parseInt(value, 10);
    if (isNaN(parsed)) {
        throw new Error(`Environment variable ${key} must be a number`);
    }
    return parsed;
};

/**
 * Validated environment configuration
 */
export const env: EnvironmentConfig = {
    NODE_ENV: (process.env.NODE_ENV as EnvironmentConfig['NODE_ENV']) || 'development',
    PORT: getEnvNumber('PORT', 5000),
    DATABASE_URL: getEnvVar('DATABASE_URL', 'postgresql://localhost:5432/onboarding'),
    FRONTEND_URL: getEnvVar('FRONTEND_URL', 'http://localhost:3000'),
    RATE_LIMIT_WINDOW_MS: getEnvNumber('RATE_LIMIT_WINDOW_MS', 900000),
    RATE_LIMIT_MAX_REQUESTS: getEnvNumber('RATE_LIMIT_MAX_REQUESTS', 100),
};

/**
 * Check if running in production
 */
export const isProduction = env.NODE_ENV === 'production';

/**
 * Check if running in development
 */
export const isDevelopment = env.NODE_ENV === 'development';

export default env;
