# Quick Start Guide

## Get Running in 5 Minutes!

### Step 1: Firebase Setup (2 minutes)

1. Go to https://console.firebase.google.com
2. Click "Add project" → Name it → Create
3. Click **Firestore Database** → Create database → **Production mode** → Enable
4. Click **Authentication** → Get started → Enable **Email/Password** AND **Google**
5. Go to Project Settings (gear icon) → Your apps → Web → Register app
6. Copy the config values

### Step 2: Update Firebase Config (1 minute)

Open `js/firebase-config.js` and replace:

```javascript
const firebaseConfig = {
  apiKey: "PASTE_YOUR_API_KEY",
  authDomain: "PASTE_YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "PASTE_YOUR_PROJECT_ID",
  storageBucket: "PASTE_YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "PASTE_YOUR_SENDER_ID",
  appId: "PASTE_YOUR_APP_ID"
};
```

### Step 3: Set Firestore Rules (1 minute)

In Firebase Console → Firestore Database → Rules, paste this:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

Click **Publish**.

### Step 4: Run the App (1 minute)

```bash
npm install
npm run dev
```

Open http://localhost:5173

### Step 5: Test It Out!

1. Click **Sign Up** → Choose **Learner** or **Tutor** → Fill form → Sign Up
2. You'll be redirected to Dashboard
3. Go to **Analytics** → Click **Generate Demo Data**
4. Now try:
   - **Learners**: Click "Find a Tutor" → Select subject → Request session
   - **Tutors**: View requests → Accept/Reject → Mark complete
   - **Analytics**: View charts and insights

## That's It!

You now have a fully functional peer tutoring platform with:
- Smart tutor matching (Priority Queue algorithm)
- Session booking system
- Real-time analytics with Chart.js
- Firebase authentication and database

## Need More Details?

- Full setup: [FIREBASE_SETUP.md](./FIREBASE_SETUP.md)
- Features & DSA: [README.md](./README.md)

## Common First-Time Issues

**Can't login?** Make sure Firebase Authentication is enabled.

**Can't see data?** Check Firestore rules are set (Step 3).

**Index error?** Click the link in error message to create index automatically.

**Demo data not showing?** Refresh the page after generating.

---

**Enjoy building with the Peer Tutoring Matching System!**
