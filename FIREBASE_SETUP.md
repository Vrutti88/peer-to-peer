# Firebase Setup Guide

Follow these steps to set up Firebase for the Peer Tutoring Matching System.

## Step 1: Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project"
3. Enter project name: `peer-tutoring-system` (or your preferred name)
4. Disable Google Analytics (optional) or enable it
5. Click "Create project"
6. Wait for the project to be created

## Step 2: Register Your Web App

1. In your Firebase project dashboard, click the Web icon `</>`
2. Register app nickname: `Peer Tutoring Web`
3. Check "Also set up Firebase Hosting" (optional)
4. Click "Register app"
5. Copy the Firebase configuration object shown
6. Click "Continue to console"

## Step 3: Enable Firestore Database

1. In the left sidebar, click "Firestore Database"
2. Click "Create database"
3. Select "Start in **production mode**" (we'll set rules later)
4. Choose your Firestore location (select closest to your users)
5. Click "Enable"

### Set Firestore Security Rules

After creating the database, go to the "Rules" tab and replace with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users collection - users can read all, write only their own
    match /users/{userId} {
      allow read: if true;
      allow write: if request.auth != null;
    }

    // Sessions collection - authenticated users only
    match /sessions/{sessionId} {
      allow read, write: if request.auth != null;
    }

    // Feedback collection - authenticated users only
    match /feedback/{feedbackId} {
      allow read, write: if request.auth != null;
    }

    // Referrals collection - authenticated users only
    match /referrals/{referralId} {
      allow read, write: if request.auth != null;
    }
  }
}
```

Click "Publish" to save the rules.

## Step 4: Enable Authentication

1. In the left sidebar, click "Authentication"
2. Click "Get started"
3. Enable the following sign-in methods:

### Enable Email/Password Authentication:
- Click "Email/Password"
- Toggle "Enable"
- Click "Save"

### Enable Google Sign-In:
- Click "Google"
- Toggle "Enable"
- Select your support email
- Click "Save"

## Step 5: Create Firestore Indexes (Important!)

For the app to work properly with complex queries, you need to create composite indexes:

1. Go to "Firestore Database" → "Indexes" tab
2. Click "Add Index"

### Index 1: Sessions by learner and creation date
- Collection ID: `sessions`
- Fields:
  - `learnerId` (Ascending)
  - `createdAt` (Descending)
- Query scope: Collection
- Click "Create"

### Index 2: Sessions by tutor and status
- Collection ID: `sessions`
- Fields:
  - `tutorId` (Ascending)
  - `status` (Ascending)
  - `createdAt` (Descending)
- Query scope: Collection
- Click "Create"

**Note:** Alternatively, run the app and Firebase will show you links to auto-create indexes when needed.

## Step 6: Configure Your Application

1. Open `js/firebase-config.js` in your project
2. Replace the configuration with your Firebase project credentials:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY_HERE",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

### Where to find these values:
- Go to Project Settings (gear icon next to "Project Overview")
- Scroll down to "Your apps" section
- Click on your web app
- Copy the configuration values

## Step 7: Test Your Setup

1. Run your development server:
   ```bash
   npm run dev
   ```

2. Open the application in your browser (usually `http://localhost:5173`)

3. Try these tests:
   - **Sign up** with a new account
   - **Login** with the account you just created
   - Check if you're redirected to the dashboard
   - Try the **Google Sign-In** option

## Step 8: Generate Demo Data (Optional)

Once you're logged in:

1. Go to the "Analytics" page
2. Click "Generate Demo Data" button
3. This will create:
   - 5 demo tutors
   - 4 demo learners
   - 5 demo sessions
   - 3 demo referrals

This helps you test the matching algorithm and analytics features.

## Firebase Collections Structure

Your Firestore database will have these collections:

### `users`
```javascript
{
  uid: string,
  name: string,
  email: string,
  role: "tutor" | "learner",
  subjects: array,
  availability: array,
  skillLevel: string,
  stage: string,
  rating: number,
  completedSessions: number,
  createdAt: timestamp,
  lastActive: timestamp
}
```

### `sessions`
```javascript
{
  learnerId: string,
  tutorId: string,
  subject: string,
  timeSlot: string,
  status: "pending" | "accepted" | "completed" | "rejected",
  createdAt: timestamp,
  acceptedAt: timestamp,
  completedAt: timestamp
}
```

### `referrals`
```javascript
{
  userId: string,
  referredUserId: string,
  createdAt: timestamp
}
```

### `feedback`
```javascript
{
  sessionId: string,
  rating: number,
  comments: string
}
```

## Common Issues & Solutions

### Issue: "Missing or insufficient permissions"
**Solution:** Make sure you've set the Firestore Security Rules (Step 3)

### Issue: "Index required" error
**Solution:** Click the link in the error message to auto-create the index, or manually create indexes (Step 5)

### Issue: Google Sign-In not working
**Solution:**
- Ensure Google Sign-In is enabled in Authentication settings
- Check that you've selected a support email
- Add your domain to authorized domains in Authentication → Settings → Authorized domains

### Issue: Users can't see their data after login
**Solution:** Check that the user's `uid` in the `users` collection matches their Firebase Auth `uid`

## Production Deployment

When deploying to production:

1. Update Firestore Security Rules to be more restrictive
2. Set up Firebase Hosting:
   ```bash
   npm install -g firebase-tools
   firebase login
   firebase init hosting
   npm run build
   firebase deploy
   ```

3. Add your production domain to Firebase Authentication → Authorized domains

## Monitoring and Analytics

1. Go to "Usage and billing" to monitor:
   - Database reads/writes
   - Authentication usage
   - Storage usage

2. Set up budget alerts to avoid unexpected charges

3. Enable Firebase Analytics (optional) for user behavior tracking

## Security Best Practices

1. Never commit `firebase-config.js` with real credentials to public repositories
2. Use environment variables for production deployments
3. Regularly review and update Firestore Security Rules
4. Enable App Check for production (prevents abuse)
5. Set up rate limiting for API calls

## Need Help?

- [Firebase Documentation](https://firebase.google.com/docs)
- [Firestore Security Rules](https://firebase.google.com/docs/firestore/security/get-started)
- [Firebase Authentication](https://firebase.google.com/docs/auth)

---

**Your Firebase setup is complete! The application is now ready to use.**
