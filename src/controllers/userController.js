const UserModel = require("../models/userModel");
const RoleModel = require("../models/roleModel");
const { asyncHandler } = require("../middleware/errorHandler");
const logger = require("../utils/logger");

// @desc    Get all users
// @route   GET /api/users
// @access  Private (Admin)
const getUsers = asyncHandler(async (req, res) => {
  const limit = parseInt(req.query.limit) || 10;
  const offset = parseInt(req.query.offset) || 0;

  const users = await UserModel.getAllUsers(limit, offset);

  res.status(200).json({
    success: true,
    count: users.length,
    data: users,
  });
});

// @desc    Get single user
// @route   GET /api/users/:userId
// @access  Private (Owner or Admin)
const getUser = asyncHandler(async (req, res) => {
  const userId = parseInt(req.params.userId);

  const user = await UserModel.findById(userId);
  if (!user) {
    return res.status(404).json({
      success: false,
      error: "User not found",
    });
  }

  const roles = await UserModel.getUserRoles(userId);

  res.status(200).json({
    success: true,
    data: {
      user: {
        userId: user.user_id,
        username: user.username,
        email: user.email,
        fullName: user.full_name,
        phone: user.phone,
        userRole: user.user_role,
        isActive: user.is_active,
        createdAt: user.created_at,
        updatedAt: user.updated_at,
        roles: roles.map((role) => ({ id: role.role_id, name: role.role_name, description: role.description })),
      },
    },
  });
});

// @desc    Update user
// @route   PUT /api/users/:userId
// @access  Private (Owner or Admin)
const updateUser = asyncHandler(async (req, res) => {
  const userId = parseInt(req.params.userId);
  const updateData = req.body;

  const user = await UserModel.findById(userId);
  if (!user) {
    return res.status(404).json({
      success: false,
      error: "User not found",
    });
  }

  const updatedUser = await UserModel.updateById(userId, updateData);

  logger.info(`User updated: ${userId}`, { updatedBy: req.user.userId });

  res.status(200).json({
    success: true,
    message: "User updated successfully",
    data: {
      user: updatedUser,
    },
  });
});

// @desc    Delete user
// @route   DELETE /api/users/:userId
// @access  Private (Admin)
const deleteUser = asyncHandler(async (req, res) => {
  const userId = parseInt(req.params.userId);

  const user = await UserModel.findById(userId);
  if (!user) {
    return res.status(404).json({
      success: false,
      error: "User not found",
    });
  }

  await UserModel.deleteById(userId);

  logger.info(`User deleted: ${userId}`, { deletedBy: req.user.userId });

  res.status(200).json({
    success: true,
    message: "User deleted successfully",
  });
});

// @desc    Assign role to user
// @route   POST /api/users/:userId/roles
// @access  Private (Admin)
const assignRoleToUser = asyncHandler(async (req, res) => {
  const userId = parseInt(req.params.userId);
  const { roleId } = req.body;

  // Check if user exists
  const user = await UserModel.findById(userId);
  if (!user) {
    return res.status(404).json({
      success: false,
      error: "User not found",
    });
  }

  // Check if role exists
  const role = await RoleModel.findById(roleId);
  if (!role) {
    return res.status(404).json({
      success: false,
      error: "Role not found",
    });
  }

  await RoleModel.assignToUser(userId, roleId);

  logger.info(`Role assigned to user: ${roleId} -> ${userId}`, { assignedBy: req.user.userId });

  res.status(200).json({
    success: true,
    message: "Role assigned to user successfully",
  });
});

// @desc    Remove role from user
// @route   DELETE /api/users/:userId/roles/:roleId
// @access  Private (Admin)
const removeRoleFromUser = asyncHandler(async (req, res) => {
  const userId = parseInt(req.params.userId);
  const roleId = parseInt(req.params.roleId);

  await RoleModel.removeFromUser(userId, roleId);

  logger.info(`Role removed from user: ${roleId} <- ${userId}`, { removedBy: req.user.userId });

  res.status(200).json({
    success: true,
    message: "Role removed from user successfully",
  });
});

module.exports = {
  getUsers,
  getUser,
  updateUser,
  deleteUser,
  assignRoleToUser,
  removeRoleFromUser,
};
