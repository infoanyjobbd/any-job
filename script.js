
/* =========================================
   ANY JOB - COMPLETE COMMUNITY SYSTEM
   Connect. Share. Grow.
========================================= */

/* FIREBASE CONFIGURATION */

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

const googleProvider = new firebase.auth.GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

let currentUser = null;
let currentMember = null;
let isAdmin = false;

/* =========================================
   HELPERS
========================================= */

const $ = id => document.getElementById(id);

function showMessage(id, message) {
  const element = $(id);
  if (element) element.textContent = message;
}

function safeText(value) {
  return String(value || "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function showSection(id) {
  const section = $(id);
  if (!section) return;

  section.scrollIntoView({ behavior: "smooth" });
}

function formatDate(value) {
  if (!value) return "Not specified";

  const date = value.toDate
    ? value.toDate()
    : new Date(value);

  return isNaN(date.getTime())
    ? "Not specified"
    : date.toLocaleDateString();
}

/* =========================================
   GOOGLE LOGIN AND LOGOUT
========================================= */

async function googleLogin() {
  try {
    await auth.setPersistence(
      firebase.auth.Auth.Persistence.LOCAL
    );

    await auth.signInWithPopup(googleProvider);
  } catch (error) {
    console.error("Login error:", error);
    alert("Login failed: " + error.message);
  }
}

async function logout() {
  try {
    await auth.signOut();
    window.location.hash = "home";
  } catch (error) {
    alert("Logout failed: " + error.message);
  }
}

/* =========================================
   PROFILE FORM
========================================= */

function fillProfileForm(member, user) {
  $("fullName").value = member.fullName || user.displayName || "";
  $("phone").value = member.phone || "";
  $("professionalTitle").value = member.professionalTitle || "";
  $("organization").value = member.organization || "";
  $("location").value = member.location || "";
  $("bio").value = member.bio || "";
}

function showProfileForm(member, user) {
  fillProfileForm(member || {}, user);

  $("profileFormHeading").textContent =
    member ? "Update Your Profile" : "Complete Your Profile";

  $("saveProfileBtn").textContent =
    member ? "Save Changes" : "Submit Profile";

  $("registrationSection").hidden = false;
  showMessage("profileMessage", "");

  showSection("registrationSection");
}

function displayProfile(member, user) {
  $("profileDisplay").hidden = false;
  $("profileAccessMessage").hidden = true;

  $("profileAvatar").textContent =
    (member.fullName || "AJ").trim().charAt(0).toUpperCase();

  $("displayName").textContent = member.fullName || "";
  $("displayTitle").textContent = member.professionalTitle || "";
  $("displayOrganization").textContent =
    member.organization || "";
  $("displayLocation").textContent =
    "Location: " + (member.location || "Not provided");
  $("displayEmail").textContent =
    "Email: " + (member.email || user.email || "");
  $("displayPhone").textContent =
    "Phone: " + (member.phone || "Not provided");
  $("displayBio").textContent =
    member.bio || "No biography added.";

  $("displayStatus").textContent =
    "Membership: " + (member.status || "pending").toUpperCase();

  $("editProfileBtn").hidden = false;
}

async function loadMemberProfile(user) {
  try {
    const ref = db.collection("members").doc(user.uid);
    const snapshot = await ref.get();

    if (!snapshot.exists) {
      currentMember = null;

      $("profileDisplay").hidden = true;
      $("profileAccessMessage").hidden = false;
      $("profileAccessMessage").textContent =
        "Please complete your membership registration.";

      showProfileForm(null, user);
      return;
    }

    currentMember = snapshot.data();

    $("registrationSection").hidden = true;
    displayProfile(currentMember, user);

    if (currentMember.status === "pending") {
      showMessage(
        "profileAccessMessage",
        "Your membership is awaiting administrator approval."
      );
    }

    if (currentMember.status === "rejected") {
      showMessage(
        "profileAccessMessage",
        "Your membership application needs administrator review."
      );
    }

  } catch (error) {
    console.error("Profile loading error:", error);
    showMessage(
      "profileAccessMessage",
      "Unable to load your profile: " + error.message
    );
  }
}

async function saveProfile(event) {
  event.preventDefault();

  if (!currentUser) {
    alert("Please sign in first.");
    return;
  }

  const button = $("saveProfileBtn");
  button.disabled = true;
  button.textContent = "Saving...";

  const profileData = {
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
    !profileData.fullName ||
    !profileData.phone ||
    !profileData.professionalTitle ||
    !profileData.location
  ) {
    showMessage(
      "profileMessage",
      "Please complete all required fields."
    );

    button.disabled = false;
    button.textContent = currentMember
      ? "Save Changes"
      : "Submit Profile";
    return;
  }

  try {
    const ref = db.collection("members").doc(currentUser.uid);
    const snapshot = await ref.get();

    if (snapshot.exists) {
      // Preserve role and approval status.
      await ref.update(profileData);
    } else {
      await ref.set({
        ...profileData,
        uid: currentUser.uid,
        role: "member",
        status: "pending",
        createdAt:
          firebase.firestore.FieldValue.serverTimestamp()
      });
    }

    showMessage("profileMessage", "Profile saved successfully!");

    await loadMemberProfile(currentUser);

    $("registrationSection").hidden = true;
    showSection("profile");

    alert("Your ANY JOB profile has been saved.");

  } catch (error) {
    console.error("Profile save error:", error);
    showMessage(
      "profileMessage",
      "Could not save profile: " + error.message
    );
  } finally {
    button.disabled = false;
    button.textContent = currentMember
      ? "Save Changes"
      : "Submit Profile";
  }
}

/* =========================================
   MEMBER DIRECTORY
========================================= */

async function loadMembers() {
  if (!currentUser || !currentMember ||
      currentMember.status !== "approved") {
    return;
  }

  showMessage("membersMessage", "Loading members...");

  try {
    const snapshot = await db.collection("members")
      .where("status", "==", "approved")
      .get();

    const list = $("membersList");
    list.innerHTML = "";

    if (snapshot.empty) {
      showMessage("membersMessage", "No approved members found yet.");
      return;
    }

    snapshot.forEach(doc => {
      const member = doc.data();

      const card = document.createElement("article");
      card.className = "content-card";

      card.innerHTML = `
        <div class="profile-avatar">
          ${safeText((member.fullName || "M").charAt(0))}
        </div>
        <h3>${safeText(member.fullName)}</h3>
        <p>${safeText(member.professionalTitle)}</p>
        <p>${safeText(member.organization)}</p>
        <p>${safeText(member.location)}</p>
      `;

      list.appendChild(card);
    });

    showMessage("membersMessage", "");

  } catch (error) {
    console.error("Member directory error:", error);
    showMessage("membersMessage", error.message);
  }
}

/* =========================================
   JOB CIRCULARS
========================================= */

async function loadJobs() {
  if (!currentUser || !currentMember ||
      currentMember.status !== "approved") return;

  showMessage("jobsMessage", "Loading job circulars...");

  try {
    const snapshot = await db.collection("jobs")
      .orderBy("createdAt", "desc")
      .get();

    const list = $("jobsList");
    list.innerHTML = "";

    if (snapshot.empty) {
      showMessage("jobsMessage", "No job circulars published yet.");
      return;
    }

    snapshot.forEach(doc => {
      const job = doc.data();
      const card = document.createElement("article");
      card.className = "content-card";

      const link = job.applicationLink;

      card.innerHTML = `
        <h3>${safeText(job.title)}</h3>
        <p><strong>Organization:</strong>
          ${safeText(job.organization)}</p>
        <p><strong>Location:</strong>
          ${safeText(job.location)}</p>
        <p>${safeText(job.description)}</p>
        <p><strong>Deadline:</strong>
          ${safeText(job.deadline || "Not specified")}</p>
        ${link ? `<a href="${safeText(link)}"
          target="_blank" rel="noopener noreferrer">Apply Now</a>` : ""}
      `;

      list.appendChild(card);
    });

    showMessage("jobsMessage", "");

  } catch (error) {
    console.error("Job loading error:", error);
    showMessage("jobsMessage", error.message);
  }
}

/* =========================================
   ANNOUNCEMENTS
========================================= */

async function loadAnnouncements() {
  if (!currentUser || !currentMember ||
      currentMember.status !== "approved") return;

  showMessage("updatesMessage", "Loading announcements...");

  try {
    const snapshot = await db.collection("announcements")
      .orderBy("createdAt", "desc")
      .get();

    const list = $("announcementsList");
    list.innerHTML = "";

    if (snapshot.empty) {
      showMessage("updatesMessage", "No announcements yet.");
      return;
    }

    snapshot.forEach(doc => {
      const item = doc.data();
      const card = document.createElement("article");
      card.className = "content-card";

      card.innerHTML = `
        <h3>${safeText(item.title)}</h3>
        <p>${safeText(item.body)}</p>
        <small>${safeText(formatDate(item.createdAt))}</small>
      `;

      list.appendChild(card);
    });

    showMessage("updatesMessage", "");

  } catch (error) {
    console.error("Announcement loading error:", error);
    showMessage("updatesMessage", error.message);
  }
}

/* =========================================
   ADMIN ACCESS
========================================= */

async function checkAdminAccess(user) {
  try {
    const token = await user.getIdTokenResult(true);
    isAdmin = token.claims.admin === true;

    $("admin").hidden = !isAdmin;
    $("adminPanel").hidden = !isAdmin;
    $("adminAccessMessage").hidden = isAdmin;

    if (isAdmin) {
      await loadPendingMembers();
    }
  } catch (error) {
    console.error("Admin access check:", error);
    isAdmin = false;
  }
}

async function loadPendingMembers() {
  if (!isAdmin) return;

  const list = $("pendingMembersList");
  list.textContent = "Loading applications...";

  try {
    const snapshot = await db.collection("members")
      .where("status", "==", "pending")
      .get();

    list.innerHTML = "";

    if (snapshot.empty) {
      list.textContent = "No pending applications.";
      return;
    }

    snapshot.forEach(doc => {
      const member = doc.data();

      const card = document.createElement("div");
      card.className = "content-card";

      const heading = document.createElement("h3");
      heading.textContent = member.fullName || "Member";

      const details = document.createElement("p");
      details.textContent =
        (member.professionalTitle || "") + " | " +
        (member.email || "");

      const approve = document.createElement("button");
      approve.textContent = "Approve";
      approve.className = "action-btn";

      approve.addEventListener("click", () =>
        updateMemberStatus(doc.id, "approved")
      );

      const reject = document.createElement("button");
      reject.textContent = "Reject";
      reject.className = "cancel-btn";

      reject.addEventListener("click", () =>
        updateMemberStatus(doc.id, "rejected")
      );

      card.append(heading, details, approve, reject);
      list.appendChild(card);
    });

  } catch (error) {
    list.textContent = "Error: " + error.message;
  }
}

async function updateMemberStatus(uid, status) {
  if (!isAdmin) return;

  if (!confirm("Change membership status to " + status + "?")) {
    return;
  }

  try {
    await db.collection("members").doc(uid).update({
      status,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    });

    await loadPendingMembers();
    alert("Membership status updated.");

  } catch (error) {
    alert("Could not update membership: " + error.message);
  }
}

/* =========================================
   ADMIN PUBLISHING
========================================= */

async function publishJob(event) {
  event.preventDefault();

  if (!isAdmin) return alert("Administrator access required.");

  try {
    await db.collection("jobs").add({
      title: $("jobTitle").value.trim(),
      organization: $("jobOrganization").value.trim(),
      location: $("jobLocation").value.trim(),
      description: $("jobDescription").value.trim(),
      deadline: $("jobDeadline").value,
      applicationLink: $("jobLink").value.trim(),
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      createdBy: currentUser.uid
    });

    $("jobForm").reset();
    alert("Job circular published.");
    await loadJobs();

  } catch (error) {
    alert("Publishing failed: " + error.message);
  }
}

async function publishAnnouncement(event) {
  event.preventDefault();

  if (!isAdmin) return alert("Administrator access required.");

  try {
    await db.collection("announcements").add({
      title: $("announcementTitle").value.trim(),
      body: $("announcementBody").value.trim(),
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      createdBy: currentUser.uid
    });

    $("announcementForm").reset();
    alert("Announcement published.");
    await loadAnnouncements();

  } catch (error) {
    alert("Publishing failed: " + error.message);
  }
}

/* =========================================
   PAGE INITIALIZATION
========================================= */

function initializePage() {
  $("profileForm").addEventListener("submit", saveProfile);

  $("loginBtn").addEventListener("click", () => {
    if (currentUser) logout();
    else googleLogin();
  });

  $("joinBtn").addEventListener("click", () => {
    if (!currentUser) googleLogin();
    else showSection("profile");
  });

  $("exploreBtn").addEventListener("click", () => {
    showSection("jobs");
  });

  $("profileNavBtn").addEventListener("click", () => {
    showSection("profile");
  });

  $("editProfileBtn").addEventListener("click", () => {
    if (currentUser) showProfileForm(currentMember, currentUser);
  });

  $("cancelProfileBtn").addEventListener("click", () => {
    $("registrationSection").hidden = true;
    showSection("profile");
  });

  $("jobForm").addEventListener("submit", publishJob);
  $("announcementForm").addEventListener(
    "submit", publishAnnouncement
  );
}

/* =========================================
   AUTHENTICATION STATE
========================================= */

auth.onAuthStateChanged(async user => {
  currentUser = user;
  currentMember = null;
  isAdmin = false;

  $("registrationSection").hidden = true;
  $("profileDisplay").hidden = true;
  $("profileNavBtn").hidden = !user;

  if (!user) {
    $("loginBtn").textContent = "Sign In";
    $("joinBtn").textContent = "Create Your Profile";

    $("profileAccessMessage").hidden = false;
    $("profileAccessMessage").textContent =
      "Sign in with Google to access your profile.";

    $("memberAccessMessage").textContent =
      "Sign in and receive membership approval to explore the network.";

    $("jobAccessMessage").textContent =
      "Sign in and receive membership approval to explore jobs.";

    $("updatesAccessMessage").textContent =
      "Sign in and receive membership approval to see announcements.";

    $("admin").hidden = true;
    return;
  }

  $("loginBtn").textContent = "Sign Out";
  $("joinBtn").textContent =
    "Welcome, " + (user.displayName || "Member");

  console.log("ANY JOB: Signed in:", user.email);

  await loadMemberProfile(user);
  await checkAdminAccess(user);

  if (currentMember && currentMember.status === "approved") {
    $("memberAccessMessage").hidden = true;
    $("jobAccessMessage").hidden = true;
    $("updatesAccessMessage").hidden = true;

    await Promise.all([
      loadMembers(),
      loadJobs(),
      loadAnnouncements()
    ]);
  } else {
    $("memberAccessMessage").hidden = false;
    $("jobAccessMessage").hidden = false;
    $("updatesAccessMessage").hidden = false;
  }
});

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializePage);
} else {
  initializePage();
}

console.log("ANY JOB community system ready!");
