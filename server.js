const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

function scorePasswordLocal(password) {
  const scores = {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[!@#$%^&*()_=+\[\]{};:'"\\|,.<>\/?~-]/.test(password),
  };
  const passed = Object.values(scores).filter(Boolean).length;
  let total = password.length * 4;
  total += scores.upper ? 10 : 0;
  total += scores.lower ? 10 : 0;
  total += scores.number ? 10 : 0;
  total += scores.special ? 15 : 0;
  total += passed >= 4 && password.length >= 12 ? 20 : 0;
  total = Math.min(Math.max(total, 0), 100);
  return { scores, total };
}

function calculateEntropyLocal(password) {
  const pool =
    (/[a-z]/.test(password) ? 26 : 0) +
    (/[A-Z]/.test(password) ? 26 : 0) +
    (/[0-9]/.test(password) ? 10 : 0) +
    (/[!@#$%^&*()_=+\[\]{};:'"\\|,.<>\/?~-]/.test(password) ? 32 : 0);
  if (!password || pool === 0) return 0;
  return Math.round(password.length * Math.log2(pool));
}

function formatTimeLocal(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return 'Instant or invalid';
  const minutes = seconds / 60;
  const hours = minutes / 60;
  const days = hours / 24;
  const years = days / 365;
  if (years >= 1) return `${years.toFixed(2)} years`;
  if (days >= 1) return `${days.toFixed(1)} days`;
  if (hours >= 1) return `${hours.toFixed(1)} hours`;
  if (minutes >= 1) return `${minutes.toFixed(1)} minutes`;
  return `${seconds.toFixed(1)} seconds`;
}

function crackTimeSecondsLocal(entropy) {
  const guessesPerSecond = 1e10;
  return Math.pow(2, entropy) / guessesPerSecond;
}

function xorEncryptLocal(text, key) {
  const result = [];
  for (let i = 0; i < text.length; i += 1) {
    result.push(String.fromCharCode(text.charCodeAt(i) ^ key.charCodeAt(i % key.length)));
  }
  return Buffer.from(result.join('')).toString('base64');
}

function xorDecryptLocal(cipherText, key) {
  try {
    const decoded = Buffer.from(cipherText, 'base64').toString('binary');
    return decoded
      .split('')
      .map((char, index) => String.fromCharCode(char.charCodeAt(0) ^ key.charCodeAt(index % key.length)))
      .join('');
  } catch (err) {
    return '';
  }
}

app.post('/api/check', (req, res) => {
  const { password = '' } = req.body || {};
  const { scores, total } = scorePasswordLocal(password);
  const entropy = calculateEntropyLocal(password);
  const crackSeconds = crackTimeSecondsLocal(entropy);
  const crackTime = formatTimeLocal(crackSeconds);
  const strengthLabel =
    total >= 80 ? 'Strong' : total >= 60 ? 'Good' : total >= 40 ? 'Fair' : total >= 20 ? 'Weak' : 'Very Weak';
  res.json({ scores, total, entropy, crackTime, strengthLabel });
});

app.post('/api/generate', (req, res) => {
  const sets = [
    'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    'abcdefghijklmnopqrstuvwxyz',
    '0123456789',
    '!@#$%^&*()-_=+[]{};:\\|,.<>?/',
  ];
  const length = 20;
  let password = '';
  for (let i = 0; i < length; i += 1) {
    const set = sets[i % sets.length];
    password += set[Math.floor(Math.random() * set.length)];
  }
  password = password.split('').sort(() => Math.random() - 0.5).join('');
  res.json({ password });
});

app.post('/api/encrypt', (req, res) => {
  const { text = '', key = 'ProDigyKey' } = req.body || {};
  if (!text) return res.status(400).json({ error: 'text required' });
  const cipher = xorEncryptLocal(text, key);
  res.json({ cipher: `PGI:${cipher}` });
});

app.post('/api/decrypt', (req, res) => {
  const { cipher = '', key = 'ProDigyKey' } = req.body || {};
  if (!cipher) return res.status(400).json({ error: 'cipher required' });
  const trimmed = cipher.startsWith('PGI:') ? cipher.slice(4) : cipher;
  const text = xorDecryptLocal(trimmed, key);
  if (!text) return res.status(400).json({ error: 'unable to decrypt' });
  res.json({ text });
});

// Serve static files from current directory
app.use(express.static(path.join(__dirname, '/')));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Server listening on http://localhost:${PORT}`);
});
