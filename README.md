# My Drive

A starter Google Drive-style application for local development with Ubuntu on WSL2.

## What's included

- React + Vite frontend with sign-in and registration UI
- Express backend with a health-check API
- Vite proxy so the frontend can call the backend at `/api`
- Responsive styling
- No `node_modules` included; install dependencies after extracting

**Important:** The sign-in and Google buttons are currently UI placeholders. Authentication, user database, Google OAuth, file permissions, and S3 uploads are not implemented yet. Do not use this prototype with real passwords.

## Requirements

- Node.js 22+
- npm
- Ubuntu on WSL2 (or another Linux/macOS/Windows environment)

## Run in Ubuntu / WSL2

Open two terminals.

### Terminal 1: backend

```bash
cd ~/projects/my-drive/backend
npm install
npm run dev
```

Backend: http://localhost:5000

### Terminal 2: frontend

```bash
cd ~/projects/my-drive/frontend
npm install
npm run dev
```

Website: http://localhost:5173

The page footer should show `Backend: online`.

## Project structure

```text
my-drive/
├── backend/
│   ├── package.json
│   └── src/
│       └── server.js
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── App.css
│       └── main.jsx
├── .gitignore
└── README.md
```
