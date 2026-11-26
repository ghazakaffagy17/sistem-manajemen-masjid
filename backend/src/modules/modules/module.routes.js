const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../../middlewares/auth.middleware');
const ctrl = require('./module.controller');

router.get('/', ctrl.getAllModules);
router.get('/:moduleId', authenticate, authorize('ADMIN_PLATFORM'), ctrl.getModuleById);

module.exports = router;

