# Resume Job Portal

A full-stack job portal built using the MERN stack, designed to connect job seekers with recruiters through a centralized recruitment platform.

The application provides features for job discovery, recruitment management, resume uploads, and application tracking.

## Overview

Resume Job Portal is a web-based recruitment platform with separate functionality for job seekers, recruiters, and administrators.

Users can explore job opportunities, submit applications, upload resumes, and manage their profiles. Recruiters can create job listings and manage applicants, while administrators can oversee platform activities.

## Features

### Job Seekers

- User registration and login.
- Browse available job opportunities.
- View job details.
- Apply for jobs.
- Upload and manage resumes.
- Track submitted applications.

### Recruiters

- Recruiter dashboard.
- Create and manage job listings.
- View applicants.
- Manage recruitment activities.

### Dashboard

- Recruiter dashboard.
  -User dashboard.
- Manage platform activities.
- Oversee users and job listings.

## Technology Stack

| Category          | Technologies                    |
| ----------------- | ------------------------------- |
| Frontend          | React.js, Vite, JavaScript, CSS |
| Backend           | Node.js, Express.js             |
| Database          | MongoDB                         |
| API               | REST API                        |
| Authentication    | JWT                             |
| File Storage      | AWS S3                          |
| Development Tools | VS Code, Git, GitHub            |

## Project Structure

```text
ResumeJobPortal/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── uploads/
│   │   └── server.js
│   │
│   ├── package.json
│   └── package-lock.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   │
│   ├── package.json
│   └── package-lock.json
│
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- MongoDB
- Git

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd ResumeJobPortal
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory and configure the required environment variables, including database connection details, authentication secrets, and any AWS credentials used by the application.

Start the backend using the development script defined in `backend/package.json`.

For example:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Vite will display the local development URL in the terminal.

Open that URL in your browser.

## Environment Configuration

The backend requires environment-specific configuration.

Do not commit your `.env` file or expose database credentials, authentication secrets, or AWS access keys in the repository.

Refer to the backend configuration files for the exact environment variable names.

## Future Improvements

- Advanced job search and filtering.
- Email notifications for application updates.
- Improved recruiter analytics.
- Enhanced user profile management.
- Additional security and performance improvements.

## Author

**Pawan Kumar**

GitHub: [PawanKumaCode](https://github.com/PawanKumaCode)

---

_Resume Job Portal — Connecting talent with opportunities._
