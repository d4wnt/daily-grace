// ========================================
// Bible Elements
// ========================================

const readButton = document.getElementById("read-button");
const readingCount = document.getElementById("reading-count");
const weeklyReading = document.querySelectorAll("#weekly-reading li");

const READING_KEY = "daily-grace:reading";


// ========================================
// Reading Storage
// ========================================

function loadReading() {
    try {
        const data = localStorage.getItem(READING_KEY);
        const records = data ? JSON.parse(data) : [];

        if (!Array.isArray(records)) {
            throw new Error("Invalid reading records");
        }

        return records;
    } catch {
        readButton.disabled = true;
        readButton.textContent = "기록 불러오기 실패";

        return [];
    }
}

let readingRecords = loadReading();

function saveReading(records) {
    try {
        localStorage.setItem(
            READING_KEY,
            JSON.stringify(records)
        );

        readingRecords = records;

        return true;
    } catch {
        alert("성경 읽기 기록을 저장하지 못했습니다.");

        return false;
    }
}

// ========================================
// Current Week
// ========================================

function getCurrentWeek() {
    const today = new Date();
    const day = today.getDay();

    const monday = new Date(today);

    monday.setDate(
        today.getDate() - ((day + 6) % 7)
    );

    const week = [];

    for (let i = 0; i < 7; i++) {
        const date = new Date(monday);

        date.setDate(monday.getDate() + i);

        week.push(getLocalDate(date));
    }

    return week;
}

// ========================================
// Render Reading
// ========================================

function renderReading() {
    const today = getLocalDate();
    const week = getCurrentWeek();

    const isCompleted = readingRecords.includes(today);

    if (!readButton.disabled) {
        readButton.textContent = isCompleted
            ? "✓ 읽기 완료됨"
            : "✓ 읽기 완료";

        readButton.classList.toggle("completed", isCompleted);

        readButton.setAttribute("aria-pressed", isCompleted);
    }

    let count = 0;

    weeklyReading.forEach((item, index) => {
        const date = week[index];

        const completed = readingRecords.includes(date);

        item.classList.toggle("completed", completed);
        item.classList.toggle("today", date === today);

        item.setAttribute(
            "aria-label",
            `${date} ${completed ? "읽기 완료" : "미완료"}`
        );

        if (completed) {
            count++;
        }
    });

    readingCount.textContent = count;
}

// ========================================
// Toggle Reading
// ========================================

readButton.addEventListener("click", () => {
    const today = getLocalDate();

    let nextRecords;

    if (readingRecords.includes(today)) {
        nextRecords = readingRecords.filter(
            (date) => date !== today
        );
    } else {
        nextRecords = [...readingRecords, today];
    }

    if (saveReading(nextRecords)) {
        renderReading();
    }
});

renderReading();

// ========================================
// Daily Bible Verse
// ========================================

const verseText = document.getElementById("verse-text");
const verseReference = document.getElementById("verse-reference");

async function loadVerses() {
    const response = await fetch("./data/verses.json");

    if (!response.ok) {
        throw new Error("성경 말씀 데이터를 불러오지 못했습니다.");
    }

    const verses = await response.json();

    if (!Array.isArray(verses) || verses.length === 0) {
        throw new Error("성경 말씀 데이터가 비어 있습니다.");
    }

    return verses;
}

// ========================================
// Select Today's Verse
// ========================================

function getTodayVerse(verses) {
    const startDate = Date.parse("2026-12-17");
    const today = Date.parse(getLocalDate());

    const millisecondsPerDay = 1000 * 60 * 60 * 24;

    const daysPassed = Math.floor(
        (today - startDate) / millisecondsPerDay
    );

    const index =
        ((daysPassed % verses.length) + verses.length)
        % verses.length;

    return verses[index];
}

// ========================================
// Display Today's Verse
// ========================================

async function displayTodayVerse() {
    try {
        const verses = await loadVerses();
        const todayVerse = getTodayVerse(verses);

        verseText.textContent = todayVerse.text;

        verseReference.textContent =
            `${todayVerse.reference} ↗`;

        verseReference.href = todayVerse.url;

    } catch (error) {
        console.error(error);

        verseText.textContent =
            "말씀을 불러오지 못했습니다.";

        verseReference.textContent = "";
        verseReference.removeAttribute("href");
    }
}

displayTodayVerse();