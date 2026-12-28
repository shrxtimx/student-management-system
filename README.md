# Student Management System

A mini full stack web application to manage student records.

## Features
- Admin login and logout
- Add, view, edit and delete students
- Search students by name or email
- Duplicate email and input validation

## Tech Stack
- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Node.js, Express
- **Database:** SQLite

## How to Run
1. Install Node.js
2. Open the project folder in a terminal
3. Run `npm install`
4. Run `node server.js`
5. Open http://localhost:3000

**Login:** username `admin`, password `admin123`

## Project Structure
```
server.js          Express server, login and routes setup
db.js              SQLite connection and table creation
routes/students.js Student API (GET, POST, PUT, DELETE)
public/            Frontend (index.html, login.html, style.css, app.js)
```

## API Endpoints
| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | /api/login | Admin login |
| POST | /api/logout | Admin logout |
| GET | /api/students | List and search students |
| POST | /api/students | Add a student |
| PUT | /api/students/:id | Update a student |
| DELETE | /api/students/:id | Delete a student |