# MongoDB Compass Setup Guide

## 1. Install MongoDB Compass

Download and install MongoDB Compass from: https://www.mongodb.com/try/download/compass

## 2. Connect to Local MongoDB

1. Open MongoDB Compass
2. In the connection string field, enter: `mongodb://localhost:27017`
3. Click "Connect"

## 3. Create Database

1. Click "Create Database"
2. Database Name: `debate-platform`
3. Collection Name: `users`
4. Click "Create Database"

## 4. Verify Connection

You should see:
- Database: `debate-platform`
- Collection: `users`

## 5. Test the Application

1. Start the server (if not already running):
   ```bash
   cd server
   npm install
   npm start
   ```

2. Start the client:
   ```bash
   cd client
   npm install
   npm run dev
   ```

3. Open your browser and go to: `http://localhost:5173`

## 6. Test Registration

1. Go to the Register page
2. Fill in the form with test data:
   - Name: Test User
   - Email: test@example.com
   - Password: Test123!
   - Role: Learner
3. Click "Create Account"
4. Check MongoDB Compass to see the new user document

## 7. Test Login

1. Go to the Login page
2. Use the credentials you just created
3. You should be redirected to the appropriate dashboard

## Demo Accounts

You can also use these demo accounts for testing:

### Learner Account
- Email: learner@demo.com
- Password: Demo123!

### Teacher Account
- Email: teacher@demo.com
- Password: Demo123!

### Admin Account
- Email: admin@demo.com
- Password: Demo123!

## Features Implemented

✅ **MongoDB Connection** - Server connects to MongoDB
✅ **User Registration** - Complete registration with validation
✅ **User Login** - Secure login with JWT tokens
✅ **Form Validation** - Real-time validation for all fields
✅ **SweetAlert Notifications** - Beautiful success/error messages
✅ **Duplicate Email Prevention** - Same email cannot be registered twice
✅ **Password Security** - Hashed passwords with bcrypt
✅ **Role-based Routing** - Users redirected based on their role
✅ **Demo Accounts** - Pre-filled forms for easy testing

## Validation Rules

### Registration Validation:
- Name: Minimum 2 characters
- Email: Valid email format
- Password: Minimum 8 characters, uppercase, lowercase, number, special character
- Confirm Password: Must match password
- Role: Must be selected
- Terms: Must be accepted

### Login Validation:
- Email: Required and valid format
- Password: Required

## Security Features

- Passwords are hashed using bcrypt with 12 salt rounds
- JWT tokens for authentication
- Email uniqueness enforced at database level
- Input sanitization and validation
- CORS enabled for cross-origin requests

## Database Schema

```javascript
{
  name: String (required, min 2 chars),
  email: String (required, unique, lowercase),
  password: String (required, min 8 chars, hashed),
  role: String (enum: learner, teacher, admin, superadmin),
  phone: String (optional),
  location: String (optional),
  bio: String (optional, max 500 chars),
  joinDate: Date (default: now),
  isEmailVerified: Boolean (default: false),
  lastLogin: Date (optional),
  timestamps: true
}
```   