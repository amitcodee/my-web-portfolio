// Serves the portfolio, saves each contact form enquiry in a database and emails it.
// Settings come from environment variables: see .env.example.
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { DatabaseSync } = require('node:sqlite');
const nodemailer = require('nodemailer');

const PORT = process.env.PORT || 3000;
const ROOT = __dirname;
const MAIL_TO = process.env.MAIL_TO || 'akamitt.kumar@gmail.com';
// Enquiries are kept in a SQLite file. On the server, DATA_DIR is a persistent volume.
const DATA_DIR = process.env.DATA_DIR || path.join(ROOT, 'data');
fs.mkdirSync(DATA_DIR, { recursive: true });
const db = new DatabaseSync(path.join(DATA_DIR, 'enquiries.db'));
db.exec(`CREATE TABLE IF NOT EXISTS enquiries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL,
  name TEXT NOT NULL, email TEXT NOT NULL, phone TEXT, topic TEXT, start TEXT, message TEXT NOT NULL,
  emailed INTEGER NOT NULL DEFAULT 0
)`);
const saveEnquiry = db.prepare('INSERT INTO enquiries (created_at, name, email, phone, topic, start, message) VALUES (?, ?, ?, ?, ?, ?, ?)');
const markEmailed = db.prepare('UPDATE enquiries SET emailed = 1 WHERE id = ?');
const listEnquiries = db.prepare('SELECT * FROM enquiries ORDER BY id DESC LIMIT 500');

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

  // Save first, so the enquiry is kept even if the email fails.
  let id;
  try {
    id = saveEnquiry.run(new Date().toISOString(), name, email, phone, topic, start, message).lastInsertRowid;
  } catch (error) {
    console.error('Saving failed:', error.message);
    return reply(res, 500, { error: 'The message could not be saved. Please email or call me directly.' });
  }
  reply(res, 200, { ok: true });

  try {
    await transport.sendMail({
      from: `"Portfolio enquiry" <${process.env.MAIL_FROM || process.env.SMTP_USER || MAIL_TO}>`,
      to: MAIL_TO,
      replyTo: `"${name.replace(/"/g, '')}" <${email}>`,
      subject: `Project enquiry: ${topic || 'Website'} (${name})`,
      text: `${message}\n\nNeed: ${topic}\nStart: ${start}\nName: ${name}\nEmail: ${email}\nPhone: ${phone || 'not given'}\n\nSaved as enquiry #${id}.`
    });
    markEmailed.run(id);
  } catch (error) {
    console.error(`Email failed for enquiry #${id}:`, error.message);
  }
}

// /admin lists the saved enquiries. It only works when ADMIN_PASSWORD is set, and asks for that password.
const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function admin(req, res) {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('Not found'); }
  const given = Buffer.from((req.headers.authorization || '').replace(/^Basic /, ''), 'base64').toString().split(':').slice(1).join(':');
  const hash = (value) => crypto.createHash('sha256').update(value).digest();
  if (!crypto.timingSafeEqual(hash(given), hash(password))) {
    res.writeHead(401, { 'WWW-Authenticate': 'Basic realm="Enquiries"', 'Content-Type': 'text/plain' });
    return res.end('Password needed');
  }
  const rows = listEnquiries.all().map((e) => `<tr><td>${e.id}</td><td>${escapeHtml(e.created_at.slice(0, 16).replace('T', ' '))}</td><td>${escapeHtml(e.name)}</td><td><a href="mailto:${escapeHtml(e.email)}">${escapeHtml(e.email)}</a></td><td>${escapeHtml(e.phone)}</td><td>${escapeHtml(e.topic)}</td><td>${escapeHtml(e.start)}</td><td class="msg">${escapeHtml(e.message)}</td><td>${e.emailed ? 'Yes' : 'No'}</td></tr>`).join('');
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Enquiries</title>
<style>body{font:15px/1.5 system-ui,sans-serif;margin:24px;color:#0f172a}table{border-collapse:collapse;width:100%}th,td{border:1px solid #e0e3ec;padding:8px 10px;text-align:left;vertical-align:top}th{background:#f1f2f9}.msg{white-space:pre-wrap;min-width:240px}.wrap{overflow-x:auto}</style></head>
<body><h1>Enquiries</h1><p>Newest first. Times are in UTC.</p><div class="wrap"><table><thead><tr><th>#</th><th>Received</th><th>Name</th><th>Email</th><th>Phone</th><th>Need</th><th>Start</th><th>Message</th><th>Emailed</th></tr></thead><tbody>${rows || '<tr><td colspan="9">No enquiries yet.</td></tr>'}</tbody></table></div></body></html>`);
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
  if (req.method === 'GET' && req.url.split('?')[0] === '/admin') return admin(req, res);
  if (req.method === 'GET' || req.method === 'HEAD') return sendFile(req, res);
  res.writeHead(405); res.end();
}).listen(PORT, () => console.log(`Portfolio running on port ${PORT}`));
