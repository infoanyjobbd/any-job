
/* =========================================
   ANY JOB - Firebase Configuration
========================================= */

const firebaseConfig = {
  apiKey: "AIzaSyA3VbtR7N8D5WnkejLrUJbwavXUi1GYTns",
  authDomain: "any-job-community.firebaseapp.com",
  projectId: "any-job-community",
  storageBucket: "any-job-community.firebasestorage.app",
  messagingSenderId: "247149710131",
  appId: "1:247149710131:web:b4b42cf1ba4ced6f548c46",
  measurementId: "G-5CSKDK2L2X"
};

/* =========================================
   1. Initialize Firebase
========================================= */

if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

const auth = firebase.auth();
const db = firebase.firestore();

console.log("ANY JOB Firebase initialized successfully!");

/* =========================================
   2. Google Authentication Provider
========================================= */

const googleProvider = new firebase.auth.GoogleAuthProvider();

googleProvider.setCustomParameters({
  prompt: "select_account"
});

/* =========================================
   3. Google Popup Login
========================================= */

async function googleLogin() {
  try {
    console.log("ANY JOB: Starting Google popup login...");

    await auth.setPersistence(
      firebase.auth.Auth.Persistence.LOCAL
    );

    const result = await auth.signInWithPopup(googleProvider);

    if (result.user) {
      console.log(
        "ANY JOB: Google login successful:",
        result.user.email
      );

      alert(
        "Welcome to ANY JOB, " +
        (result.user.displayName || "Member")
      );
    }

  } catch (error) {
    console.error(
      "ANY JOB LOGIN ERROR:",
      error.code,
      error.message
    );

    if (error.code === "auth/popup-closed-by-user") {
      alert("Google login was cancelled. Please try again.");
    } else if (error.code === "auth/popup-blocked") {
      alert("Your browser blocked the Google login popup. Allow popups and try again.");
    } else {
      alert("Login failed: " + error.message);
    }
  }
}

/* =========================================
   4. Logout Function
========================================= */

async function logout() {
  try {
    await auth.signOut();
    alert("You have signed out of ANY JOB.");
  } catch (error) {
    console.error("Logout error:", error);
    alert("Logout failed: " + error.message);
  }
}

/* =========================================
   5. Update Login Interface
========================================= */

auth.onAuthStateChanged(
  (user) => {

    const loginBtn = document.getElementById("loginBtn");
    const joinBtn = document.getElementById("joinBtn");

    if (user) {

      console.log(
        "ANY JOB: Signed in as:",
        user.email
      );

      if (loginBtn) {
        loginBtn.textContent = "Sign Out";

        loginBtn.onclick = logout;
      }

      if (joinBtn) {
        joinBtn.textContent =
          "Welcome, " +
          (user.displayName || "Member");

        joinBtn.onclick = () => {
          alert(
            "Welcome to your ANY JOB account, " +
            (user.displayName || "Member")
          );
        };
      }

    } else {

      console.log("ANY JOB: No user signed in");

      if (loginBtn) {
        loginBtn.textContent = "Sign In";
        loginBtn.onclick = googleLogin;
      }

      if (joinBtn) {
        joinBtn.textContent = "Create Your Profile";
        joinBtn.onclick = googleLogin;
      }

    }
  },
  (error) => {
    console.error(
      "ANY JOB AUTH STATE ERROR:",
      error.code,
      error.message
    );
  }
);

/* =========================================
   6. Explore Opportunities
========================================= */

document.addEventListener("DOMContentLoaded", () => {

  const exploreBtn = document.getElementById("exploreBtn");

  if (exploreBtn) {
    exploreBtn.addEventListener("click", () => {

      const features = document.querySelector(".features");

      if (features) {
        features.scrollIntoView({
          behavior: "smooth"
        });
      }

    });
  }

});

console.log("ANY JOB authentication system ready!");
