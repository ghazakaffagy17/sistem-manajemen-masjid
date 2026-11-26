const nodemailer = require('nodemailer');
const config = require('../config');

/**
 * Membuat transporter Nodemailer jika kredensial SMTP tersedia
 */
function createTransporter() {
  const { smtpHost, smtpPort, smtpSecure, smtpUser, smtpPass } = config.email;
  if (!smtpHost || !smtpUser || !smtpPass) {
    return null;
  }

  return nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpSecure, // true untuk 465, false untuk 587/lainnya
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
    tls: {
      rejectUnauthorized: false, // Menghindari isu self-signed cert pada server hosting
    },
  });
}

/**
 * Mengirim email kode verifikasi OTP (Lupa Password / Registrasi)
 * @param {Object} options
 * @param {string} options.to - Email penerima
 * @param {string} options.userName - Nama pengguna
 * @param {string} options.role - Role akun (ADMIN_PLATFORM, ADMIN_MASJID, JEMAAH)
 * @param {string} options.otpCode - 6 digit kode verifikasi
 * @param {string} [options.purpose] - Tujuan verifikasi ('PASSWORD_RESET' | 'REGISTRATION')
 * @param {number} [options.expiresInMinutes] - Masa berlaku kode dalam menit
 */
async function sendOtpEmail({
  to,
  userName = 'Pengguna',
  role = 'Pengguna',
  otpCode,
  purpose = 'PASSWORD_RESET',
  expiresInMinutes = 15,
}) {
  const isReset = purpose === 'PASSWORD_RESET';
  const roleTitle =
    role === 'ADMIN_PLATFORM'
      ? 'Admin Platform IMARUNA'
      : role === 'ADMIN_MASJID'
        ? 'Admin Pengurus Masjid'
        : 'Jamaah Masjid';

  const subject = isReset
    ? `[IMARUNA] Kode Verifikasi Reset Kata Sandi: ${otpCode}`
    : `[IMARUNA] Kode Verifikasi Pendaftaran Akun: ${otpCode}`;

  const purposeText = isReset
    ? 'permintaan reset kata sandi akun Anda di platform IMARUNA'
    : 'pendaftaran akun baru Anda di ekosistem digital masjid IMARUNA';

  const htmlContent = `
    <!DOCTYPE html>
    <html lang="id">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${subject}</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 20px; color: #1e293b; }
        .container { max-width: 560px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.06); border: 1px solid #e2e8f0; }
        .header { background: linear-gradient(135deg, #0B5137 0%, #0F6B48 100%); padding: 32px 24px; text-align: center; color: #ffffff; }
        .header h1 { margin: 0; font-size: 24px; font-weight: 700; letter-spacing: 0.5px; }
        .header p { margin: 6px 0 0; font-size: 13px; opacity: 0.9; }
        .content { padding: 32px 28px; line-height: 1.6; font-size: 14px; }
        .greeting { font-size: 16px; font-weight: 600; margin-bottom: 12px; color: #0f172a; }
        .otp-box { background: #f0fdf4; border: 2px dashed #0F6B48; border-radius: 12px; text-align: center; padding: 24px; margin: 24px 0; }
        .otp-label { font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 1.5px; color: #0B5137; margin-bottom: 8px; }
        .otp-code { font-size: 36px; font-weight: 800; letter-spacing: 8px; color: #0B5137; font-family: 'Courier New', Courier, monospace; margin: 0; }
        .otp-expiry { font-size: 12px; color: #64748b; margin-top: 10px; }
        .warning-box { background: #fffbeb; border-left: 4px solid #f59e0b; padding: 12px 16px; border-radius: 6px; font-size: 12px; color: #92400e; margin: 20px 0; }
        .footer { background: #f8fafc; border-top: 1px solid #e2e8f0; padding: 20px 24px; text-align: center; font-size: 12px; color: #94a3b8; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>IMARUNA</h1>
          <p>Sistem Tata Kelola Ekosistem Masjid Terpadu</p>
        </div>
        <div class="content">
          <div class="greeting">Assalamu'alaikum Warahmatullahi Wabarakatuh,</div>
          <p>Halo <strong>${userName}</strong> (${roleTitle}),</p>
          <p>Kami menerima ${purposeText}. Gunakan kode verifikasi di bawah ini untuk melanjutkan:</p>
          
          <div class="otp-box">
            <div class="otp-label">Kode Verifikasi Email Anda</div>
            <div class="otp-code">${otpCode}</div>
            <div class="otp-expiry">⏳ Berlaku selama <strong>${expiresInMinutes} menit</strong> ke depan</div>
          </div>

          <div class="warning-box">
            <strong>Penting:</strong> Jangan berikan kode ini kepada siapa pun, termasuk pihak yang mengatasnamakan pengurus masjid atau tim IMARUNA. Jika Anda tidak merasa melakukan permintaan ini, abaikan email ini dengan aman.
          </div>

          <p style="margin-top: 24px;">Wassalamu'alaikum Warahmatullahi Wabarakatuh,<br><strong>Tim Pengembang &amp; Administrator IMARUNA</strong></p>
        </div>
        <div class="footer">
          &copy; ${new Date().getFullYear()} IMARUNA — Ekosistem Masjid Terpadu. Seluruh hak cipta dilindungi undang-undang.
        </div>
      </div>
    </body>
    </html>
  `;

  const textContent = `Assalamu'alaikum ${userName},\n\nKode verifikasi Anda untuk IMARUNA (${roleTitle}) adalah: ${otpCode}\nKode ini berlaku selama ${expiresInMinutes} menit.\nJangan berikan kode ini kepada siapa pun.\n\nWassalamu'alaikum,\nTim IMARUNA`;

  const transporter = createTransporter();

  if (!transporter) {
    console.log(
      `\n[EMAIL SERVICE (SIMULATION)] SMTP belum dikonfigurasi di .env.\n` +
      `-> Tujuan: ${to} (${userName} / ${role})\n` +
      `-> Subjek: ${subject}\n` +
      `-> KODE OTP: [ ${otpCode} ] (Berlaku ${expiresInMinutes} menit)\n`
    );
    return {
      sent: false,
      simulated: true,
      message: 'SMTP belum diatur di .env. Kode OTP disimulasikan di konsol & preview response.',
    };
  }

  try {
    const info = await transporter.sendMail({
      from: `"${config.email.fromName}" <${config.email.fromAddress}>`,
      to,
      subject,
      text: textContent,
      html: htmlContent,
    });

    console.log(`[EMAIL SERVICE] Email berhasil terkirim ke ${to}: ${info.messageId}`);
    return {
      sent: true,
      simulated: false,
      messageId: info.messageId,
    };
  } catch (error) {
    console.error(`[EMAIL SERVICE ERROR] Gagal mengirim email ke ${to}:`, error.message);
    return {
      sent: false,
      simulated: false,
      error: error.message,
    };
  }
}

module.exports = {
  sendOtpEmail,
};

