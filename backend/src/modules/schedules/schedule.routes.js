const express = require('express');
const router = express.Router({ mergeParams: true });
const { authenticate, authorize, tenantIsolation } = require('../../middlewares/auth.middleware');
const { requireModule } = require('../../middlewares/module.middleware');
const ctrl = require('./schedule.controller');

// GET: wajib authenticate + tenantIsolation
// Data jadwal publik diakses via /api/public/mosques/:mosqueId/schedules
router.get('/',          authenticate, authorize('ADMIN_MASJID', 'ADMIN_PLATFORM'), tenantIsolation, requireModule('SCHEDULES'), ctrl.getSchedules);
router.post('/',         authenticate, authorize('ADMIN_MASJID', 'ADMIN_PLATFORM'), tenantIsolation, requireModule('SCHEDULES'), ctrl.createSchedule);
router.put('/:scheduleId',  authenticate, authorize('ADMIN_MASJID', 'ADMIN_PLATFORM'), tenantIsolation, requireModule('SCHEDULES'), ctrl.updateSchedule);
router.delete('/:scheduleId', authenticate, authorize('ADMIN_MASJID', 'ADMIN_PLATFORM'), tenantIsolation, requireModule('SCHEDULES'), ctrl.deleteSchedule);

module.exports = router;
