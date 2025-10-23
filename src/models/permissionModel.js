const { pool } = require("../config/database");

// Permission model functions
class PermissionModel {
  // Create a new permission
  static async create(permissionData) {
    const { permissionName, description } = permissionData;
    const query = `
      INSERT INTO permissions (permission_name, description)
      VALUES ($1, $2)
      RETURNING permission_id, permission_name, description
    `;
    const result = await pool.query(query, [permissionName, description]);
    return result.rows[0];
  }

  // Find permission by name
  static async findByName(permissionName) {
    const query = "SELECT permission_id, permission_name, description FROM permissions WHERE permission_name = $1";
    const result = await pool.query(query, [permissionName]);
    return result.rows[0];
  }

  // Find permission by ID
  static async findById(permissionId) {
    const query = "SELECT permission_id, permission_name, description FROM permissions WHERE permission_id = $1";
    const result = await pool.query(query, [permissionId]);
    return result.rows[0];
  }

  // Get all permissions
  static async getAllPermissions() {
    const query = "SELECT permission_id, permission_name, description FROM permissions ORDER BY permission_name";
    const result = await pool.query(query);
    return result.rows;
  }

  // Update permission
  static async updateById(permissionId, updateData) {
    const { permissionName, description } = updateData;
    const query = `
      UPDATE permissions
      SET permission_name = $1, description = $2
      WHERE permission_id = $3
      RETURNING permission_id, permission_name, description
    `;
    const result = await pool.query(query, [permissionName, description, permissionId]);
    return result.rows[0];
  }

  // Delete permission
  static async deleteById(permissionId) {
    const query = "DELETE FROM permissions WHERE permission_id = $1 RETURNING permission_id";
    const result = await pool.query(query, [permissionId]);
    return result.rows[0];
  }

  // Assign permission to role
  static async assignToRole(roleId, permissionId) {
    const query = "INSERT INTO role_permissions (role_id, permission_id) VALUES ($1, $2)";
    await pool.query(query, [roleId, permissionId]);
  }

  // Remove permission from role
  static async removeFromRole(roleId, permissionId) {
    const query = "DELETE FROM role_permissions WHERE role_id = $1 AND permission_id = $2";
    await pool.query(query, [roleId, permissionId]);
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

  // Get permissions for user (through roles)
  static async getPermissionsForUser(userId) {
    const query = `
      SELECT DISTINCT p.permission_id, p.permission_name, p.description
      FROM permissions p
      JOIN role_permissions rp ON p.permission_id = rp.permission_id
      JOIN user_roles ur ON rp.role_id = ur.role_id
      WHERE ur.user_id = $1
    `;
    const result = await pool.query(query, [userId]);
    return result.rows;
  }
}

module.exports = PermissionModel;
