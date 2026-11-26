const express = require('express');
const router = express.Router({ mergeParams: true });
const { authenticate, authorize, tenantIsolation } = require('../../middlewares/auth.middleware');
const ctrl = require('./study_session.controller');

// GET: wajib authenticate + tenantIsolation
// Data kajian publik diakses via /api/public/mosques/:mosqueId/study-sessions
router.get('/',        authenticate, authorize('ADMIN_MASJID', 'ADMIN_PLATFORM'), tenantIsolation, ctrl.getStudySessions);
router.post('/',       authenticate, authorize('ADMIN_MASJID', 'ADMIN_PLATFORM'), tenantIsolation, ctrl.createStudySession);
router.put('/:sessionId',  authenticate, authorize('ADMIN_MASJID', 'ADMIN_PLATFORM'), tenantIsolation, ctrl.updateStudySession);
router.delete('/:sessionId', authenticate, authorize('ADMIN_MASJID', 'ADMIN_PLATFORM'), tenantIsolation, ctrl.deleteStudySession);

module.exports = router;
