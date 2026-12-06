# Smart Job & Internship Portal

A beginner-friendly full-stack capstone starter project.

## Tech stack
- Frontend: React + Vite
- Backend: Node.js + Express
- Database: MongoDB + Mongoose
- Authentication: JWT + bcrypt

## Features included
- Student, Recruiter and Admin roles
- Register and login
- Student profile and skill list
- Recruiters can create, edit and delete their own job listings
- Students can browse jobs and apply
- Recruiters can view applications and update their status
- Simple skill-match percentage (rule-based demo, not an AI model)
- MongoDB persistence

## Requirements
Install Node.js (LTS) and have a MongoDB connection string (MongoDB Atlas or local MongoDB).

## Setup

### 1. Backend
Open a terminal in `server`:
```bash
npm install
```
Copy `.env.example` to `.env` and fill in:
```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=make_a_long_random_secret
PORT=5000
```
Start backend:
```bash
npm run dev
```

### 2. Frontend
Open a second terminal in `client`:
```bash
npm install
npm run dev
```
Open the local URL printed by Vite (usually http://localhost:5173).

## First admin account
Register a normal account, then update that user's `role` to `admin` in MongoDB Atlas. Do not expose database credentials or JWT secrets.

## Important
- This is a starter implementation for learning and demonstration. Test all flows and complete your own project explanation before submission.
- Do not commit `.env` to GitHub.
- Skill matching is a transparent keyword-overlap score, not a real AI prediction.
