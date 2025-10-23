const { pool } = require("../config/database");

// User model functions
class UserModel {
  // Create a new user
  static async create(userData) {
    const { username, email, hashedPassword, fullName, phone, userRole } = userData;
    const query = `
      INSERT INTO users (username, email, hashed_password, full_name, phone, user_role)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING user_id, username, email, full_name, phone, user_role, created_at
    `;
    const values = [username, email, hashedPassword, fullName, phone, userRole];
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  // Find user by username or email
  static async findByUsernameOrEmail(username, email) {
    const query = `
      SELECT user_id, username, email, hashed_password, full_name, phone, user_role, is_active
      FROM users
      WHERE username = $1 OR email = $2
    `;
    const result = await pool.query(query, [username, email]);
    return result.rows[0];
  }

  // Find user by ID
  static async findById(userId) {
    const query = `
      SELECT user_id, username, email, full_name, phone, user_role, is_active, created_at, updated_at
      FROM users
      WHERE user_id = $1
    `;
    const result = await pool.query(query, [userId]);
    return result.rows[0];
  }

  // Update user
  static async updateById(userId, updateData) {
    const { fullName, phone, userRole, isActive } = updateData;
    const query = `
      UPDATE users
      SET full_name = $1, phone = $2, user_role = $3, is_active = $4, updated_at = CURRENT_TIMESTAMP
      WHERE user_id = $5
      RETURNING user_id, username, email, full_name, phone, user_role, is_active, updated_at
    `;
    const values = [fullName, phone, userRole, isActive, userId];
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  // Delete user
  static async deleteById(userId) {
    const query = "DELETE FROM users WHERE user_id = $1 RETURNING user_id";
    const result = await pool.query(query, [userId]);
    return result.rows[0];
  }

  // Get all users with pagination
  static async getAllUsers(limit = 10, offset = 0) {
    const query = `
      SELECT user_id, username, email, full_name, phone, user_role, is_active, created_at
      FROM users
      ORDER BY created_at DESC
      LIMIT $1 OFFSET $2
    `;
    const result = await pool.query(query, [limit, offset]);
    return result.rows;
  }

  // Get user roles
  static async getUserRoles(userId) {
    const query = `
      SELECT r.role_id, r.role_name, r.description
      FROM roles r
      JOIN user_roles ur ON r.role_id = ur.role_id
      WHERE ur.user_id = $1
    `;
    const result = await pool.query(query, [userId]);
    return result.rows;
  }
}

module.exports = UserModel;
