const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const { authenticate, adminOnly } = require('../middleware/authMiddleware');

// User booking routes
router.get('/my-bookings', authenticate, bookingController.getUserBookings);
router.get('/:id', authenticate, bookingController.getBookingById);
router.post('/', authenticate, bookingController.createBooking);
router.put('/:id/cancel', authenticate, bookingController.cancelBooking);
router.put('/:id/payment', authenticate, bookingController.updatePaymentStatus);

// Admin booking routes
router.get('/', authenticate, adminOnly, bookingController.getAllBookings);
router.put('/:id/admin-cancel', authenticate, adminOnly, bookingController.adminCancelBooking);
router.put('/:id/admin-payment', authenticate, adminOnly, bookingController.adminUpdatePaymentStatus);

module.exports = router;