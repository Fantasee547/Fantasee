
function openForm(type) {
  const area = document.getElementById("formArea");
  const content = document.getElementById("formContent");

  area.hidden = false;

  if (type === "confession") {
    content.innerHTML = `
      <p class="eyebrow">YOUR SECRET SPACE</p>
      <h2>Share Your Confession</h2>
      <p>Your secret. Your words. Share only what you feel comfortable sharing.</p>

      <form onsubmit="submitStory(event)">
        <label>Confession Title</label>
        <input type="text" placeholder="Give your confession a title" required>

        <label>Your Confession</label>
        <textarea placeholder="Write what is on your mind..." required></textarea>

        <label>Language</label>
        <select required>
          <option value="">Choose language</option>
          <option>English</option>
          <option>Urdu</option>
          <option>Roman Urdu</option>
          <option>Hindi</option>
        </select>

        <label>
          <input type="checkbox" style="width:auto">
          Submit anonymously
        </label>

        <button type="submit">SUBMIT CONFESSION</button>
      </form>
    `;
  }

  if (type === "fantasy") {
    content.innerHTML = `
      <p class="eyebrow">UNLEASH YOUR IMAGINATION</p>
      <h2>Create Your Fantasy</h2>
      <p>Every imagination has a story waiting to be told.</p>

      <form onsubmit="submitStory(event)">
        <label>Choose Your Genre</label>
        <select required>
          <option value="">Select a genre</option>
          <option>Romantic Fantasies</option>
          <option>Dark Thoughts & Secret Desires</option>
          <option>Mature 18+ (non-explicit)</option>
          <option>Mystery & Suspense</option>
          <option>Imagination & Untold Wishes</option>
        </select>

        <label>Story Title</label>
        <input type="text" placeholder="Give your fantasy a title" required>

        <label>Write Your Story</label>
        <textarea placeholder="Let your imagination speak..." required></textarea>

        <label>Language</label>
        <select required>
          <option value="">Choose language</option>
          <option>English</option>
          <option>Urdu</option>
          <option>Roman Urdu</option>
          <option>Hindi</option>
        </select>

        <button type="submit">SUBMIT FANTASY</button>
      </form>
    `;
  }

  area.scrollIntoView({ behavior: "smooth" });
}

function closeForm() {
  document.getElementById("formArea").hidden = true;
}

function submitStory(event) {
  event.preventDefault();
  alert("Form design ready! Database submission will be connected in the next step.");
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js")
      .then(() => console.log("Fantasee App Ready"))
      .catch(error => console.error("App setup error:", error));
  });
}
