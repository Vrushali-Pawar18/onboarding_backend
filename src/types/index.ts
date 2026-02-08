/**
 * Core type definitions for the Onboarding Manager application
 * These types form the foundation of the schema-driven architecture
 */

// ============================================================
// Field Configuration Types
// ============================================================

/**
 * Supported field types for dynamic form generation
 */
export type FieldType =
    | 'text'
    | 'email'
    | 'phone'
    | 'date'
    | 'select'
    | 'boolean'
    | 'number'
    | 'textarea';

/**
 * Validation rule configuration for fields
 */
export interface ValidationRule {
    type: 'required' | 'email' | 'phone' | 'minLength' | 'maxLength' | 'pattern' | 'min' | 'max';
    value?: string | number | boolean;
    message: string;
}

/**
 * Option configuration for select/dropdown fields
 */
export interface FieldOption {
    value: string;
    label: string;
    disabled?: boolean;
}

/**
 * Schema definition for a single field
 * This is the core of the extensibility feature
 */
export interface FieldSchema {
    name: string;
    label: string;
    type: FieldType;
    placeholder?: string;
    defaultValue?: string | number | boolean;
    required: boolean;
    validations: ValidationRule[];
    options?: FieldOption[];
    order: number;
    group?: string;
    visible?: boolean;
    disabled?: boolean;
    helpText?: string;
    columnName?: string; // Database column mapping
}

/**
 * Complete form schema configuration
 */
export interface FormSchema {
    id: string;
    name: string;
    description: string;
    version: string;
    fields: FieldSchema[];
    groups?: FieldGroup[];
}

/**
 * Field grouping for better UI organization
 */
export interface FieldGroup {
    id: string;
    name: string;
    description?: string;
    order: number;
}

// ============================================================
// Employee Types
// ============================================================

/**
 * Base employee data structure
 * Dynamic fields are stored in the `additionalFields` property
 */
export interface Employee {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    joiningDate?: string;
    role?: string;
    managerName?: string;
    laptopRequired?: boolean;
    additionalFields?: Record<string, unknown>;
    createdAt: string;
    updatedAt: string;
}

/**
 * Input type for creating a new employee
 */
export interface CreateEmployeeInput {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    joiningDate?: string;
    role?: string;
    managerName?: string;
    laptopRequired?: boolean;
    additionalFields?: Record<string, unknown>;
}

/**
 * Input type for updating an existing employee
 */
export interface UpdateEmployeeInput extends Partial<CreateEmployeeInput> {
    id: string;
}

// ============================================================
// API Response Types
// ============================================================

/**
 * Standard API response wrapper
 */
export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: ApiError;
    meta?: ResponseMeta;
}

/**
 * API error structure
 */
export interface ApiError {
    code: string;
    message: string;
    details?: ValidationError[];
}

/**
 * Validation error detail
 */
export interface ValidationError {
    field: string;
    message: string;
    value?: unknown;
}

/**
 * Pagination metadata
 */
export interface ResponseMeta {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

/**
 * Paginated list response
 */
export interface PaginatedResponse<T> {
    items: T[];
    meta: ResponseMeta;
}

// ============================================================
// Query Types
// ============================================================

/**
 * Query parameters for listing employees
 */
export interface EmployeeQueryParams {
    page?: number;
    limit?: number;
    search?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
}
