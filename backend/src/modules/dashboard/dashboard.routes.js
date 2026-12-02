const express = require('express');
const router = express.Router();
const { authenticate, authorize, tenantIsolation } = require('../../middlewares/auth.middleware');
const ctrl = require('./dashboard.controller');

router.get('/platform',
  authenticate, authorize('ADMIN_PLATFORM'), ctrl.getPlatformDashboard);

router.get('/platform/performance',
  authenticate, authorize('ADMIN_PLATFORM'), ctrl.getPlatformPerformance);

router.get('/mosque/:mosqueId',
  authenticate, authorize('ADMIN_MASJID', 'ADMIN_PLATFORM'), tenantIsolation, ctrl.getMosqueDashboard);

module.exports = router;

