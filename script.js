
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

/* Initialize Firebase */

if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

const auth = firebase.auth();
const db = firebase.firestore();

console.log("ANY JOB Firebase initialized successfully!");

/* =========================================
   GOOGLE AUTHENTICATION
========================================= */

const googleProvider = new firebase.auth.GoogleAuthProvider();

googleProvider.setCustomParameters({
  prompt: "select_account"
});

async function googleLogin() {
  try {
    await auth.setPersistence(
      firebase.auth.Auth.Persistence.LOCAL
    );

    await auth.signInWithPopup(googleProvider);

  } catch (error) {
    console.error("Google login error:", error);
    alert("Login failed: " + error.message);
  }
}

async function logout() {
  try {
    await auth.signOut();
    document.getElementById("registrationSection").hidden = true;
    alert("You have signed out.");
  } catch (error) {
    console.error("Logout error:", error);
    alert("Logout failed: " + error.message);
  }
}

/* =========================================
   MEMBER PROFILE CHECK
========================================= */

async function checkMemberProfile(user) {
  const registrationSection =
    document.getElementById("registrationSection");

  if (!registrationSection) return;

  try {
    const memberRef = db.collection("members").doc(user.uid);
    const memberDoc = await memberRef.get();

    if (!memberDoc.exists) {

      // New member: show registration form
      registrationSection.hidden = false;

      document.getElementById("fullName").value =
        user.displayName || "";

      document.getElementById("profileMessage").textContent =
        "Please complete your professional profile.";

      registrationSection.scrollIntoView({
        behavior: "smooth"
      });

    } else {

      // Existing member: check approval status
      registrationSection.hidden = true;

      const member = memberDoc.data();

      if (member.status === "pending") {
        alert("Your ANY JOB membership is awaiting admin approval.");
      } else if (member.status === "approved") {
        alert("Welcome back to ANY JOB!");
      } else {
        alert("Your membership status needs administrator review.");
      }

    }

  } catch (error) {
    console.error("Profile check error:", error);
    alert("Could not check your profile. Please try again.");
  }
}

/* =========================================
   SAVE MEMBER REGISTRATION
========================================= */

async function submitProfile(event) {
  event.preventDefault();

  const user = auth.currentUser;

  if (!user) {
    alert("Please sign in with Google first.");
    return;
  }

  const submitButton =
    document.querySelector("#profileForm button[type='submit']");

  const message =
    document.getElementById("profileMessage");

  const profile = {
    uid: user.uid,
    fullName: document.getElementById("fullName").value.trim(),
    email: user.email || "",
    phone: document.getElementById("phone").value.trim(),
    professionalTitle:
      document.getElementById("professionalTitle").value.trim(),
    organization:
      document.getElementById("organization").value.trim(),
    location:
      document.getElementById("location").value.trim(),
    bio: document.getElementById("bio").value.trim(),

    role: "member",
    status: "pending",

    createdAt: firebase.firestore.FieldValue.serverTimestamp(),
    updatedAt: firebase.firestore.FieldValue.serverTimestamp()
  };

  if (
    !profile.fullName ||
    !profile.phone ||
    !profile.professionalTitle ||
    !profile.location
  ) {
    message.textContent = "Please complete all required fields.";
    return;
  }

  try {
    submitButton.disabled = true;
    submitButton.textContent = "Submitting...";

    const memberRef = db.collection("members").doc(user.uid);

    const existingProfile = await memberRef.get();

    if (existingProfile.exists) {
      message.textContent = "Your profile has already been submitted.";
      return;
    }

    await memberRef.set(profile);

    message.textContent =
      "Your profile has been submitted successfully!";

    document.getElementById("registrationSection").hidden = true;

    alert(
      "Welcome to ANY JOB!\n\n" +
      "Your profile has been submitted and is awaiting admin approval."
    );

    console.log("ANY JOB: Member profile submitted.");

  } catch (error) {
    console.error("Profile submission error:", error);

    message.textContent =
      "Submission failed: " + error.message;

  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Submit Profile";
  }
}

/* =========================================
   UPDATE LOGIN BUTTON
========================================= */

auth.onAuthStateChanged(async (user) => {

  const loginBtn = document.getElementById("loginBtn");
  const joinBtn = document.getElementById("joinBtn");

  if (user) {

    console.log("ANY JOB: Signed in as", user.email);

    if (loginBtn) {
      loginBtn.textContent = "Sign Out";
      loginBtn.onclick = logout;
    }

    if (joinBtn) {
      joinBtn.textContent =
        "Welcome, " + (user.displayName || "Member");
    }

    await checkMemberProfile(user);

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

    const registrationSection =
      document.getElementById("registrationSection");

    if (registrationSection) {
      registrationSection.hidden = true;
    }

  }

});

/* =========================================
   CONNECT FORM AND EXPLORE BUTTON
========================================= */

function initializePage() {

  const profileForm = document.getElementById("profileForm");

  if (profileForm) {
    profileForm.addEventListener("submit", submitProfile);
  }

  const exploreBtn = document.getElementById("exploreBtn");

  if (exploreBtn) {
    exploreBtn.addEventListener("click", () => {
      document.querySelector(".features").scrollIntoView({
        behavior: "smooth"
      });
    });
  }

}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializePage);
} else {
  initializePage();
}

console.log("ANY JOB member registration system ready!");
