const express = require("express");
const router = express.Router();
const passport = require("passport");
const { registerUser, loginUser, googleCallback } = require("../controllers/authController");

// Traditional auth routes
router.post("/register", registerUser);
router.post("/login", loginUser);

// Google OAuth routes
router.get(
  "/google",
  passport.authenticate("google", { scope: ["profile", "email"] })
);

router.get(
  "/google/callback",
  passport.authenticate("google", { failureRedirect: "/login" }),
  googleCallback
);

module.exports = router;
