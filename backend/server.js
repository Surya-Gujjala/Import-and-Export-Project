const express = require('express');
const bodyParser = require('body-parser');
const nodemailer = require('nodemailer');
const cors = require('cors');
const helmet = require('helmet');

const app = express();
app.use(helmet());
app.use(bodyParser.json());
app.use(cors());

const PORT = process.env.PORT || 8080;
const EMAIL_TO = process.env.EMAIL_TO; // your receiving email
const SMTP_HOST = process.env.SMTP_HOST;
const SMTP_PORT = process.env.SMTP_PORT || 587;
const SMTP_USER = process.env.SMTP_USER;
const SMTP_PASS = process.env.SMTP_PASS;

// Simple health
app.get('/health', (req, res) => res.json({ ok: true }));

// Contact endpoint
app.post('/api/contact', async (req, res) => {
  try {
    const { name, company, email, phone, message } = req.body;
    if (!name || !email || !phone || !message) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    if (!EMAIL_TO || !SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
      console.warn('Email is not fully configured on server. Contact emails will fail.');
      return res.status(500).json({ error: 'Email not configured on server' });
    }

    const transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT),
      secure: Number(SMTP_PORT) === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASS }
    });

    const text = [
      `Name: ${name}`,
      `Company: ${company || '-'}`,
      `Email: ${email}`,
      `Phone: ${phone}`,
      'Message:',
      `${message}`
    ].join('\n');

    await transporter.sendMail({
      from: `"Website Contact" <${SMTP_USER}>`,
      to: EMAIL_TO,
      subject: `New contact from ${name}`,
      text
    });

    return res.json({ success: true });
  } catch (err) {
    console.error('Failed to send contact email', err);
    return res.status(500).json({ error: 'Failed to send email' });
  }
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
