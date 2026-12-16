// ========================================
// Planner Elements
// ========================================

const todoForm = document.getElementById("todo-form");
const todoInput = document.getElementById("todo-input");
const todoList = document.getElementById("todo-list");
const todoCount = document.getElementById("todo-count");
const todoDate = document.getElementById("todo-date");

const memo = document.getElementById("memo");
const memoStatus = document.getElementById("memo-status");


// ========================================
// Date
// ========================================

function getLocalDate() {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

todoDate.value = getLocalDate();

// ========================================
// Todo Storage
// ========================================

function getTodoKey() {
    return `daily-grace:todos:${todoDate.value}`;
}

function loadTodos() {
    try {
        const data = localStorage.getItem(getTodoKey());

        return data ? JSON.parse(data) : [];
    } catch {
        return [];
    }
}

let todos = loadTodos();

function saveTodos() {
    try {
        localStorage.setItem(
            getTodoKey(),
            JSON.stringify(todos)
        );

        return true;
    } catch {
        alert("할 일을 저장하지 못했습니다.");
        return false;
    }
}

// ========================================
// Render Todos
// ========================================

function renderTodos() {
    todoList.replaceChildren();

    todos.forEach((todo) => {
        const li = document.createElement("li");
        li.className = "todo-item";

        li.classList.toggle("completed", todo.completed);

        // Checkbox
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = todo.completed;
        checkbox.setAttribute("aria-label", todo.text);

        checkbox.addEventListener("change", () => {
            todo.completed = checkbox.checked;

            if (!saveTodos()) {
                todo.completed = !checkbox.checked;
                checkbox.checked = todo.completed;
                return;
            }

            li.classList.toggle("completed", todo.completed);
            updateTodoCount();
        });

        // Text
        const text = document.createElement("span");
        text.textContent = todo.text;

        // Delete Button
        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "todo-delete";
        deleteButton.textContent = "×";
        deleteButton.setAttribute("aria-label", `${todo.text} 삭제`);

        deleteButton.addEventListener("click", () => {
            const previousTodos = todos;

            todos = todos.filter((item) => item.id !== todo.id);

            if (!saveTodos()) {
                todos = previousTodos;
                return;
            }

            renderTodos();
        });

        li.append(checkbox, text, deleteButton);
        todoList.appendChild(li);
    });

    updateTodoCount();
}

function updateTodoCount() {
    const completed = todos.filter(
        (todo) => todo.completed
    ).length;

    todoCount.textContent = `${completed} / ${todos.length}`;
}

// ========================================
// Add Todo
// ========================================

todoForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const text = todoInput.value.trim();

    if (!text || !todoDate.value) return;

    const newTodo = {
        id: crypto.randomUUID(),
        text: text,
        completed: false
    };

    todos.push(newTodo);

    if (!saveTodos()) {
        todos.pop();
        return;
    }

    renderTodos();

    todoInput.value = "";
    todoInput.focus();
});


// ========================================
// Change Date
// ========================================

todoDate.addEventListener("change", () => {
    if (!todoDate.value) {
        todoDate.value = getLocalDate();
    }

    todos = loadTodos();
    renderTodos();
});

renderTodos();

// ========================================
// Memo
// ========================================

const newMemo = document.getElementById("new-memo");
const memoDialog = document.getElementById("memo-dialog");
const memoForm = document.getElementById("memo-form");
const memoTitle = document.getElementById("memo-title");
const memoList = document.getElementById("memo-list");
const memoEmpty = document.getElementById("memo-empty");

const closeMemo = document.getElementById("close-memo");
const cancelMemo = document.getElementById("cancel-memo");
const deleteMemo = document.getElementById("delete-memo");

const MEMO_KEY = "daily-grace:memos";

let editingMemoId = null;
let memos = [];

try {
    const saved = localStorage.getItem(MEMO_KEY);

    if (saved !== null) {
        memos = JSON.parse(saved);

        if (!Array.isArray(memos)) {
            throw new Error("Invalid memo data");
        }
    } else {
        // 기존 단일 메모가 있다면 목록으로 이전
        const oldMemo = localStorage.getItem("daily-grace:memo");

        if (oldMemo?.trim()) {
            memos.push({
                id: crypto.randomUUID(),
                text: oldMemo,
                createdAt: new Date().toISOString()
            });

            localStorage.setItem(MEMO_KEY, JSON.stringify(memos));
        }
    }
} catch {
    memos = [];
    memoStatus.textContent = "메모를 불러오지 못했습니다.";
    newMemo.disabled = true;
}

function saveMemos(nextMemos) {
    try {
        localStorage.setItem(
            MEMO_KEY,
            JSON.stringify(nextMemos)
        );

        memos = nextMemos;
        memoStatus.textContent = "";

        return true;
    } catch {
        alert("메모를 저장하지 못했습니다.");

        return false;
    }
}

function renderMemos() {
    memoList.replaceChildren();

    memoEmpty.hidden = memos.length > 0;

    memos.forEach((item) => {
        const li = document.createElement("li");
        li.className = "memo-item";

        const button = document.createElement("button");
        button.type = "button";

        const preview = document.createElement("p");
        preview.className = "memo-preview";
        preview.textContent = item.text;

        const date = document.createElement("time");
        date.className = "memo-date";
        date.dateTime = item.createdAt;

        date.textContent = new Date(item.createdAt)
            .toLocaleString("ko-KR", {
                year: "numeric",
                month: "2-digit",
                day: "2-digit",
                hour: "2-digit",
                minute: "2-digit"
            });

        button.addEventListener("click", () => {
            openMemo(item);
        });

        button.append(preview, date);
        li.appendChild(button);
        memoList.appendChild(li);
    });
}

function openMemo(item = null) {
    editingMemoId = item?.id ?? null;

    memoTitle.textContent = item ? "메모 수정" : "새 메모";

    memo.value = item?.text ?? "";

    deleteMemo.hidden = !item;

    memoDialog.showModal();

    memo.focus();
}

newMemo.addEventListener("click", () => {
    openMemo();
});

closeMemo.addEventListener("click", () => {
    memoDialog.close();
});

cancelMemo.addEventListener("click", () => {
    memoDialog.close();
});

memoForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const text = memo.value.trim();

    if (!text) {
        memo.focus();
        return;
    }

    let nextMemos;

    if (editingMemoId !== null) {
        nextMemos = memos.map((item) => {
            if (item.id === editingMemoId) {
                return { ...item, text };
            }

            return item;
        });
    } else {
        const newItem = {
            id: crypto.randomUUID(),
            text: text,
            createdAt: new Date().toISOString()
        };

        nextMemos = [newItem, ...memos];
    }

    if (saveMemos(nextMemos)) {
        renderMemos();
        memoDialog.close();
    }
});

deleteMemo.addEventListener("click", () => {
    if (!confirm("이 메모를 삭제하시겠습니까?")) {
        return;
    }

    const nextMemos = memos.filter(
        (item) => item.id !== editingMemoId
    );

    if (saveMemos(nextMemos)) {
        renderMemos();
        memoDialog.close();
    }
});

renderMemos();