const nodemailer = require('nodemailer');

const clean = (value) => typeof value === 'string' ? value.trim() : '';

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const body = req.body || {};
  // Quietly accept bot submissions caught by the hidden honeypot field.
  if (clean(body.website)) return res.status(200).json({ success: true });

  const name = clean(body.name);
  const email = clean(body.email);
  const subject = clean(body.subject);
  const message = clean(body.message);

  if (!name || !email || !subject || !message) {
    return res.status(400).json({ error: 'Please complete every field.' });
  }
  if (name.length > 80 || email.length > 120 || subject.length > 120 || message.length > 3000) {
    return res.status(400).json({ error: 'One or more fields are too long.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  const required = [
    'OWNER_EMAIL', 'SMTP_HOST', 'SMTP_USER', 'SMTP_PASS'
  ];
  const missing = required.filter((key) => !process.env[key]);
  if (missing.length) {
    console.error('Missing contact configuration:', missing.join(', '));
    return res.status(503).json({ error: 'Contact notifications are not fully configured yet. Please try again later.' });
  }

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: String(process.env.SMTP_SECURE || 'false') === 'true',
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
    });
    await transporter.sendMail({
      from: process.env.MAIL_FROM || process.env.SMTP_USER,
      to: process.env.OWNER_EMAIL,
      replyTo: email,
      subject: `Portfolio enquiry: ${subject}`,
      text: `New portfolio message\n\nName: ${name}\nEmail: ${email}\nSubject: ${subject}\n\nMessage:\n${message}`
    });

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Contact notification failed:', error.message);
    return res.status(502).json({ error: 'Message could not be sent. Please try again later.' });
  }
};
