// Dashboard logic with session booking and tutor matching
import { auth, db } from './firebase-config.js';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { collection, query, where, getDocs, addDoc, updateDoc, doc, orderBy } from 'firebase/firestore';
import { findTopTutors, showAlert } from './utils.js';

let currentUser = null;
let currentUserData = null;

document.addEventListener('DOMContentLoaded', () => {
  checkAuth();
  setupLogout();
});

function checkAuth() {
  onAuthStateChanged(auth, async (user) => {
    if (user) {
      currentUser = user;
      await loadUserData(user.uid);
      showDashboard();
    } else {
      document.getElementById('auth-required').style.display = 'block';
      document.getElementById('dashboard-content').style.display = 'none';
    }
  });
}

async function loadUserData(uid) {
  try {
    const usersQuery = query(collection(db, 'users'), where('uid', '==', uid));
    const usersSnapshot = await getDocs(usersQuery);

    if (!usersSnapshot.empty) {
      const userDoc = usersSnapshot.docs[0];
      currentUserData = { id: userDoc.id, ...userDoc.data() };

      document.getElementById('user-name').textContent = currentUserData.name;
      document.getElementById('user-role').textContent = currentUserData.role.toUpperCase();

      if (currentUserData.role === 'learner') {
        await showLearnerDashboard();
      } else {
        await showTutorDashboard();
      }
    }
  } catch (error) {
    console.error('Error loading user data:', error);
  }
}

function showDashboard() {
  document.getElementById('auth-required').style.display = 'none';
  document.getElementById('dashboard-content').style.display = 'block';
}

async function showLearnerDashboard() {
  document.getElementById('learner-section').style.display = 'block';
  document.getElementById('tutor-section').style.display = 'none';

  const profileDiv = document.getElementById('learner-profile');
  profileDiv.innerHTML = `
    <p><strong>Email:</strong> ${currentUserData.email}</p>
    <p><strong>Subjects:</strong> ${currentUserData.subjects.join(', ')}</p>
    <p><strong>Skill Level:</strong> ${currentUserData.skillLevel}</p>
    <p><strong>Availability:</strong> ${currentUserData.availability.join(', ')}</p>
    <p><strong>Stage:</strong> <span class="badge bg-info">${currentUserData.stage}</span></p>
  `;

  const subjectSelect = document.getElementById('subject-select');
  subjectSelect.innerHTML = '<option value="">Choose a subject</option>';
  currentUserData.subjects.forEach(subject => {
    subjectSelect.innerHTML += `<option value="${subject}">${subject}</option>`;
  });

  await loadLearnerSessions();
}

async function showTutorDashboard() {
  document.getElementById('tutor-section').style.display = 'block';
  document.getElementById('learner-section').style.display = 'none';

  const profileDiv = document.getElementById('tutor-profile');
  profileDiv.innerHTML = `
    <p><strong>Email:</strong> ${currentUserData.email}</p>
    <p><strong>Subjects:</strong> ${currentUserData.subjects.join(', ')}</p>
    <p><strong>Skill Level:</strong> ${currentUserData.skillLevel}</p>
    <p><strong>Availability:</strong> ${currentUserData.availability.join(', ')}</p>
    <p><strong>Rating:</strong> ${currentUserData.rating || 0}/5</p>
    <p><strong>Completed Sessions:</strong> ${currentUserData.completedSessions || 0}</p>
  `;

  await loadPendingRequests();
  await loadTutorSessions();
}

async function loadLearnerSessions() {
  try {
    const sessionsQuery = query(
      collection(db, 'sessions'),
      where('learnerId', '==', currentUserData.id)
    );
    const sessionsSnapshot = await getDocs(sessionsQuery);

    const sessionsDiv = document.getElementById('learner-sessions');

    if (sessionsSnapshot.empty) {
      sessionsDiv.innerHTML = '<p class="text-muted">No sessions yet</p>';
      return;
    }

    let html = '';
    for (const sessionDoc of sessionsSnapshot.docs) {
      const session = sessionDoc.data();
      const badgeClass = session.status === 'pending' ? 'badge-pending' :
                        session.status === 'accepted' ? 'badge-accepted' : 'badge-completed';

      html += `
        <div class="session-item">
          <p><strong>Subject:</strong> ${session.subject}</p>
          <p><strong>Time:</strong> ${session.timeSlot}</p>
          <p><strong>Status:</strong> <span class="badge ${badgeClass}">${session.status}</span></p>
        </div>
      `;
    }

    sessionsDiv.innerHTML = html;
  } catch (error) {
    console.error('Error loading sessions:', error);
  }
}

async function loadTutorSessions() {
  try {
    const sessionsQuery = query(
      collection(db, 'sessions'),
      where('tutorId', '==', currentUserData.id),
      where('status', 'in', ['accepted', 'completed'])
    );
    const sessionsSnapshot = await getDocs(sessionsQuery);

    const sessionsDiv = document.getElementById('tutor-sessions');

    if (sessionsSnapshot.empty) {
      sessionsDiv.innerHTML = '<p class="text-muted">No sessions yet</p>';
      return;
    }

    let html = '';
    for (const sessionDoc of sessionsSnapshot.docs) {
      const session = sessionDoc.data();
      const badgeClass = session.status === 'accepted' ? 'badge-accepted' : 'badge-completed';

      html += `
        <div class="session-item">
          <p><strong>Subject:</strong> ${session.subject}</p>
          <p><strong>Time:</strong> ${session.timeSlot}</p>
          <p><strong>Status:</strong> <span class="badge ${badgeClass}">${session.status}</span></p>
          ${session.status === 'accepted' ? `<button class="btn btn-sm btn-success" onclick="completeSession('${sessionDoc.id}')">Mark Complete</button>` : ''}
        </div>
      `;
    }

    sessionsDiv.innerHTML = html;
  } catch (error) {
    console.error('Error loading sessions:', error);
  }
}

window.loadPendingRequests = async function() {
  try {
    const sessionsQuery = query(
      collection(db, 'sessions'),
      where('tutorId', '==', currentUserData.id),
      where('status', '==', 'pending')
    );
    const sessionsSnapshot = await getDocs(sessionsQuery);

    const requestsDiv = document.getElementById('pending-requests');

    if (sessionsSnapshot.empty) {
      requestsDiv.innerHTML = '<p class="text-muted">No pending requests</p>';
      return;
    }

    let html = '';
    for (const sessionDoc of sessionsSnapshot.docs) {
      const session = sessionDoc.data();

      html += `
        <div class="session-item">
          <p><strong>Subject:</strong> ${session.subject}</p>
          <p><strong>Time:</strong> ${session.timeSlot}</p>
          <div class="mt-2">
            <button class="btn btn-sm btn-success me-2" onclick="acceptSession('${sessionDoc.id}')">Accept</button>
            <button class="btn btn-sm btn-danger" onclick="rejectSession('${sessionDoc.id}')">Reject</button>
          </div>
        </div>
      `;
    }

    requestsDiv.innerHTML = html;
  } catch (error) {
    console.error('Error loading requests:', error);
  }
};

window.searchTutors = async function() {
  const subjectSelect = document.getElementById('subject-select');
  const selectedSubject = subjectSelect.value;

  if (!selectedSubject) {
    alert('Please select a subject');
    return;
  }

  try {
    const tutorsQuery = query(
      collection(db, 'users'),
      where('role', '==', 'tutor')
    );
    const tutorsSnapshot = await getDocs(tutorsQuery);

    const allTutors = [];
    tutorsSnapshot.forEach(doc => {
      const tutorData = { id: doc.id, ...doc.data() };
      if (tutorData.subjects.includes(selectedSubject)) {
        allTutors.push(tutorData);
      }
    });

    const topTutors = findTopTutors(allTutors, currentUserData, 3);

    const resultsDiv = document.getElementById('tutor-results');

    if (topTutors.length === 0) {
      resultsDiv.innerHTML = '<p class="text-muted">No tutors found for this subject</p>';
      return;
    }

    let html = '<h5>Top Matched Tutors</h5>';
    topTutors.forEach(tutor => {
      html += `
        <div class="tutor-card">
          <h5>${tutor.name}</h5>
          <p><strong>Subjects:</strong> ${tutor.subjects.join(', ')}</p>
          <p><strong>Skill Level:</strong> ${tutor.skillLevel}</p>
          <p><strong>Rating:</strong> <span class="rating-stars">${'★'.repeat(Math.round(tutor.rating || 0))}${'☆'.repeat(5 - Math.round(tutor.rating || 0))}</span></p>
          <p><strong>Availability:</strong> ${tutor.availability.join(', ')}</p>
          <button class="btn btn-primary" onclick="requestSession('${tutor.id}', '${selectedSubject}')">Request Session</button>
        </div>
      `;
    });

    resultsDiv.innerHTML = html;
  } catch (error) {
    console.error('Error searching tutors:', error);
  }
};

window.requestSession = async function(tutorId, subject) {
  const timeSlot = prompt('Enter preferred time slot:');
  if (!timeSlot) return;

  try {
    await addDoc(collection(db, 'sessions'), {
      learnerId: currentUserData.id,
      tutorId,
      subject,
      timeSlot,
      status: 'pending',
      createdAt: new Date()
    });

    alert('Session request sent successfully!');
    await loadLearnerSessions();

    const modal = bootstrap.Modal.getInstance(document.getElementById('findTutorModal'));
    modal.hide();
  } catch (error) {
    console.error('Error requesting session:', error);
    alert('Failed to request session');
  }
};

window.acceptSession = async function(sessionId) {
  try {
    const sessionRef = doc(db, 'sessions', sessionId);
    await updateDoc(sessionRef, {
      status: 'accepted',
      acceptedAt: new Date()
    });

    alert('Session accepted!');
    await loadPendingRequests();
    await loadTutorSessions();
  } catch (error) {
    console.error('Error accepting session:', error);
    alert('Failed to accept session');
  }
};

window.rejectSession = async function(sessionId) {
  try {
    const sessionRef = doc(db, 'sessions', sessionId);
    await updateDoc(sessionRef, {
      status: 'rejected',
      rejectedAt: new Date()
    });

    alert('Session rejected');
    await loadPendingRequests();
  } catch (error) {
    console.error('Error rejecting session:', error);
    alert('Failed to reject session');
  }
};

window.completeSession = async function(sessionId) {
  try {
    const sessionRef = doc(db, 'sessions', sessionId);
    await updateDoc(sessionRef, {
      status: 'completed',
      completedAt: new Date()
    });

    const userRef = doc(db, 'users', currentUserData.id);
    await updateDoc(userRef, {
      completedSessions: (currentUserData.completedSessions || 0) + 1
    });

    alert('Session marked as complete!');
    await loadTutorSessions();
  } catch (error) {
    console.error('Error completing session:', error);
    alert('Failed to complete session');
  }
};

function setupLogout() {
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async (e) => {
      e.preventDefault();
      try {
        await signOut(auth);
        window.location.href = '/';
      } catch (error) {
        console.error('Logout error:', error);
      }
    });
  }
}
