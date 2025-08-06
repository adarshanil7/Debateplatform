# Google OAuth Setup Guide

## 🔐 Setting Up Google OAuth for Voice Chat Authentication

### Step 1: Create Google OAuth Credentials

1. Go to the [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Google+ API and Google OAuth2 API
4. Go to "Credentials" → "Create Credentials" → "OAuth 2.0 Client IDs"
5. Choose "Web application" as the application type
6. Add these authorized redirect URIs:
   - `http://localhost:3001/auth/google/callback` (for development)
   - `https://yourdomain.com/auth/google/callback` (for production)

### Step 2: Configure Environment Variables

Create a `.env` file in the `server` directory with:

```env
# Server Configuration
PORT=3001
NODE_ENV=development

# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/debate-platform

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# Google OAuth Configuration
GOOGLE_CLIENT_ID=1011896847257-q7uen8jpijrnmf4prp2281uihhifvarf.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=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
```

### Step 3: Update Client Configuration

In `client/src/pages/public/Login.jsx`, replace `YOUR_GOOGLE_CLIENT_ID` with your actual Google Client ID:

```javascript
const clientId = 'your-actual-google-client-id-here';
```

### Step 4: Test the Integration

1. Start the server: `cd server && npm start`
2. Start the client: `cd client && npm run dev`
3. Go to the login page
4. Click "Login with Google"
5. Complete the OAuth flow

## ✅ Features Implemented

### 🔒 Authentication Protection
- **Voice rooms are now protected** - only logged-in users can access
- **Automatic redirect** to login page for unauthenticated users
- **Token verification** on app startup
- **Secure session management** with JWT tokens

### 🌐 Google OAuth Integration
- **One-click Google Sign-In** button
- **Automatic user creation** for new Google users
- **Profile picture sync** from Google account
- **Email verification** automatically completed
- **Seamless redirect** back to intended page after login

### 🛡️ Security Features
- **JWT token authentication** with 7-day expiration
- **Token verification endpoint** for session validation
- **Secure password hashing** for regular users
- **Protected routes** with role-based access control

## 🚀 How It Works

1. **User clicks "Login with Google"**
2. **Google OAuth popup opens** with your app's credentials
3. **User authorizes** your application
4. **Google redirects** to your callback URL with an authorization code
5. **Server exchanges code** for Google access token
6. **Server fetches user info** from Google
7. **User is created/updated** in your database
8. **JWT token is generated** and sent to client
9. **User is logged in** and redirected to intended page

## 🔧 Troubleshooting

### Common Issues:

1. **"Invalid redirect URI"**
   - Make sure your redirect URI exactly matches what's in Google Console
   - Check for trailing slashes or protocol mismatches

2. **"Client ID not found"**
   - Verify your Google Client ID is correct
   - Ensure the OAuth consent screen is configured

3. **"CORS errors"**
   - Make sure your server is running on the correct port
   - Check that CORS is properly configured

4. **"Token verification failed"**
   - Verify your JWT_SECRET is set correctly
   - Check that the token hasn't expired

## 📝 Next Steps

1. **Set up your Google OAuth credentials** following the steps above
2. **Update the environment variables** with your actual credentials
3. **Test the authentication flow** with both regular and Google login
4. **Deploy to production** with proper environment variables

The voice chat is now fully secured and only accessible to authenticated users! 🎉 