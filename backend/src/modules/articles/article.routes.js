const express = require('express');
const router = express.Router({ mergeParams: true });
const { authenticate, authorize, tenantIsolation } = require('../../middlewares/auth.middleware');
const { requireModule } = require('../../middlewares/module.middleware');
const ctrl = require('./article.controller');

router.use(authenticate, authorize('ADMIN_MASJID', 'ADMIN_PLATFORM'), tenantIsolation, requireModule('NEWS'));

router.get('/', ctrl.getMosqueArticles);
router.post('/', ctrl.createArticle);
router.put('/:articleId', ctrl.updateArticle);
router.delete('/:articleId', ctrl.deleteArticle);

module.exports = router;

