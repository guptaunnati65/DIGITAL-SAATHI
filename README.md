# GPU Digital Saathi

A full-stack MERN (MongoDB Atlas, Express.js, React.js + Vite + Tailwind CSS, Node.js) student-focused digital assistance and peer-volunteering platform.

## Features
- **Authentication & RBAC**: Student, Volunteer, and Admin roles with JWT + bcrypt password hashing.
- **Student Portal**: Create help requests, track live milestone timelines, cancel pending requests, and submit 1–5 star ratings/feedback.
- **Volunteer Portal**: Browse open requests, atomically accept requests (preventing duplicate claims), update progress (`Accepted` → `In Progress` → `Completed`), and manage skills/availability.
- **Admin Portal**: Real-time analytics dashboard with charts (Requests by Category, Completion Statistics, Monthly Trends), user/volunteer account activation/deactivation, request moderation, and feedback moderation.

## Local Setup

### 1. Backend
```bash
cd backend
npm install
```
Configure `backend/.env` with your MongoDB Atlas URI:
```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_secure_random_secret
CLIENT_URL=http://localhost:5173
```
Seed the initial Administrator account:
```bash
npm run seed:admin
```
Start the backend server:
```bash
npm run dev
```

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

## Deployment
- **Backend (Render)**: Root directory `backend`, Build `npm install`, Start `npm start`, Health Check `/api/health`. Set `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, and `NODE_ENV=production`.
- **Frontend (Vercel)**: Root directory `frontend`, Build `npm run build`, Output `dist`. Set `VITE_API_URL=https://<your-render-service>.onrender.com/api`.
