
const taskForm = document.getElementById("taskForm");
const taskList = document.getElementById("taskList");
const filterSelect = document.getElementById("filterSelect");

const tasksKey = "studentTaskManagerTasks";

let tasks = JSON.parse(
    localStorage.getItem(tasksKey) || "[]"
);

function saveTasks() {
    localStorage.setItem(
        tasksKey,
        JSON.stringify(tasks)
    );
}

function updateSummary() {
    document.getElementById("totalCount").textContent =
        tasks.length;

    document.getElementById("pendingCount").textContent =
        tasks.filter(task => !task.done).length;

    document.getElementById("doneCount").textContent =
        tasks.filter(task => task.done).length;
}

function renderTasks() {
    const filter = filterSelect.value;

    const visibleTasks = tasks.filter(task => {
        if (filter === "pending") return !task.done;
        if (filter === "done") return task.done;
        return true;
    });

    taskList.innerHTML = "";

    if (visibleTasks.length === 0) {
        taskList.innerHTML =
            '<p class="empty-state">ยังไม่มีรายการงาน</p>';
    }

    visibleTasks.forEach(task => {
        const item = document.createElement("div");

        item.className =
            "task-item" + (task.done ? " completed" : "");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.done;

        checkbox.addEventListener("change", () => {
            task.done = checkbox.checked;
            saveTasks();
            renderTasks();
        });

        const info = document.createElement("div");
        info.className = "task-info";

        const name = document.createElement("div");
        name.className = "task-name";
        name.textContent = task.title;

        const meta = document.createElement("div");
        meta.className = "task-meta";
        meta.textContent =
            (task.subject || "ไม่ระบุวิชา") +
            " | กำหนดส่ง: " +
            (task.date || "ไม่ระบุ");

        info.append(name, meta);

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "ลบ";

        deleteButton.addEventListener("click", () => {
            tasks = tasks.filter(t => t.id !== task.id);
            saveTasks();
            renderTasks();
        });

        item.append(checkbox, info, deleteButton);
        taskList.appendChild(item);
    });

    updateSummary();
}

taskForm.addEventListener("submit", event => {
    event.preventDefault();

    const title =
        document.getElementById("taskTitle").value.trim();

    const subject =
        document.getElementById("taskSubject").value.trim();

    const date =
        document.getElementById("taskDate").value;

    if (!title) return;

    tasks.push({
        id: Date.now(),
        title: title,
        subject: subject,
        date: date,
        done: false
    });

    saveTasks();
    taskForm.reset();
    renderTasks();
});

filterSelect.addEventListener("change", renderTasks);

document.getElementById("todayLabel").textContent =
    new Date().toLocaleDateString("th-TH", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

renderTasks();
