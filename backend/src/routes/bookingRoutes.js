// routes/booking.routes.js
const express = require('express');

const router = express.Router();
const bookingController = require('../controllers/bookingController');
const { authenticate } = require('../middleware/authMiddleware');

router.get('/', authenticate, bookingController.getUserBookings);
router.get('/:id', authenticate, bookingController.getBookingById);
router.post('/', authenticate, bookingController.createBooking);
router.put('/:id/cancel', authenticate, bookingController.cancelBooking);
router.put('/:id/payment', authenticate, bookingController.updatePaymentStatus);

module.exports = router;