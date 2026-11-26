const express = require('express');
const router = express.Router({ mergeParams: true });
const { authenticate, authorize, tenantIsolation } = require('../../middlewares/auth.middleware');
const { requireModule } = require('../../middlewares/module.middleware');
const ctrl = require('./activity.controller');

// GET list dan GET detail: wajib authenticate + tenantIsolation
// (data aktivitas masjid bersifat semi-privat — hanya admin masjid sendiri atau admin platform)
// Catatan: data publik diakses via /api/public/mosques/:mosqueId/activities (tanpa auth)
router.get('/', authenticate, authorize('ADMIN_MASJID', 'ADMIN_PLATFORM'), tenantIsolation, requireModule('ACTIVITIES'), ctrl.getActivities);
router.get('/:activityId', authenticate, authorize('ADMIN_MASJID', 'ADMIN_PLATFORM'), tenantIsolation, requireModule('ACTIVITIES'), ctrl.getActivityById);
router.post('/', authenticate, authorize('ADMIN_MASJID', 'ADMIN_PLATFORM'), tenantIsolation, requireModule('ACTIVITIES'), ctrl.createActivity);
router.put('/:activityId', authenticate, authorize('ADMIN_MASJID', 'ADMIN_PLATFORM'), tenantIsolation, requireModule('ACTIVITIES'), ctrl.updateActivity);
router.delete('/:activityId', authenticate, authorize('ADMIN_MASJID', 'ADMIN_PLATFORM'), tenantIsolation, requireModule('ACTIVITIES'), ctrl.deleteActivity);

// Jamaah: register/cancel kegiatan
router.post('/:activityId/register', authenticate, authorize('JEMAAH'), ctrl.registerForActivity);
router.delete('/:activityId/register', authenticate, authorize('JEMAAH'), ctrl.cancelRegistration);

module.exports = router;
