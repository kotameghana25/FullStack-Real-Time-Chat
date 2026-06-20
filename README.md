# PulseChat

PulseChat is a production-style real-time one-to-one chat application built with React, Tailwind CSS, Node.js, Express, Socket.IO, JWT, bcrypt, MongoDB, and Mongoose.

## Features

- JWT registration, login, protected routes, and auto-login from stored token
- REST APIs for authentication, user directory, and persistent chat history
- Authenticated Socket.IO connection for live messages, typing, and presence
- MongoDB persistence with indexed user and message models
- WhatsApp Web style responsive UI with sidebar, chat panel, timestamps, and scroll-to-bottom behavior
- MVC backend structure with centralized error handling, environment configuration, CORS, Helmet, and request logging

## Project Structure

```text
backend/
  config/
  controllers/
  middleware/
  models/
  routes/
  socket/
  server.js

frontend/
  src/
    components/
    context/
    hooks/
    pages/
    services/
    styles/
```

## Environment Files

Create `backend/.env`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/realtime_chat
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

## Run Locally

1. Install and start MongoDB locally, or use MongoDB Atlas and replace `MONGO_URI`.
2. Install backend dependencies:

```bash
cd backend
npm install
```

3. Install frontend dependencies:

```bash
cd ../frontend
npm install
```

4. Start the backend:

```bash
cd ../backend
npm run dev
```

5. Start the frontend in a second terminal:

```bash
cd frontend
npm run dev
```

6. Open `http://localhost:5173`, register two users in different browsers, and start chatting.

## API Endpoints

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/auth/users`
- `GET /api/messages/:userId`
- `POST /api/messages`

## Socket Events

Client to server:

- `join_room`
- `send_message`
- `typing`

Server to client:

- `receive_message`
- `user_status`
- `typing`

## Resume Improvements

- Add message read receipts and delivery states.
- Add group chats with role-based membership.
- Add Redis adapter for multi-instance Socket.IO scaling.
- Add rate limiting, refresh tokens, and token rotation.
- Add file/image uploads with object storage.
- Add full-text search over conversation history.
- Add automated tests with Vitest, React Testing Library, Jest, and Supertest.
- Add Docker Compose for MongoDB, backend, and frontend.