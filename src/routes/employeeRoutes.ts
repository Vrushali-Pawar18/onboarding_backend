/**
 * Employee Routes
 * Defines API endpoints for employee operations
 */

import { Router } from 'express';
import {
    createEmployee,
    getAllEmployees,
    getEmployeeById,
    updateEmployee,
    deleteEmployee,
    checkEmailAvailability,
    getStats
} from '../controllers/employeeController';
import { validateBody } from '../middleware/validateRequest';
import { createEmployeeValidator, updateEmployeeValidator } from '../validators';

const router = Router();

/**
 * @route   GET /api/employees/stats
 * @desc    Get dashboard statistics
 * @access  Public
 */
router.get('/stats', getStats);

/**
 * @route   GET /api/employees/check-email
 * @desc    Check if email is available
 * @access  Public
 */
router.get('/check-email', checkEmailAvailability);

/**
 * @route   GET /api/employees
 * @desc    Get all employees with pagination
 * @access  Public
 */
router.get('/', getAllEmployees);

/**
 * @route   GET /api/employees/:id
 * @desc    Get single employee by ID
 * @access  Public
 */
router.get('/:id', getEmployeeById);

/**
 * @route   POST /api/employees
 * @desc    Create a new employee
 * @access  Public
 */
router.post('/', validateBody(createEmployeeValidator), createEmployee);

/**
 * @route   PUT /api/employees/:id
 * @desc    Update an employee
 * @access  Public
 */
router.put('/:id', validateBody(updateEmployeeValidator), updateEmployee);

/**
 * @route   DELETE /api/employees/:id
 * @desc    Delete an employee
 * @access  Public
 */
router.delete('/:id', deleteEmployee);

export default router;
