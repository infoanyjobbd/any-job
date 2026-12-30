
/* =========================================
   ANY JOB - COMMUNITY TIMELINE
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
let isAdmin = false;

function showMessage(id, message) {
  $(id).textContent = message;
}

function formatDate(value) {
  if (!value) return "Just now";

  const date = value.toDate
    ? value.toDate()
    : new Date(value);

  return date.toLocaleString();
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

function setAccess(message, canPost = false) {
  showMessage("accessMessage", message);
  $("composer").hidden = !canPost;
}

// AUTHENTICATION
auth.onAuthStateChanged(async user => {
  currentUser = user;
  currentMember = null;
  isAdmin = false;

  if (!user) {
    setAccess("Please sign in to access the ANY JOB community.");
    showMessage("timelineMessage", "Sign in to view community posts.");
    return;
  }

  try {
    const token = await user.getIdTokenResult();
    isAdmin = token.claims.admin === true;

    const snapshot = await db
      .collection("members")
      .doc(user.uid)
      .get();

    if (!snapshot.exists) {
      setAccess("Please complete your membership profile.");
      showMessage("timelineMessage", "Membership registration required.");
      return;
    }

    currentMember = snapshot.data();

    if (currentMember.status !== "approved" && !isAdmin) {
      setAccess(
        "Your membership is awaiting administrator approval."
      );
      showMessage("timelineMessage", "Timeline access is for approved members.");
      return;
    }

    setAccess(
      "Welcome to the ANY JOB professional community!",
      true
    );

    await loadPosts();

  } catch (error) {
    console.error(error);
    setAccess("Unable to verify membership: " + error.message);
    showMessage("timelineMessage", "Please refresh and try again.");
  }
});

// CHARACTER COUNTER
$("postContent").addEventListener("input", () => {
  showMessage(
    "characterCount",
    $("postContent").value.length + " / 3000"
  );
});

// PUBLISH POST
$("publishPost").addEventListener("click", async () => {
  if (!currentUser || !currentMember) return;

  const content = $("postContent").value.trim();

  if (!content) {
    showMessage("composerMessage", "Please write something first.");
    return;
  }

  if (content.length > 3000) {
    showMessage("composerMessage", "Maximum 3000 characters allowed.");
    return;
  }

  const button = $("publishPost");
  button.disabled = true;
  button.textContent = "Publishing...";

  try {
    await db.collection("posts").add({
      authorId: currentUser.uid,
      authorName: currentMember.fullName,
      content: content,
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });

    $("postContent").value = "";
    showMessage("characterCount", "0 / 3000");
    showMessage("composerMessage", "Your post has been published!");

    await loadPosts();

  } catch (error) {
    console.error(error);
    showMessage(
      "composerMessage",
      "Publishing failed: " + error.message
    );
  } finally {
    button.disabled = false;
    button.textContent = "Publish Post";
  }
});

// LOAD TIMELINE
async function loadPosts() {
  showMessage("timelineMessage", "Loading posts...");

  try {
    const snapshot = await db.collection("posts")
      .orderBy("createdAt", "desc")
      .get();

    const list = $("postsList");
    list.innerHTML = "";

    if (snapshot.empty) {
      showMessage(
        "timelineMessage",
        "No posts yet. Be the first to share something!"
      );
      return;
    }

    snapshot.forEach(doc => {
      const post = doc.data();

      const card = document.createElement("article");
      card.className = "post-card";

      const author = document.createElement("div");
      author.className = "post-author";
      author.textContent = post.authorName || "ANY JOB Member";

      const date = document.createElement("div");
      date.className = "post-date";
      date.textContent = formatDate(post.createdAt);

      const content = document.createElement("div");
      content.className = "post-content";
      content.textContent = post.content || "";

      card.append(author, date, content);

      if (
        currentUser &&
        (post.authorId === currentUser.uid || isAdmin)
      ) {
        const actions = document.createElement("div");
        actions.className = "post-buttons";

        if (post.authorId === currentUser.uid) {
          const edit = document.createElement("button");
          edit.textContent = "Edit";
          edit.addEventListener("click", () => editPost(doc.id, post.content));
          actions.appendChild(edit);
        }

        const remove = document.createElement("button");
        remove.textContent = "Delete";
        remove.className = "delete-post";
        remove.addEventListener("click", () => deletePost(doc.id));

        actions.appendChild(remove);
        card.appendChild(actions);
      }

      list.appendChild(card);
    });

    showMessage("timelineMessage", "");

  } catch (error) {
    console.error(error);
    showMessage(
      "timelineMessage",
      "Could not load posts: " + error.message
    );
  }
}

// EDIT POST
async function editPost(id, oldContent) {
  const newContent = prompt("Edit your post:", oldContent);

  if (newContent === null) return;

  const content = newContent.trim();

  if (!content || content.length > 3000) {
    alert("Post must contain 1 to 3000 characters.");
    return;
  }

  try {
    await db.collection("posts").doc(id).update({
      content,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    });

    await loadPosts();

  } catch (error) {
    alert("Could not edit post: " + error.message);
  }
}

// DELETE POST
async function deletePost(id) {
  if (!confirm("Are you sure you want to delete this post?")) {
    return;
  }

  try {
    await db.collection("posts").doc(id).delete();
    await loadPosts();

  } catch (error) {
    alert("Could not delete post: " + error.message);
  }
}
