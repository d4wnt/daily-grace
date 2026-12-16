// ========================================
// Exercise Timer Elements
// ========================================

const timerDisplay = document.getElementById("timer-display");
const timerToggle = document.getElementById("timer-toggle");
const timerReset = document.getElementById("timer-reset");
const timerStatus = document.getElementById("timer-status");

const timerPresets = document.querySelectorAll("[data-minutes]");

// ========================================
// Exercise Elements
// ========================================

const exerciseTime = document.getElementById("exercise-time");
const exerciseGoal = document.getElementById("exercise-goal");
const goalPercent = document.getElementById("goal-percent");
const progressBar = document.getElementById("exercise-progress");

const goalDialog = document.getElementById("goal-dialog");
const goalInput = document.getElementById("goal-input");
const goalForm = document.getElementById("goal-form");

const setGoalButton = document.getElementById("set-goal");
const closeGoalButton = document.getElementById("close-goal");
const cancelGoalButton = document.getElementById("cancel-goal");

const EXERCISE_KEY = "daily-grace:exercise";

// ========================================
// Exercise Time Validation
// ========================================

function isValidExerciseTime(minutes) {
    return Number.isInteger(minutes) &&
        minutes >= 10 &&
        minutes <= 1440 &&
        minutes % 10 === 0;
}

// ========================================
// Exercise Record Elements
// ========================================

const recordDialog = document.getElementById("record-dialog");
const recordForm = document.getElementById("record-form");
const recordTitle = document.getElementById("record-title");

const recordDate = document.getElementById("record-date");
const recordMinutes = document.getElementById("record-minutes");

const manualExercise = document.getElementById("manual-exercise");
const viewExercise = document.getElementById("view-exercise");

const historyDialog = document.getElementById("history-dialog");
const exerciseHistory = document.getElementById("exercise-history");
const historyEmpty = document.getElementById("history-empty");

const totalExerciseTime =
    document.getElementById("total-exercise-time");

const totalExerciseDays =
    document.getElementById("total-exercise-days");

const exerciseChart = document.getElementById("exercise-chart");
const weeklyMinutes = document.getElementById("weekly-minutes");
const weeklyDays = document.getElementById("weekly-days");

let editingExerciseId = null;


// ========================================
// Timer State
// ========================================

let timerDuration = 30 * 60;
let timerRemaining = timerDuration * 1000;
let timerDeadline = null;

// ========================================
// Exercise Storage
// ========================================

function loadExercise() {
    const raw = localStorage.getItem(EXERCISE_KEY);

    if (raw === null) {
        return {
            goal: 30,
            records: []
        };
    }

    const data = JSON.parse(raw);

    if (
        !Number.isInteger(data.goal) ||
        data.goal < 1 ||
        !Array.isArray(data.records)
    ) {
        throw new Error("운동 데이터 오류");
    }

    return data;
}

function saveExercise(data) {
    localStorage.setItem(
        EXERCISE_KEY,
        JSON.stringify(data)
    );

    renderExercise();
}

// ========================================
// Render Exercise
// ========================================

function renderExercise() {
    const { goal, records } = loadExercise();

    const today = getLocalDate();

    const minutes = records
        .filter((record) => record.date === today)
        .reduce((sum, record) => sum + record.minutes, 0);

    const percent = Math.floor(
        (minutes / goal) * 100
    );

    exerciseTime.textContent = minutes;

    exerciseGoal.textContent = `목표 ${goal}분`;

    goalPercent.textContent = `${percent}%`;

    progressBar.value = Math.min(percent, 100);

    renderWeeklyExercise(records);

    if (historyDialog.open) {
        renderExerciseHistory(records);
    }
}

// ========================================
// Exercise Alarm
// ========================================

let exerciseSoundContext = null;

function prepareExerciseSound() {
    const AudioContextClass =
        window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) return;

    try {
        if (
            !exerciseSoundContext ||
            exerciseSoundContext.state === "closed"
        ) {
            exerciseSoundContext = new AudioContextClass();
        }

        if (exerciseSoundContext.state === "suspended") {
            exerciseSoundContext.resume().catch(() => { });
        }
    } catch {
        exerciseSoundContext = null;
    }
}

function playExerciseSound() {
    if (
        !exerciseSoundContext ||
        exerciseSoundContext.state !== "running"
    ) {
        return;
    }

    const start = exerciseSoundContext.currentTime;

    [660, 880].forEach((frequency, index) => {
        const oscillator =
            exerciseSoundContext.createOscillator();

        const volume =
            exerciseSoundContext.createGain();

        const time = start + index * 0.22;

        oscillator.type = "sine";
        oscillator.frequency.value = frequency;

        volume.gain.setValueAtTime(0, time);

        volume.gain.linearRampToValueAtTime(
            0.3,
            time + 0.02
        );

        volume.gain.exponentialRampToValueAtTime(
            0.001,
            time + 0.35
        );

        oscillator.connect(volume);
        volume.connect(exerciseSoundContext.destination);

        oscillator.start(time);
        oscillator.stop(time + 0.4);

        oscillator.onended = () => {
            oscillator.disconnect();
            volume.disconnect();
        };
    });
}

// ========================================
// Render Timer
// ========================================

function renderExerciseTimer() {
    if (timerDeadline !== null) {
        timerRemaining = Math.max(
            0,
            timerDeadline - Date.now()
        );

        if (timerRemaining === 0) {
            timerDeadline = null;

            completeExercise();
        }
    }

    const totalSeconds = Math.ceil(timerRemaining / 1000);

    const minutes = String(
        Math.floor(totalSeconds / 60)
    ).padStart(2, "0");

    const seconds = String(
        totalSeconds % 60
    ).padStart(2, "0");

    timerDisplay.textContent = `${minutes}:${seconds}`;

    if (timerDeadline !== null) {
        timerToggle.textContent = "일시정지";
    } else if (timerRemaining === 0) {
        timerToggle.textContent = "다시 시작";
    } else if (timerRemaining < timerDuration * 1000) {
        timerToggle.textContent = "재개";
    } else {
        timerToggle.textContent = "시작";
    }

    timerPresets.forEach((button) => {
        button.disabled = timerDeadline !== null;
    });
}


// ========================================
// Exercise Complete
// ========================================

function completeExercise() {
    const minutes = timerDuration / 60;

    try {
        const data = loadExercise();

        const newRecord = {
            id: crypto.randomUUID(),
            date: getLocalDate(),
            minutes: minutes
        };

        data.records.push(newRecord);

        saveExercise(data);

        timerStatus.textContent =
            `운동 완료! ${minutes}분을 기록했어요.`;

    } catch (error) {
        console.error(error);

        timerStatus.textContent =
            "운동은 완료됐지만 기록을 저장하지 못했어요.";
    }

    playExerciseSound();
}

// ========================================
// Timer Presets
// ========================================

timerPresets.forEach((button) => {
    button.addEventListener("click", () => {
        if (timerDeadline !== null) return;

        timerDuration = Number(button.dataset.minutes) * 60;

        timerRemaining = timerDuration * 1000;

        timerStatus.textContent = "";

        timerPresets.forEach((item) => {
            item.classList.remove("selected");
        });

        button.classList.add("selected");

        renderExerciseTimer();
    });
});

// ========================================
// Timer Controls
// ========================================

timerToggle.addEventListener("click", () => {
    prepareExerciseSound();

    if (timerDeadline !== null) {
        timerRemaining = Math.max(
            0,
            timerDeadline - Date.now()
        );

        timerDeadline = null;

        if (timerRemaining === 0) {
            completeExercise();
        } else {
            timerStatus.textContent = "운동 일시정지";
        }

    } else {
        if (timerRemaining === 0) {
            timerRemaining = timerDuration * 1000;
        }

        timerDeadline = Date.now() + timerRemaining;

        timerStatus.textContent = "운동 진행 중";
    }

    renderExerciseTimer();
});


timerReset.addEventListener("click", () => {
    timerDeadline = null;

    timerRemaining = timerDuration * 1000;

    timerStatus.textContent = "";

    renderExerciseTimer();
});

// ========================================
// Exercise Goal
// ========================================

setGoalButton.addEventListener("click", () => {
    try {
        const data = loadExercise();

        goalInput.value = data.goal;

        goalDialog.showModal();

        goalInput.focus();

    } catch {
        alert("운동 기록을 불러오지 못했습니다.");
    }
});

closeGoalButton.addEventListener("click", () => {
    goalDialog.close();
});

cancelGoalButton.addEventListener("click", () => {
    goalDialog.close();
});

goalForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const goal = goalInput.valueAsNumber;

    if (!isValidExerciseTime(goal)) {
        alert("운동 목표는 10분 단위로 입력해 주세요.");
        return;
    }

    try {
        const data = loadExercise();

        data.goal = goal;

        saveExercise(data);

        goalDialog.close();

    } catch {
        alert("운동 목표를 저장하지 못했습니다.");
    }
});

// ========================================
// Initialize Exercise Timer
// ========================================

renderExerciseTimer();

setInterval(renderExerciseTimer, 250);

document.addEventListener(
    "visibilitychange",
    renderExerciseTimer
);

window.addEventListener(
    "focus",
    renderExerciseTimer
);

// ========================================
// Initialize Exercise Records
// ========================================

try {
    renderExercise();
} catch (error) {
    console.error(error);

    timerStatus.textContent =
        "운동 기록을 불러오지 못했습니다.";
}

// ========================================
// Exercise Record Dialog
// ========================================

function openExerciseRecord(record = null) {
    editingExerciseId = record?.id ?? null;

    recordTitle.textContent = record
        ? "운동 기록 수정"
        : "운동 기록 추가";

    recordDate.max = getLocalDate();
    recordDate.value = record?.date ?? getLocalDate();

    recordMinutes.value = record?.minutes ?? "";

    recordDialog.showModal();

    recordMinutes.focus();
}

manualExercise.addEventListener("click", () => {
    openExerciseRecord();
});

document.getElementById("close-record")
    .addEventListener("click", () => {
        recordDialog.close();
    });

document.getElementById("cancel-record")
    .addEventListener("click", () => {
        recordDialog.close();
    });

// ========================================
// Save Manual Exercise
// ========================================

recordForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const date = recordDate.value;
    const minutes = recordMinutes.valueAsNumber;

    if (!isValidExerciseTime(minutes)) {
        alert("운동 시간은 10분 단위로 입력해 주세요.");
        return;
    }

    if (!date || date > getLocalDate()) {
        alert("운동 날짜를 확인해 주세요.");
        return;
    }

    try {
        const data = loadExercise();

        if (editingExerciseId !== null) {
            data.records = data.records.map((record) => {
                if (record.id === editingExerciseId) {
                    return { ...record, date, minutes };
                }

                return record;
            });

        } else {
            data.records.push({
                id: crypto.randomUUID(),
                date,
                minutes
            });
        }

        saveExercise(data);

        recordDialog.close();

    } catch (error) {
        console.error(error);
        alert("운동 기록을 저장하지 못했습니다.");
    }
});

// ========================================
// Exercise History
// ========================================

function renderExerciseHistory(records) {
    exerciseHistory.replaceChildren();

    historyEmpty.hidden = records.length > 0;

    const sortedRecords = [...records]
        .reverse()
        .sort((a, b) => b.date.localeCompare(a.date));

    sortedRecords.forEach((record) => {
        const li = document.createElement("li");
        li.className = "history-item";

        const date = document.createElement("span");
        date.textContent = record.date;

        const minutes = document.createElement("strong");
        minutes.textContent = `${record.minutes}분`;

        const actions = document.createElement("div");
        actions.className = "history-actions";

        // Edit
        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.className = "btn-link";
        editButton.textContent = "수정";

        editButton.addEventListener("click", () => {
            openExerciseRecord(record);
        });

        // Delete
        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "todo-delete";
        deleteButton.textContent = "×";
        deleteButton.setAttribute("aria-label", "운동 기록 삭제");

        deleteButton.addEventListener("click", () => {
            if (!confirm("운동 기록을 삭제하시겠습니까?")) {
                return;
            }

            try {
                const data = loadExercise();

                data.records = data.records.filter(
                    (item) => item.id !== record.id
                );

                saveExercise(data);

            } catch {
                alert("운동 기록을 삭제하지 못했습니다.");
            }
        });

        actions.append(editButton, deleteButton);

        li.append(date, minutes, actions);

        exerciseHistory.appendChild(li);
    });

    // Total Statistics
    const totalMinutes = records.reduce(
        (sum, record) => sum + record.minutes,
        0
    );

    const totalDays = new Set(
        records.map((record) => record.date)
    ).size;

    totalExerciseTime.textContent = `${totalMinutes}분`;
    totalExerciseDays.textContent = `${totalDays}일`;
}

viewExercise.addEventListener("click", () => {
    try {
        const data = loadExercise();

        renderExerciseHistory(data.records);

        historyDialog.showModal();

    } catch {
        alert("운동 기록을 불러오지 못했습니다.");
    }
});

document.getElementById("close-history")
    .addEventListener("click", () => {
        historyDialog.close();
    });

// ========================================
// Weekly Exercise Chart
// ========================================

function renderWeeklyExercise(records) {
    const week = getCurrentWeek();
    const today = getLocalDate();

    const labels = ["월", "화", "수", "목", "금", "토", "일"];

    const values = week.map((date) => {
        return records
            .filter((record) => record.date === date)
            .reduce((sum, record) => sum + record.minutes, 0);
    });

    const maxMinutes = Math.max(...values, 1);

    exerciseChart.replaceChildren();

    values.forEach((minutes, index) => {
        const column = document.createElement("div");
        column.className = "chart-column";

        if (week[index] === today) {
            column.classList.add("today");
        }

        // Minutes
        const value = document.createElement("span");
        value.className = "chart-value";
        value.textContent = minutes;

        // Track
        const track = document.createElement("div");
        track.className = "chart-track";

        // Bar
        const bar = document.createElement("div");
        bar.className = "chart-bar";

        bar.style.height =
            `${(minutes / maxMinutes) * 100}%`;

        track.appendChild(bar);

        // Day
        const label = document.createElement("span");
        label.className = "chart-label";
        label.textContent = labels[index];

        column.title = `${week[index]} · ${minutes}분`;

        column.append(value, track, label);

        exerciseChart.appendChild(column);
    });

    const total = values.reduce(
        (sum, minutes) => sum + minutes,
        0
    );

    const days = values.filter(
        (minutes) => minutes > 0
    ).length;

    weeklyMinutes.textContent = `${total}분`;
    weeklyDays.textContent = `${days}일`;
}