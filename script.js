const $ = (id) => document.getElementById(id);

let assignments = JSON.parse(localStorage.getItem("studyAssignments") || "[]");
let timerSeconds = 25 * 60;
let timerInterval = null;

const quotes = [
  '"The secret of getting ahead is getting started." — Mark Twain',
  '"Great things are done by a series of small things brought together." — Vincent van Gogh',
  '"Believe you can and you’re halfway there." — Theodore Roosevelt',
  '"It always seems impossible until it’s done." — Nelson Mandela',
  '"Success is the sum of small efforts repeated day in and day out." — Robert Collier'
];

$("today").textContent = new Date().toLocaleDateString("en-US", {
  weekday: "short", month: "short", day: "numeric"
});

function saveAssignments() {
  localStorage.setItem("studyAssignments", JSON.stringify(assignments));
}

function renderAssignments() {
  const list = $("taskList");
  list.innerHTML = "";

  if (assignments.length === 0) {
    list.innerHTML = `
      <div class="empty-state">
        <span>✦</span>
        <strong>Your workspace is clear!</strong>
        <p>Add an assignment to get started.</p>
      </div>`;
  }

  assignments.forEach((task, index) => {
    const item = document.createElement("div");
    item.className = `task ${task.completed ? "completed" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-check";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", "Mark assignment complete");
    checkbox.addEventListener("change", () => {
      assignments[index].completed = checkbox.checked;
      saveAssignments();
      renderAssignments();
    });

    const info = document.createElement("div");
    info.className = "task-info";

    const title = document.createElement("strong");
    title.textContent = task.title;

    const details = document.createElement("small");
    details.textContent = `${task.subject} • Due ${task.due}`;

    info.append(title, details);

    const priority = document.createElement("span");
    priority.className = `priority ${task.priority}`;
    priority.textContent = task.priority;

    const remove = document.createElement("button");
    remove.className = "delete-task";
    remove.textContent = "×";
    remove.setAttribute("aria-label", "Delete assignment");
    remove.addEventListener("click", () => {
      assignments.splice(index, 1);
      saveAssignments();
      renderAssignments();
    });

    item.append(checkbox, info, priority, remove);
    list.appendChild(item);
  });

  updateStats();
}

function updateStats() {
  const total = assignments.length;
  const done = assignments.filter(task => task.completed).length;
  const today = new Date().toISOString().slice(0, 10);
  const soon = assignments.filter(task =>
    !task.completed && task.due >= today &&
    (new Date(task.due + "T00:00:00") - new Date(today + "T00:00:00")) / 86400000 <= 3
  ).length;
  const percent = total ? Math.round(done / total * 100) : 0;

  $("totalCount").textContent = total;
  $("doneCount").textContent = done;
  $("dueCount").textContent = soon;
  $("taskCount").textContent = `${total} tasks`;
  $("progressPercent").textContent = `${percent}%`;
  $("progressBar").style.width = `${percent}%`;
  $("progressCaption").textContent =
    total === 0 ? "Let's get started!" :
    done === total ? "Amazing! Everything is complete." :
    `${done} of ${total} assignments completed. Keep going!`;
}

$("assignmentForm").addEventListener("submit", (event) => {
  event.preventDefault();

  assignments.push({
    title: $("taskInput").value.trim(),
    subject: $("subjectInput").value,
    due: $("dueInput").value,
    priority: $("priorityInput").value,
    completed: false
  });

  saveAssignments();
  renderAssignments();
  $("assignmentForm").reset();
});

function displayTimer() {
  const minutes = Math.floor(timerSeconds / 60);
  const seconds = timerSeconds % 60;
  $("timerDisplay").textContent =
    `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function stopTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
  $("startTimer").textContent = "Start";
}

$("startTimer").addEventListener("click", () => {
  if (timerInterval) {
    stopTimer();
    return;
  }

  $("startTimer").textContent = "Pause";
  timerInterval = setInterval(() => {
    timerSeconds--;
    displayTimer();

    if (timerSeconds <= 0) {
      stopTimer();
      alert("Time is up! Great work.");
      timerSeconds = 25 * 60;
      displayTimer();
    }
  }, 1000);
});

$("resetTimer").addEventListener("click", () => {
  stopTimer();
  timerSeconds = 25 * 60;
  displayTimer();
});

$("breakTimer").addEventListener("click", () => {
  stopTimer();
  timerSeconds = 5 * 60;
  displayTimer();
});

$("quoteText").textContent =
  quotes[Math.floor(Math.random() * quotes.length)];

function setTheme(theme, color) {
  const colors = {
    cloud: "#F4F7FC",
    ocean: "#DCEEFF",
    cherry: "#FFE0E0",
    sakura: "#FFE5EF",
    mint: "#DDF5E9",
    peach: "#FFE8D6",
    lemon: "#FFF5CC",
    sky: "#DDF7FA",
    midnight: "#20283B",
    purple: "#302744"
  };

  document.body.dataset.theme = theme;
  document.documentElement.style.setProperty("--bg", color || colors[theme]);
  localStorage.setItem("studyTheme", theme);
  localStorage.setItem("studyCustomColor", color || "");
}

document.querySelectorAll(".theme-dot").forEach(button => {
  button.addEventListener("click", () => {
    setTheme(button.dataset.theme);
  });
});

$("customColor").addEventListener("input", event => {
  setTheme("custom", event.target.value);
});

const savedTheme = localStorage.getItem("studyTheme") || "cloud";
const savedColor = localStorage.getItem("studyCustomColor");

if (savedTheme === "custom" && savedColor) {
  $("customColor").value = savedColor;
  setTheme("custom", savedColor);
} else {
  setTheme(savedTheme);
}

const savedName = localStorage.getItem("studyName");
if (savedName) {
  $("greeting").textContent = `Welcome back, ${savedName}! 👋`;
  $("signInBtn").textContent = savedName;
}

$("signInBtn").addEventListener("click", () => {
  $("signInModal").classList.remove("hidden");
});

$("closeModal").addEventListener("click", () => {
  $("signInModal").classList.add("hidden");
});

$("signInForm").addEventListener("submit", event => {
  event.preventDefault();
  const name = $("nameInput").value.trim();
  if (!name) return;

  localStorage.setItem("studyName", name);
  $("greeting").textContent = `Welcome back, ${name}! 👋`;
  $("signInBtn").textContent = name;
  $("signInModal").classList.add("hidden");
  $("signInForm").reset();
});

renderAssignments();
displayTimer();
