
/* =========================================
   ANY JOB - Firebase Authentication
========================================= */

/* 1. Firebase configuration */
const firebaseConfig = {
  apiKey: "PASTE_YOUR_EXISTING_API_KEY",
  authDomain: "any-job-community.firebaseapp.com",
  projectId: "any-job-community",
  storageBucket: "any-job-community.firebasestorage.app",
  messagingSenderId: "247149710131",
  appId: "1:247149710131:web:b4b42cf1ba4ced6f548c46",
  measurementId: "G-5CSKDK2L2X"
};

/* 2. Initialize Firebase */
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

const auth = firebase.auth();
const db = firebase.firestore();

console.log("ANY JOB Firebase initialized successfully!");

/* 3. Google sign-in provider */
const googleProvider = new firebase.auth.GoogleAuthProvider();

googleProvider.setCustomParameters({
  prompt: "select_account"
});

/* 4. Google login function */
async function googleLogin() {
  try {
    console.log("ANY JOB: Starting Google Sign-In...");

    // Save login state before redirecting
    await auth.setPersistence(
      firebase.auth.Auth.Persistence.LOCAL
    );

    // Start Google sign-in
    await auth.signInWithRedirect(googleProvider);

  } catch (error) {
    console.error(
      "ANY JOB LOGIN ERROR:",
      error.code,
      error.message
    );

    alert("Login failed: " + error.message);
  }
}

/* 5. Check Google redirect result */
auth.getRedirectResult()
  .then((result) => {

    console.log("ANY JOB: Redirect result received.");

    if (result && result.user) {

      console.log(
        "ANY JOB: Google login successful:",
        result.user.email
      );

      alert(
        "Welcome to ANY JOB, " +
        (result.user.displayName || "Member")
      );

    } else {

      console.log(
        "ANY JOB: No user returned from Google redirect."
      );

    }

  })
  .catch((error) => {

    console.error(
      "ANY JOB REDIRECT ERROR:",
      error.code,
      error.message
    );

    alert(
      "Google Sign-In error: " + error.message
    );

  });

/* 6. Update website when login state changes */
auth.onAuthStateChanged(
  (user) => {

    const loginBtn =
      document.getElementById("loginBtn");

    const joinBtn =
      document.getElementById("joinBtn");

    if (user) {

      console.log(
        "ANY JOB: Signed in successfully:",
        user.email
      );

      if (loginBtn) {
        loginBtn.textContent = "My Account";
      }

      if (joinBtn) {
        joinBtn.textContent =
          "Welcome, " +
          (user.displayName || "Member");
      }

    } else {

      console.log(
        "ANY JOB: No user signed in"
      );

      if (loginBtn) {
        loginBtn.textContent = "Sign In";
      }

      if (joinBtn) {
        joinBtn.textContent =
          "Create Your Profile";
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

/* 7. Connect website buttons */
function connectButtons() {

  const loginBtn =
    document.getElementById("loginBtn");

  const joinBtn =
    document.getElementById("joinBtn");

  const exploreBtn =
    document.getElementById("exploreBtn");

  if (loginBtn) {
    loginBtn.addEventListener(
      "click",
      googleLogin
    );
  }

  if (joinBtn) {
    joinBtn.addEventListener(
      "click",
      googleLogin
    );
  }

  if (exploreBtn) {
    exploreBtn.addEventListener(
      "click",
      () => {

        const features =
          document.querySelector(".features");

        if (features) {
          features.scrollIntoView({
            behavior: "smooth"
          });
        }

      }
    );
  }

}

/* 8. Initialize buttons */
if (document.readyState === "loading") {

  document.addEventListener(
    "DOMContentLoaded",
    connectButtons
  );

} else {

  connectButtons();

}
