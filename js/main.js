// ========================================
// Common Date Utility
// ========================================

function getLocalDate(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// ========================================
// Current Date
// ========================================

function displayTodayDate() {
    const dateElement = document.getElementById("today-date");
    const today = new Date();

    const options = {
        year: "numeric",
        month: "long",
        day: "numeric",
        weekday: "long"
    };

    dateElement.textContent = today.toLocaleDateString("ko-KR", options);
}

displayTodayDate();

// ========================================
// Daily Landscape
// ========================================

const landscapes = [
    "church.webp",
    "como.webp",
    "alps.webp",
    "provence.webp",
    "hallstatt.webp",
    "tuscany.webp",
    "cotswolds.webp"
];

function displayLandscape() {
    const landscape = document.getElementById("landscape");
    const today = new Date();
    const day = today.getDay();

    landscape.src = `./assets/images/${landscapes[day]}`;
}

displayLandscape();

// ========================================
// Birthday Message
// ========================================

function displayBirthdayMessage() {
    const birthdayMessage = document.getElementById("birthday-message");

    const today = new Date();

    const isBirthday =
        today.getFullYear() === 2026 &&
        today.getMonth() === 11 &&
        today.getDate() === 17;

    birthdayMessage.hidden = !isBirthday;
}

displayBirthdayMessage();

setInterval(() => {
    displayBirthdayMessage();
}, 60000);