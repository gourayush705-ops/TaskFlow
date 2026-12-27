const form = document.getElementById("taskForm");
const titleInput = document.getElementById("title");
const descriptionInput = document.getElementById("description");
const priorityInput = document.getElementById("priority");
const filterInput = document.getElementById("filter");
const taskList = document.getElementById("taskList");
const formMessage = document.getElementById("formMessage");

let tasks = [];

async function request(url, options = {}) {
  const response = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Something went wrong.");
  return data;
}

function updateStats() {
  document.getElementById("totalCount").textContent = tasks.length;
  const completed = tasks.filter(task => Number(task.completed) === 1).length;
  document.getElementById("completedCount").textContent = completed;
  document.getElementById("remainingCount").textContent = tasks.length - completed;
}

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function renderTasks() {
  updateStats();
  const filter = filterInput.value;
  const visible = tasks.filter(task => {
    if (filter === "completed") return Number(task.completed) === 1;
    if (filter === "remaining") return Number(task.completed) === 0;
    return true;
  });

  taskList.replaceChildren();
  if (!visible.length) {
    const empty = makeElement("div", "empty-state");
    empty.append(makeElement("span", "", "✧"));
    empty.append(makeElement("h3", "", tasks.length ? "No tasks in this filter" : "Nothing here yet"));
    empty.append(makeElement("p", "", tasks.length ? "Try another filter to see your tasks." : "Add your first task to get started."));
    taskList.append(empty);
    return;
  }

  visible.forEach(task => {
    const card = makeElement("article", `task-card${Number(task.completed) ? " completed" : ""}`);
    const checkbox = makeElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = Number(task.completed) === 1;
    checkbox.setAttribute("aria-label", `Mark ${task.title} ${checkbox.checked ? "incomplete" : "complete"}`);
    checkbox.addEventListener("change", async () => {
      try {
        await request(`/api/tasks/${task.id}`, {
          method: "PATCH",
          body: JSON.stringify({ completed: checkbox.checked })
        });
        await loadTasks();
      } catch (error) { alert(error.message); }
    });

    const main = makeElement("div", "task-main");
    main.append(makeElement("p", "task-title", task.title));
    if (task.description) main.append(makeElement("p", "task-description", task.description));
    const meta = makeElement("div", "task-meta");
    meta.append(makeElement("span", `priority ${task.priority}`, `${task.priority} priority`));
    const date = task.created_at ? new Date(task.created_at.replace(" ", "T") + (task.created_at.includes("Z") ? "" : "Z")) : null;
    meta.append(makeElement("span", "date", date && !Number.isNaN(date.getTime()) ? date.toLocaleDateString() : ""));
    main.append(meta);

    const remove = makeElement("button", "delete-btn", "×");
    remove.type = "button";
    remove.title = "Delete task";
    remove.setAttribute("aria-label", `Delete ${task.title}`);
    remove.addEventListener("click", async () => {
      if (!confirm(`Delete "${task.title}"?`)) return;
      try {
        await request(`/api/tasks/${task.id}`, { method: "DELETE" });
        await loadTasks();
      } catch (error) { alert(error.message); }
    });

    card.append(checkbox, main, remove);
    taskList.append(card);
  });
}

async function loadTasks() {
  tasks = await request("/api/tasks");
  renderTasks();
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  formMessage.textContent = "";
  try {
    await request("/api/tasks", {
      method: "POST",
      body: JSON.stringify({
        title: titleInput.value,
        description: descriptionInput.value,
        priority: priorityInput.value
      })
    });
    form.reset();
    priorityInput.value = "Medium";
    titleInput.focus();
    await loadTasks();
  } catch (error) {
    formMessage.textContent = error.message;
  }
});

filterInput.addEventListener("change", renderTasks);
loadTasks().catch(error => {
  taskList.textContent = `Could not load tasks: ${error.message}. Please refresh the page.`;
});
