require("dotenv").config();
const fs = require("fs");
const path = require("path");
const { pool } = require("../src/config/database");
const logger = require("../src/utils/logger");

const schemaSQL = `
-- PostgreSQL schema for User Authentication System

-- Users table
CREATE TABLE IF NOT EXISTS users (
  user_id SERIAL PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  hashed_password TEXT NOT NULL,
  full_name VARCHAR(150),
  phone VARCHAR(20),
  user_role VARCHAR(50) NOT NULL DEFAULT 'user',
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Roles table
CREATE TABLE IF NOT EXISTS roles (
  role_id SERIAL PRIMARY KEY,
  role_name VARCHAR(50) UNIQUE NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User-Role relationship table
CREATE TABLE IF NOT EXISTS user_roles (
  user_id INT REFERENCES users(user_id) ON DELETE CASCADE,
  role_id INT REFERENCES roles(role_id) ON DELETE CASCADE,
  assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, role_id)
);

-- Permissions table
CREATE TABLE IF NOT EXISTS permissions (
  permission_id SERIAL PRIMARY KEY,
  permission_name VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Role-Permission relationship table
CREATE TABLE IF NOT EXISTS role_permissions (
  role_id INT REFERENCES roles(role_id) ON DELETE CASCADE,
  permission_id INT REFERENCES permissions(permission_id) ON DELETE CASCADE,
  assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (role_id, permission_id)
);

-- User sessions table for refresh tokens
CREATE TABLE IF NOT EXISTS user_sessions (
  session_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id INT REFERENCES users(user_id) ON DELETE CASCADE,
  refresh_token TEXT NOT NULL,
  issued_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  expires_at TIMESTAMP NOT NULL,
  ip_address INET,
  user_agent TEXT
);

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_active ON users(is_active);
CREATE INDEX IF NOT EXISTS idx_roles_name ON roles(role_name);
CREATE INDEX IF NOT EXISTS idx_permissions_name ON permissions(permission_name);
CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON user_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_refresh_token ON user_sessions(refresh_token);
CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON user_sessions(expires_at);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to automatically update updated_at
DROP TRIGGER IF EXISTS update_users_updated_at ON users;
CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Insert default roles
INSERT INTO roles (role_name, description) VALUES
('admin', 'Administrator with full access to all features'),
('manager', 'Manager with access to manage users and content'),
('user', 'Regular user with basic access')
ON CONFLICT (role_name) DO NOTHING;

-- Insert default permissions
INSERT INTO permissions (permission_name, description) VALUES
('users.create', 'Create new users'),
('users.read', 'View user information'),
('users.update', 'Update user information'),
('users.delete', 'Delete users'),
('roles.create', 'Create new roles'),
('roles.read', 'View roles'),
('roles.update', 'Update roles'),
('roles.delete', 'Delete roles'),
('permissions.create', 'Create new permissions'),
('permissions.read', 'View permissions'),
('permissions.update', 'Update permissions'),
('permissions.delete', 'Delete permissions'),
('system.admin', 'Full system administration access')
ON CONFLICT (permission_name) DO NOTHING;

-- Assign permissions to admin role
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.role_id, p.permission_id
FROM roles r, permissions p
WHERE r.role_name = 'admin'
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- Assign some permissions to manager role
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.role_id, p.permission_id
FROM roles r, permissions p
WHERE r.role_name = 'manager' AND p.permission_name IN ('users.read', 'users.update', 'roles.read')
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- Assign basic permissions to user role
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.role_id, p.permission_id
FROM roles r, permissions p
WHERE r.role_name = 'user' AND p.permission_name IN ('users.read')
ON CONFLICT (role_id, permission_id) DO NOTHING;
`;

const seedDataSQL = `
-- Seed data for testing (optional)
-- You can uncomment and modify this section to add test data

/*
-- Create a test admin user
INSERT INTO users (username, email, hashed_password, full_name, user_role)
VALUES (
  'admin',
  'admin@example.com',
  '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewfLk9/jXcQKZKJK6', -- password: Admin123!
  'System Administrator',
  'admin'
) ON CONFLICT (username) DO NOTHING;

-- Assign admin role to admin user
INSERT INTO user_roles (user_id, role_id)
SELECT u.user_id, r.role_id
FROM users u, roles r
WHERE u.username = 'admin' AND r.role_name = 'admin'
ON CONFLICT (user_id, role_id) DO NOTHING;
*/
`;

async function runMigration() {
  const client = await pool.connect();

  try {
    logger.info("Starting database migration...");

    // Run schema migration
    await client.query(schemaSQL);
    logger.info("Schema migration completed successfully");

    // Optional: Run seed data
    // await client.query(seedDataSQL);
    // logger.info('Seed data inserted successfully');

    logger.info("Database migration completed successfully!");
    logger.info("Default roles and permissions have been created.");
    logger.info("You can now start the server and register users.");
  } catch (error) {
    logger.error("Migration failed:", error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

// Run migration if this script is executed directly
if (require.main === module) {
  runMigration()
    .then(() => {
      logger.info("Migration script finished successfully");
      process.exit(0);
    })
    .catch((error) => {
      logger.error("Migration script failed:", error);
      process.exit(1);
    });
}

module.exports = { runMigration };
