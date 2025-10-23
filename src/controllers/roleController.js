const RoleModel = require("../models/roleModel");
const PermissionModel = require("../models/permissionModel");
const { asyncHandler } = require("../middleware/errorHandler");
const logger = require("../utils/logger");

// @desc    Get all roles
// @route   GET /api/roles
// @access  Private (Admin)
const getRoles = asyncHandler(async (req, res) => {
  const roles = await RoleModel.getAllRoles();

  res.status(200).json({
    success: true,
    count: roles.length,
    data: roles,
  });
});

// @desc    Get single role
// @route   GET /api/roles/:roleId
// @access  Private (Admin)
const getRole = asyncHandler(async (req, res) => {
  const roleId = parseInt(req.params.roleId);

  const role = await RoleModel.findById(roleId);
  if (!role) {
    return res.status(404).json({
      success: false,
      error: "Role not found",
    });
  }

  const permissions = await RoleModel.getPermissionsForRole(roleId);

  res.status(200).json({
    success: true,
    data: {
      role: {
        roleId: role.role_id,
        roleName: role.role_name,
        description: role.description,
        permissions: permissions.map((perm) => ({
          id: perm.permission_id,
          name: perm.permission_name,
          description: perm.description,
        })),
      },
    },
  });
});

// @desc    Create role
// @route   POST /api/roles
// @access  Private (Admin)
const createRole = asyncHandler(async (req, res) => {
  const { roleName, description } = req.body;

  // Check if role already exists
  const existingRole = await RoleModel.findByName(roleName);
  if (existingRole) {
    return res.status(400).json({
      success: false,
      error: "Role with this name already exists",
    });
  }

  const role = await RoleModel.create({ roleName, description });

  logger.info(`Role created: ${roleName}`, { createdBy: req.user.userId });

  res.status(201).json({
    success: true,
    message: "Role created successfully",
    data: { role },
  });
});

// @desc    Update role
// @route   PUT /api/roles/:roleId
// @access  Private (Admin)
const updateRole = asyncHandler(async (req, res) => {
  const roleId = parseInt(req.params.roleId);
  const updateData = req.body;

  const role = await RoleModel.findById(roleId);
  if (!role) {
    return res.status(404).json({
      success: false,
      error: "Role not found",
    });
  }

  const updatedRole = await RoleModel.updateById(roleId, updateData);

  logger.info(`Role updated: ${roleId}`, { updatedBy: req.user.userId });

  res.status(200).json({
    success: true,
    message: "Role updated successfully",
    data: { role: updatedRole },
  });
});

// @desc    Delete role
// @route   DELETE /api/roles/:roleId
// @access  Private (Admin)
const deleteRole = asyncHandler(async (req, res) => {
  const roleId = parseInt(req.params.roleId);

  const role = await RoleModel.findById(roleId);
  if (!role) {
    return res.status(404).json({
      success: false,
      error: "Role not found",
    });
  }

  await RoleModel.deleteById(roleId);

  logger.info(`Role deleted: ${roleId}`, { deletedBy: req.user.userId });

  res.status(200).json({
    success: true,
    message: "Role deleted successfully",
  });
});

// @desc    Assign permission to role
// @route   POST /api/roles/:roleId/permissions
// @access  Private (Admin)
const assignPermissionToRole = asyncHandler(async (req, res) => {
  const roleId = parseInt(req.params.roleId);
  const { permissionId } = req.body;

  // Check if role exists
  const role = await RoleModel.findById(roleId);
  if (!role) {
    return res.status(404).json({
      success: false,
      error: "Role not found",
    });
  }

  // Check if permission exists
  const permission = await PermissionModel.findById(permissionId);
  if (!permission) {
    return res.status(404).json({
      success: false,
      error: "Permission not found",
    });
  }

  await PermissionModel.assignToRole(roleId, permissionId);

  logger.info(`Permission assigned to role: ${permissionId} -> ${roleId}`, { assignedBy: req.user.userId });

  res.status(200).json({
    success: true,
    message: "Permission assigned to role successfully",
  });
});

// @desc    Remove permission from role
// @route   DELETE /api/roles/:roleId/permissions/:permissionId
// @access  Private (Admin)
const removePermissionFromRole = asyncHandler(async (req, res) => {
  const roleId = parseInt(req.params.roleId);
  const permissionId = parseInt(req.params.permissionId);

  await PermissionModel.removeFromRole(roleId, permissionId);

  logger.info(`Permission removed from role: ${permissionId} <- ${roleId}`, { removedBy: req.user.userId });

  res.status(200).json({
    success: true,
    message: "Permission removed from role successfully",
  });
});

module.exports = {
  getRoles,
  getRole,
  createRole,
  updateRole,
  deleteRole,
  assignPermissionToRole,
  removePermissionFromRole,
};
