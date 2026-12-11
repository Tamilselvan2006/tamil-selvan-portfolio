require("dotenv").config();
const express = require("express");
const nodemailer = require("nodemailer");
const path = require("path");

const app = express();
app.use(express.json({ limit: "20kb" }));
app.use(express.static(path.join(__dirname, "..")));

const PORT = process.env.PORT || 3000;
const OWNER_EMAIL = process.env.OWNER_EMAIL;

function clean(value) {
  return typeof value === "string" ? value.trim() : "";
}

app.post("/api/contact", async (req, res) => {
  const name = clean(req.body.name);
  const email = clean(req.body.email);
  const subject = clean(req.body.subject);
  const message = clean(req.body.message);

  if (!name || !email || !subject || !message) {
    return res.status(400).json({ error: "Please complete every field." });
  }
  if (name.length > 80 || email.length > 120 || subject.length > 120 || message.length > 3000) {
    return res.status(400).json({ error: "One or more fields are too long." });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: "Please enter a valid email address." });
  }

  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS || !OWNER_EMAIL) {
    return res.status(503).json({
      error: "Email service is not configured yet. Please email tamil2006selva@gmail.com directly."
    });
  }

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: String(process.env.SMTP_SECURE || "false") === "true",
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
    });
    await transporter.sendMail({
      from: process.env.MAIL_FROM || process.env.SMTP_USER,
      to: OWNER_EMAIL,
      replyTo: email,
      subject: `Portfolio enquiry: ${subject}`,
      text: `New portfolio message\n\nName: ${name}\nEmail: ${email}\nSubject: ${subject}\n\nMessage:\n${message}`
    });
    return res.status(200).json({ success: true });
  } catch (error) {
    console.error("Email delivery failed:", error.message);
    return res.status(502).json({ error: "Message could not be sent. Please try again later." });
  }
});

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.listen(PORT, () => console.log(`Portfolio server running on port ${PORT}`));
