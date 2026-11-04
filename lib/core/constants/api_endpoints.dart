/// Konfigurasi terpusat titik akhir REST API backend (Node.js + Express.js)
/// Digunakan saat beralih dari simulasi lokal ke integrasi server nyata.
class ApiEndpoints {
  // Base URL server Express.js
  static String baseUrl = 'http://localhost:5000/api';

  // Timeout konfigurasi HTTP
  static const Duration requestTimeout = Duration(seconds: 15);

  // Authentication endpoints
  static String login = '$baseUrl/auth/login';
  static String register = '$baseUrl/auth/register';
  static String me = '$baseUrl/auth/me';
  static String refreshToken = '$baseUrl/auth/refresh-token';

  // Mosque endpoints
  static String mosques = '$baseUrl/mosques';
  static String mosqueDetail(String id) => '$baseUrl/mosques/$id';
  static String mosqueModules(String id) => '$baseUrl/mosques/$id/modules';
  static String updateMosqueModule(String mosqueId, String moduleId) =>
      '$baseUrl/mosques/$mosqueId/modules/$moduleId';

  // System Modules endpoints
  static String modules = '$baseUrl/modules';
  static String moduleDetail(String id) => '$baseUrl/modules/$id';

  // User Management endpoints
  static String users = '$baseUrl/users';
  static String userDetail(String id) => '$baseUrl/users/$id';

  // Activity endpoints
  static String activities(String mosqueId) =>
      '$baseUrl/mosques/$mosqueId/activities';
  static String activityDetail(String mosqueId, String activityId) =>
      '$baseUrl/mosques/$mosqueId/activities/$activityId';

  // Finance endpoints
  static String finances(String mosqueId) =>
      '$baseUrl/mosques/$mosqueId/finances';
  static String financeDetail(String mosqueId, String financeId) =>
      '$baseUrl/mosques/$mosqueId/finances/$financeId';
  static String financeSummary(String mosqueId) =>
      '$baseUrl/mosques/$mosqueId/finances/summary';

  // Announcement endpoints
  static String announcements(String mosqueId) =>
      '$baseUrl/mosques/$mosqueId/announcements';
  static String announcementDetail(String mosqueId, String announcementId) =>
      '$baseUrl/mosques/$mosqueId/announcements/$announcementId';

  // Public Portal endpoints (No Auth)
  static String publicMosqueProfile(String mosqueId) =>
      '$baseUrl/public/mosques/$mosqueId';
  static String publicActivities(String mosqueId) =>
      '$baseUrl/public/mosques/$mosqueId/activities';
  static String publicAnnouncements(String mosqueId) =>
      '$baseUrl/public/mosques/$mosqueId/announcements';
}
