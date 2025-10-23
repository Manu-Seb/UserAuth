const AuthService = require("../services/authService");
const { asyncHandler } = require("../middleware/errorHandler");
const logger = require("../utils/logger");

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
const register = asyncHandler(async (req, res) => {
  const userData = req.body;

  const user = await AuthService.register(userData);

  res.status(201).json({
    success: true,
    message: "User registered successfully",
    data: {
      user: {
        userId: user.user_id,
        username: user.username,
        email: user.email,
        fullName: user.full_name,
        userRole: user.user_role,
        createdAt: user.created_at,
      },
    },
  });
});

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = asyncHandler(async (req, res) => {
  const { usernameOrEmail, password } = req.body;

  const authData = await AuthService.login(usernameOrEmail, password);

  res.status(200).json({
    success: true,
    message: "Login successful",
    data: authData,
  });
});

// @desc    Refresh access token
// @route   POST /api/auth/refresh
// @access  Public
// In authController.js

const refreshToken = async (req, res, next) => {
  try {
    // This is the call that throws the error
    const data = await AuthService.refreshToken(req.body.refreshToken);

    // This runs if successful
    res.status(200).json({ success: true, data });
  } catch (error) {
    // This block now catches the error from authService

    if (error.message === "Invalid refresh token" || error.message === "Refresh token not found or expired") {
      // This is the 403 status the test expects
      return res.status(403).json({ success: false, error: error.message });
    }

    // Pass any other unexpected errors to the global handler
    next(error);
  }
};

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
const logout = asyncHandler(async (req, res) => {
  const refreshToken = req.body.refreshToken;

  await AuthService.logout(refreshToken);

  res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
});

// @desc    Logout from all devices
// @route   POST /api/auth/logout-all
// @access  Private
const logoutAll = asyncHandler(async (req, res) => {
  const userId = req.user.userId;

  await AuthService.logoutAll(userId);

  res.status(200).json({
    success: true,
    message: "Logged out from all devices successfully",
  });
});

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = asyncHandler(async (req, res) => {
  const userId = req.user.userId;

  // Get user with roles
  const UserModel = require("../models/userModel");
  const user = await UserModel.findById(userId);
  const roles = await UserModel.getUserRoles(userId);

  if (!user) {
    return res.status(404).json({
      success: false,
      error: "User not found",
    });
  }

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

module.exports = {
  register,
  login,
  refreshToken,
  logout,
  logoutAll,
  getMe,
};
