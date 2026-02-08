/**
 * Request Validation Middleware
 * Validates request body using schema validators
 */

import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';
import { validationErrorResponse } from '../utils/responseBuilder';
import { formatValidationErrors } from '../validators';

/**
 * Creates validation middleware for request body
 */
export const validateBody = (schema: ZodSchema) => {
    return (req: Request, res: Response, next: NextFunction): void | Response => {
        try {
            req.body = schema.parse(req.body);
            next();
        } catch (error) {
            if (error instanceof ZodError) {
                const errors = formatValidationErrors(error);
                return validationErrorResponse(res, errors);
            }
            next(error);
        }
    };
};

/**
 * Creates validation middleware for query parameters
 */
export const validateQuery = (schema: ZodSchema) => {
    return (req: Request, res: Response, next: NextFunction): void | Response => {
        try {
            req.query = schema.parse(req.query);
            next();
        } catch (error) {
            if (error instanceof ZodError) {
                const errors = formatValidationErrors(error);
                return validationErrorResponse(res, errors);
            }
            next(error);
        }
    };
};

/**
 * Creates validation middleware for route parameters
 */
export const validateParams = (schema: ZodSchema) => {
    return (req: Request, res: Response, next: NextFunction): void | Response => {
        try {
            req.params = schema.parse(req.params);
            next();
        } catch (error) {
            if (error instanceof ZodError) {
                const errors = formatValidationErrors(error);
                return validationErrorResponse(res, errors);
            }
            next(error);
        }
    };
};

export default { validateBody, validateQuery, validateParams };
