# Quick Start - Authentication

## 🚀 Get Authentication Running in 3 Steps

### Step 1: Start MongoDB

**Option A - Local MongoDB:**

```bash
# Windows: Start MongoDB service
# Or run: mongod
```

**Option B - MongoDB Atlas:**

- Create account at https://www.mongodb.com/cloud/atlas
- Get connection string
- Update `backend/.env` with your connection string

### Step 2: Start Backend Server

```bash
cd backend
npm run dev
```

You should see:

```
MongoDB Connected: localhost
Server running on port 5000
Environment: development
```

### Step 3: Start Frontend App

```bash
# From project root
npm start
```

Then:

- Press `i` for iOS simulator
- Press `a` for Android emulator
- Scan QR code for Expo Go on physical device

## 📱 Testing Authentication

### Test Registration:

1. Open app → Tap "Get Started"
2. Fill form:
   - First Name: Test
   - Last Name: User
   - Email: test@example.com
   - Password: password123
   - Confirm Password: password123
3. Tap "Create Account"
4. ✅ Should automatically log you in and show HomeScreen

### Test Login:

1. Go to Settings → Sign Out
2. Tap "Sign In"
3. Enter:
   - Email: test@example.com
   - Password: password123
4. Tap "Sign In"
5. ✅ Should log you in and show HomeScreen

### Test Token Persistence:

1. Login to the app
2. Close app completely (swipe away)
3. Reopen app
4. ✅ Should still be logged in (goes directly to HomeScreen)

## 🔧 Configuration

### For Physical Device Testing:

Edit `src/config/api.js`:

```javascript
// Replace localhost with your computer's IP
return "http://192.168.1.100:5000/api";
```

Find your IP:

- **Windows**: `ipconfig` → Look for IPv4 Address
- **Mac/Linux**: `ifconfig` → Look for inet address

### Backend Environment:

Edit `backend/.env`:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/smartgrade
JWT_SECRET=your-secret-key-here
JWT_EXPIRE=7d
FRONTEND_URL=http://localhost:19006
```

## ✅ Verification Checklist

- [ ] MongoDB is running
- [ ] Backend server starts without errors
- [ ] Frontend app starts without errors
- [ ] Can register a new user
- [ ] Can login with registered user
- [ ] Token persists after app restart
- [ ] Can logout successfully

## 🐛 Common Issues

**"Unable to connect to server"**

- Check backend is running: `http://localhost:5000/health`
- For physical device: Use IP address instead of localhost

**"Invalid credentials"**

- Check email/password are correct
- Verify user exists in database

**"Network request failed"**

- Ensure device and computer are on same network
- Check firewall isn't blocking port 5000

## 📚 More Information

See `AUTHENTICATION_GUIDE.md` for detailed documentation.

---

**Ready to go!** Start both servers and test the authentication flow.
