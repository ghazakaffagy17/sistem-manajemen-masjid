const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../../middlewares/auth.middleware');
const ctrl = require('./module.controller');

// Katalog modul
router.get('/', ctrl.getAllModules);
router.post('/', authenticate, authorize('ADMIN_PLATFORM'), ctrl.createSystemModule);

// Permohonan tambahan modul (diletakkan sebelum /:moduleId agar 'requests' tidak tertangkap parameter)
router.get('/requests', authenticate, authorize('ADMIN_MASJID', 'ADMIN_PLATFORM'), ctrl.getModuleRequests);
router.post('/requests', authenticate, authorize('ADMIN_MASJID', 'ADMIN_PLATFORM'), ctrl.createModuleRequest);
router.post('/requests/:requestId/review', authenticate, authorize('ADMIN_PLATFORM'), ctrl.reviewModuleRequest);

router.get('/:moduleId', authenticate, authorize('ADMIN_PLATFORM'), ctrl.getModuleById);

module.exports = router;
