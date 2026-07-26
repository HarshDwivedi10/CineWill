const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");

const { authenticate, adminOnly } = require("../middleware/authMiddleware");

router.post("/signup", authController.signup);
router.post("/login", authController.login);

// Admin User Management
router.get("/users", authenticate, adminOnly, authController.getAllUsers);
router.put("/users/:id", authenticate, adminOnly, authController.updateUserRole);
router.delete("/users/:id", authenticate, adminOnly, authController.deleteUser);

module.exports = router;