const express = require('express');
const router = express.Router();
const routeController = require('../controllers/routeController');
const { authenticate, adminOnly } = require('../middleware/authMiddleware');

// Public routes
router.get('/', routeController.getAllRoutes);
router.get('/:id', routeController.getRouteById);
router.post('/by-departure-destination', routeController.getRoutesByDepartureAndDestination);

// Admin only routes
router.post('/', authenticate, adminOnly, routeController.createRoute);
router.put('/:id', authenticate, adminOnly, routeController.updateRoute);
router.delete('/:id', authenticate, adminOnly, routeController.deleteRoute);

module.exports = router;