const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notification.controller');
const { verifyToken, checkRole } = require('../middleware/auth');

router.use(verifyToken);

// Common for both Tenant and Landlord (if landlord can receive notifications later)
router.get('/', notificationController.getNotifications);
router.put('/:id/read', notificationController.markAsRead);

// Landlord only
router.post('/', checkRole(['landlord']), notificationController.createNotification);

module.exports = router;
