/**
 * Schema Controller
 * Provides form schema to the frontend
 */

import { Request, Response } from 'express';
import { employeeFormSchema, getVisibleFields, getFieldsByGroup } from '../schemas';
import { successResponse } from '../utils/responseBuilder';
import { asyncHandler } from '../utils/asyncHandler';

/**
 * Get complete form schema
 * GET /api/schema
 */
export const getFormSchema = asyncHandler(async (_req: Request, res: Response) => {
    return successResponse(res, employeeFormSchema);
});

/**
 * Get visible fields only
 * GET /api/schema/fields
 */
export const getFields = asyncHandler(async (_req: Request, res: Response) => {
    const fields = getVisibleFields();
    return successResponse(res, fields);
});

/**
 * Get fields by group
 * GET /api/schema/groups/:groupId
 */
export const getFieldsByGroupId = asyncHandler(async (req: Request, res: Response) => {
    const { groupId } = req.params;
    const fields = getFieldsByGroup(groupId);
    return successResponse(res, fields);
});

export default {
    getFormSchema,
    getFields,
    getFieldsByGroupId,
};
