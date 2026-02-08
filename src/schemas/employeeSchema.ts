/**
 * Employee Form Schema Configuration
 * 
 * THIS IS THE EXTENSIBILITY POINT
 * 
 * To add new fields to the employee form:
 * 1. Add the field definition to the `fields` array below
 * 2. Run the database migration if adding a dedicated column
 * 3. The UI and API will automatically support the new field
 * 
 * For fields stored in `additionalFields` JSON column:
 * - No database migration needed
 * - Just add the field schema here
 * 
 * For fields with dedicated columns:
 * - Add database migration in scripts/migrate.ts
 * - Set `columnName` property in the field schema
 */

import { FormSchema, FieldSchema } from '../types';

/**
 * Employee form field definitions
 * Order determines display sequence
 */
const employeeFields: FieldSchema[] = [
    // ============================================================
    // Core Required Fields
    // ============================================================
    {
        name: 'firstName',
        label: 'First Name',
        type: 'text',
        placeholder: 'Enter first name',
        required: true,
        order: 1,
        group: 'personal',
        columnName: 'first_name',
        validations: [
            { type: 'required', message: 'First name is required' },
            { type: 'minLength', value: 2, message: 'First name must be at least 2 characters' },
            { type: 'maxLength', value: 50, message: 'First name cannot exceed 50 characters' },
        ],
    },
    {
        name: 'lastName',
        label: 'Last Name',
        type: 'text',
        placeholder: 'Enter last name',
        required: true,
        order: 2,
        group: 'personal',
        columnName: 'last_name',
        validations: [
            { type: 'required', message: 'Last name is required' },
            { type: 'minLength', value: 2, message: 'Last name must be at least 2 characters' },
            { type: 'maxLength', value: 50, message: 'Last name cannot exceed 50 characters' },
        ],
    },
    // ============================================================
    // NEW FIELD: Date of Birth (Added via schema - no code changes!)
    // ============================================================
    {
        name: 'dateOfBirth',
        label: 'Date of Birth',
        type: 'date',
        placeholder: 'Select date of birth',
        required: false,
        order: 3,
        group: 'personal',
        // No columnName - stored in additionalFields JSON
        validations: [],
        helpText: 'Employee date of birth',
    },
    {
        name: 'email',
        label: 'Email Address',
        type: 'email',
        placeholder: 'Enter email address',
        required: true,
        order: 4,
        group: 'contact',
        columnName: 'email',
        validations: [
            { type: 'required', message: 'Email is required' },
            { type: 'email', message: 'Please enter a valid email address' },
        ],
    },
    {
        name: 'phone',
        label: 'Phone Number',
        type: 'phone',
        placeholder: 'Enter phone number',
        required: true,
        order: 5,
        group: 'contact',
        columnName: 'phone',
        validations: [
            { type: 'required', message: 'Phone number is required' },
            { type: 'phone', message: 'Please enter a valid phone number' },
            { type: 'pattern', value: '^[+]?[0-9]{10,15}$', message: 'Phone must be 10-15 digits' },
        ],
    },
    // ============================================================
    // NEW FIELD: Address (Added via schema - no code changes!)
    // ============================================================
    {
        name: 'address',
        label: 'Address',
        type: 'textarea',
        placeholder: 'Enter full address',
        required: false,
        order: 6,
        group: 'contact',
        // No columnName - stored in additionalFields JSON
        validations: [
            { type: 'maxLength', value: 500, message: 'Address cannot exceed 500 characters' },
        ],
        helpText: 'Current residential address',
    },

    // ============================================================
    // Extended Fields (Extensibility Demonstration)
    // ============================================================
    {
        name: 'joiningDate',
        label: 'Joining Date',
        type: 'date',
        placeholder: 'Select joining date',
        required: false,
        order: 7,
        group: 'employment',
        columnName: 'joining_date',
        validations: [],
        helpText: 'Expected date of joining',
    },
    {
        name: 'role',
        label: 'Role',
        type: 'select',
        placeholder: 'Select role',
        required: false,
        order: 8,
        group: 'employment',
        columnName: 'role',
        options: [
            { value: 'engineer', label: 'Software Engineer' },
            { value: 'designer', label: 'UI/UX Designer' },
            { value: 'manager', label: 'Project Manager' },
            { value: 'analyst', label: 'Business Analyst' },
            { value: 'hr', label: 'HR Executive' },
            { value: 'marketing', label: 'Marketing Specialist' },
            { value: 'sales', label: 'Sales Representative' },
            { value: 'other', label: 'Other' },
        ],
        validations: [],
    },
    {
        name: 'managerName',
        label: 'Manager Name',
        type: 'text',
        placeholder: 'Enter reporting manager name',
        required: false,
        order: 9,
        group: 'employment',
        columnName: 'manager_name',
        validations: [
            { type: 'maxLength', value: 100, message: 'Manager name cannot exceed 100 characters' },
        ],
    },
    {
        name: 'laptopRequired',
        label: 'Laptop Required',
        type: 'boolean',
        defaultValue: true,
        required: false,
        order: 10,
        group: 'equipment',
        columnName: 'laptop_required',
        validations: [],
        helpText: 'Does the employee need a laptop?',
    },
];

/**
 * Field groups for UI organization
 */
const fieldGroups = [
    { id: 'personal', name: 'Personal Information', description: 'Basic personal details', order: 1 },
    { id: 'contact', name: 'Contact Details', description: 'Contact information', order: 2 },
    { id: 'employment', name: 'Employment Details', description: 'Job-related information', order: 3 },
    { id: 'equipment', name: 'Equipment & Assets', description: 'Required equipment', order: 4 },
];

/**
 * Complete employee form schema
 */
export const employeeFormSchema: FormSchema = {
    id: 'employee-onboarding-form',
    name: 'Employee Onboarding Form',
    description: 'Form for onboarding new employees to the organization',
    version: '1.0.0',
    fields: employeeFields,
    groups: fieldGroups,
};

/**
 * Get visible fields only
 */
export const getVisibleFields = (): FieldSchema[] => {
    return employeeFields.filter((field) => field.visible !== false);
};

/**
 * Get fields by group
 */
export const getFieldsByGroup = (groupId: string): FieldSchema[] => {
    return employeeFields
        .filter((field) => field.group === groupId)
        .sort((a, b) => a.order - b.order);
};

/**
 * Get required fields
 */
export const getRequiredFields = (): FieldSchema[] => {
    return employeeFields.filter((field) => field.required);
};

/**
 * Get field by name
 */
export const getFieldByName = (name: string): FieldSchema | undefined => {
    return employeeFields.find((field) => field.name === name);
};

export default employeeFormSchema;
