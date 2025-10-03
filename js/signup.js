// Firebase setup and signup logic
import { auth, db } from './firebase-config.js';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { collection, addDoc, query, where, getDocs } from 'firebase/firestore';
import { EmailHashTable, showAlert } from './utils.js';

const emailHashTable = new EmailHashTable();
let selectedRole = '';
const selectedAvailability = new Set();
let selectedSubjects = [];

document.addEventListener('DOMContentLoaded', () => {
  setupRoleSelector();
  setupAvailabilitySelector();
  setupSubjectSelector();
  setupSignupForm();
});

function setupRoleSelector() {
  const roleOptions = document.querySelectorAll('.role-option');
  const roleInput = document.getElementById('role');
  const subjectsLabel = document.getElementById('subjects-label');

  roleOptions.forEach(option => {
    option.addEventListener('click', () => {
      roleOptions.forEach(opt => opt.classList.remove('selected'));
      option.classList.add('selected');
      selectedRole = option.dataset.role;
      roleInput.value = selectedRole;

      if (selectedRole === 'tutor') {
        subjectsLabel.textContent = 'Subjects I can teach';
      } else {
        subjectsLabel.textContent = 'Subjects I need help with';
      }
    });
  });
}

function setupAvailabilitySelector() {
  const availabilitySlots = document.querySelectorAll('.availability-slot');

  availabilitySlots.forEach(slot => {
    slot.addEventListener('click', () => {
      const slotValue = slot.dataset.slot;

      if (selectedAvailability.has(slotValue)) {
        selectedAvailability.delete(slotValue);
        slot.classList.remove('selected');
      } else {
        selectedAvailability.add(slotValue);
        slot.classList.add('selected');
      }
    });
  });
}

function setupSubjectSelector() {
  const subjectsSelect = document.getElementById('subjects');

  subjectsSelect.addEventListener('change', () => {
    selectedSubjects = Array.from(subjectsSelect.selectedOptions).map(option => option.value);
  });
}

async function setupSignupForm() {
  const form = document.getElementById('signup-form');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (!selectedRole) {
      showAlert('alert-container', 'Please select a role (Tutor or Learner)', 'danger');
      return;
    }

    if (selectedAvailability.size === 0) {
      showAlert('alert-container', 'Please select at least one availability slot', 'danger');
      return;
    }

    if (selectedSubjects.length === 0) {
      showAlert('alert-container', 'Please select at least one subject', 'danger');
      return;
    }

    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const skillLevel = document.getElementById('skillLevel').value;

    try {
      const usersQuery = query(collection(db, 'users'), where('email', '==', email));
      const usersSnapshot = await getDocs(usersQuery);

      if (!usersSnapshot.empty) {
        showAlert('alert-container', 'An account with this email already exists', 'danger');
        return;
      }

      if (!emailHashTable.add(email)) {
        showAlert('alert-container', 'This email is already in use', 'danger');
        return;
      }

      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      await addDoc(collection(db, 'users'), {
        uid: user.uid,
        name,
        email,
        role: selectedRole,
        subjects: selectedSubjects,
        availability: Array.from(selectedAvailability),
        skillLevel,
        stage: 'prospect',
        rating: selectedRole === 'tutor' ? 0 : null,
        completedSessions: 0,
        createdAt: new Date(),
        lastActive: new Date()
      });

      showAlert('alert-container', 'Account created successfully! Redirecting...', 'success');

      setTimeout(() => {
        window.location.href = './dashboard.html';
      }, 2000);

    } catch (error) {
      console.error('Signup error:', error);

      let errorMessage = 'Failed to create account. ';
      if (error.code === 'auth/email-already-in-use') {
        errorMessage += 'This email is already registered.';
      } else if (error.code === 'auth/weak-password') {
        errorMessage += 'Password should be at least 6 characters.';
      } else {
        errorMessage += error.message;
      }

      showAlert('alert-container', errorMessage, 'danger');
    }
  });
}
