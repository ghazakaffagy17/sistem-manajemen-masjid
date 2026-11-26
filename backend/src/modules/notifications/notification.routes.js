const express = require('express');
const router = express.Router();
const { authenticate } = require('../../middlewares/auth.middleware');
const ctrl = require('./notification.controller');

router.use(authenticate);
router.get('/',                 ctrl.getNotifications);
router.get('/unread-count',     ctrl.getUnreadCount);
router.put('/read-all',         ctrl.markAllAsRead);
router.put('/:id/read',         ctrl.markAsRead);

module.exports = router;

