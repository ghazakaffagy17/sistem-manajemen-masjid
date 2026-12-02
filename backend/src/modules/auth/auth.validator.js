const { body } = require('express-validator');

const loginValidator = [
  body('email').trim().isEmail().withMessage('Format email tidak valid.'),
  body('password').notEmpty().withMessage('Password tidak boleh kosong.'),
];

const registerValidator = [
  body('name').trim().notEmpty().isLength({ min: 2, max: 150 }).withMessage('Nama minimal 2 karakter.'),
  body('email').trim().isEmail().withMessage('Format email tidak valid.'),
  body('password').isLength({ min: 6 }).withMessage('Password minimal 6 karakter.'),
  body('phone').trim().notEmpty().withMessage('Nomor HP tidak boleh kosong.'),
  body('mosque_id').notEmpty().withMessage('Silakan pilih masjid afiliasi.'),
];

const registerMosqueValidator = [
  body('mosque_name').trim().notEmpty().isLength({ min: 3 }).withMessage('Nama masjid minimal 3 karakter.'),
  body('mosque_type').isIn(['Masjid Umum','Masjid Kampus','Masjid Pesantren']).withMessage('Tipe masjid tidak valid.'),
  body('address').trim().notEmpty().withMessage('Alamat wajib diisi.'),
  body('city').trim().notEmpty().withMessage('Kota wajib diisi.'),
  body('district').optional({ values: 'falsy' }).trim().isLength({ max: 100 }).withMessage('Kecamatan maksimal 100 karakter.'),
  body('province').trim().notEmpty().withMessage('Provinsi wajib diisi.'),
  body('google_maps_url').optional({ values: 'falsy' }).trim().isLength({ max: 1000 }).withMessage('Link Google Maps terlalu panjang.'),
  body('latitude').optional({ values: 'null' }).isFloat({ min: -90, max: 90 }).withMessage('Latitude harus antara -90 dan 90.'),
  body('longitude').optional({ values: 'null' }).isFloat({ min: -180, max: 180 }).withMessage('Longitude harus antara -180 dan 180.'),
  body('timezone').optional({ values: 'null' }).isIn(['Asia/Jakarta', 'Asia/Makassar', 'Asia/Jayapura']).withMessage('Zona waktu tidak valid.'),
  body('admin_name').trim().notEmpty().withMessage('Nama pengelola wajib diisi.'),
  body('admin_email').trim().isEmail().withMessage('Email pengelola tidak valid.'),
  body('admin_password').isLength({ min: 6 }).withMessage('Password pengelola minimal 6 karakter.'),
  body('admin_phone').trim().notEmpty().withMessage('Nomor HP pengelola wajib diisi.'),
];

const changePasswordValidator = [
  body('current_password').notEmpty().withMessage('Kata sandi saat ini wajib diisi.'),
  body('new_password').isLength({ min: 6 }).withMessage('Kata sandi baru minimal 6 karakter.'),
  body('confirm_password').custom((val, { req }) => {
    if (val !== req.body.new_password) {
      throw new Error('Konfirmasi kata sandi baru tidak cocok.');
    }
    return true;
  }),
];

const updateProfileValidator = [
  body('name').trim().notEmpty().withMessage('Nama lengkap wajib diisi.').isLength({ min: 2, max: 150 }).withMessage('Nama minimal 2 karakter.'),
  body('email').optional().trim().isEmail().withMessage('Format email tidak valid.'),
  body('phone').optional().trim(),
];

const forgotPasswordValidator = [
  body('email').trim().isEmail().withMessage('Format email tidak valid.'),
  body('role')
    .optional()
    .isIn(['ADMIN_PLATFORM', 'ADMIN_MASJID', 'JAMAAH', 'JEMAAH'])
    .withMessage('Peran akun tidak valid.'),
];

const resetPasswordValidator = [
  body('email').trim().isEmail().withMessage('Format email tidak valid.'),
  body('reset_token').notEmpty().withMessage('Token verifikasi reset wajib disertakan.'),
  body('verification_code')
    .trim()
    .isLength({ min: 6, max: 6 })
    .withMessage('Kode verifikasi email harus 6 digit.'),
  body('new_password').isLength({ min: 6 }).withMessage('Kata sandi baru minimal 6 karakter.'),
  body('confirm_password').custom((val, { req }) => {
    if (val !== req.body.new_password) {
      throw new Error('Konfirmasi kata sandi baru tidak cocok.');
    }
    return true;
  }),
];

const requestMosqueAccessValidator = [
  body('mosque_id').trim().notEmpty().withMessage('Masjid tujuan wajib dipilih.'),
  body('applicant_name')
    .trim()
    .isLength({ min: 2, max: 150 })
    .withMessage('Nama pemohon minimal 2 karakter.'),
  body('applicant_email').trim().isEmail().withMessage('Format email pemohon tidak valid.'),
  body('applicant_phone').trim().notEmpty().withMessage('Nomor WhatsApp/telepon wajib diisi.'),
  body('password').isLength({ min: 6 }).withMessage('Kata sandi login minimal 6 karakter.'),
  body('position').optional().trim(),
  body('notes').optional().trim(),
];

module.exports = {
  loginValidator,
  registerValidator,
  registerMosqueValidator,
  changePasswordValidator,
  updateProfileValidator,
  forgotPasswordValidator,
  resetPasswordValidator,
  requestMosqueAccessValidator,
};

