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
router.post('/mosques/:mosqueId/auto-donations/infaq',    ctrl.createPublicAutoInfaq);
router.post('/mosques/:mosqueId/auto-donations/zakat',    ctrl.createPublicAutoZakat);

// Smart Prayer Time & Geolocation API (Public Visitor Context + Mosque Context)
router.get('/prayer-times',                               ctrl.getPublicPrayerTimes);
router.get('/mosques/:mosqueId/prayer-times',             ctrl.getPublicMosquePrayerTimes);
router.get('/locations/reverse',                          ctrl.reverseGeocodeLocation);
router.get('/locations/cities',                           ctrl.listIndonesianCities);
router.post('/locations/resolve-maps-url',                ctrl.resolveMapsUrl);

module.exports = router;

