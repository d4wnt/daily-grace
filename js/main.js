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
// Daily Landscape
// ========================================

const landscapes = [
    "cotswolds.webp",  // 일요일
    "alps.webp",       // 월요일
    "tuscany.webp",    // 화요일
    "provence.webp",   // 수요일
    "hallstatt.webp",  // 목요일
    "como.webp",       // 금요일
    "rothenburg.webp"  // 토요일
];

function displayLandscape() {
    const landscape = document.getElementById("landscape");
    const today = new Date();
    const day = today.getDay();

    landscape.src = `./assets/images/walnut/${landscapes[day]}`;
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