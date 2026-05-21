const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: Number(process.env.SMTP_PORT) || 587,
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const sendEmail = async ({ to, subject, text, html }) => {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.log('[Email] SMTP not configured — skipping email');
    return false;
  }
  try {
    await transporter.sendMail({
      from: `"E-Commerce Platform" <${process.env.SMTP_USER}>`,
      to,
      subject,
      text,
      html,
    });
    console.log(`[Email] Sent to ${to}: "${subject}"`);
    return true;
  } catch (err) {
    console.error('[Email] Failed:', err.message);
    return false;
  }
};

const sendLoginAlert = async (user) => {
  return sendEmail({
    to: user.email,
    subject: 'Login Notification — E-Commerce Platform',
    text: `Hi ${user.name},\n\nYour account was just logged into successfully.\n\nIf this was you, no action is needed.\nIf you didn't make this login, please contact support immediately.\n\nE-Commerce Management Platform`,
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:0 auto;border:1px solid #e5e7eb;border-radius:12px;padding:24px">
        <h2 style="color:#111827;margin:0 0 8px">Login Notification</h2>
        <p style="color:#6b7280;font-size:14px">Hi <strong>${user.name}</strong>,</p>
        <p style="color:#6b7280;font-size:14px">Your account was just logged into successfully.</p>
        <div style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;padding:12px;margin:16px 0">
          <p style="margin:0 0 4px;font-size:13px;color:#6b7280">Account</p>
          <p style="margin:0;font-size:15px;color:#111827">${user.email}</p>
        </div>
        <p style="color:#6b7280;font-size:13px">If this was you, no action is needed.<br>If you didn't make this login, please contact support immediately.</p>
        <hr style="border:none;border-top:1px solid #e5e7eb;margin:16px 0">
        <p style="color:#9ca3af;font-size:12px;text-align:center">E-Commerce Management Platform</p>
      </div>
    `,
  });
};

module.exports = { sendEmail, sendLoginAlert };
