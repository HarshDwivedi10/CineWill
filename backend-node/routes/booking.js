const express = require("express");
const router = express.Router();
const bookingController = require("../controllers/bookingController");
const { authenticate, adminOnly } = require("../middleware/authMiddleware");

router.post("/book", authenticate, bookingController.bookTicket);
router.get("/my-bookings", authenticate, bookingController.getUserBookings);
router.get("/all", authenticate, adminOnly, bookingController.getAllBookings);
router.post("/exchange", authenticate, bookingController.exchangeBooking);

module.exports = router;