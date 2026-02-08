/**
 * Employee Service
 * Business logic layer for employee operations
 * Uses in-memory store as fallback when database is unavailable
 */

import { employeeModel } from '../models';
import inMemoryStore from '../models/inMemoryStore';
import {
    Employee,
    CreateEmployeeInput,
    UpdateEmployeeInput,
    EmployeeQueryParams,
    PaginatedResponse
} from '../types';

// Flag to track if we're using fallback
let useInMemory = false;

/**
 * Helper to get the active store (database or in-memory)
 */
const getStore = () => {
    if (useInMemory) {
        return inMemoryStore;
    }
    return employeeModel;
};

/**
 * Wrapper to try database first, fallback to in-memory
 */
const tryWithFallback = async <T>(
    dbOperation: () => Promise<T>,
    memoryOperation: () => Promise<T>
): Promise<T> => {
    if (useInMemory) {
        return memoryOperation();
    }

    try {
        return await dbOperation();
    } catch (error: any) {
        // Check if it's a database connection error
        if (error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED' ||
            error.message?.includes('Connection') || error.message?.includes('timeout')) {
            console.warn('⚠️ Database unavailable, switching to in-memory store');
            useInMemory = true;
            return memoryOperation();
        }
        throw error;
    }
};

/**
 * Employee Service Class
 * Implements business logic and orchestrates model operations
 */
export class EmployeeService {
    /**
     * Create a new employee
     */
    async createEmployee(input: CreateEmployeeInput): Promise<Employee> {
        return tryWithFallback(
            async () => {
                // Check for duplicate email
                const existingEmployee = await employeeModel.findByEmail(input.email);
                if (existingEmployee) {
                    throw new ServiceError('EMAIL_EXISTS', 'An employee with this email already exists');
                }
                return employeeModel.create(input);
            },
            async () => {
                // In-memory version
                const existingEmployee = await inMemoryStore.findByEmail(input.email);
                if (existingEmployee) {
                    throw new ServiceError('EMAIL_EXISTS', 'An employee with this email already exists');
                }
                return inMemoryStore.create(input);
            }
        );
    }

    /**
     * Get employee by ID
     */
    async getEmployeeById(id: string): Promise<Employee> {
        return tryWithFallback(
            async () => {
                const employee = await employeeModel.findById(id);
                if (!employee) {
                    throw new ServiceError('NOT_FOUND', 'Employee not found');
                }
                return employee;
            },
            async () => {
                const employee = await inMemoryStore.findById(id);
                if (!employee) {
                    throw new ServiceError('NOT_FOUND', 'Employee not found');
                }
                return employee;
            }
        );
    }

    /**
     * Get all employees with pagination
     */
    async getAllEmployees(params: EmployeeQueryParams): Promise<PaginatedResponse<Employee>> {
        return tryWithFallback(
            async () => employeeModel.findAll(params),
            async () => {
                const result = await inMemoryStore.findAll(params);
                const page = params.page || 1;
                const limit = params.limit || 10;
                return {
                    items: result.items,
                    meta: {
                        page,
                        limit,
                        total: result.total,
                        totalPages: Math.ceil(result.total / limit),
                    },
                };
            }
        );
    }

    /**
     * Update an employee
     */
    async updateEmployee(id: string, input: Partial<UpdateEmployeeInput>): Promise<Employee> {
        return tryWithFallback(
            async () => {
                const existing = await employeeModel.findById(id);
                if (!existing) {
                    throw new ServiceError('NOT_FOUND', 'Employee not found');
                }

                if (input.email && input.email !== existing.email) {
                    const emailExists = await employeeModel.emailExists(input.email, id);
                    if (emailExists) {
                        throw new ServiceError('EMAIL_EXISTS', 'An employee with this email already exists');
                    }
                }

                const updated = await employeeModel.update(id, input);
                if (!updated) {
                    throw new ServiceError('UPDATE_FAILED', 'Failed to update employee');
                }
                return updated;
            },
            async () => {
                const existing = await inMemoryStore.findById(id);
                if (!existing) {
                    throw new ServiceError('NOT_FOUND', 'Employee not found');
                }

                if (input.email && input.email !== existing.email) {
                    const emailExists = await inMemoryStore.emailExists(input.email, id);
                    if (emailExists) {
                        throw new ServiceError('EMAIL_EXISTS', 'An employee with this email already exists');
                    }
                }

                const updated = await inMemoryStore.update(id, input);
                if (!updated) {
                    throw new ServiceError('UPDATE_FAILED', 'Failed to update employee');
                }
                return updated;
            }
        );
    }

    /**
     * Delete an employee
     */
    async deleteEmployee(id: string): Promise<void> {
        return tryWithFallback(
            async () => {
                const existing = await employeeModel.findById(id);
                if (!existing) {
                    throw new ServiceError('NOT_FOUND', 'Employee not found');
                }

                const deleted = await employeeModel.delete(id);
                if (!deleted) {
                    throw new ServiceError('DELETE_FAILED', 'Failed to delete employee');
                }
            },
            async () => {
                const existing = await inMemoryStore.findById(id);
                if (!existing) {
                    throw new ServiceError('NOT_FOUND', 'Employee not found');
                }

                const deleted = await inMemoryStore.delete(id);
                if (!deleted) {
                    throw new ServiceError('DELETE_FAILED', 'Failed to delete employee');
                }
            }
        );
    }

    /**
     * Check if email is available
     */
    async isEmailAvailable(email: string, excludeId?: string): Promise<boolean> {
        return tryWithFallback(
            async () => !(await employeeModel.emailExists(email, excludeId)),
            async () => !(await inMemoryStore.emailExists(email, excludeId))
        );
    }

    /**
     * Get dashboard statistics
     */
    async getStats(): Promise<{
        totalEmployees: number;
        thisWeek: number;
        thisMonth: number;
        laptopsRequired: number;
    }> {
        return tryWithFallback(
            async () => employeeModel.getStats(),
            async () => inMemoryStore.getStats()
        );
    }
}

/**
 * Service Error Class
 * Custom error for service layer errors
 */
export class ServiceError extends Error {
    code: string;

    constructor(code: string, message: string) {
        super(message);
        this.code = code;
        this.name = 'ServiceError';
    }
}

// Export singleton instance
export const employeeService = new EmployeeService();

export default employeeService;
