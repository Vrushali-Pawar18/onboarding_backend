/**
 * Database Seed Script
 * Populates database with sample data
 */

import { v4 as uuidv4 } from 'uuid';
import { pool } from '../config/database';
import { env } from '../config/environment';

/**
 * Sample employee data
 */
const sampleEmployees = [
    {
        id: uuidv4(),
        firstName: 'Rahul',
        lastName: 'Sharma',
        email: 'rahul.sharma@company.com',
        phone: '9876543210',
        joiningDate: '2024-02-15',
        role: 'engineer',
        managerName: 'Priya Patel',
        laptopRequired: true,
    },
    {
        id: uuidv4(),
        firstName: 'Priya',
        lastName: 'Patel',
        email: 'priya.patel@company.com',
        phone: '9876543211',
        joiningDate: '2024-01-10',
        role: 'manager',
        managerName: 'Amit Kumar',
        laptopRequired: true,
    },
    {
        id: uuidv4(),
        firstName: 'Amit',
        lastName: 'Kumar',
        email: 'amit.kumar@company.com',
        phone: '9876543212',
        joiningDate: '2023-12-01',
        role: 'manager',
        managerName: null,
        laptopRequired: true,
    },
    {
        id: uuidv4(),
        firstName: 'Sneha',
        lastName: 'Gupta',
        email: 'sneha.gupta@company.com',
        phone: '9876543213',
        joiningDate: '2024-03-01',
        role: 'designer',
        managerName: 'Priya Patel',
        laptopRequired: true,
    },
    {
        id: uuidv4(),
        firstName: 'Vikram',
        lastName: 'Singh',
        email: 'vikram.singh@company.com',
        phone: '9876543214',
        joiningDate: '2024-02-20',
        role: 'analyst',
        managerName: 'Amit Kumar',
        laptopRequired: false,
    },
];

/**
 * Seed employees table
 */
const seedEmployees = async (): Promise<void> => {
    const query = `
    INSERT INTO employees (
      id, first_name, last_name, email, phone,
      joining_date, role, manager_name, laptop_required,
      additional_fields, created_at, updated_at
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW(), NOW())
    ON CONFLICT (email) DO NOTHING
  `;

    for (const emp of sampleEmployees) {
        await pool.query(query, [
            emp.id,
            emp.firstName,
            emp.lastName,
            emp.email,
            emp.phone,
            emp.joiningDate,
            emp.role,
            emp.managerName,
            emp.laptopRequired,
            '{}',
        ]);
        console.log(`✅ Added: ${emp.firstName} ${emp.lastName}`);
    }
};

/**
 * Run seeding
 */
const runSeed = async (): Promise<void> => {
    console.log(`\n🌱 Seeding database in ${env.NODE_ENV} environment...\n`);

    try {
        await seedEmployees();
        console.log('\n✨ Seeding completed successfully!\n');
    } catch (error) {
        console.error('❌ Seeding failed:', error);
        throw error;
    } finally {
        await pool.end();
    }
};

// Run seeding
runSeed()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
