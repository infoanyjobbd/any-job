
/* =========================================
   ANY JOB - MY PROFILE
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

if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

const auth = firebase.auth();
const db = firebase.firestore();

const $ = id => document.getElementById(id);

let currentUser = null;
let currentMember = null;

function message(id, text) {
  $(id).textContent = text;
}

function showForm() {
  $("registrationSection").hidden = false;
  $("profileDisplay").hidden = true;
}

function hideForm() {
  $("registrationSection").hidden = true;
  $("profileDisplay").hidden = false;
}

function fillForm(member, user) {
  $("fullName").value = member.fullName || user.displayName || "";
  $("phone").value = member.phone || "";
  $("professionalTitle").value = member.professionalTitle || "";
  $("organization").value = member.organization || "";
  $("location").value = member.location || "";
  $("bio").value = member.bio || "";
}

function displayProfile(member, user) {
  $("profileAvatar").textContent =
    (member.fullName || "A").trim().charAt(0).toUpperCase();

  $("displayName").textContent = member.fullName || "";
  $("displayTitle").textContent = member.professionalTitle || "";
  $("displayOrganization").textContent =
    member.organization || "Not provided";
  $("displayLocation").textContent =
    member.location || "Not provided";
  $("displayEmail").textContent =
    member.email || user.email || "";
  $("displayPhone").textContent =
    member.phone || "Not provided";
  $("displayBio").textContent =
    member.bio || "No biography added.";
  $("displayStatus").textContent =
    (member.status || "pending").toUpperCase();

  $("profileDisplay").hidden = false;
}

auth.onAuthStateChanged(async user => {
  currentUser = user;
  currentMember = null;

  $("profileDisplay").hidden = true;
  $("registrationSection").hidden = true;

  if (!user) {
    message("accessMessage", "Please sign in with Google first.");
    return;
  }

  message("accessMessage", "Loading your profile...");

  try {
    const snapshot = await db
      .collection("members")
      .doc(user.uid)
      .get();

    if (!snapshot.exists) {
      message(
        "accessMessage",
        "Welcome! Please complete your membership registration."
      );

      currentMember = null;
      fillForm({}, user);
      $("profileFormHeading").textContent = "Complete Your Profile";
      $("saveProfileBtn").textContent = "Submit Profile";
      showForm();
      return;
    }

    currentMember = snapshot.data();

    displayProfile(currentMember, user);

    message(
      "accessMessage",
      currentMember.status === "approved"
        ? "Your membership is approved."
        : "Your membership status is " +
          (currentMember.status || "pending") + "."
    );

  } catch (error) {
    console.error("Profile loading error:", error);
    message("accessMessage", "Could not load profile: " + error.message);
  }
});

// EDIT PROFILE
$("editProfileBtn").addEventListener("click", () => {
  if (!currentUser || !currentMember) return;

  fillForm(currentMember, currentUser);
  $("profileFormHeading").textContent = "Update Your Profile";
  $("saveProfileBtn").textContent = "Save Changes";
  message("profileMessage", "");

  showForm();
});

// CANCEL
$("cancelProfileBtn").addEventListener("click", () => {
  if (currentMember) {
    hideForm();
  } else {
    message("accessMessage", "Complete your profile to join ANY JOB.");
  }
});

// SAVE PROFILE
$("profileForm").addEventListener("submit", async event => {
  event.preventDefault();

  if (!currentUser) {
    message("profileMessage", "Please sign in first.");
    return;
  }

  const profile = {
    fullName: $("fullName").value.trim(),
    email: currentUser.email || "",
    phone: $("phone").value.trim(),
    professionalTitle: $("professionalTitle").value.trim(),
    organization: $("organization").value.trim(),
    location: $("location").value.trim(),
    bio: $("bio").value.trim(),
    updatedAt: firebase.firestore.FieldValue.serverTimestamp()
  };

  if (
    !profile.fullName ||
    !profile.phone ||
    !profile.professionalTitle ||
    !profile.location
  ) {
    message("profileMessage", "Please complete all required fields.");
    return;
  }

  const button = $("saveProfileBtn");
  button.disabled = true;
  button.textContent = "Saving...";

  try {
    const ref = db.collection("members").doc(currentUser.uid);

    if (currentMember) {
      await ref.update(profile);
    } else {
      await ref.set({
        ...profile,
        uid: currentUser.uid,
        role: "member",
        status: "pending",
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });
    }

    const snapshot = await ref.get();
    currentMember = snapshot.data();

    displayProfile(currentMember, currentUser);
    hideForm();

    message("accessMessage", "Your profile has been saved successfully!");

  } catch (error) {
    console.error("Profile saving error:", error);
    message("profileMessage", "Could not save profile: " + error.message);
  } finally {
    button.disabled = false;
    button.textContent = currentMember
      ? "Save Changes"
      : "Submit Profile";
  }
});

