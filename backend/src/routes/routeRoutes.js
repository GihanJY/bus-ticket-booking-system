const express = require('express');
const router = express.Router();
const routeController = require('../controllers/routeController');
const { authenticate } = require('../middleware/authMiddleware');

router.get('/', routeController.getAllRoutes);
router.get('/:id', routeController.getRouteById);
router.post('/', authenticate, routeController.createRoute);
router.put('/:id', authenticate, routeController.updateRoute);
router.delete('/:id', authenticate, routeController.deleteRoute);

module.exports = router;