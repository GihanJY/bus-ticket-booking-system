const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticate, adminOnly } = require('../middleware/authMiddleware');

// User profile routes
router.get('/me', authenticate, userController.getCurrentUser);
router.put('/me', authenticate, userController.updateCurrentUser);
router.put('/me/password', authenticate, userController.changePassword);
router.delete('/me', authenticate, userController.deleteCurrentUser);

// Admin routes
router.get('/', authenticate, adminOnly, userController.getAllUsers);
router.post('/', authenticate, adminOnly, userController.createUser);
router.get('/:id', authenticate, adminOnly, userController.getUserById);
router.put('/:id', authenticate, adminOnly, userController.updateUser);
router.delete('/:id', authenticate, adminOnly, userController.deleteUser);

module.exports = router;