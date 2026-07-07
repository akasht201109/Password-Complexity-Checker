# Password Complexity Checker

ProDigy Infotech — Task 03

## Overview

This project is a password strength checker built with HTML, CSS, and JavaScript. It evaluates password complexity using criteria such as length, uppercase, lowercase, numbers, and special characters. The app also provides entropy estimation, crack time feedback, a strong password generator, and a simple XOR encryption/decryption demo.

## Files

- `index.html` — main app markup with navigation sections for Home, Task, About, Features, and Contact.
- `style.css` — neon dark theme with responsive layout and glassmorphism styling.
- `app.js` — password analysis logic, real-time feedback, generator, and encrypt/decrypt flows.

## Run Locally

1. Open the `password-checker` folder in VS Code.

2. Install Node dependencies and run the integrated server (recommended):

```powershell
cd "password-checker"
npm install
npm start
```

The server will run on `http://localhost:3000` and serves both the static site and the API endpoints.

3. Alternatively, open `index.html` with Live Server or directly in your browser — the app will use local logic when the API is not available.

## Sections Included

- Home
- Task
- About
- Features
- Contact

## Notes

The encryption feature is for demonstration only. In production, use secure algorithms like AES or bcrypt.
