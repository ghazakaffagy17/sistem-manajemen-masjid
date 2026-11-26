const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../../middlewares/auth.middleware');
const ctrl = require('./article.controller');

router.use(authenticate, authorize('ADMIN_PLATFORM'));

router.get('/platform-recap', ctrl.getPlatformArticlesRecap);
router.delete('/platform-recap/:articleId', ctrl.deleteArticleAsPlatform);

module.exports = router;

