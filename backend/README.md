# SmartGrade Backend API

Backend API for SmartGrade application built with Express.js and MongoDB.

## Features

- User authentication (JWT)
- Test management
- Result processing and analytics
- User profile management
- RESTful API design

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

## Installation

1. Install dependencies:

```bash
npm install
```

2. Create a `.env` file in the backend directory:

```bash
cp .env.example .env
```

3. Update `.env` with your configuration:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/smartgrade
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRE=7d
FRONTEND_URL=http://localhost:19006
```

## Running the Server

### Development

```bash
npm run dev
```

### Production

```bash
npm start
```

The server will run on `http://localhost:5000` by default.

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `POST /api/auth/forgot-password` - Request password reset

### Tests

- `GET /api/tests` - Get all tests
- `GET /api/tests/:id` - Get single test
- `POST /api/tests` - Create a new test
- `PUT /api/tests/:id` - Update a test
- `DELETE /api/tests/:id` - Delete a test

### Results

- `POST /api/results` - Create a new result (scan test)
- `GET /api/results/test/:testId` - Get all results for a test
- `GET /api/results/:id` - Get single result
- `DELETE /api/results/:id` - Delete a result

### Users

- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile
- `PUT /api/users/password` - Update password

## Authentication

Most endpoints require authentication. Include the JWT token in the Authorization header:

```
Authorization: Bearer <token>
```

## Project Structure

```
backend/
├── config/
│   └── database.js       # MongoDB connection
├── middleware/
│   └── auth.js           # Authentication middleware
├── models/
│   ├── User.js           # User model
│   ├── Test.js           # Test model
│   └── Result.js         # Result model
├── routes/
│   ├── auth.js           # Authentication routes
│   ├── tests.js          # Test routes
│   ├── results.js        # Result routes
│   └── users.js          # User routes
├── utils/
│   └── generateToken.js  # JWT token generation
├── server.js             # Express server
└── package.json          # Dependencies
```

## Environment Variables

- `PORT` - Server port (default: 5000)
- `NODE_ENV` - Environment (development/production)
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret key for JWT tokens
- `JWT_EXPIRE` - JWT token expiration (default: 7d)
- `FRONTEND_URL` - Frontend URL for CORS

## Security Features

- Password hashing with bcrypt
- JWT authentication
- Helmet.js for security headers
- Rate limiting
- Input validation with express-validator
- CORS configuration

## License

ISC
