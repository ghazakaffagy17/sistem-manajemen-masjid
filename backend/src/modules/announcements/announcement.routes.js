const express = require('express');
const router = express.Router({ mergeParams: true });
const { authenticate, authorize, tenantIsolation } = require('../../middlewares/auth.middleware');
const { requireModule } = require('../../middlewares/module.middleware');
const ctrl = require('./announcement.controller');

// GET: wajib authenticate + tenantIsolation
// Data publik diakses via /api/public/mosques/:mosqueId/announcements
router.get('/',              authenticate, authorize('ADMIN_MASJID', 'ADMIN_PLATFORM'), tenantIsolation, requireModule('PUBLIC_INFO'), ctrl.getAnnouncements);
router.post('/',             authenticate, authorize('ADMIN_MASJID', 'ADMIN_PLATFORM'), tenantIsolation, requireModule('PUBLIC_INFO'), ctrl.createAnnouncement);
router.put('/:announcementId',  authenticate, authorize('ADMIN_MASJID', 'ADMIN_PLATFORM'), tenantIsolation, requireModule('PUBLIC_INFO'), ctrl.updateAnnouncement);
router.delete('/:announcementId', authenticate, authorize('ADMIN_MASJID', 'ADMIN_PLATFORM'), tenantIsolation, requireModule('PUBLIC_INFO'), ctrl.deleteAnnouncement);

module.exports = router;
