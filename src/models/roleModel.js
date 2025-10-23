const { pool } = require("../config/database");

// Role model functions
class RoleModel {
  // Create a new role
  static async create(roleData) {
    const { roleName, description } = roleData;
    const query = `
      INSERT INTO roles (role_name, description)
      VALUES ($1, $2)
      RETURNING role_id, role_name, description
    `;
    const result = await pool.query(query, [roleName, description]);
    return result.rows[0];
  }

  // Find role by name
  static async findByName(roleName) {
    const query = "SELECT role_id, role_name, description FROM roles WHERE role_name = $1";
    const result = await pool.query(query, [roleName]);
    return result.rows[0];
  }

  // Find role by ID
  static async findById(roleId) {
    const query = "SELECT role_id, role_name, description FROM roles WHERE role_id = $1";
    const result = await pool.query(query, [roleId]);
    return result.rows[0];
  }

  // Get all roles
  static async getAllRoles() {
    const query = "SELECT role_id, role_name, description FROM roles ORDER BY role_name";
    const result = await pool.query(query);
    return result.rows;
  }

  // Update role
  static async updateById(roleId, updateData) {
    const { roleName, description } = updateData;
    const query = `
      UPDATE roles
      SET role_name = $1, description = $2
      WHERE role_id = $3
      RETURNING role_id, role_name, description
    `;
    const result = await pool.query(query, [roleName, description, roleId]);
    return result.rows[0];
  }

  // Delete role
  static async deleteById(roleId) {
    const query = "DELETE FROM roles WHERE role_id = $1 RETURNING role_id";
    const result = await pool.query(query, [roleId]);
    return result.rows[0];
  }

  // Assign role to user
  static async assignToUser(userId, roleId) {
    const query = "INSERT INTO user_roles (user_id, role_id) VALUES ($1, $2)";
    await pool.query(query, [userId, roleId]);
  }

  // Remove role from user
  static async removeFromUser(userId, roleId) {
    const query = "DELETE FROM user_roles WHERE user_id = $1 AND role_id = $2";
    await pool.query(query, [userId, roleId]);
  }

  // Get roles for user
  static async getRolesForUser(userId) {
    const query = `
      SELECT r.role_id, r.role_name, r.description
      FROM roles r
      JOIN user_roles ur ON r.role_id = ur.role_id
      WHERE ur.user_id = $1
    `;
    const result = await pool.query(query, [userId]);
    return result.rows;
  }

  // Get permissions for role
  static async getPermissionsForRole(roleId) {
    const query = `
      SELECT p.permission_id, p.permission_name, p.description
      FROM permissions p
      JOIN role_permissions rp ON p.permission_id = rp.permission_id
      WHERE rp.role_id = $1
    `;
    const result = await pool.query(query, [roleId]);
    return result.rows;
  }
}

module.exports = RoleModel;
