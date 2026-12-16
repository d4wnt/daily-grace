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