const { validationResult } = require('express-validator');

/**
 * Middleware: Periksa hasil validasi express-validator
 * Jika ada error, kembalikan 422 dengan daftar error
 */
function validateRequest(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({
      success: false,
      message: 'Validasi input gagal.',
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
}

module.exports = { validateRequest };

