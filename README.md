# Peer Tutoring Matching System

A complete web application for matching students with peer tutors, featuring intelligent matching algorithms, session booking, and business analytics.

## Tech Stack

- **Frontend**: Vanilla HTML, CSS, JavaScript
- **UI Framework**: Bootstrap 5.3
- **Visualization**: Chart.js 4.5
- **Backend/Database**: Firebase (Firestore + Authentication)
- **Hosting**: Firebase Hosting ready

## Features

### 1. Home Page
- Hero section with platform introduction
- Feature highlights
- Step-by-step guide
- Platform statistics
- **NEW:** Coming Soon section for Degree Students with special features
- **Auto-redirect:** Logged-in users are automatically redirected to dashboard

### 2. Sign Up Page
- Role selection (Tutor or Learner)
- Profile creation with:
  - Name, Email, Password
  - Subject expertise/needs
  - Availability slots (15 time slots across weekdays)
  - Skill level (Beginner/Intermediate/Advanced)
- Email deduplication using hash table (DSA)
- Firebase Authentication integration

### 3. Login Page
- Email/Password authentication
- Google Sign-In option
- Automatic user data synchronization

### 4. Dashboard Page
**Learner Dashboard:**
- Find tutors by subject
- View top 3 matched tutors (using Priority Queue algorithm)
- Request tutoring sessions
- Track session status

**Tutor Dashboard:**
- View pending session requests
- Accept/Reject requests
- Manage active sessions
- Mark sessions as complete
- Track rating and completed sessions

### 5. Tutor Matching Algorithm
Uses **Priority Queue (Max Heap)** to rank tutors based on:
- Subject match: +50 points
- Availability overlap: +30 points
- Tutor rating: +20 points (max)

### 6. Business Insights Dashboard
- Real-time statistics:
  - Total users
  - Active users (last 7 days using Sliding Window algorithm)
  - Total sessions
  - Loyalty rate (repeat learners)

- Interactive Charts (Chart.js):
  - Sales Funnel (Prospect → Qualified → Customer → Loyal)
  - User Activity (30-day trend)
  - Session Status Distribution
  - Subject Popularity

- Referral Network Analysis:
  - BFS algorithm to analyze network depth
  - Level distribution visualization
  - Total referrals tracking

### 7. Session Booking System
- Learners request sessions with preferred time slots
- Tutors receive notifications
- Real-time status updates (pending/accepted/completed)
- Session history tracking

### 8. Operations Module
- Tutor availability = inventory slots
- Booking slots = stock management
- Session tracking like order fulfillment

## Data Structures & Algorithms (DSA)

### 1. Hash Table (Email Deduplication)
**Location**: `js/utils.js` - `EmailHashTable` class
- Custom hash function for email addresses
- Prevents duplicate account creation
- O(1) lookup time

### 2. Priority Queue / Max Heap (Tutor Matching)
**Location**: `js/utils.js` - `PriorityQueue` class
- Ranks tutors by compatibility score
- Efficient top-N selection
- O(log n) insertion, O(log n) extraction

### 3. Sliding Window (Active Users)
**Location**: `js/utils.js` - `countActiveUsersLastNDays` function
- Counts users active in last N days
- Time window: 7 days default
- O(n) time complexity

### 4. BFS (Referral Network)
**Location**: `js/utils.js` - `analyzeReferralNetworkBFS` function
- Level-order traversal of referral graph
- Calculates network depth
- Tracks users at each level

### 5. DFS (Referral Path Finding)
**Location**: `js/utils.js` - `findReferralPathDFS` function
- Finds path between two users in referral network
- Backtracking implementation
- Returns complete referral chain

## Firebase Database Structure

### Collections

#### users
```javascript
{
  uid: string,
  name: string,
  email: string,
  role: "tutor" | "learner",
  subjects: string[],
  availability: string[],
  skillLevel: "Beginner" | "Intermediate" | "Advanced",
  stage: "prospect" | "qualified" | "customer" | "loyal",
  rating: number (tutors only),
  completedSessions: number,
  createdAt: timestamp,
  lastActive: timestamp
}
```

#### sessions
```javascript
{
  learnerId: string,
  tutorId: string,
  subject: string,
  timeSlot: string,
  status: "pending" | "accepted" | "completed" | "rejected",
  createdAt: timestamp,
  acceptedAt: timestamp (optional),
  completedAt: timestamp (optional)
}
```

#### feedback
```javascript
{
  sessionId: string,
  rating: number,
  comments: string
}
```

#### referrals
```javascript
{
  userId: string,
  referredUserId: string,
  createdAt: timestamp
}
```

## Setup Instructions

### IMPORTANT: Read FIREBASE_SETUP.md First!

**For complete Firebase setup instructions, see [FIREBASE_SETUP.md](./FIREBASE_SETUP.md)**

### Quick Setup Summary

### 1. Firebase Configuration
1. Create a Firebase project at https://console.firebase.google.com
2. Enable Firestore Database (production mode)
3. Enable Authentication (Email/Password and Google Sign-In)
4. Set Firestore Security Rules (see FIREBASE_SETUP.md)
5. Copy your Firebase config
6. Update `js/firebase-config.js` with your credentials:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Run Development Server
```bash
npm run dev
```

### 4. Generate Demo Data (Optional)
1. Login to your account
2. Go to Analytics page
3. Click "Generate Demo Data" button
4. This creates 5 tutors, 4 learners, 5 sessions, and 3 referrals

### 5. Build for Production
```bash
npm run build
```

## File Structure

```
project/
├── index.html              # Home page with auto-redirect
├── signup.html             # Registration page
├── login.html              # Login page
├── dashboard.html          # User dashboard (role-specific)
├── insights.html           # Business analytics
├── style.css               # Global styles
├── FIREBASE_SETUP.md       # Complete Firebase setup guide
├── README.md               # This file
├── js/
│   ├── firebase-config.js  # Firebase setup
│   ├── utils.js            # DSA implementations
│   ├── signup.js           # Signup logic
│   ├── login.js            # Login logic
│   ├── home.js             # Auto-redirect logic
│   ├── dashboard.js        # Dashboard functionality
│   ├── insights.js         # Analytics charts
│   └── demo-data.js        # Demo data generator
└── package.json            # Dependencies
```

## Key Components

### Matching Algorithm Logic
The tutor matching system uses a sophisticated scoring algorithm:
1. **Subject Expertise**: Matches learner's subject needs with tutor's expertise (+50 points)
2. **Availability**: Overlapping time slots (+30 points)
3. **Rating**: Tutor's performance rating (+20 points max)

Top 3 tutors are selected using a Priority Queue for O(n log k) complexity.

### Sales Funnel Stages
- **Prospect**: New signups
- **Qualified**: Users with ≥1 session booked
- **Customer**: Users with completed sessions
- **Loyal**: Users with ≥3 completed sessions

### Loyalty Calculation
```
Loyalty Rate = (Learners with 2+ sessions / Total Learners) × 100
```

## Responsive Design

- Mobile-first approach
- Bootstrap grid system
- Breakpoints for mobile, tablet, desktop
- Touch-friendly interface elements

## Security Features

- Firebase Authentication
- Email/Password validation
- Google OAuth integration
- Hash-based email deduplication
- Secure session management

## Future Enhancements

- Video call integration
- Payment processing
- Advanced rating system
- Push notifications
- Mobile app (React Native)
- AI-powered tutor recommendations

## Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge

## License

MIT License

## Contact

For issues or questions, please open an issue on the repository.
