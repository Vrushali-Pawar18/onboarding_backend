/**
 * Response Builder Utility
 * Standardizes API responses across all endpoints
 */

import { Response } from 'express';
import { ApiResponse, ApiError, ValidationError, ResponseMeta } from '../types';

/**
 * HTTP Status Codes
 */
export const HttpStatus = {
    OK: 200,
    CREATED: 201,
    NO_CONTENT: 204,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    CONFLICT: 409,
    UNPROCESSABLE_ENTITY: 422,
    INTERNAL_SERVER_ERROR: 500,
} as const;

/**
 * Success response builder
 */
export const successResponse = <T>(
    res: Response,
    data: T,
    statusCode: number = HttpStatus.OK,
    meta?: ResponseMeta
): Response => {
    const response: ApiResponse<T> = {
        success: true,
        data,
        meta,
    };
    return res.status(statusCode).json(response);
};

/**
 * Created response builder
 */
export const createdResponse = <T>(res: Response, data: T): Response => {
    return successResponse(res, data, HttpStatus.CREATED);
};

/**
 * No content response builder
 */
export const noContentResponse = (res: Response): Response => {
    return res.status(HttpStatus.NO_CONTENT).end();
};

/**
 * Error response builder
 */
export const errorResponse = (
    res: Response,
    statusCode: number,
    code: string,
    message: string,
    details?: ValidationError[]
): Response => {
    const error: ApiError = {
        code,
        message,
        details,
    };

    const response: ApiResponse<null> = {
        success: false,
        error,
    };

    return res.status(statusCode).json(response);
};

/**
 * Validation error response builder
 */
export const validationErrorResponse = (
    res: Response,
    errors: ValidationError[]
): Response => {
    return errorResponse(
        res,
        HttpStatus.UNPROCESSABLE_ENTITY,
        'VALIDATION_ERROR',
        'Validation failed',
        errors
    );
};

/**
 * Not found error response builder
 */
export const notFoundResponse = (
    res: Response,
    resource: string = 'Resource'
): Response => {
    return errorResponse(
        res,
        HttpStatus.NOT_FOUND,
        'NOT_FOUND',
        `${resource} not found`
    );
};

/**
 * Conflict error response builder
 */
export const conflictResponse = (
    res: Response,
    message: string
): Response => {
    return errorResponse(
        res,
        HttpStatus.CONFLICT,
        'CONFLICT',
        message
    );
};

/**
 * Internal server error response builder
 */
export const serverErrorResponse = (
    res: Response,
    message: string = 'An unexpected error occurred'
): Response => {
    return errorResponse(
        res,
        HttpStatus.INTERNAL_SERVER_ERROR,
        'INTERNAL_ERROR',
        message
    );
};

export default {
    HttpStatus,
    successResponse,
    createdResponse,
    noContentResponse,
    errorResponse,
    validationErrorResponse,
    notFoundResponse,
    conflictResponse,
    serverErrorResponse,
};
