const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const UserModel = require("../models/userModel");
const SessionModel = require("../models/sessionModel");
const logger = require("../utils/logger");

class AuthService {
  // Hash password
  static async hashPassword(password) {
    const saltRounds = 12;
    return await bcrypt.hash(password, saltRounds);
  }

  // Verify password
  static async verifyPassword(password, hashedPassword) {
    return await bcrypt.compare(password, hashedPassword);
  }

  // Generate access token
  static generateAccessToken(userId, username, roles) {
    return jwt.sign(
      {
        userId,
        username,
        roles: roles.map((role) => role.role_name),
        type: "access",
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_ACCESS_TOKEN_EXPIRY }
    );
  }

  // Generate refresh token
  static generateRefreshToken(userId, username) {
    return jwt.sign(
      {
        userId,
        username,
        type: "refresh",
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_REFRESH_TOKEN_EXPIRY }
    );
  }

  // Verify JWT token
  static verifyToken(token) {
    try {
      return jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      logger.error("Token verification failed:", error.message);
      return null;
    }
  }

  // Register user
  static async register(userData) {
    const { username, email, password, fullName, phone, userRole } = userData;

    // Check if user already exists
    const existingUser = await UserModel.findByUsernameOrEmail(username, email);
    if (existingUser) {
      throw new Error("User with this username or email already exists");
    }

    // Hash password
    const hashedPassword = await this.hashPassword(password);

    // Create user
    const newUser = await UserModel.create({
      username,
      email,
      hashedPassword,
      fullName,
      phone,
      userRole,
    });

    logger.info(`New user registered: ${username}`);
    return newUser;
  }

  // Login user
  static async login(usernameOrEmail, password) {
    // Find user
    const user = await UserModel.findByUsernameOrEmail(usernameOrEmail, usernameOrEmail);
    if (!user) {
      throw new Error("Invalid credentials");
    }

    // Check if user is active
    if (!user.is_active) {
      throw new Error("Account is deactivated");
    }

    // Verify password
    const isPasswordValid = await this.verifyPassword(password, user.hashed_password);
    if (!isPasswordValid) {
      throw new Error("Invalid credentials");
    }

    // Get user roles
    const roles = await UserModel.getUserRoles(user.user_id);

    // Generate tokens
    const accessToken = this.generateAccessToken(user.user_id, user.username, roles);
    const refreshToken = this.generateRefreshToken(user.user_id, user.username);

    // Calculate refresh token expiry
    const refreshTokenExpiry = new Date();
    refreshTokenExpiry.setDate(refreshTokenExpiry.getDate() + 7); // 7 days

    // Store refresh token in database
    await SessionModel.create(user.user_id, refreshToken, refreshTokenExpiry);

    logger.info(`User logged in: ${usernameOrEmail}`);
    return {
      user: {
        userId: user.user_id,
        username: user.username,
        email: user.email,
        fullName: user.full_name,
        roles: roles.map((role) => ({ id: role.role_id, name: role.role_name })),
      },
      accessToken,
      refreshToken,
    };
  }

  // Refresh access token
  static async refreshToken(refreshToken) {
    // Verify refresh token
    const decoded = this.verifyToken(refreshToken);
    if (!decoded || decoded.type !== "refresh") {
      throw new Error("Invalid refresh token");
    }

    // Find session in database
    const session = await SessionModel.findByRefreshToken(refreshToken);
    if (!session) {
      throw new Error("Refresh token not found or expired");
    }

    // Get user roles
    const roles = await UserModel.getUserRoles(session.user_id);

    // Generate new access token
    const accessToken = this.generateAccessToken(session.user_id, decoded.username, roles);

    logger.info(`Access token refreshed for user ID: ${session.user_id}`);
    return { accessToken };
  }

  // Logout user
  static async logout(refreshToken) {
    // Delete session
    await SessionModel.deleteByRefreshToken(refreshToken);
    logger.info("User logged out");
    return { message: "Logged out successfully" };
  }

  // Logout from all devices
  static async logoutAll(userId) {
    await SessionModel.deleteAllByUserId(userId);
    logger.info(`User logged out from all devices: ${userId}`);
    return { message: "Logged out from all devices successfully" };
  }
}

module.exports = AuthService;
