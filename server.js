'use strict';
const path = require('node:path');
const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const app = express();
const PORT = Number(process.env.PORT || 3000);
const PUBLIC_DIR = path.join(__dirname, 'public');

app.disable('x-powered-by');
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:', "https://images.unsplash.com"],
      fontSrc: ["'self'", 'data:', "https://fonts.gstatic.com"],
      connectSrc: ["'self'"],
      objectSrc: ["'none'"],
      upgradeInsecureRequests: []
    }
  },
  crossOriginEmbedderPolicy: false
}));
app.use(express.json({ limit: '12kb', type: 'application/json' }));
app.use(express.static(PUBLIC_DIR, { extensions: ['html'], maxAge: process.env.NODE_ENV === 'production' ? '1h' : 0 }));

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many enquiries from this connection. Please try again in 15 minutes.' }
});

app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'portfolio-api' }));

app.post('/api/contact', contactLimiter, async (req, res) => {
  const { name, email, subject, message, website } = req.body || {};
  // Honeypot: bots often fill hidden fields. Return a success-shaped response without sending.
  if (typeof website === 'string' && website.trim()) return res.status(200).json({ ok: true });

  const clean = value => typeof value === 'string' ? value.trim() : '';
  const safeName = clean(name);
  const safeEmail = clean(email);
  const safeSubject = clean(subject);
  const safeMessage = clean(message);
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (safeName.length < 2 || safeName.length > 80) return res.status(400).json({ error: 'Please enter a name between 2 and 80 characters.' });
  if (safeEmail.length > 254 || !emailPattern.test(safeEmail)) return res.status(400).json({ error: 'Please enter a valid email address.' });
  if (safeSubject.length < 3 || safeSubject.length > 120) return res.status(400).json({ error: 'Please enter a subject between 3 and 120 characters.' });
  if (safeMessage.length < 10 || safeMessage.length > 4000) return res.status(400).json({ error: 'Please enter a message between 10 and 4000 characters.' });

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  const from = process.env.CONTACT_FROM_EMAIL;
  if (!apiKey || !to || !from) {
    console.error('Contact service is not configured: set RESEND_API_KEY, CONTACT_TO_EMAIL and CONTACT_FROM_EMAIL.');
    return res.status(503).json({ error: 'The contact service is temporarily unavailable. Please email directly using the address above.' });
  }

  try {
    const emailResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: safeEmail,
        subject: `Portfolio enquiry: ${safeSubject}`,
        text: `New portfolio enquiry\n\nName: ${safeName}\nEmail: ${safeEmail}\nSubject: ${safeSubject}\n\nMessage:\n${safeMessage}`
      })
    });
    if (!emailResponse.ok) {
      const detail = await emailResponse.text();
      console.error('Email provider rejected the enquiry:', emailResponse.status, detail.slice(0, 500));
      return res.status(502).json({ error: 'We could not deliver your enquiry right now. Please email directly instead.' });
    }
    return res.status(200).json({ ok: true, message: 'Enquiry sent successfully.' });
  } catch (error) {
    console.error('Contact delivery failed:', error.message);
    return res.status(502).json({ error: 'Message delivery failed. Please try again or email directly.' });
  }
});

app.use((err, _req, res, _next) => {
  console.error(err.message);
  res.status(err.status || 500).json({ error: err.status === 413 ? 'Request is too large.' : 'Unexpected server error.' });
});

app.listen(PORT, '0.0.0.0', () => console.log(`Portfolio server listening on port ${PORT}`));
