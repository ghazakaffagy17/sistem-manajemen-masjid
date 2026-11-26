const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../../middlewares/auth.middleware');
const ctrl = require('./follow.controller');

// Semua endpoint follows memerlukan autentikasi jamaah
router.use(authenticate);
router.use(authorize('JEMAAH'));

router.post('/:mosqueId', ctrl.followMosque);
router.delete('/:mosqueId', ctrl.unfollowMosque);
router.get('/my-mosques', ctrl.getMyMosques);
router.get('/check/:mosqueId', ctrl.checkFollow);
router.get('/feed', ctrl.getFeed);

module.exports = router;

