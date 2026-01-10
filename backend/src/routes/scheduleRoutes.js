const express = require('express');
const router = express.Router();
const scheduleController = require('../controllers/scheduleController');
const { authenticate, adminOnly } = require('../middleware/authMiddleware');

// Public routes
router.get('/', scheduleController.getAllSchedules);
router.get('/:id', scheduleController.getScheduleById);

// Admin only routes
router.post('/', authenticate, adminOnly, scheduleController.createSchedule);
router.put('/:id', authenticate, adminOnly, scheduleController.updateSchedule);
router.delete('/:id', authenticate, adminOnly, scheduleController.deleteSchedule);

module.exports = router;