const express = require("express");
const { register, login, refreshToken, logout, logoutAll, getMe } = require("../controllers/authController");
const { validate } = require("../middleware/validation");
const { authenticateToken } = require("../middleware/auth");

const router = express.Router();

// Public routes
router.post("/register", validate("register"), register);
router.post("/login", validate("login"), login);
router.post("/refresh", validate("refreshToken"), refreshToken);

// Protected routes
router.use(authenticateToken); // All routes below require authentication

router.post("/logout", logout);
router.post("/logout-all", logoutAll);
router.get("/me", getMe);

module.exports = router;
