const express = require('express');
const router = express.Router();
const ctrl = require('./public.controller');
const articleCtrl = require('../articles/article.controller');

// Semua endpoint publik tidak memerlukan autentikasi
router.get('/mosques',                                    ctrl.getPublicMosques);
router.get('/articles',                                   articleCtrl.getPublicArticles);
router.get('/articles/:slugOrId',                         articleCtrl.getPublicArticleBySlugOrId);
router.get('/mosques/:mosqueId',                          ctrl.getPublicMosqueProfile);
router.get('/mosques/:mosqueId/activities',               ctrl.getPublicActivities);
router.get('/mosques/:mosqueId/announcements',            ctrl.getPublicAnnouncements);
router.get('/mosques/:mosqueId/schedules',                ctrl.getPublicSchedules);
router.get('/mosques/:mosqueId/study-sessions',           ctrl.getPublicStudySessions);

module.exports = router;

