
/* =================================
   ANY JOB - Firebase Configuration
================================= */

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyA3VbtR7N8D5WnkejLrUJbwavXUi1GYTns",
  authDomain: "any-job-community.firebaseapp.com",
  projectId: "any-job-community",
  storageBucket: "any-job-community.firebasestorage.app",
  messagingSenderId: "247149710131",
  appId: "1:247149710131:web:b4b42cf1ba4ced6f548c46",
  measurementId: "G-5CSKDK2L2X"
};

/* Initialize Firebase only once */
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

const auth = firebase.auth();
const db = firebase.firestore();

/* Google provider */
const googleProvider = new firebase.auth.GoogleAuthProvider();

googleProvider.setCustomParameters({
  prompt: "select_account"
});

/* Sign in */
async function googleLogin() {
  try {
    await auth.signInWithRedirect(googleProvider);
  } catch (error) {
    console.error("Google login error:", error);
    alert("Login failed: " + error.message);
  }
}

/* Check redirect result */
auth.getRedirectResult()
  .then((result) => {
    if (result.user) {
      alert(
        "Welcome to ANY JOB, " +
        (result.user.displayName || "Member")
      );
    }
  })
  .catch((error) => {
    console.error("Google redirect error:", error);
    alert("Google Sign-In error: " + error.message);
  });

/* Update interface */
auth.onAuthStateChanged((user) => {
  const loginBtn = document.getElementById("loginBtn");
  const joinBtn = document.getElementById("joinBtn");

  if (loginBtn) {
    loginBtn.textContent = user ? "My Account" : "Sign In";
  }

  if (joinBtn) {
    joinBtn.textContent = user
      ? "Welcome, " + (user.displayName || "Member")
      : "Create Your Profile";
  }

  console.log(
    user
      ? "ANY JOB: Signed in as " + user.email
      : "ANY JOB: No user signed in"
  );
});

/* Connect buttons */
document.addEventListener("DOMContentLoaded", () => {
  const loginBtn = document.getElementById("loginBtn");
  const joinBtn = document.getElementById("joinBtn");

  if (loginBtn) {
    loginBtn.addEventListener("click", googleLogin);
  }

  if (joinBtn) {
    joinBtn.addEventListener("click", googleLogin);
  }
});

/* Explore button */
document.addEventListener("DOMContentLoaded", () => {
  const exploreBtn = document.getElementById("exploreBtn");

  if (exploreBtn) {
    exploreBtn.addEventListener("click", () => {
      document.querySelector(".features").scrollIntoView({
        behavior: "smooth"
      });
    });
  }
});

console.log("ANY JOB Firebase initialized successfully!");
