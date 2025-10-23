const PermissionModel = require("../models/permissionModel");
const { asyncHandler } = require("../middleware/errorHandler");
const logger = require("../utils/logger");

// @desc    Get all permissions
// @route   GET /api/permissions
// @access  Private (Admin)
const getPermissions = asyncHandler(async (req, res) => {
  const permissions = await PermissionModel.getAllPermissions();

  res.status(200).json({
    success: true,
    count: permissions.length,
    data: permissions,
  });
});

// @desc    Get single permission
// @route   GET /api/permissions/:permissionId
// @access  Private (Admin)
const getPermission = asyncHandler(async (req, res) => {
  const permissionId = parseInt(req.params.permissionId);

  const permission = await PermissionModel.findById(permissionId);
  if (!permission) {
    return res.status(404).json({
      success: false,
      error: "Permission not found",
    });
  }

  res.status(200).json({
    success: true,
    data: { permission },
  });
});

// @desc    Create permission
// @route   POST /api/permissions
// @access  Private (Admin)
const createPermission = asyncHandler(async (req, res) => {
  const { permissionName, description } = req.body;

  // Check if permission already exists
  const existingPermission = await PermissionModel.findByName(permissionName);
  if (existingPermission) {
    return res.status(400).json({
      success: false,
      error: "Permission with this name already exists",
    });
  }

  const permission = await PermissionModel.create({ permissionName, description });

  logger.info(`Permission created: ${permissionName}`, { createdBy: req.user.userId });

  res.status(201).json({
    success: true,
    message: "Permission created successfully",
    data: { permission },
  });
});

// @desc    Update permission
// @route   PUT /api/permissions/:permissionId
// @access  Private (Admin)
const updatePermission = asyncHandler(async (req, res) => {
  const permissionId = parseInt(req.params.permissionId);
  const updateData = req.body;

  const permission = await PermissionModel.findById(permissionId);
  if (!permission) {
    return res.status(404).json({
      success: false,
      error: "Permission not found",
    });
  }

  const updatedPermission = await PermissionModel.updateById(permissionId, updateData);

  logger.info(`Permission updated: ${permissionId}`, { updatedBy: req.user.userId });

  res.status(200).json({
    success: true,
    message: "Permission updated successfully",
    data: { permission: updatedPermission },
  });
});

// @desc    Delete permission
// @route   DELETE /api/permissions/:permissionId
// @access  Private (Admin)
const deletePermission = asyncHandler(async (req, res) => {
  const permissionId = parseInt(req.params.permissionId);

  const permission = await PermissionModel.findById(permissionId);
  if (!permission) {
    return res.status(404).json({
      success: false,
      error: "Permission not found",
    });
  }

  await PermissionModel.deleteById(permissionId);

  logger.info(`Permission deleted: ${permissionId}`, { deletedBy: req.user.userId });

  res.status(200).json({
    success: true,
    message: "Permission deleted successfully",
  });
});

module.exports = {
  getPermissions,
  getPermission,
  createPermission,
  updatePermission,
  deletePermission,
};
