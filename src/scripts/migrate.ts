/**
 * Database Migration Script
 * Creates and updates database tables
 */

import { pool } from '../config/database';
import { env } from '../config/environment';

/**
 * Create employees table
 */
const createEmployeesTable = async (): Promise<void> => {
  const query = `
    CREATE TABLE IF NOT EXISTS employees (
      id UUID PRIMARY KEY,
      first_name VARCHAR(50) NOT NULL,
      last_name VARCHAR(50) NOT NULL,
      email VARCHAR(255) NOT NULL UNIQUE,
      phone VARCHAR(20) NOT NULL,
      joining_date DATE,
      role VARCHAR(50),
      manager_name VARCHAR(100),
      laptop_required BOOLEAN DEFAULT true,
      additional_fields JSONB DEFAULT '{}',
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );

    -- Create indexes for common queries
    CREATE INDEX IF NOT EXISTS idx_employees_email ON employees(email);
    CREATE INDEX IF NOT EXISTS idx_employees_created_at ON employees(created_at);
    CREATE INDEX IF NOT EXISTS idx_employees_name ON employees(first_name, last_name);
    
    -- Create index for full-text search
    CREATE INDEX IF NOT EXISTS idx_employees_search ON employees 
      USING gin(to_tsvector('english', first_name || ' ' || last_name || ' ' || email));
  `;

  await pool.query(query);
  console.log('✅ Employees table created/verified');
};

/**
 * Create updated_at trigger
 */
const createUpdatedAtTrigger = async (): Promise<void> => {
  const query = `
    CREATE OR REPLACE FUNCTION update_updated_at_column()
    RETURNS TRIGGER AS $$
    BEGIN
      NEW.updated_at = NOW();
      RETURN NEW;
    END;
    $$ language 'plpgsql';

    DROP TRIGGER IF EXISTS update_employees_updated_at ON employees;
    
    CREATE TRIGGER update_employees_updated_at
      BEFORE UPDATE ON employees
      FOR EACH ROW
      EXECUTE FUNCTION update_updated_at_column();
  `;

  await pool.query(query);
  console.log('✅ Updated_at trigger created');
};

/**
 * Run all migrations
 */
const runMigrations = async (): Promise<void> => {
  console.log(`\n🔄 Running migrations in ${env.NODE_ENV} environment...\n`);

  try {
    await createEmployeesTable();
    await createUpdatedAtTrigger();

    console.log('\n✨ All migrations completed successfully!\n');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    throw error;
  } finally {
    await pool.end();
  }
};

// Run migrations when this script is executed directly
runMigrations()
  .then(() => {
    console.log('Migration complete, exiting...');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Migration error:', error);
    process.exit(1);
  });
