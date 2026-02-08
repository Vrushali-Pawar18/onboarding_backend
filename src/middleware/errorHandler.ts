/**
 * Global Error Handler Middleware
 * Catches all errors and returns standardized responses
 */

import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { ServiceError } from '../services/employeeService';
import { formatValidationErrors } from '../validators';
import {
    errorResponse,
    validationErrorResponse,
    notFoundResponse,
    conflictResponse,
    serverErrorResponse,
    HttpStatus
} from '../utils/responseBuilder';
import { isDevelopment } from '../config';

/**
 * Error handler middleware
 */
export const errorHandler = (
    error: Error,
    _req: Request,
    res: Response,
    _next: NextFunction
): Response => {
    // Always log errors for debugging (visible in Render logs)
    console.error('Error:', error.name, error.message);
    if (isDevelopment) {
        console.error('Stack:', error.stack);
    }

    // Handle Zod validation errors
    if (error instanceof ZodError) {
        const errors = formatValidationErrors(error);
        return validationErrorResponse(res, errors);
    }

    // Handle service errors
    if (error instanceof ServiceError) {
        switch (error.code) {
            case 'NOT_FOUND':
                return notFoundResponse(res);
            case 'EMAIL_EXISTS':
                return conflictResponse(res, error.message);
            default:
                return errorResponse(
                    res,
                    HttpStatus.BAD_REQUEST,
                    error.code,
                    error.message
                );
        }
    }

    // Handle syntax errors (invalid JSON)
    if (error instanceof SyntaxError && 'body' in error) {
        return errorResponse(
            res,
            HttpStatus.BAD_REQUEST,
            'INVALID_JSON',
            'Invalid JSON in request body'
        );
    }

    // Default to internal server error
    return serverErrorResponse(
        res,
        isDevelopment ? error.message : 'An unexpected error occurred'
    );
};

export default errorHandler;
