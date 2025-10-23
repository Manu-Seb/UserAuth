const Joi = require("joi");
const logger = require("../utils/logger");

// Validation schemas
const schemas = {
  register: Joi.object({
    username: Joi.string().min(3).max(50).required(),
    email: Joi.string().email().required(),
    password: Joi.string()
      .min(8)
      .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
      .required()
      .messages({
        "string.pattern.base":
          "Password must contain at least one lowercase letter, one uppercase letter, and one digit",
      }),
    fullName: Joi.string().min(1).max(150),
    phone: Joi.string().pattern(/^[\+]?[1-9][\d]{0,15}$/),
    userRole: Joi.string().min(1).max(50).default("user"),
  }),

  login: Joi.object({
    usernameOrEmail: Joi.string().required(),
    password: Joi.string().required(),
  }),

  refreshToken: Joi.object({
    refreshToken: Joi.string().required(),
  }),

  createRole: Joi.object({
    roleName: Joi.string().min(1).max(50).required(),
    description: Joi.string().allow(""),
  }),

  updateRole: Joi.object({
    roleName: Joi.string().min(1).max(50),
    description: Joi.string().allow(""),
  }),

  createPermission: Joi.object({
    permissionName: Joi.string().min(1).max(100).required(),
    description: Joi.string().allow(""),
  }),

  updatePermission: Joi.object({
    permissionName: Joi.string().min(1).max(100),
    description: Joi.string().allow(""),
  }),

  updateUser: Joi.object({
    fullName: Joi.string().min(1).max(150),
    phone: Joi.string().pattern(/^[\+]?[1-9][\d]{0,15}$/),
    userRole: Joi.string().min(1).max(50),
    isActive: Joi.boolean(),
  }),

  assignRoleToUser: Joi.object({
    roleId: Joi.number().integer().positive().required(),
  }),

  assignPermissionToRole: Joi.object({
    permissionId: Joi.number().integer().positive().required(),
  }),
};

// Validation middleware
const validate = (schemaName) => {
  return (req, res, next) => {
    const schema = schemas[schemaName];
    if (!schema) {
      logger.error(`Validation schema '${schemaName}' not found`);
      return res.status(500).json({ error: "Validation configuration error" });
    }

    const { error, value } = schema.validate(req.body, { abortEarly: false });

    if (error) {
      const errorMessages = error.details.map((detail) => detail.message);
      logger.warn("Validation failed", {
        schema: schemaName,
        errors: errorMessages,
        body: req.body,
        path: req.path,
      });

      return res.status(400).json({
        success: false,
        error: "Validation failed",
        details: errorMessages,
      });
    }

    // Replace req.body with validated and sanitized data
    req.body = value;
    next();
  };
};

// Sanitize input to prevent XSS
const sanitizeInput = (req, res, next) => {
  const sanitize = (obj) => {
    for (let key in obj) {
      if (typeof obj[key] === "string") {
        // Basic sanitization - remove script tags and HTML entities
        obj[key] = obj[key].replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "");
        obj[key] = obj[key].replace(/<[^>]*>/g, "");
      } else if (typeof obj[key] === "object" && obj[key] !== null) {
        sanitize(obj[key]);
      }
    }
  };

  if (req.body) sanitize(req.body);
  if (req.query) sanitize(req.query);
  if (req.params) sanitize(req.params);

  next();
};

module.exports = {
  validate,
  sanitizeInput,
};
