const express = require("express");
const {
  getUsers,
  getUser,
  updateUser,
  deleteUser,
  assignRoleToUser,
  removeRoleFromUser,
} = require("../controllers/userController");
const { validate } = require("../middleware/validation");
const { authenticateToken, requireRole, requireOwnershipOrAdmin } = require("../middleware/auth");

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Admin only routes
router.get("/", requireRole("admin"), getUsers);
router.delete("/:userId", requireRole("admin"), deleteUser);
router.post("/:userId/roles", requireRole("admin"), validate("assignRoleToUser"), assignRoleToUser);
router.delete("/:userId/roles/:roleId", requireRole("admin"), removeRoleFromUser);

// Owner or admin routes
router.get("/:userId", requireOwnershipOrAdmin, getUser);
router.put("/:userId", requireOwnershipOrAdmin, validate("updateUser"), updateUser);

module.exports = router;
