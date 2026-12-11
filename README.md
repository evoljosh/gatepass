# GatePass

Event ticketing platform built with the MERN stack (MongoDB, Express, React, Node).
Web Programming II final project.

- `/backend`  Express + MongoDB REST API (JWT auth, Admin and Customer roles)
- `/frontend` React app (Vite + Tailwind)
- `API.md`    Endpoint list the frontend must use

## Run the backend
```
cd backend
npm install
cp .env.example .env   # then fill in MONGO_URI and JWT_SECRET
npm run seed           # creates the admin + sample events
npm run dev            # http://localhost:5000
```

Default admin (from .env): admin@gatepass.com / Admin123!
