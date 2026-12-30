
/* =================================
   ANY JOB - Firebase Configuration
================================= */

const firebaseConfig = {
  apiKey: "YOUR_ACTUAL_API_KEY",
  authDomain: "YOUR_ACTUAL_AUTH_DOMAIN",
  projectId: "YOUR_ACTUAL_PROJECT_ID",
  storageBucket: "YOUR_ACTUAL_STORAGE_BUCKET",
  messagingSenderId: "YOUR_ACTUAL_SENDER_ID",
  appId: "YOUR_ACTUAL_APP_ID"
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
