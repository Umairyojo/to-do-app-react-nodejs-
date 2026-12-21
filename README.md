# Todo Application

A simple full-stack Todo application built using React,
Node.js and MongoDB Atlas.

This project was developed to understand full-stack
development, REST APIs, CRUD operations and database
integration.

## Features

- Create a task
- View all tasks
- View individual task
- Update a task
- Delete a task
- Task validation
- Persistent data storage using MongoDB Atlas

## Technologies Used

### Frontend
- React
- Vite
- HTML and CSS

### Backend
- Node.js
- HTTP module
- MongoDB Driver
- dotenv
- Nodemon

### Database
- MongoDB Atlas

## Task Validation

- Task name is required.
- Task name maximum length is 100 characters.
- Task description maximum length is 250 characters.
- Allowed statuses: Pending, Active, Completed.
- Default task status is Pending.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /tasks | Get all tasks |
| GET | /tasks/:id | Get one task |
| POST | /tasks | Create a task |
| PUT | /tasks/:id | Update a task |
| DELETE | /tasks/:id | Delete a task |

## How to Run

### Backend

1. Navigate to the backend folder.
2. Run `npm install`.
3. Create a `.env` file using `.env.example`.
4. Add your MongoDB connection string.
5. Run `npm run dev`.

Backend runs at http://localhost:3000

### Frontend

1. Navigate to the frontend folder.
2. Run `npm install`.
3. Run `npm run dev`.

Frontend runs at http://localhost:5173

## Learning Outcomes

- Creating an HTTP server using Node.js
- Connecting Node.js to MongoDB Atlas
- Implementing CRUD operations
- Handling HTTP requests and responses
- Implementing backend validation
- Testing APIs using Postman
- Understanding React state and effects
- Integrating frontend and backend using Fetch API
- Understanding CORS
- Maintaining a project using Git and GitHub