const express = require('express');
const router = express.Router({ mergeParams: true });
const { authenticate, authorize, tenantIsolation } = require('../../middlewares/auth.middleware');
const { requireModule } = require('../../middlewares/module.middleware');
const ctrl = require('./zakat.controller');

router.get('/', authenticate, authorize('ADMIN_MASJID', 'ADMIN_PLATFORM'), tenantIsolation, requireModule('ZAKAT'), ctrl.getZakatRecords);
router.post('/', authenticate, authorize('ADMIN_MASJID', 'ADMIN_PLATFORM'), tenantIsolation, requireModule('ZAKAT'), ctrl.createZakatRecord);
router.put('/:recordId', authenticate, authorize('ADMIN_MASJID', 'ADMIN_PLATFORM'), tenantIsolation, requireModule('ZAKAT'), ctrl.updateZakatRecord);
router.delete('/:recordId', authenticate, authorize('ADMIN_MASJID', 'ADMIN_PLATFORM'), tenantIsolation, requireModule('ZAKAT'), ctrl.deleteZakatRecord);

module.exports = router;

