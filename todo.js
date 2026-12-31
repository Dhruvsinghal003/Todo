// Select HTML elements
const taskForm = document.getElementById("task");
const inputBox = document.getElementById("input-box");
const listContainer = document.getElementById("list-container");
const taskCount = document.getElementById("taskcount");
const filterButtons = document.querySelectorAll(".filter button");
const addBtn= document.getElementById("addBtn");


let tasks = [];
let editingTaskId = null;

try {
    const savedTasks = JSON.parse(localStorage.getItem("todoTasks"));
    tasks = Array.isArray(savedTasks) ? savedTasks : [];
} catch (error) {
    tasks = [];
}

let currentFilter = "all";


function saveTasks() {
    localStorage.setItem("todoTasks", JSON.stringify(tasks));
}


function addTask() {

    const taskText = inputBox.value.trim();

    if (taskText === "") {
        return;
    }

    if (editingTaskId !== null) {

        // Find the existing task
        const task = tasks.find(task => task.id === editingTaskId);

        if (task) {
            // Update only the task text
            task.text = taskText;
        }

        // Reset editing mode
        editingTaskId = null;

        // Change button back to Add task
        addBtn.textContent = "Add task";

    } else {

        // Create a new task only when NOT editing
        const newTask = {
            id: Date.now() + Math.random(),
            text: taskText,
            completed: false
        };

        tasks.push(newTask);
    }

    saveTasks();
    displayTasks();

    inputBox.value = "";
    // inputBox.focus();
}

taskForm.addEventListener("submit", function(event) {
    event.preventDefault();
    addTask();
});

function displayTasks() {
    listContainer.innerHTML = "";

    let filteredTasks = tasks;

    if (currentFilter === "active") {
        filteredTasks = tasks.filter(task => !task.completed);
    }

    if (currentFilter === "done") {
        filteredTasks = tasks.filter(task => task.completed);
    }

    filteredTasks.forEach(function(task) {
        const li = document.createElement("li");

        li.classList.add("task-item");

        if (task.completed) {
            li.classList.add("checked");
        }

        // Checkbox
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;
        checkbox.setAttribute(
            "aria-label",
            "Complete task: " + task.text
        );

        checkbox.addEventListener("change", function() {
            completeTask(task.id);
        });

        // Task text
        const span = document.createElement("span");
        span.textContent = task.text;

        
        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.type = "button";
        editButton.classList.add("edit-btn");

        editButton.addEventListener("click", function() {
            editTask(task.id);
        });

    
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.type = "button";
        deleteButton.classList.add("delete-btn");

        deleteButton.addEventListener("click", function() {
            deleteTask(task.id);
        });

        // Add elements to task
        li.append(checkbox, span, editButton, deleteButton);

        listContainer.appendChild(li);
    });

    // Empty state
    if (filteredTasks.length === 0) {
        const emptyMessage = document.createElement("li");
        emptyMessage.classList.add("empty-message");

        if (currentFilter === "active") {
            emptyMessage.textContent = "No active tasks!";
        } else if (currentFilter === "done") {
            emptyMessage.textContent = "No completed tasks yet!";
        } else {
            emptyMessage.textContent =
                "No tasks yet! Add your first task.";
        }

        listContainer.appendChild(emptyMessage);
    }

    // Update remaining task count
    const remaining = tasks.filter(task => !task.completed).length;

    taskCount.textContent =
        remaining + (remaining === 1 ? " task left" : " tasks left");
}


function completeTask(id) {
    tasks = tasks.map(function(task) {
        if (task.id === id) {
            return {
                ...task,
                completed: !task.completed
            };
        }

        return task;
    });

    saveTasks();
    displayTasks();
}

function editTask(id) {

    const task = tasks.find(task => task.id === id);

    if (!task) {
        return;
    }

    editingTaskId = id;

    inputBox.value = task.text;

    addBtn.textContent = "Edit task";

    inputBox.focus();
}

// Delete task
function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);

    saveTasks();
    displayTasks();
}

// Filter tasks
filterButtons.forEach(function(button) {
    button.addEventListener("click", function() {
        currentFilter = button.textContent.trim().toLowerCase();

        // Remove active class from all buttons
        filterButtons.forEach(function(btn) {
            btn.classList.remove("active");
            btn.setAttribute("aria-pressed", "false");
        });

        // Highlight selected filter
        button.classList.add("active");
        button.setAttribute("aria-pressed", "true");

        displayTasks();
    });
});


filterButtons.forEach(function(button) {
    button.setAttribute(
        "aria-pressed",
        String(button.classList.contains("active"))
    );
});

displayTasks();