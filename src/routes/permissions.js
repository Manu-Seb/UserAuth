const express = require("express");
const {
  getPermissions,
  getPermission,
  createPermission,
  updatePermission,
  deletePermission,
} = require("../controllers/permissionController");
const { validate } = require("../middleware/validation");
const { authenticateToken, requireRole } = require("../middleware/auth");

const router = express.Router();

// All routes require authentication and admin role
router.use(authenticateToken);
router.use(requireRole("admin"));

router.get("/", getPermissions);
router.get("/:permissionId", getPermission);
router.post("/", validate("createPermission"), createPermission);
router.put("/:permissionId", validate("updatePermission"), updatePermission);
router.delete("/:permissionId", deletePermission);

module.exports = router;
