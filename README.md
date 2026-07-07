# Password-Complexity-Checker
A Python-based Password Complexity Checker that evaluates password strength using criteria such as length, uppercase and lowercase letters, numbers, and special characters. It provides real-time feedback and suggestions to help users create stronger, more secure passwords.

# 🔐 Password Complexity Checker

A simple Python application that evaluates the strength of a password based on essential security criteria. The tool checks password length, uppercase and lowercase letters, numbers, and special characters, then provides feedback and suggestions to help users create stronger and more secure passwords.

## 🚀 Features

- 🔍 Checks password strength instantly
- 🔠 Detects uppercase and lowercase letters
- 🔢 Verifies the presence of numbers
- 🔣 Identifies special characters
- 📏 Validates minimum password length
- 💬 Provides feedback and improvement suggestions
- 🛡️ Helps users create secure passwords

## 🛠️ Technologies Used

- Python 3
- Regular Expressions (`re` module)

## 📂 Project Structure

```
Password-Complexity-Checker/
│── password_checker.py
│── README.md
│── requirements.txt
```

## 📦 Installation

1. Clone the repository

```bash
git clone https://github.com/your-username/Password-Complexity-Checker.git
```

2. Navigate to the project directory

```bash
cd Password-Complexity-Checker
```

3. Install dependencies (if required)

```bash
pip install -r requirements.txt
```

## ▶️ Usage

Run the Python script:

```bash
python password_checker.py
```

Enter a password when prompted, and the program will evaluate its strength and provide feedback.

## 📸 Example

### Input

```text
Enter Password: Hello@123
```

### Output

```text
Password Strength: Strong

✔ Minimum length satisfied
✔ Contains uppercase letters
✔ Contains lowercase letters
✔ Contains numbers
✔ Contains special characters
```

### Weak Password Example

```text
Enter Password: hello

Password Strength: Weak

Suggestions:
- Increase password length
- Add uppercase letters
- Include numbers
- Add special characters
```

## 🔐 Password Strength Criteria

| Criteria | Requirement |
|----------|-------------|
| Length | At least 8 characters |
| Uppercase Letters | A–Z |
| Lowercase Letters | a–z |
| Numbers | 0–9 |
| Special Characters | ! @ # $ % ^ & * ( ) _ + etc. |

## 🎯 Learning Objectives

- Understand password security principles
- Learn Python string handling
- Use Regular Expressions (`re`)
- Build a beginner-friendly cybersecurity project
- Improve secure coding practices

## 🔮 Future Improvements

- GUI using Tkinter
- Password strength meter
- Password generator
- Breached password detection
- Password entropy calculation
- Dark mode interface

## 🤝 Contributing

Contributions are welcome! Feel free to fork this repository, improve the project, and submit a pull request.

## 📄 License

This project is created for educational and learning purposes.

---

⭐ If you found this project useful, don't forget to give it a star!
