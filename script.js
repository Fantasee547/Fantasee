// Fantasee + Supabase
const SUPABASE_URL = "https://nxenjxkixjvlmjxzdqiy.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_fu0ALHAcSZwhVyLhXiH8hQ_742pb8IX";
const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

let authMode = "login";
let currentUser = null;

document.addEventListener("DOMContentLoaded", async () => {
  const { data, error } = await db.auth.getSession();
  if (error) console.error("Session check:", error.message);
  currentUser = data?.session?.user || null;
  await checkAdminAccess();
});

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function closePanels() {
  document.getElementById("authArea").hidden = true;
  document.getElementById("myPostsArea").hidden = true;
  document.getElementById("adminArea").hidden = true;
}

function toggleAuth() {
  closePanels();
  const area = document.getElementById("authArea");
  const content = document.getElementById("authContent");
  area.hidden = false;
  renderAuth();
  area.scrollIntoView({ behavior: "smooth", block: "start" });
}

function renderAuth() {
  const content = document.getElementById("authContent");
  const isSignup = authMode === "signup";
  content.innerHTML = `
    <p class="eyebrow">YOUR PRIVATE SPACE</p>
    <h2>${isSignup ? "Create Your Fantasee Account" : "Welcome Back"}</h2>
    <p class="form-intro">Sign in to submit your writing and track its review status. Anonymous confessions will not display your identity publicly.</p>
    <form onsubmit="handleAuth(event)">
      ${isSignup ? '<label>Display Name</label><input id="displayName" type="text" maxlength="60" placeholder="Your display name" required>' : ""}
      <label>Email</label>
      <input id="authEmail" type="email" autocomplete="email" placeholder="you@example.com" required>
      <label>Password</label>
      <input id="authPassword" type="password" minlength="6" autocomplete="${isSignup ? "new-password" : "current-password"}" placeholder="At least 6 characters" required>
      <button type="submit">${isSignup ? "CREATE ACCOUNT" : "SIGN IN"}</button>
    </form>
    <p class="switch-auth">${isSignup ? "Already registered?" : "New to Fantasee?"}
      <button class="text-button" onclick="switchAuthMode()">${isSignup ? "Sign in" : "Create an account"}</button>
    </p>
    <p id="authMessage" class="form-message" role="status"></p>
  `;
}

function switchAuthMode() {
  authMode = authMode === "login" ? "signup" : "login";
  renderAuth();
}

async function handleAuth(event) {
  event.preventDefault();
  const message = document.getElementById("authMessage");
  const email = document.getElementById("authEmail").value.trim();
  const password = document.getElementById("authPassword").value;
  message.textContent = "Please wait…";

  try {
    if (authMode === "signup") {
      const displayName = document.getElementById("displayName").value.trim();
      const { data, error } = await db.auth.signUp({
        email,
        password,
        options: { data: { display_name: displayName } }
      });
      if (error) throw error;
      currentUser = data.user || null;
      await checkAdminAccess();
      message.textContent = data.session
        ? "Account created. You can now submit your writing."
        : "Account created. Please check your email to confirm your account, then sign in.";
    } else {
      const { data, error } = await db.auth.signInWithPassword({ email, password });
      if (error) throw error;
      currentUser = data.user;
      await checkAdminAccess();
      message.textContent = "Signed in successfully. You can now submit your writing.";
    }
  } catch (error) {
    message.textContent = error.message || "Something went wrong. Please try again.";
  }
}

async function signOutUser() {
  const { error } = await db.auth.signOut();
  if (error) {
    alert(error.message);
    return;
  }
  currentUser = null;
  document.getElementById("adminNavButton").hidden = true;
  closePanels();
  alert("You have been signed out.");
}

async function getCurrentUser() {
  const { data, error } = await db.auth.getUser();
  if (error) throw error;
  currentUser = data.user;
  return currentUser;
}

function openForm(type) {
  closePanels();
  const area = document.getElementById("formArea");
  const content = document.getElementById("formContent");
  area.hidden = false;

  const isConfession = type === "confession";
  content.innerHTML = `
    <p class="eyebrow">${isConfession ? "YOUR SECRET SPACE" : "UNLEASH YOUR IMAGINATION"}</p>
    <h2>${isConfession ? "Share Your Confession" : "Create Your Fantasy"}</h2>
    <p>${isConfession
      ? "Your secret. Your words. Choose whether your confession is anonymous."
      : "Romance, mystery and imagination — give your thoughts a story."}</p>
    <form onsubmit="submitStory(event, '${type}')">
      ${!isConfession ? `
        <label>Choose Your Genre</label>
        <select id="storyGenre" required>
          <option value="">Select a genre</option>
          <option>Romance</option>
          <option>Mystery & Suspense</option>
          <option>Dark Fiction</option>
          <option>Secret Desires (Non-explicit)</option>
          <option>Imagination & Untold Wishes</option>
        </select>` : ""}
      <label>Title</label>
      <input id="storyTitle" type="text" maxlength="160" placeholder="${isConfession ? "Give your confession a title" : "Give your fantasy a title"}" required>
      <label>${isConfession ? "Your Confession" : "Your Story"}</label>
      <textarea id="storyBody" maxlength="30000" placeholder="${isConfession ? "Write what is on your mind..." : "Let your imagination speak..."}" required></textarea>
      ${isConfession ? `
        <label class="check-label"><input id="anonymousPost" type="checkbox" checked> Submit anonymously</label>` : ""}
      <p class="form-hint">All submissions are private until reviewed by the Fantasee admin.</p>
      <button type="submit">${isConfession ? "SUBMIT CONFESSION" : "SUBMIT FANTASY"}</button>
    </form>
    <p id="submitMessage" class="form-message" role="status"></p>
  `;
  area.scrollIntoView({ behavior: "smooth", block: "start" });
}

function closeForm() {
  document.getElementById("formArea").hidden = true;
}

async function submitStory(event, type) {
  event.preventDefault();
  const message = document.getElementById("submitMessage");
  message.textContent = "Submitting…";

  try {
    const user = await getCurrentUser();
    if (!user) {
      message.textContent = "Please sign in or create an account before submitting.";
      toggleAuth();
      return;
    }

    const title = document.getElementById("storyTitle").value.trim();
    let body = document.getElementById("storyBody").value.trim();
    if (type === "fantasy") {
      const genre = document.getElementById("storyGenre").value;
      body = "Genre: " + genre + "\n\n" + body;
    }
    const isAnonymous = type === "confession"
      ? document.getElementById("anonymousPost").checked
      : false;

    const { error } = await db.from("submissions").insert({
      author_id: user.id,
      content_type: type,
      title,
      body,
      is_anonymous: isAnonymous,
      status: "pending"
    });
    if (error) throw error;

    message.textContent = "Your submission has been received and is waiting for admin approval.";
    event.target.reset();
  } catch (error) {
    message.textContent = error.message || "Submission failed. Please try again.";
  }
}


async function checkAdminAccess() {
  const button = document.getElementById("adminNavButton");
  if (!currentUser) { button.hidden = true; return false; }
  try {
    const { data, error } = await db.from("profiles")
      .select("role").eq("id", currentUser.id).maybeSingle();
    if (error) throw error;
    const isAdmin = data?.role === "admin";
    button.hidden = !isAdmin;
    return isAdmin;
  } catch (error) {
    console.error("Admin access check:", error.message);
    button.hidden = true;
    return false;
  }
}

async function loadAdminDashboard() {
  closePanels();
  const area = document.getElementById("adminArea");
  const content = document.getElementById("adminContent");
  area.hidden = false;
  content.innerHTML = '<p class="eyebrow">FANTASEE CONTROL ROOM</p><h2>Admin Dashboard</h2><p>Loading submissions…</p>';
  area.scrollIntoView({ behavior: "smooth", block: "start" });
  try {
    const user = await getCurrentUser();
    const { data: profile, error: profileError } = await db.from("profiles")
      .select("role").eq("id", user.id).maybeSingle();
    if (profileError) throw profileError;
    if (profile?.role !== "admin") {
      content.innerHTML = '<h2>Access denied</h2><p>Admin access is required.</p>';
      return;
    }
    const { data, error } = await db.from("submissions")
      .select("id,content_type,title,body,is_anonymous,status,admin_note,created_at,author_id")
      .order("created_at", { ascending: false });
    if (error) throw error;
    const pending = data.filter(x => x.status === "pending").length;
    const cards = data.map(item => `
      <article class="submission-item admin-submission">
        <div class="submission-top">
          <span class="tag">${escapeHtml(item.content_type)}</span>
          <span class="status status-${escapeHtml(item.status)}">${escapeHtml(item.status)}</span>
        </div>
        <h3>${escapeHtml(item.title)}</h3>
        <p class="admin-body">${escapeHtml(item.body).replace(/\n/g, "<br>")}</p>
        <small>Submitted: ${item.created_at ? new Date(item.created_at).toLocaleString() : "—"} · ${item.is_anonymous ? "Anonymous" : "Named"}</small>
        <label>Admin note</label>
        <textarea id="adminNote-${item.id}" rows="2" placeholder="Optional feedback">${escapeHtml(item.admin_note || "")}</textarea>
        <div class="admin-actions">
          <button onclick="reviewSubmission('${item.id}','approved')">APPROVE</button>
          <button onclick="reviewSubmission('${item.id}','changes_requested')">REQUEST CHANGES</button>
          <button onclick="reviewSubmission('${item.id}','rejected')">REJECT</button>
        </div>
      </article>`).join("");
    content.innerHTML = `
      <p class="eyebrow">FANTASEE CONTROL ROOM</p><h2>Admin Dashboard</h2>
      <p class="admin-count">Total: ${data.length} &nbsp;·&nbsp; Pending: ${pending}</p>
      ${cards || "<p>No submissions yet.</p>"}
    `;
  } catch (error) {
    content.innerHTML = '<h2>Admin Dashboard</h2><p class="form-message">' + escapeHtml(error.message) + '</p>';
  }
}

async function reviewSubmission(id, status) {
  const note = document.getElementById("adminNote-" + id)?.value.trim() || null;
  const { error } = await db.from("submissions").update({
    status,
    admin_note: note,
    reviewed_at: new Date().toISOString()
  }).eq("id", id);
  if (error) {
    alert("Could not update submission: " + error.message);
    return;
  }
  await loadAdminDashboard();
}

async function loadMySubmissions() {
  closePanels();
  const area = document.getElementById("myPostsArea");
  const content = document.getElementById("myPostsContent");
  area.hidden = false;
  content.innerHTML = '<p class="eyebrow">YOUR WRITING</p><h2>My Submissions</h2><p>Loading your submissions…</p>';
  area.scrollIntoView({ behavior: "smooth", block: "start" });

  try {
    const user = await getCurrentUser();
    if (!user) {
      content.innerHTML = '<p class="eyebrow">YOUR WRITING</p><h2>My Submissions</h2><p>Please sign in first to view your submissions.</p><button onclick="toggleAuth()">SIGN IN</button>';
      return;
    }

    const { data, error } = await db.from("submissions")
      .select("id,content_type,title,status,admin_note,created_at")
      .eq("author_id", user.id)
      .order("created_at", { ascending: false });
    if (error) throw error;

    if (!data.length) {
      content.innerHTML = '<p class="eyebrow">YOUR WRITING</p><h2>My Submissions</h2><p>You have not submitted anything yet.</p>';
      return;
    }

    const cards = data.map(item => `
      <article class="submission-item">
        <div class="submission-top">
          <span class="tag">${escapeHtml(item.content_type)}</span>
          <span class="status status-${escapeHtml(item.status)}">${escapeHtml(item.status || "pending")}</span>
        </div>
        <h3>${escapeHtml(item.title)}</h3>
        <small>${item.created_at ? new Date(item.created_at).toLocaleString() : ""}</small>
        ${item.admin_note ? `<p class="admin-note"><strong>Admin note:</strong> ${escapeHtml(item.admin_note)}</p>` : ""}
      </article>`).join("");

    content.innerHTML = '<p class="eyebrow">YOUR WRITING</p><h2>My Submissions</h2>' + cards;
  } catch (error) {
    content.innerHTML = '<p class="eyebrow">YOUR WRITING</p><h2>My Submissions</h2><p class="form-message">' + escapeHtml(error.message) + '</p>';
  }
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js")
      .then(() => console.log("Fantasee App Ready"))
      .catch(error => console.error("App setup error:", error));
  });
}
