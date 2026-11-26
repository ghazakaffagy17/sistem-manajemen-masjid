const express = require('express');
const router = express.Router();
const { authenticate, authorize, tenantIsolation } = require('../../middlewares/auth.middleware');
const ctrl = require('./mosque.controller');

// Publik: daftar masjid (untuk portal publik dan daftar masjid jamaah)
router.get('/', ctrl.getAllMosques);

// Admin Platform: Permohonan Pendaftaran Masjid Baru
router.get('/registration-requests', authenticate, authorize('ADMIN_PLATFORM'), ctrl.getRegistrationRequests);
router.post('/registration-requests/:requestId/approve', authenticate, authorize('ADMIN_PLATFORM'), ctrl.approveRegistrationRequest);
router.post('/registration-requests/:requestId/reject', authenticate, authorize('ADMIN_PLATFORM'), ctrl.rejectRegistrationRequest);

router.get('/:mosqueId', ctrl.getMosqueById);

// Admin Platform: CRUD masjid
router.post('/', authenticate, authorize('ADMIN_PLATFORM'), ctrl.createMosque);
router.put('/:mosqueId', authenticate, authorize('ADMIN_PLATFORM', 'ADMIN_MASJID'), tenantIsolation, ctrl.updateMosque);
router.delete('/:mosqueId', authenticate, authorize('ADMIN_PLATFORM'), ctrl.deleteMosque);

// Konfigurasi modul masjid
router.get('/:mosqueId/modules', authenticate, authorize('ADMIN_PLATFORM', 'ADMIN_MASJID'), tenantIsolation, ctrl.getMosqueModules);
router.put('/:mosqueId/modules/:moduleId', authenticate, authorize('ADMIN_PLATFORM', 'ADMIN_MASJID'), tenantIsolation, ctrl.updateMosqueModule);

module.exports = router;

