const express = require('express');
const router = express.Router({ mergeParams: true });
const { authenticate, authorize, tenantIsolation } = require('../../middlewares/auth.middleware');
const { requireModule } = require('../../middlewares/module.middleware');
const ctrl = require('./inventory.controller');

router.get(
  '/',
  authenticate,
  authorize('ADMIN_MASJID', 'ADMIN_PLATFORM'),
  tenantIsolation,
  requireModule('INVENTORY'),
  ctrl.getReports
);

router.get(
  '/summary',
  authenticate,
  authorize('ADMIN_MASJID', 'ADMIN_PLATFORM'),
  tenantIsolation,
  requireModule('INVENTORY'),
  ctrl.getSummary
);

router.get(
  '/:reportId',
  authenticate,
  authorize('ADMIN_MASJID', 'ADMIN_PLATFORM'),
  tenantIsolation,
  requireModule('INVENTORY'),
  ctrl.getReportDetail
);

router.post(
  '/',
  authenticate,
  authorize('ADMIN_MASJID', 'ADMIN_PLATFORM'),
  tenantIsolation,
  requireModule('INVENTORY'),
  ctrl.createReport
);

router.put(
  '/:reportId',
  authenticate,
  authorize('ADMIN_MASJID', 'ADMIN_PLATFORM'),
  tenantIsolation,
  requireModule('INVENTORY'),
  ctrl.updateReport
);

router.delete(
  '/:reportId',
  authenticate,
  authorize('ADMIN_MASJID', 'ADMIN_PLATFORM'),
  tenantIsolation,
  requireModule('INVENTORY'),
  ctrl.deleteReport
);

module.exports = router;

