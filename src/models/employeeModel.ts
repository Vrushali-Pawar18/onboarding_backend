/**
 * Employee Model
 * Handles all database operations for employees
 */

import { Pool, QueryResult } from 'pg';
import { v4 as uuidv4 } from 'uuid';
import { pool } from '../config/database';
import {
    Employee,
    CreateEmployeeInput,
    UpdateEmployeeInput,
    EmployeeQueryParams,
    PaginatedResponse
} from '../types';

/**
 * Employee Model Class
 * Implements Repository pattern for clean data access
 */
export class EmployeeModel {
    private db: Pool;

    constructor() {
        this.db = pool;
    }

    /**
     * Create a new employee
     */
    async create(input: CreateEmployeeInput): Promise<Employee> {
        const id = uuidv4();
        const now = new Date().toISOString();

        const query = `
      INSERT INTO employees (
        id, first_name, last_name, email, phone,
        joining_date, role, manager_name, laptop_required,
        additional_fields, created_at, updated_at
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING *
    `;

        const values = [
            id,
            input.firstName,
            input.lastName,
            input.email,
            input.phone,
            input.joiningDate || null,
            input.role || null,
            input.managerName || null,
            input.laptopRequired ?? true,
            JSON.stringify(input.additionalFields || {}),
            now,
            now,
        ];

        const result: QueryResult = await this.db.query(query, values);
        return this.mapRowToEmployee(result.rows[0]);
    }

    /**
     * Find employee by ID
     */
    async findById(id: string): Promise<Employee | null> {
        const query = `SELECT * FROM employees WHERE id = $1`;
        const result: QueryResult = await this.db.query(query, [id]);

        if (result.rows.length === 0) {
            return null;
        }

        return this.mapRowToEmployee(result.rows[0]);
    }

    /**
     * Find employee by email
     */
    async findByEmail(email: string): Promise<Employee | null> {
        const query = `SELECT * FROM employees WHERE email = $1`;
        const result: QueryResult = await this.db.query(query, [email]);

        if (result.rows.length === 0) {
            return null;
        }

        return this.mapRowToEmployee(result.rows[0]);
    }

    /**
     * Get all employees with pagination
     */
    async findAll(params: EmployeeQueryParams = {}): Promise<PaginatedResponse<Employee>> {
        const {
            page = 1,
            limit = 10,
            search = '',
            sortBy = 'created_at',
            sortOrder = 'desc'
        } = params;

        const offset = (page - 1) * limit;
        const validSortColumns = ['first_name', 'last_name', 'email', 'created_at', 'joining_date'];
        const safeSort = validSortColumns.includes(sortBy) ? sortBy : 'created_at';
        const safeSortOrder = sortOrder === 'asc' ? 'ASC' : 'DESC';

        let whereClause = '';
        const queryParams: (string | number)[] = [];

        if (search) {
            whereClause = `
        WHERE first_name ILIKE $1 
        OR last_name ILIKE $1 
        OR email ILIKE $1 
        OR phone ILIKE $1
      `;
            queryParams.push(`%${search}%`);
        }

        // Get total count
        const countQuery = `SELECT COUNT(*) FROM employees ${whereClause}`;
        const countResult = await this.db.query(countQuery, queryParams);
        const total = parseInt(countResult.rows[0].count, 10);

        // Get employees
        const dataQuery = `
      SELECT * FROM employees 
      ${whereClause}
      ORDER BY ${safeSort} ${safeSortOrder}
      LIMIT $${queryParams.length + 1} OFFSET $${queryParams.length + 2}
    `;

        const result = await this.db.query(dataQuery, [...queryParams, limit, offset]);
        const employees = result.rows.map((row) => this.mapRowToEmployee(row));

        return {
            items: employees,
            meta: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    /**
     * Update an employee
     */
    async update(id: string, input: Partial<UpdateEmployeeInput>): Promise<Employee | null> {
        const existing = await this.findById(id);
        if (!existing) {
            return null;
        }

        const updates: string[] = [];
        const values: (string | boolean | null)[] = [];
        let paramCount = 1;

        const fieldMap: Record<string, string> = {
            firstName: 'first_name',
            lastName: 'last_name',
            email: 'email',
            phone: 'phone',
            joiningDate: 'joining_date',
            role: 'role',
            managerName: 'manager_name',
            laptopRequired: 'laptop_required',
            additionalFields: 'additional_fields',
        };

        for (const [key, column] of Object.entries(fieldMap)) {
            if (key in input && input[key as keyof UpdateEmployeeInput] !== undefined) {
                updates.push(`${column} = $${paramCount}`);
                let value = input[key as keyof UpdateEmployeeInput];
                if (key === 'additionalFields') {
                    value = JSON.stringify(value);
                }
                values.push(value as string | boolean | null);
                paramCount++;
            }
        }

        if (updates.length === 0) {
            return existing;
        }

        updates.push(`updated_at = $${paramCount}`);
        values.push(new Date().toISOString());
        paramCount++;

        values.push(id);

        const query = `
      UPDATE employees 
      SET ${updates.join(', ')}
      WHERE id = $${paramCount}
      RETURNING *
    `;

        const result = await this.db.query(query, values);
        return this.mapRowToEmployee(result.rows[0]);
    }

    /**
     * Delete an employee
     */
    async delete(id: string): Promise<boolean> {
        const query = `DELETE FROM employees WHERE id = $1 RETURNING id`;
        const result = await this.db.query(query, [id]);
        return result.rows.length > 0;
    }

    /**
     * Check if email exists (for validation)
     */
    async emailExists(email: string, excludeId?: string): Promise<boolean> {
        let query = `SELECT id FROM employees WHERE email = $1`;
        const params: string[] = [email];

        if (excludeId) {
            query += ` AND id != $2`;
            params.push(excludeId);
        }

        const result = await this.db.query(query, params);
        return result.rows.length > 0;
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
        const now = new Date();
        const startOfWeek = new Date(now);
        startOfWeek.setDate(now.getDate() - now.getDay());
        startOfWeek.setHours(0, 0, 0, 0);

        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

        // Total employees
        const totalResult = await this.db.query(`SELECT COUNT(*) FROM employees`);
        const totalEmployees = parseInt(totalResult.rows[0].count, 10);

        // Employees added this week
        const weekResult = await this.db.query(
            `SELECT COUNT(*) FROM employees WHERE created_at >= $1`,
            [startOfWeek.toISOString()]
        );
        const thisWeek = parseInt(weekResult.rows[0].count, 10);

        // Employees added this month
        const monthResult = await this.db.query(
            `SELECT COUNT(*) FROM employees WHERE created_at >= $1`,
            [startOfMonth.toISOString()]
        );
        const thisMonth = parseInt(monthResult.rows[0].count, 10);

        // Employees needing laptops
        const laptopResult = await this.db.query(
            `SELECT COUNT(*) FROM employees WHERE laptop_required = true`
        );
        const laptopsRequired = parseInt(laptopResult.rows[0].count, 10);

        return {
            totalEmployees,
            thisWeek,
            thisMonth,
            laptopsRequired,
        };
    }

    /**
     * Map database row to Employee type
     */
    private mapRowToEmployee(row: Record<string, unknown>): Employee {
        return {
            id: row.id as string,
            firstName: row.first_name as string,
            lastName: row.last_name as string,
            email: row.email as string,
            phone: row.phone as string,
            joiningDate: row.joining_date as string | undefined,
            role: row.role as string | undefined,
            managerName: row.manager_name as string | undefined,
            laptopRequired: row.laptop_required as boolean | undefined,
            additionalFields: typeof row.additional_fields === 'string'
                ? JSON.parse(row.additional_fields)
                : row.additional_fields as Record<string, unknown>,
            createdAt: row.created_at as string,
            updatedAt: row.updated_at as string,
        };
    }
}

// Export singleton instance
export const employeeModel = new EmployeeModel();

export default employeeModel;
