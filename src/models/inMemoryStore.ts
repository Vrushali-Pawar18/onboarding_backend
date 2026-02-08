/**
 * In-Memory Store (Fallback when database is not available)
 * This allows the app to work without a database connection
 */

import { Employee, CreateEmployeeInput, UpdateEmployeeInput, EmployeeQueryParams } from '../types';
import { v4 as uuidv4 } from 'uuid';

// In-memory storage
let employees: Employee[] = [
    {
        id: uuidv4(),
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        phone: '9876543210',
        joiningDate: '2026-03-01',
        role: 'developer',
        managerName: 'Jane Smith',
        laptopRequired: true,
        additionalFields: {},
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    },
    {
        id: uuidv4(),
        firstName: 'Jane',
        lastName: 'Smith',
        email: 'jane.smith@example.com',
        phone: '8765432109',
        joiningDate: '2026-02-15',
        role: 'manager',
        managerName: 'CEO',
        laptopRequired: true,
        additionalFields: {},
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    },
];

export const inMemoryStore = {
    async create(data: CreateEmployeeInput): Promise<Employee> {
        const employee: Employee = {
            id: uuidv4(),
            ...data,
            additionalFields: data.additionalFields || {},
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };
        employees.push(employee);
        return employee;
    },

    async findById(id: string): Promise<Employee | null> {
        return employees.find(e => e.id === id) || null;
    },

    async findByEmail(email: string): Promise<Employee | null> {
        return employees.find(e => e.email.toLowerCase() === email.toLowerCase()) || null;
    },

    async findAll(params: EmployeeQueryParams): Promise<{ items: Employee[]; total: number }> {
        let filtered = [...employees];

        // Search filter
        if (params.search) {
            const searchLower = params.search.toLowerCase();
            filtered = filtered.filter(e =>
                e.firstName.toLowerCase().includes(searchLower) ||
                e.lastName.toLowerCase().includes(searchLower) ||
                e.email.toLowerCase().includes(searchLower)
            );
        }

        // Sort
        const sortBy = params.sortBy || 'createdAt';
        const sortOrder = params.sortOrder || 'desc';
        filtered.sort((a, b) => {
            const aVal = (a as any)[sortBy] || '';
            const bVal = (b as any)[sortBy] || '';
            if (sortOrder === 'asc') {
                return aVal > bVal ? 1 : -1;
            }
            return aVal < bVal ? 1 : -1;
        });

        // Pagination
        const page = params.page || 1;
        const limit = params.limit || 10;
        const start = (page - 1) * limit;
        const paginated = filtered.slice(start, start + limit);

        return {
            items: paginated,
            total: filtered.length,
        };
    },

    async update(id: string, data: Partial<UpdateEmployeeInput>): Promise<Employee | null> {
        const index = employees.findIndex(e => e.id === id);
        if (index === -1) return null;

        employees[index] = {
            ...employees[index],
            ...data,
            updatedAt: new Date().toISOString(),
        };
        return employees[index];
    },

    async delete(id: string): Promise<boolean> {
        const index = employees.findIndex(e => e.id === id);
        if (index === -1) return false;
        employees.splice(index, 1);
        return true;
    },

    async emailExists(email: string, excludeId?: string): Promise<boolean> {
        return employees.some(e =>
            e.email.toLowerCase() === email.toLowerCase() &&
            (!excludeId || e.id !== excludeId)
        );
    },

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

        const totalEmployees = employees.length;

        const thisWeek = employees.filter(e =>
            new Date(e.createdAt) >= startOfWeek
        ).length;

        const thisMonth = employees.filter(e =>
            new Date(e.createdAt) >= startOfMonth
        ).length;

        const laptopsRequired = employees.filter(e => e.laptopRequired).length;

        return {
            totalEmployees,
            thisWeek,
            thisMonth,
            laptopsRequired,
        };
    },
};

export default inMemoryStore;
