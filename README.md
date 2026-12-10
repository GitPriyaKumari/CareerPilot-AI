# CareerPilot AI 🚀

### AI-Powered Resume Analyzer & Mock Interview Platform

CareerPilot AI is a full-stack web application designed to help job seekers improve their resumes, identify skill gaps, and prepare for technical interviews using AI-powered assistance.

## ✨ Features

- User registration and login
- JWT-based authentication
- PDF resume upload
- Resume text extraction using Apache PDFBox
- AI-powered resume analysis using Google Gemini
- Resume improvement suggestions
- Skill gap analysis
- AI-powered mock interview preparation
- Interview history and results
- User profile and settings

*Features listed here should be retained only if they are implemented and working in the current version.*

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript |
| Backend | Java 21, Spring Boot |
| Database | MySQL |
| Security | Spring Security, JWT |
| AI Integration | Google Gemini API |
| PDF Processing | Apache PDFBox |
| API Testing | Postman |
| Version Control | Git, GitHub |

## 📁 Project Structure

```text
CareerPilot-AI/
├── backend/
│   └── careerpilot-backend/
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── styles/
│       ├── App.jsx
│       └── main.jsx
└── README.md
```

## 🖥️ Application Screenshots

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Resume Analyzer
![Resume Analyzer](screenshots/resume-analyzer.png)

### Skill Gap Analysis
![Skill Gap](screenshots/skill-gap.png)

### Mock Interview
![Mock Interview](screenshots/mock-interview.png)

## ⚙️ Installation and Setup

### Prerequisites

- Java 21
- Maven
- Node.js and npm
- MySQL
- Google Gemini API key

### 1. Clone the repository

```bash
git clone https://github.com/GitPriyaKumari/CareerPilot-AI.git
cd CareerPilot-AI
```

### 2. Backend setup

```bash
cd backend/careerpilot-backend
```

Configure your MySQL database and Gemini API credentials using environment variables.

Run the backend:

```bash
mvn spring-boot:run
```

### 3. Frontend setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite.

## 🔐 Environment Configuration

Keep database credentials, JWT secrets and Gemini API keys private.

Use environment variables or a local configuration file that is excluded from Git. Never commit actual secrets.

## 🧪 Testing

Backend APIs can be tested using Postman.

## 🚀 Future Enhancements

- Job description and resume matching
- More detailed resume scoring
- Advanced mock interview evaluation
- Resume improvement tracking
- Automated testing
- Docker-based deployment

## 👩‍💻 Author

**Priya Kumari**

B.Tech Computer Science and Engineering  
Artificial Intelligence and Machine Learning

- GitHub: [GitPriyaKumari](https://github.com/GitPriyaKumari)
- LinkedIn: [Connect with me](https://www.linkedin.com/in/csepriyakumari/)

---

⭐ If you find this project interesting, consider giving it a star!
