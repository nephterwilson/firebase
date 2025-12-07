

// app.js
// Import Firebase SDK modules from CDN
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  query,
  orderBy
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

// 1. Your Firebase config (REPLACE with your own from Firebase console)
const firebaseConfig = {
  apiKey: "AIzaSyAgfdZyYmo6Nfo1axOfgJtMQT5XB9D_1Lc",
  authDomain: "fir-app-d940c.firebaseapp.com",
  projectId: "fir-app-d940c",
  storageBucket: "fir-app-d940c.firebasestorage.app",
  messagingSenderId: "107267675424",
  appId: "1:107267675424:web:f67cd2e3b3ceeaa443b345",
  measurementId: "G-ZKLKWNY8BZ"
};

// 2. Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// 3. DOM elements
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const displayNameInput = document.getElementById("displayName");

const registerBtn = document.getElementById("registerBtn");
const loginBtn = document.getElementById("loginBtn");
const logoutBtn = document.getElementById("logoutBtn");
const saveProfileBtn = document.getElementById("saveProfileBtn");

const authMessage = document.getElementById("authMessage");
const profileMessage = document.getElementById("profileMessage");
const userInfo = document.getElementById("userInfo");
const usersList = document.getElementById("usersList");

const authSection = document.getElementById("auth-section");
const appSection = document.getElementById("app-section");

// Helpers
function showAuthMessage(msg, type = "error") {
  authMessage.textContent = msg;
  authMessage.className = `message ${type}`;
}

function showProfileMessage(msg, type = "success") {
  profileMessage.textContent = msg;
  profileMessage.className = `message ${type}`;
}

function setLoggedInUI(user) {
  if (user) {
    authSection.classList.add("hidden");
    appSection.classList.remove("hidden");
    userInfo.textContent = `Logged in as: ${user.email}`;
  } else {
    authSection.classList.remove("hidden");
    appSection.classList.add("hidden");
    userInfo.textContent = "";
  }
}

// 4. Auth actions
registerBtn.addEventListener("click", async () => {
  const email = emailInput.value.trim();
  const password = passwordInput.value.trim();

  if (!email || !password) {
    showAuthMessage("Email and password are required.", "error");
    return;
  }

  try {
    await createUserWithEmailAndPassword(auth, email, password);
    showAuthMessage("Registration successful. You are now logged in.", "success");
    emailInput.value = "";
    passwordInput.value = "";
  } catch (err) {
    showAuthMessage(err.message, "error");
  }
});

loginBtn.addEventListener("click", async () => {
  const email = emailInput.value.trim();
  const password = passwordInput.value.trim();

  if (!email || !password) {
    showAuthMessage("Email and password are required.", "error");
    return;
  }

  try {
    await signInWithEmailAndPassword(auth, email, password);
    showAuthMessage("Login successful.", "success");
    emailInput.value = "";
    passwordInput.value = "";
  } catch (err) {
    showAuthMessage(err.message, "error");
  }
});

logoutBtn.addEventListener("click", async () => {
  await signOut(auth);
});

// 5. Save profile to Firestore
saveProfileBtn.addEventListener("click", async () => {
  const user = auth.currentUser;
  if (!user) {
    showProfileMessage("You must be logged in.", "error");
    return;
  }

  const displayName = displayNameInput.value.trim();
  if (!displayName) {
    showProfileMessage("Display name is required.", "error");
    return;
  }

  try {
    await addDoc(collection(db, "users"), {
      uid: user.uid,
      email: user.email,
      displayName,
      createdAt: new Date().toISOString()
    });

    showProfileMessage("Profile saved.", "success");
    displayNameInput.value = "";
    await loadUsers();
  } catch (err) {
    showProfileMessage(err.message, "error");
  }
});

// 6. Load all users
async function loadUsers() {
  usersList.innerHTML = "<li>Loading...</li>";
  const q = query(collection(db, "users"), orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);

  usersList.innerHTML = "";
  snapshot.forEach(doc => {
    const data = doc.data();
    const li = document.createElement("li");
    li.textContent = `${data.displayName} (${data.email})`;
    usersList.appendChild(li);
  });

  if (!snapshot.size) {
    usersList.innerHTML = "<li>No users yet.</li>";
  }
}

// 7. Listen to auth state changes
onAuthStateChanged(auth, async (user) => {
  setLoggedInUI(user);
  if (user) {
    await loadUsers();
  } else {
    usersList.innerHTML = "";
  }
});
