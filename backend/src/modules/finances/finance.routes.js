const express = require('express');
const router = express.Router({ mergeParams: true });
const { authenticate, authorize, tenantIsolation } = require('../../middlewares/auth.middleware');
const { requireModule } = require('../../middlewares/module.middleware');
const ctrl = require('./finance.controller');

router.get('/',        authenticate, authorize('ADMIN_MASJID','ADMIN_PLATFORM'), tenantIsolation, requireModule('FINANCE'), ctrl.getFinances);
router.get('/summary', authenticate, authorize('ADMIN_MASJID','ADMIN_PLATFORM'), tenantIsolation, requireModule('FINANCE'), ctrl.getFinanceSummary);
router.post('/',       authenticate, authorize('ADMIN_MASJID','ADMIN_PLATFORM'), tenantIsolation, requireModule('FINANCE'), ctrl.createFinance);
router.delete('/:financeId', authenticate, authorize('ADMIN_MASJID','ADMIN_PLATFORM'), tenantIsolation, requireModule('FINANCE'), ctrl.deleteFinance);

module.exports = router;

