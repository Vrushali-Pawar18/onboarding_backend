/**
 * Employee Controller
 * Handles HTTP requests for employee operations
 */

import { Request, Response } from 'express';
import { employeeService } from '../services';
import {
    successResponse,
    createdResponse,
    noContentResponse
} from '../utils/responseBuilder';
import { asyncHandler } from '../utils/asyncHandler';
import { EmployeeQueryParams } from '../types';

/**
 * Create a new employee
 * POST /api/employees
 */
export const createEmployee = asyncHandler(async (req: Request, res: Response) => {
    const employee = await employeeService.createEmployee(req.body);
    return createdResponse(res, employee);
});

/**
 * Get all employees with pagination
 * GET /api/employees
 */
export const getAllEmployees = asyncHandler(async (req: Request, res: Response) => {
    const params: EmployeeQueryParams = {
        page: parseInt(req.query.page as string) || 1,
        limit: parseInt(req.query.limit as string) || 10,
        search: (req.query.search as string) || '',
        sortBy: (req.query.sortBy as string) || 'created_at',
        sortOrder: (req.query.sortOrder as 'asc' | 'desc') || 'desc',
    };

    const result = await employeeService.getAllEmployees(params);
    return successResponse(res, result.items, 200, result.meta);
});

/**
 * Get a single employee by ID
 * GET /api/employees/:id
 */
export const getEmployeeById = asyncHandler(async (req: Request, res: Response) => {
    const employee = await employeeService.getEmployeeById(req.params.id);
    return successResponse(res, employee);
});

/**
 * Update an employee
 * PUT /api/employees/:id
 */
export const updateEmployee = asyncHandler(async (req: Request, res: Response) => {
    const employee = await employeeService.updateEmployee(req.params.id, req.body);
    return successResponse(res, employee);
});

/**
 * Delete an employee
 * DELETE /api/employees/:id
 */
export const deleteEmployee = asyncHandler(async (req: Request, res: Response) => {
    await employeeService.deleteEmployee(req.params.id);
    return noContentResponse(res);
});

/**
 * Check email availability
 * GET /api/employees/check-email
 */
export const checkEmailAvailability = asyncHandler(async (req: Request, res: Response) => {
    const email = req.query.email as string;
    const excludeId = req.query.excludeId as string | undefined;

    const available = await employeeService.isEmailAvailable(email, excludeId);
    return successResponse(res, { available });
});

/**
 * Get dashboard statistics
 * GET /api/employees/stats
 */
export const getStats = asyncHandler(async (_req: Request, res: Response) => {
    const stats = await employeeService.getStats();
    return successResponse(res, stats);
});

export default {
    createEmployee,
    getAllEmployees,
    getEmployeeById,
    updateEmployee,
    deleteEmployee,
    checkEmailAvailability,
    getStats,
};
