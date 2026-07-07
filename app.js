const passwordInput = document.getElementById('password');
const strengthLabel = document.getElementById('strengthLabel');
const entropyLabel = document.getElementById('entropyLabel');
const meterBar = document.querySelector('.meter-bar');
const feedbackText = document.getElementById('feedbackText');
const generateBtn = document.getElementById('generateBtn');
const copyBtn = document.getElementById('copyBtn');
const encryptBtn = document.getElementById('encryptBtn');
const decryptBtn = document.getElementById('decryptBtn');
const resultBox = document.getElementById('resultBox');
const secretKeyInput = document.getElementById('secretKey');
const criteria = {
  length: document.getElementById('criterion-length'),
  upper: document.getElementById('criterion-upper'),
  lower: document.getElementById('criterion-lower'),
  number: document.getElementById('criterion-number'),
  special: document.getElementById('criterion-special'),
};

const scorePercent = document.getElementById('scorePercent');
const crackTimeEl = document.getElementById('crackTime');
const suggestionsList = document.getElementById('suggestionsList');
const strengthBadge = document.getElementById('strengthBadge');
const entropySmall = document.getElementById('entropySmall');

const strengthLevels = [
  { label: 'Very Weak', color: '#ff3f6c', min: 0 },
  { label: 'Weak', color: '#ff8c00', min: 20 },
  { label: 'Fair', color: '#f7ff00', min: 40 },
  { label: 'Good', color: '#00ff88', min: 60 },
  { label: 'Strong', color: '#00d8ff', min: 80 },
];

// Local fallback functions (used if API is unavailable)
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

function crackTimeSecondsLocal(entropy) {
  const guessesPerSecond = 1e10;
  return Math.pow(2, entropy) / guessesPerSecond;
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

async function updateUI(password = '') {
  if (!password) {
    // reset UI
    strengthLabel.textContent = 'Strength: --';
    entropyLabel.textContent = 'Entropy: -- bits';
    meterBar.style.width = '0%';
    meterBar.style.background = '';
    feedbackText.textContent = 'Enter a password to receive feedback.';
    Object.values(criteria).forEach(el => {
      el.classList.remove('valid');
      el.querySelector('span').textContent = '';
    });
    return;
  }

  // Try API first
  try {
    const resp = await fetch('/api/check', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    if (!resp.ok) throw new Error('API error');
    const data = await resp.json();
    const { scores, total, entropy, crackTime, strengthLabel: sLabel } = data;
    const tierColor = total >= 80 ? '#00d8ff' : total >= 60 ? '#00ff88' : total >= 40 ? '#f7ff00' : total >= 20 ? '#ff8c00' : '#ff3f6c';
    strengthLabel.textContent = `Strength: ${sLabel}`;
    entropyLabel.textContent = `Entropy: ${entropy} bits`;
    scorePercent.textContent = `Score: ${total}%`;
    entropySmall.textContent = `Entropy: ${entropy} bits`;
    crackTimeEl.textContent = `Estimated crack time: ${crackTime}`;
    meterBar.style.width = `${total}%`;
    meterBar.style.background = `linear-gradient(90deg, ${tierColor}, ${tierColor})`;
    strengthBadge.textContent = sLabel;
    strengthBadge.style.background = tierColor;
    strengthBadge.style.color = '#020810';
    const feedback = generateFeedback(scores, entropy, crackTime);
    feedbackText.textContent = feedback.message;
    suggestionsList.innerHTML = '';
    feedback.suggestions.forEach(s => {
      const li = document.createElement('li');
      li.textContent = s;
      suggestionsList.appendChild(li);
    });
    Object.entries(scores).forEach(([key, valid]) => {
      const element = criteria[key];
      if (!element) return;
      element.classList.toggle('valid', valid);
      element.querySelector('span').textContent = valid ? '✓' : '✕';
    });
    return;
  } catch (err) {
    // fallback to local logic
    const { scores, total } = scorePasswordLocal(password);
    const entropy = calculateEntropyLocal(password);
    const tier = strengthLevels.slice().reverse().find(level => total >= level.min) || strengthLevels[0];
    strengthLabel.textContent = `Strength: ${tier.label}`;
    entropyLabel.textContent = `Entropy: ${entropy} bits`;
    scorePercent.textContent = `Score: ${total}%`;
    entropySmall.textContent = `Entropy: ${entropy} bits`;
    const localCrack = formatTimeLocal(crackTimeSecondsLocal(entropy));
    crackTimeEl.textContent = `Estimated crack time: ${localCrack}`;
    meterBar.style.width = `${total}%`;
    meterBar.style.background = `linear-gradient(90deg, ${tier.color}, ${tier.color})`;
    strengthBadge.textContent = tier.label;
    strengthBadge.style.background = tier.color;
    strengthBadge.style.color = '#020810';
    const feedback = generateFeedback(scores, entropy, localCrack);
    feedbackText.textContent = feedback.message;
    suggestionsList.innerHTML = '';
    feedback.suggestions.forEach(s => {
      const li = document.createElement('li');
      li.textContent = s;
      suggestionsList.appendChild(li);
    });
    Object.entries(scores).forEach(([key, valid]) => {
      const element = criteria[key];
      if (!element) return;
      element.classList.toggle('valid', valid);
      element.querySelector('span').textContent = valid ? '✓' : '✕';
    });
  }
}

function generateFeedback(scores, entropy, crackTime) {
  const suggestions = [];
  if (!scores.length) suggestions.push('Use at least 8 characters.');
  if (!scores.upper) suggestions.push('Add an uppercase letter.');
  if (!scores.lower) suggestions.push('Add a lowercase letter.');
  if (!scores.number) suggestions.push('Include at least one number (0-9).');
  if (!scores.special) suggestions.push('Include at least one special character (e.g. !@#$%).');
  if (entropy < 50) suggestions.push('Increase overall complexity and length (aim for 12+ chars).');
  if (suggestions.length === 0) {
    const time = crackTime || formatTimeLocal(crackTimeSecondsLocal(entropy));
    return { message: `Strong password. Estimated crack time: ${time}.`, suggestions: [] };
  }
  return { message: suggestions.join(' '), suggestions };
}

async function createStrongPassword() {
  try {
    const resp = await fetch('/api/generate', { method: 'POST' });
    if (!resp.ok) throw new Error('API generate failed');
    const data = await resp.json();
    return data.password;
  } catch (err) {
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
    return password.split('').sort(() => Math.random() - 0.5).join('');
  }
}

async function xorEncrypt(text, key) {
  try {
    const resp = await fetch('/api/encrypt', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ text, key }),
    });
    if (!resp.ok) throw new Error('encrypt API failed');
    const data = await resp.json();
    return data.cipher;
  } catch (err) {
    const result = [];
    for (let i = 0; i < text.length; i += 1) {
      result.push(String.fromCharCode(text.charCodeAt(i) ^ key.charCodeAt(i % key.length)));
    }
    return btoa(result.join(''));
  }
}

async function xorDecrypt(cipherText, key) {
  try {
    const resp = await fetch('/api/decrypt', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ cipher: cipherText, key }),
    });
    if (!resp.ok) throw new Error('decrypt API failed');
    const data = await resp.json();
    return data.text;
  } catch (err) {
    try {
      const decoded = atob(cipherText);
      return decoded
        .split('')
        .map((char, index) => String.fromCharCode(char.charCodeAt(0) ^ key.charCodeAt(index % key.length)))
        .join('');
    } catch (error) {
      return '';
    }
  }
}

passwordInput.addEventListener('input', () => updateUI(passwordInput.value));
generateBtn.addEventListener('click', async () => {
  const generated = await createStrongPassword();
  passwordInput.value = generated;
  updateUI(generated);
});
copyBtn.addEventListener('click', async () => {
  if (!passwordInput.value) return;
  await navigator.clipboard.writeText(passwordInput.value);
  copyBtn.textContent = 'Copied!';
  setTimeout(() => (copyBtn.textContent = 'Copy Password'), 1200);
});
encryptBtn.addEventListener('click', async () => {
  const text = passwordInput.value.trim();
  if (!text) {
    resultBox.value = 'Enter a password first to encrypt it.';
    return;
  }
  const key = secretKeyInput.value.trim() || 'ProDigyKey';
  const cipher = await xorEncrypt(text, key);
  resultBox.value = `PGI:${cipher}`;
});
decryptBtn.addEventListener('click', async () => {
  const text = resultBox.value.trim();
  if (!text) {
    resultBox.value = 'Enter encrypted text (PGI:...) in the output box.';
    return;
  }
  const key = secretKeyInput.value.trim() || 'ProDigyKey';
  const decrypted = await xorDecrypt(text, key);
  resultBox.value = decrypted || 'Unable to decrypt with that key.';
});

updateUI('');
