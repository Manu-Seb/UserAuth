const AuthService = require("../services/authService");
const PermissionModel = require("../models/permissionModel");
const logger = require("../utils/logger");

// Middleware to authenticate JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1]; // Bearer TOKEN

  if (!token) {
    logger.warn("Access attempt without token", { ip: req.ip, path: req.path });
    return res.status(401).json({ success: false, error: "Access token required" });
  }

  const decoded = AuthService.verifyToken(token);
  if (!decoded || decoded.type !== "access") {
    logger.warn("Invalid or expired access token", { ip: req.ip, path: req.path });
    return res.status(403).json({ success: false, error: "Invalid or expired token" });
  }

  req.user = {
    userId: decoded.userId,
    username: decoded.username,
    roles: decoded.roles,
  };

  logger.info("Token authenticated successfully", {
    userId: decoded.userId,
    username: decoded.username,
    path: req.path,
  });

  next();
};

// Middleware for role-based access control
const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const userRoles = req.user.roles;
    const hasRequiredRole = allowedRoles.some((role) => userRoles.includes(role));

    if (!hasRequiredRole) {
      logger.warn("Access denied due to insufficient role", {
        userId: req.user.userId,
        userRoles,
        requiredRoles: allowedRoles,
        path: req.path,
      });
      return res.status(403).json({ error: "Insufficient permissions" });
    }

    next();
  };
};

// Middleware to check specific permissions
const requirePermission = (...requiredPermissions) => {
  return async (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    try {
      // Get user permissions from database
      const userPermissions = await PermissionModel.getPermissionsForUser(req.user.userId);
      const permissionNames = userPermissions.map((p) => p.permission_name);

      const hasRequiredPermission = requiredPermissions.every((permission) => permissionNames.includes(permission));

      if (!hasRequiredPermission) {
        logger.warn("Access denied due to insufficient permissions", {
          userId: req.user.userId,
          userPermissions: permissionNames,
          requiredPermissions,
          path: req.path,
        });
        return res.status(403).json({ error: "Insufficient permissions" });
      }

      next();
    } catch (error) {
      logger.error("Error checking permissions:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  };
};

// Middleware to check if user owns resource or has admin role
const requireOwnershipOrAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: "Authentication required" });
  }

  const userId = parseInt(req.params.userId);
  const isOwner = req.user.userId === userId;
  const isAdmin = req.user.roles.includes("admin");

  if (!isOwner && !isAdmin) {
    logger.warn("Access denied: not owner or admin", {
      userId: req.user.userId,
      targetUserId: userId,
      roles: req.user.roles,
      path: req.path,
    });
    return res.status(403).json({ error: "Access denied" });
  }

  next();
};

module.exports = {
  authenticateToken,
  requireRole,
  requirePermission,
  requireOwnershipOrAdmin,
};
