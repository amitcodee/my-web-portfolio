// Serves the portfolio and emails each contact form enquiry.
// Settings come from environment variables: see .env.example.
const http = require('http');
const fs = require('fs');
const path = require('path');
const nodemailer = require('nodemailer');

const PORT = process.env.PORT || 3000;
const ROOT = __dirname;
const MAIL_TO = process.env.MAIL_TO || 'akamitt.kumar@gmail.com';
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.ico': 'image/x-icon'
};

// MAIL_DRY_RUN=1 builds the email without sending it (for local tests).
const transport = process.env.MAIL_DRY_RUN
  ? nodemailer.createTransport({ streamTransport: true, buffer: true })
  : nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
    });

// At most 5 enquiries per visitor every 10 minutes
const recent = new Map();
function tooMany(ip) {
  const now = Date.now();
  const times = (recent.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  times.push(now);
  recent.set(ip, times);
  return times.length > 5;
}

const oneLine = (value, max) => String(value || '').replace(/[\r\n]+/g, ' ').trim().slice(0, max);

function reply(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 20000) { reject(new Error('too large')); req.destroy(); }
    });
    req.on('end', () => { try { resolve(JSON.parse(body)); } catch (error) { reject(error); } });
    req.on('error', reject);
  });
}

async function contact(req, res) {
  const ip = oneLine(req.headers['x-forwarded-for'], 100).split(',')[0] || req.socket.remoteAddress;
  if (tooMany(ip)) return reply(res, 429, { error: 'Too many messages. Please try again later.' });

  let data;
  try { data = await readJson(req); } catch (error) { return reply(res, 400, { error: 'The message could not be read.' }); }
  if (data.website) return reply(res, 200, { ok: true }); // hidden field: only bots fill it in

  const name = oneLine(data.name, 100);
  const email = oneLine(data.email, 200);
  const phone = oneLine(data.phone, 40);
  const topic = oneLine(data.topic, 60);
  const start = oneLine(data.start, 60);
  const message = String(data.message || '').trim().slice(0, 5000);
  if (!name || !message || !/^[^ @]+@[^ @]+\.[^ @]+$/.test(email)) {
    return reply(res, 400, { error: 'Please add your name, a correct email and a short message.' });
  }

  try {
    await transport.sendMail({
      from: `"Portfolio enquiry" <${process.env.MAIL_FROM || process.env.SMTP_USER || MAIL_TO}>`,
      to: MAIL_TO,
      replyTo: `"${name.replace(/"/g, '')}" <${email}>`,
      subject: `Project enquiry: ${topic || 'Website'} (${name})`,
      text: `${message}\n\nNeed: ${topic}\nStart: ${start}\nName: ${name}\nEmail: ${email}\nPhone: ${phone || 'not given'}`
    });
    reply(res, 200, { ok: true });
  } catch (error) {
    console.error('Email failed:', error.message);
    reply(res, 502, { error: 'The message could not be sent. Please email or call me directly.' });
  }
}

function sendFile(req, res) {
  let url;
  try { url = decodeURIComponent(req.url.split('?')[0]); } catch (error) { url = ''; }
  // Resolve the path first, so "/images/../server.js" cannot reach files outside the public folders.
  const file = path.normalize(path.join(ROOT, url === '/' ? 'index.html' : url));
  const inside = path.relative(ROOT, file).split(path.sep);
  const allowed = url === '/' || (['css', 'js', 'images'].includes(inside[0]) && !inside.includes('..'));
  if (!allowed || !TYPES[path.extname(file)]) {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    return res.end('Not found');
  }
  fs.readFile(file, (error, content) => {
    if (error) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)], 'Cache-Control': url === '/' ? 'no-cache' : 'public, max-age=86400' });
    res.end(content);
  });
}

http.createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/api/contact') return contact(req, res);
  if (req.method === 'GET' && req.url === '/health') return reply(res, 200, { ok: true });
  if (req.method === 'GET' || req.method === 'HEAD') return sendFile(req, res);
  res.writeHead(405); res.end();
}).listen(PORT, () => console.log(`Portfolio running on port ${PORT}`));
