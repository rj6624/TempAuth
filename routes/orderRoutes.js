const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const {
  createOrder,
  getOrder,
  updateLocation,
  acceptOrder,
  updateStatus,
  getMyOrders
} = require("../controllers/orderController");

// Protected routes (require authentication)
router.post("/create", authMiddleware, createOrder);
router.post("/accept", authMiddleware, acceptOrder);
router.post("/update-location", updateLocation);
router.post("/update-status", authMiddleware, updateStatus);
router.get("/my-orders", authMiddleware, getMyOrders);

// Public route (anyone with orderId can track)
router.get("/:orderId", getOrder);

module.exports = router;
