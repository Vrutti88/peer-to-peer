// Firebase setup and login logic
import { auth, db } from './firebase-config.js';
import { signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { collection, query, where, getDocs, updateDoc, addDoc } from 'firebase/firestore';
import { showAlert } from './utils.js';

document.addEventListener('DOMContentLoaded', () => {
  setupLoginForm();
  setupGoogleSignIn();
});

function setupLoginForm() {
  const form = document.getElementById('login-form');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      const usersQuery = query(collection(db, 'users'), where('uid', '==', user.uid));
      const usersSnapshot = await getDocs(usersQuery);

      if (!usersSnapshot.empty) {
        const userDoc = usersSnapshot.docs[0];
        await updateDoc(userDoc.ref, {
          lastActive: new Date()
        });
      }

      showAlert('alert-container', 'Login successful! Redirecting...', 'success');

      setTimeout(() => {
        window.location.href = '/dashboard.html';
      }, 1000);

    } catch (error) {
      console.error('Login error:', error);

      let errorMessage = 'Failed to login. ';
      if (error.code === 'auth/user-not-found') {
        errorMessage += 'No account found with this email.';
      } else if (error.code === 'auth/wrong-password') {
        errorMessage += 'Incorrect password.';
      } else if (error.code === 'auth/invalid-credential') {
        errorMessage += 'Invalid email or password.';
      } else {
        errorMessage += error.message;
      }

      showAlert('alert-container', errorMessage, 'danger');
    }
  });
}

function setupGoogleSignIn() {
  const googleSignInBtn = document.getElementById('google-signin-btn');

  googleSignInBtn.addEventListener('click', async () => {
    const provider = new GoogleAuthProvider();

    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      const usersQuery = query(collection(db, 'users'), where('uid', '==', user.uid));
      const usersSnapshot = await getDocs(usersQuery);

      if (usersSnapshot.empty) {
        await addDoc(collection(db, 'users'), {
          uid: user.uid,
          name: user.displayName || 'User',
          email: user.email,
          role: 'learner',
          subjects: [],
          availability: [],
          skillLevel: 'Beginner',
          stage: 'prospect',
          rating: null,
          completedSessions: 0,
          createdAt: new Date(),
          lastActive: new Date()
        });
      } else {
        const userDoc = usersSnapshot.docs[0];
        await updateDoc(userDoc.ref, {
          lastActive: new Date()
        });
      }

      showAlert('alert-container', 'Google sign-in successful! Redirecting...', 'success');

      setTimeout(() => {
        window.location.href = '/dashboard.html';
      }, 1000);

    } catch (error) {
      console.error('Google sign-in error:', error);
      showAlert('alert-container', 'Failed to sign in with Google: ' + error.message, 'danger');
    }
  });
}
