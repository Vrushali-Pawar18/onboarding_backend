/**
 * Schema Routes
 * Defines API endpoints for form schema
 */

import { Router } from 'express';
import {
    getFormSchema,
    getFields,
    getFieldsByGroupId
} from '../controllers/schemaController';

const router = Router();

/**
 * @route   GET /api/schema
 * @desc    Get complete form schema
 * @access  Public
 */
router.get('/', getFormSchema);

/**
 * @route   GET /api/schema/fields
 * @desc    Get visible fields only
 * @access  Public
 */
router.get('/fields', getFields);

/**
 * @route   GET /api/schema/groups/:groupId
 * @desc    Get fields by group
 * @access  Public
 */
router.get('/groups/:groupId', getFieldsByGroupId);

export default router;
