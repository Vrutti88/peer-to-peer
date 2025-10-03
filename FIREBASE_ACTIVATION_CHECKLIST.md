# Firebase Activation Checklist

## What You Need to Activate in Firebase Console

Follow this checklist to ensure your Peer Tutoring platform works correctly.

---

## ✅ 1. Create Firebase Project

- [ ] Go to https://console.firebase.google.com
- [ ] Click "Add project"
- [ ] Enter project name (e.g., "peer-tutoring-system")
- [ ] Continue through setup
- [ ] Click "Create project"

---

## ✅ 2. Firestore Database

### Enable Firestore:
- [ ] Click "Firestore Database" in left sidebar
- [ ] Click "Create database"
- [ ] Select **"Start in production mode"**
- [ ] Choose location (e.g., us-central1)
- [ ] Click "Enable"

### Set Security Rules:
- [ ] Go to "Rules" tab
- [ ] Replace with this code:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    match /sessions/{sessionId} {
      allow read, write: if request.auth != null;
    }
    match /feedback/{feedbackId} {
      allow read, write: if request.auth != null;
    }
    match /referrals/{referralId} {
      allow read, write: if request.auth != null;
    }
  }
}
```

- [ ] Click **"Publish"**

---

## ✅ 3. Authentication

### Enable Email/Password:
- [ ] Click "Authentication" in left sidebar
- [ ] Click "Get started"
- [ ] Click "Email/Password" in Sign-in methods
- [ ] Toggle **"Enable"**
- [ ] Click "Save"

### Enable Google Sign-In:
- [ ] Click "Google" in Sign-in methods
- [ ] Toggle **"Enable"**
- [ ] Select your support email from dropdown
- [ ] Click "Save"

### Add Authorized Domains:
- [ ] Go to "Settings" tab in Authentication
- [ ] Scroll to "Authorized domains"
- [ ] Add `localhost` (should already be there)
- [ ] When deploying, add your production domain

---

## ✅ 4. Get Firebase Config

- [ ] Click the gear icon (⚙️) next to "Project Overview"
- [ ] Click "Project settings"
- [ ] Scroll down to "Your apps"
- [ ] Click the Web icon `</>`
- [ ] Register app nickname: "Peer Tutoring Web"
- [ ] Click "Register app"
- [ ] Copy the `firebaseConfig` object

### Update Your Code:
- [ ] Open `js/firebase-config.js`
- [ ] Replace the config values with yours:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_VALUE_HERE",
  authDomain: "YOUR_VALUE_HERE",
  projectId: "YOUR_VALUE_HERE",
  storageBucket: "YOUR_VALUE_HERE",
  messagingSenderId: "YOUR_VALUE_HERE",
  appId: "YOUR_VALUE_HERE"
};
```

---

## ✅ 5. Create Indexes (Do After First Run)

**Option A: Automatic (Recommended)**
- [ ] Run the app
- [ ] Try to load sessions/dashboard
- [ ] If you see an "index required" error, click the link in the error
- [ ] It will auto-create the index
- [ ] Wait 2-5 minutes for index to build

**Option B: Manual**
- [ ] Go to Firestore Database → Indexes tab
- [ ] Click "Add Index"
- [ ] Create these indexes:

**Index 1:**
- Collection ID: `sessions`
- Fields to index:
  - `learnerId` (Ascending)
  - `createdAt` (Descending)
- Query scope: Collection
- Click "Create"

**Index 2:**
- Collection ID: `sessions`
- Fields to index:
  - `tutorId` (Ascending)
  - `status` (Ascending)
- Query scope: Collection
- Click "Create"

---

## ✅ 6. Test Your Setup

- [ ] Run `npm install`
- [ ] Run `npm run dev`
- [ ] Open http://localhost:5173
- [ ] Test signup with email/password
- [ ] Test login
- [ ] Test Google Sign-In
- [ ] Check if you're redirected to dashboard when logged in

---

## ✅ 7. Generate Demo Data

- [ ] Login to your account
- [ ] Go to Analytics page
- [ ] Click "Generate Demo Data" button
- [ ] Wait for success message
- [ ] Refresh the page
- [ ] Check if charts show data

---

## 🎯 What Each Feature Requires

| Feature | Needs |
|---------|-------|
| Sign Up | ✅ Authentication (Email/Password) + Firestore |
| Login | ✅ Authentication (Email/Password) + Firestore |
| Google Sign-In | ✅ Authentication (Google) |
| Dashboard | ✅ Firestore + Authentication |
| Find Tutors | ✅ Firestore users collection |
| Book Sessions | ✅ Firestore sessions collection |
| Analytics | ✅ Firestore all collections |
| Demo Data | ✅ Firestore write permissions |

---

## 🔧 Troubleshooting

### "Missing or insufficient permissions"
**Solution:** Set Firestore Security Rules (Step 2)

### "Index required for query"
**Solution:** Click the error link or manually create indexes (Step 5)

### "Google Sign-In not working"
**Solution:**
- Enable Google Sign-In (Step 3)
- Select support email
- Add domain to authorized domains

### "Can't see dashboard after login"
**Solution:** Check browser console for errors, ensure Firebase config is correct

### "Demo data button does nothing"
**Solution:**
- Check Firestore write permissions in rules
- Open browser console to see errors
- Make sure you're logged in

---

## 📊 Usage Monitoring

After setup, monitor usage:
- [ ] Go to "Usage and billing" in Firebase Console
- [ ] Check Firestore reads/writes
- [ ] Check Authentication sign-ins
- [ ] Set up budget alerts

---

## 🚀 Ready to Deploy?

When ready for production:
- [ ] Update Firestore rules to be more restrictive
- [ ] Remove demo data generation button
- [ ] Set up Firebase Hosting
- [ ] Add production domain to authorized domains
- [ ] Enable Firebase Analytics (optional)

---

## ✅ All Done!

If you've completed all items above, your Peer Tutoring platform is ready to use!

**Next Steps:**
- Create accounts for testing
- Generate demo data
- Test tutor-learner matching
- Explore analytics dashboard

**Need Help?** See [FIREBASE_SETUP.md](./FIREBASE_SETUP.md) for detailed instructions.
