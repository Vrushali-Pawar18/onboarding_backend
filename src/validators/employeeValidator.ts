/**
 * Schema-based Validator
 * Generates validation rules based on field schema
 */

import { z, ZodType, ZodError } from 'zod';
import { FieldSchema, ValidationRule, CreateEmployeeInput, UpdateEmployeeInput } from '../types';
import { employeeFormSchema } from '../schemas';

/**
 * Build Zod schema from field configuration
 */
const buildFieldValidator = (field: FieldSchema): ZodType => {
    let schema: ZodType;

    // Base type determination
    switch (field.type) {
        case 'email':
            schema = z.string().email(getValidationMessage(field, 'email'));
            break;
        case 'phone':
            schema = z.string();
            break;
        case 'number':
            schema = z.number();
            break;
        case 'boolean':
            schema = z.boolean();
            break;
        case 'date':
            schema = z.string();
            break;
        case 'select':
            if (field.options && field.options.length > 0) {
                const optionValues = field.options.map((opt) => opt.value);
                schema = z.enum(optionValues as [string, ...string[]]);
            } else {
                schema = z.string();
            }
            break;
        default:
            schema = z.string();
    }

    // Apply validations
    for (const rule of field.validations) {
        schema = applyValidationRule(schema, rule, field.type);
    }

    // Make optional if not required
    if (!field.required) {
        schema = schema.optional().nullable();
    }

    return schema;
};

/**
 * Apply validation rule to schema
 */
const applyValidationRule = (schema: ZodType, rule: ValidationRule, fieldType: string): ZodType => {
    if (fieldType === 'number') {
        const numSchema = schema as z.ZodNumber;
        switch (rule.type) {
            case 'min':
                return numSchema.min(rule.value as number, rule.message);
            case 'max':
                return numSchema.max(rule.value as number, rule.message);
            default:
                return schema;
        }
    }

    const strSchema = schema as z.ZodString;
    switch (rule.type) {
        case 'minLength':
            return strSchema.min(rule.value as number, rule.message);
        case 'maxLength':
            return strSchema.max(rule.value as number, rule.message);
        case 'pattern':
            return strSchema.regex(new RegExp(rule.value as string), rule.message);
        default:
            return schema;
    }
};

/**
 * Get validation message for field
 */
const getValidationMessage = (field: FieldSchema, ruleType: string): string => {
    const rule = field.validations.find((v) => v.type === ruleType);
    return rule?.message || `Invalid ${field.label}`;
};

/**
 * Build complete employee validation schema from form configuration
 */
export const buildEmployeeValidator = (): z.ZodObject<Record<string, ZodType>> => {
    const schemaShape: Record<string, ZodType> = {};

    for (const field of employeeFormSchema.fields) {
        schemaShape[field.name] = buildFieldValidator(field);
    }

    return z.object(schemaShape);
};

/**
 * Pre-built employee create validator
 */
export const createEmployeeValidator = z.object({
    firstName: z.string().min(2, 'First name must be at least 2 characters').max(50),
    lastName: z.string().min(2, 'Last name must be at least 2 characters').max(50),
    email: z.string().email('Please enter a valid email address'),
    phone: z.string().regex(/^[+]?[0-9]{10,15}$/, 'Phone must be 10-15 digits'),
    joiningDate: z.string().optional().nullable(),
    role: z.string().optional().nullable(),
    managerName: z.string().max(100).optional().nullable(),
    laptopRequired: z.boolean().optional().default(true),
    additionalFields: z.record(z.unknown()).optional(),
});

/**
 * Pre-built employee update validator
 */
export const updateEmployeeValidator = createEmployeeValidator.partial();

/**
 * Validate create employee input
 */
export const validateCreateEmployee = (data: unknown) => {
    return createEmployeeValidator.parse(data);
};

/**
 * Validate update employee input
 */
export const validateUpdateEmployee = (data: unknown) => {
    return updateEmployeeValidator.parse(data);
};

/**
 * Format Zod errors for API response
 */
export const formatValidationErrors = (error: ZodError): Array<{ field: string; message: string }> => {
    return error.errors.map((err) => ({
        field: err.path.join('.'),
        message: err.message,
    }));
};

export default {
    buildEmployeeValidator,
    createEmployeeValidator,
    updateEmployeeValidator,
    validateCreateEmployee,
    validateUpdateEmployee,
    formatValidationErrors,
};
