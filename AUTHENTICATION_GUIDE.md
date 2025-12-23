# Authentication Setup Guide

## Overview

The authentication system is now fully integrated with the Express.js + MongoDB backend. Users can register, login, and manage their accounts through the mobile app.

## Architecture

### Frontend

- **AuthService** (`src/services/authService.js`) - Handles all API calls to the backend
- **AppContext** (`src/context/AppContext.js`) - Manages authentication state
- **Screens**: SignInScreen, SignUpScreen - User interface for authentication

### Backend

- **Routes** (`backend/routes/auth.js`) - Authentication endpoints
- **Middleware** (`backend/middleware/auth.js`) - JWT token verification
- **Models** (`backend/models/User.js`) - User data model with password hashing

## API Configuration

The API base URL is configured in `src/config/api.js`:

```javascript
// Development: http://localhost:5000/api
// Production: Update with your production URL
```

**Important for Mobile Testing:**

- For **emulator/simulator**: `localhost` works fine
- For **physical device**: Replace `localhost` with your computer's IP address
  - Find your IP: `ipconfig` (Windows) or `ifconfig` (Mac/Linux)
  - Example: `http://192.168.1.100:5000/api`

## Authentication Flow

### 1. Registration

1. User fills out SignUpScreen form
2. Frontend calls `authService.signUp()`
3. Backend validates data and creates user
4. Backend returns JWT token and user data
5. Frontend stores token in AsyncStorage
6. User is automatically logged in

### 2. Login

1. User enters email/password on SignInScreen
2. Frontend calls `authService.signIn()`
3. Backend validates credentials
4. Backend returns JWT token and user data
5. Frontend stores token in AsyncStorage
6. User is authenticated

### 3. Token Persistence

- Token is stored in AsyncStorage
- On app restart, token is retrieved and user is auto-logged in
- Token is included in all authenticated API requests

### 4. Logout

1. User taps logout in SettingsScreen
2. Frontend calls `authService.signOut()`
3. Token is removed from AsyncStorage
4. User is redirected to WelcomeScreen

## API Endpoints

### POST /api/auth/register

Register a new user.

**Request:**

```json
{
  "email": "user@example.com",
  "password": "password123",
  "displayName": "John Doe",
  "firstName": "John",
  "lastName": "Doe",
  "school": "Example High School"
}
```

**Response:**

```json
{
  "success": true,
  "message": "User registered successfully",
  "token": "jwt_token_here",
  "user": {
    "id": "user_id",
    "email": "user@example.com",
    "displayName": "John Doe",
    ...
  }
}
```

### POST /api/auth/login

Login with email and password.

**Request:**

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**

```json
{
  "success": true,
  "message": "Login successful",
  "token": "jwt_token_here",
  "user": {
    "id": "user_id",
    "email": "user@example.com",
    "displayName": "John Doe",
    ...
  }
}
```

### GET /api/auth/me

Get current authenticated user (requires token).

**Headers:**

```
Authorization: Bearer <token>
```

**Response:**

```json
{
  "success": true,
  "user": {
    "id": "user_id",
    "email": "user@example.com",
    ...
  }
}
```

### POST /api/auth/forgot-password

Request password reset.

**Request:**

```json
{
  "email": "user@example.com"
}
```

## Security Features

✅ **Password Hashing**: Passwords are hashed using bcrypt before storage
✅ **JWT Tokens**: Secure token-based authentication
✅ **Token Expiration**: Tokens expire after 7 days (configurable)
✅ **Input Validation**: All inputs are validated on backend
✅ **Error Handling**: Proper error messages without exposing sensitive info

## Testing Authentication

### 1. Start the Backend

```bash
cd backend
npm run dev
```

### 2. Start the Frontend

```bash
npm start
```

### 3. Test Registration

1. Open the app
2. Tap "Get Started" on WelcomeScreen
3. Fill out the registration form
4. Submit and verify you're logged in

### 4. Test Login

1. Logout from SettingsScreen
2. Go to SignInScreen
3. Enter your credentials
4. Verify you're logged in

### 5. Test Token Persistence

1. Login to the app
2. Close the app completely
3. Reopen the app
4. Verify you're still logged in (should go directly to HomeScreen)

## Troubleshooting

### "Unable to connect to server"

- **Check backend is running**: Visit `http://localhost:5000/health`
- **Check API URL**: Verify `src/config/api.js` has correct URL
- **For physical device**: Replace `localhost` with your computer's IP
- **Check firewall**: Ensure port 5000 is not blocked

### "Invalid credentials"

- Verify email and password are correct
- Check backend logs for detailed error messages
- Ensure user exists in database

### "Network request failed"

- Check internet connection
- Verify backend is accessible from your device
- For physical device, ensure device and computer are on same network

### Token not persisting

- Check AsyncStorage permissions
- Verify token is being saved in `authService.signIn()`
- Check console for errors

## Code Structure

### Frontend Files

```
src/
├── config/
│   └── api.js              # API configuration
├── services/
│   └── authService.js      # Authentication service
├── context/
│   └── AppContext.js       # Global auth state
└── screens/
    ├── SignInScreen.jsx    # Login screen
    └── SignUpScreen.jsx    # Registration screen
```

### Backend Files

```
backend/
├── routes/
│   └── auth.js             # Auth endpoints
├── middleware/
│   └── auth.js             # JWT middleware
├── models/
│   └── User.js             # User model
└── utils/
    └── generateToken.js    # JWT generation
```

## Next Steps

1. **Email Verification**: Add email verification for new registrations
2. **Password Reset**: Implement actual password reset with email
3. **Social Login**: Add Google/Apple sign-in options
4. **Biometric Auth**: Add fingerprint/face ID authentication
5. **Session Management**: Add refresh tokens for better security

## Environment Variables

Make sure your `backend/.env` has:

```env
JWT_SECRET=your-strong-secret-key-here
JWT_EXPIRE=7d
MONGODB_URI=mongodb://localhost:27017/smartgrade
```

---

**Authentication is ready!** Start the backend and frontend, then test the registration and login flows.
