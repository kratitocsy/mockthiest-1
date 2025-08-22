# Mockthiest: JEE Mains/Advanced Preparation Platform

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node.js](https://img.shields.io/badge/Node.js-v16+-green.svg)
![React](https://img.shields.io/badge/React-v18-blue.svg)

Mockthiest is a web-based platform designed to help students prepare for JEE Mains and Advanced exams. It allows users to upload JEE-style PDFs, parses questions using `pdf2json`, tags them with AI-based categorization (Physics, Chemistry, Maths), and provides a mock exam environment with practice/exam modes and performance analytics.

## Table of Contents
- [Features](#features)
- [Prerequisites](#prerequisites)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Deployment](#deployment)
- [Usage](#usage)
- [Testing](#testing)
- [Error Handling](#error-handling)
- [Limitations](#limitations)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [License](#license)
- [Contact](#contact)

## Features
- **PDF Upload**: Upload JEE-style PDFs (text-based, <10MB) for automatic question parsing.
- **AI Tagging**: Categorizes questions into Physics, Chemistry, Maths, or Uncategorized using keyword-based tagging.
- **Exam Modes**:
  - **Practice Mode**: Immediate feedback on answers.
  - **Exam Mode**: 3-hour timed tests with scoring (4 points per correct answer).
- **Analytics Dashboard**: Visualizes performance (total correct/wrong, topic breakdown) using Recharts.
- **Responsive UI**: Built with React, Tailwind CSS, and Framer Motion for animations.

## Prerequisites
- **Software**:
  - Node.js (v16 or higher)
  - npm (v8 or higher)
  - Git
- **Hardware**:
  - Minimum: 4GB RAM, 2-core CPU
  - Recommended: 8GB RAM, 4-core CPU
- **Files**: Sample JEE-style PDF (text-based, numbered questions like "1. What is velocity?").
- **Accounts**:
  - GitHub account for repository hosting.
  - Vercel account for frontend deployment.
  - Render account for backend deployment.

## Project Structure
```
mockthiest/
├── backend/
│   ├── server.js           # Express server for PDF parsing and API
│   ├── package.json        # Backend dependencies
│   └── uploads/           # Temporary storage for uploaded PDFs
├── frontend/
index.html
│   ├── src/
│   │   ├── mockthiest_platform.jsx  # Main React component
│   │   ├── index.css       # Tailwind CSS styles
│   │   └── main.jsx        # React entry point
│   ├── tailwind.config.js  # Tailwind configuration
│   └── package.json        # Frontend dependencies
└── README.md               # Project documentation
```

## Installation
For local development:

1. Clone the repository:
   ```bash
   git clone https://github.com/your-username/mockthiest.git
   cd mockthiest
   ```

2. **Backend Setup**:
   ```bash
   cd backend
   npm install
   ```

3. **Frontend Setup**:
   ```bash
   cd frontend
   npm install
   ```

4. **Run Locally**:
   - Start backend:
     ```bash
     cd backend
     npm start
     ```
   - Start frontend:
     ```bash
     cd frontend
     npm run dev
     ```
   - Access at `http://localhost:5173` (frontend) and `http://localhost:5000` (backend).

## Deployment
Deploy the app to Vercel (frontend) and Render (backend, free tier) for one-click access via a URL.

### Backend (Render)
1. Sign up at [render.com](https://render.com) (free tier).
2. Create a Web Service:
   - Connect your GitHub repo (`mockthiest`).
   - Set root directory to `backend`.
   - Configure:
     - Name: `mockthiest-backend`
     - Runtime: Node
     - Build Command: `npm install`
     - Start Command: `node server.js`
     - Instance Type: Free
3. Deploy to get a URL (e.g., `https://mockthiest-backend.onrender.com`).
4. Test: Visit `<backend-url>/tests` (should return JSON).

### Frontend (Vercel)
1. Sign up at [vercel.com](https://vercel.com) (free tier).
2. Install Vercel CLI:
   ```bash
   npm install -g vercel
   ```
3. In `frontend` directory:
   ```bash
   cd frontend
   vercel
   ```
4. Follow prompts to link GitHub repo and set root to `frontend`.
5. Add environment variable in Vercel dashboard (Settings > Environment Variables):
   - Key: `VITE_API_URL`
   - Value: `<backend-url>` (e.g., `https://mockthiest-backend.onrender.com`)
6. Deploy to get a URL (e.g., `https://mockthiest.vercel.app`).

### Access
- Share the Vercel URL (e.g., `https://mockthiest.vercel.app`) for one-click access.
- Note: Backend may have ~10-30s delay on first API call due to Render’s free-tier spin-down.

## Usage
1. Open the Vercel URL in a browser.
2. **Upload PDF**:
   - Go to “Take Test” and upload a JEE-style PDF (<10MB, text-based).
   - Questions are parsed and tagged (Physics, Chemistry, Maths).
3. **Take Test**:
   - Choose Practice Mode (immediate feedback) or Exam Mode (3-hour timer).
   - Navigate questions, select answers, and submit (Exam Mode only).
4. **View Analytics**:
   - Check “Dashboard” for performance metrics (correct/wrong, topic breakdown).
5. **Test History**:
   - View past tests in “Test History” with scores, accuracy, and tags.

## Testing
- **PDF Upload**:
  - Valid PDF: Upload a text-based PDF with numbered questions (e.g., “1. What is velocity?”). Should parse questions and tags.
  - Invalid File: Upload a non-PDF (e.g., `.jpg`). Should show “Only PDFs allowed.”
  - Large File: Upload >10MB PDF. Should show “File too large. Max 10MB.”
- **Exam Modes**:
  - Practice Mode: Select answers, verify immediate feedback (“Correct!” or “Incorrect”).
  - Exam Mode: Start 3-hour test, submit, check score (4 points/correct).
- **Analytics**: Submit a test, verify Dashboard updates with correct/wrong counts and topic breakdown.
- **Navigation**: Switch between Dashboard, Test History, and Take Test; ensure smooth transitions.

## Error Handling
- **Frontend**:
  - “No file selected”: No file uploaded.
  - “Only PDFs allowed”: Non-PDF file uploaded.
  - “File too large. Max 10MB”: File exceeds size limit.
  - “No questions found in PDF”: Invalid PDF format.
- **Backend**:
  - “PDF parsing failed”: Corrupted or image-based PDF.
  - “Test not found”: Invalid test ID for submission.
  - “Server error”: Unexpected issues (e.g., memory limits).

## Limitations
- **PDF Parsing**: `pdf2json` requires text-based PDFs; scanned/image-based PDFs may fail.
- **Storage**: In-memory storage (data resets on backend restart). Consider MongoDB Atlas (free tier) for persistence.
- **Render Free Tier**: Backend spins down after ~15 minutes, causing ~10-30s delay on first API call.
- **Question Extraction**: Regex-based parsing (`\d+\.\s+(.+?)(?=\d+\.\s|$)`); may miss complex question formats.

## Troubleshooting
- **CORS Errors**: Ensure `VITE_API_URL` in Vercel matches Render backend URL and `server.js` has `app.use(cors())`.
- **PDF Parsing Fails**: Use text-based PDFs. Test with a simple PDF (e.g., numbered questions).
- **Backend Delay**: Render’s free tier spin-down causes initial delays; wait ~10-30s for first API response.
- **Frontend Not Loading**: Verify Vercel deployment logs and `vite.config.js` proxy settings.
- Report issues at [GitHub Issues](https://github.com/your-username/mockthiest/issues).

## Contributing
1. Fork the repository.
2. Create a feature branch: `git checkout -b feature-name`.
3. Commit changes: `git commit -m "Add feature"`.
4. Push to branch: `git push origin feature-name`.
5. Open a Pull Request with a clear description.

## License
This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.

## Contact
For issues or suggestions, create an issue at [GitHub Issues](https://github.com/your-username/mockthiest/issues).
