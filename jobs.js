
/* =========================================
   ANY JOB - JOB OPPORTUNITIES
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
const jobsMessage = document.getElementById("jobsMessage");
const jobsList = document.getElementById("jobsList");

function safeText(value) {
  return String(value || "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function addText(parent, tag, text, className) {
  const element = document.createElement(tag);
  element.textContent = text || "";
  if (className) element.className = className;
  parent.appendChild(element);
  return element;
}

auth.onAuthStateChanged(async user => {
  jobsList.innerHTML = "";
  jobsMessage.textContent = "";

  if (!user) {
    accessMessage.textContent =
      "Please sign in to explore job opportunities.";
    return;
  }

  accessMessage.textContent = "Checking membership approval...";

  try {
    const token = await user.getIdTokenResult();
    const isAdmin = token.claims.admin === true;

    const memberSnapshot = await db
      .collection("members")
      .doc(user.uid)
      .get();

    if (!memberSnapshot.exists) {
      accessMessage.textContent =
        "Please complete your membership registration first.";
      return;
    }

    const member = memberSnapshot.data();

    if (member.status !== "approved" && !isAdmin) {
      accessMessage.textContent =
        "Your membership is awaiting administrator approval.";
      return;
    }

    accessMessage.textContent =
      "Welcome to ANY JOB job opportunities!";

    await loadJobs();

  } catch (error) {
    console.error("Job access error:", error);
    accessMessage.textContent =
      "Unable to check access: " + error.message;
  }
});

async function loadJobs() {
  jobsMessage.textContent = "Loading job opportunities...";

  try {
    const snapshot = await db
      .collection("jobs")
      .orderBy("createdAt", "desc")
      .get();

    jobsList.innerHTML = "";

    if (snapshot.empty) {
      jobsMessage.textContent =
        "No job circulars have been published yet.";
      return;
    }

    snapshot.forEach(doc => {
      const job = doc.data();

      const card = document.createElement("article");
      card.className = "job-card";

      addText(card, "h3", job.title || "Job Opportunity");
      addText(card, "p", "Organization: " +
        (job.organization || "Not specified"));
      addText(card, "p", "Location: " +
        (job.location || "Not specified"));
      addText(card, "p", job.description || "");
      addText(card, "p", "Application deadline: " +
        (job.deadline || "Not specified"));

      if (job.applicationLink) {
        try {
          const url = new URL(job.applicationLink);

          if (url.protocol === "https:" || url.protocol === "http:") {
            const link = document.createElement("a");
            link.href = url.href;
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            link.className = "apply-link";
            link.textContent = "Apply Now";
            card.appendChild(link);
          }
        } catch (error) {
          console.warn("Invalid application link:", error);
        }
      }

      jobsList.appendChild(card);
    });

    jobsMessage.textContent =
      snapshot.size + " job opportunity/ opportunities found.";

  } catch (error) {
    console.error("Job loading error:", error);
    jobsMessage.textContent =
      "Unable to load jobs: " + error.message;
  }
}
