const express = require("express");
const {
  getRoles,
  getRole,
  createRole,
  updateRole,
  deleteRole,
  assignPermissionToRole,
  removePermissionFromRole,
} = require("../controllers/roleController");
const { validate } = require("../middleware/validation");
const { authenticateToken, requireRole } = require("../middleware/auth");

const router = express.Router();

// All routes require authentication and admin role
router.use(authenticateToken);
router.use(requireRole("admin"));

router.get("/", getRoles);
router.get("/:roleId", getRole);
router.post("/", validate("createRole"), createRole);
router.put("/:roleId", validate("updateRole"), updateRole);
router.delete("/:roleId", deleteRole);

// Permission assignment routes
router.post("/:roleId/permissions", validate("assignPermissionToRole"), assignPermissionToRole);
router.delete("/:roleId/permissions/:permissionId", removePermissionFromRole);

module.exports = router;
