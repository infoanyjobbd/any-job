
/* =========================================
   ANY JOB - PROFESSIONAL MEMBERS DIRECTORY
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

const accessMessage = document.getElementById("accessMessage");
const membersMessage = document.getElementById("membersMessage");
const membersList = document.getElementById("membersList");

function showAccess(message) {
  accessMessage.textContent = message;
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

auth.onAuthStateChanged(async user => {
  membersList.innerHTML = "";
  membersMessage.textContent = "";

  if (!user) {
    showAccess("Please sign in with Google to access the members directory.");
    return;
  }

  showAccess("Checking membership approval...");

  try {
    const token = await user.getIdTokenResult();
    const isAdmin = token.claims.admin === true;

    const memberSnapshot = await db
      .collection("members")
      .doc(user.uid)
      .get();

    if (!memberSnapshot.exists) {
      showAccess("Please complete your membership registration first.");
      return;
    }

    const currentMember = memberSnapshot.data();

    if (currentMember.status !== "approved" && !isAdmin) {
      showAccess("Your membership is awaiting administrator approval.");
      return;
    }

    showAccess("Welcome to the ANY JOB professional network!");

    await loadMembers();

  } catch (error) {
    console.error("Members access error:", error);
    showAccess("Unable to access the directory: " + error.message);
  }
});

async function loadMembers() {
  membersMessage.textContent = "Loading members...";

  try {
    const snapshot = await db
      .collection("members")
      .where("status", "==", "approved")
      .get();

    membersList.innerHTML = "";

    if (snapshot.empty) {
      membersMessage.textContent = "No approved members found yet.";
      return;
    }

    snapshot.forEach(doc => {
      const member = doc.data();

      const card = document.createElement("article");
      card.className = "member-card";

      const avatar = document.createElement("div");
      avatar.className = "member-avatar";
      avatar.textContent =
        (member.fullName || "M").trim().charAt(0).toUpperCase();

      const name = document.createElement("h3");
      name.textContent = member.fullName || "ANY JOB Member";

      const title = document.createElement("p");
      title.textContent = member.professionalTitle || "Professional";

      const organization = document.createElement("p");
      organization.textContent = member.organization || "";

      const location = document.createElement("p");
      location.textContent = member.location || "";

      card.append(avatar, name, title, organization, location);
      membersList.appendChild(card);
    });

    membersMessage.textContent =
      snapshot.size + " approved member(s) found.";

  } catch (error) {
    console.error("Directory loading error:", error);
    membersMessage.textContent =
      "Unable to load members: " + error.message;
  }
}
