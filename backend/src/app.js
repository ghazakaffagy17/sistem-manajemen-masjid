const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const config = require('./config');
const { telemetryMiddleware } = require('./services/telemetry.service');

// Routes
const authRoutes = require('./modules/auth/auth.routes');
const mosqueRoutes = require('./modules/mosques/mosque.routes');
const moduleRoutes = require('./modules/modules/module.routes');
const userRoutes = require('./modules/users/user.routes');
const activityRoutes = require('./modules/activities/activity.routes');
const announcementRoutes = require('./modules/announcements/announcement.routes');
const financeRoutes = require('./modules/finances/finance.routes');
const inventoryRoutes = require('./modules/inventory/inventory.routes');
const scheduleRoutes = require('./modules/schedules/schedule.routes');
const studySessionRoutes = require('./modules/study_sessions/study_session.routes');
const articleRoutes = require('./modules/articles/article.routes');
const articlePlatformRoutes = require('./modules/articles/article.platform.routes');
const followRoutes = require('./modules/follows/follow.routes');
const notificationRoutes = require('./modules/notifications/notification.routes');
const dashboardRoutes = require('./modules/dashboard/dashboard.routes');
const zakatRoutes = require('./modules/zakat/zakat.routes');
const publicRoutes = require('./modules/public/public.routes');

const app = express();

// ── Security Headers ───────────────────────────────────────
app.use(helmet({ crossOriginEmbedderPolicy: false }));

// ── CORS ───────────────────────────────────────────────────
app.use(cors({
  origin: (origin, callback) => {
    // Izinkan tanpa origin (mobile/server-to-server), atau dari daftar origin
    if (!origin || config.cors.origin.includes(origin) || config.env === 'development') {
      return callback(null, true);
    }
    callback(new Error(`CORS: Origin ${origin} tidak diizinkan.`));
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));

// ── Body Parser ────────────────────────────────────────────
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

// ── HTTP Logger & Real-Time Performance Telemetry ──────────
if (config.env !== 'test') {
  app.use(morgan('[:date[iso]] :method :url :status :response-time ms'));
}
app.use(telemetryMiddleware);

// ── Health Check ───────────────────────────────────────────
app.get(['/health', '/api/health'], (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    env: config.env,
    uptime_seconds: Math.floor(process.uptime()),
  });
});

// ── API Routes ─────────────────────────────────────────────
const API = '/api';

app.use(`${API}/auth`, authRoutes);
app.use(`${API}/public`, publicRoutes);
app.use(`${API}/modules`, moduleRoutes);
app.use(`${API}/mosques`, mosqueRoutes);
app.use(`${API}/mosques/:mosqueId/activities`, activityRoutes);
app.use(`${API}/mosques/:mosqueId/announcements`, announcementRoutes);
app.use(`${API}/mosques/:mosqueId/finances`, financeRoutes);
app.use(`${API}/mosques/:mosqueId/zakat`, zakatRoutes);
app.use(`${API}/mosques/:mosqueId/inventory`, inventoryRoutes);
app.use(`${API}/mosques/:mosqueId/schedules`, scheduleRoutes);
app.use(`${API}/mosques/:mosqueId/study-sessions`, studySessionRoutes);
app.use(`${API}/mosques/:mosqueId/articles`, articleRoutes);
app.use(`${API}/articles`, articlePlatformRoutes);
app.use(`${API}/users`, userRoutes);
app.use(`${API}/follows`, followRoutes);
app.use(`${API}/notifications`, notificationRoutes);
app.use(`${API}/dashboard`, dashboardRoutes);

// ── 404 Handler ────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Endpoint ${req.method} ${req.path} tidak ditemukan.` });
});

// ── Global Error Handler ───────────────────────────────────
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error('[UNHANDLED ERROR]', err);
  if (err.type === 'entity.too.large' || err.status === 413) {
    return res.status(400).json({
      success: false,
      message: 'Ukuran foto melebihi batas maksimal 10 MB per foto.',
    });
  }
  const status = err.status || 500;
  res.status(status).json({
    success: false,
    message: err.message || 'Terjadi kesalahan pada server.',
  });
});

module.exports = app;

