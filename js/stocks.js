// ========================================
// Stock Elements
// ========================================

const addStockButton = document.getElementById("add-stock");
const stockDialog = document.getElementById("stock-dialog");
const closeStock = document.getElementById("close-stock");

const stockSearch = document.getElementById("stock-search");
const stockResults = document.getElementById("stock-results");

const stockList = document.getElementById("stock-list");
const stockEmpty = document.getElementById("stock-empty");

const stockForm = document.getElementById("stock-form");
const stockMarket = document.getElementById("stock-market");
const stockName = document.getElementById("stock-name");
const stockCode = document.getElementById("stock-code");

const STOCK_KEY = "daily-grace:stocks";

let stockDatabase = [];
let stocks = [];

// ========================================
// Stock Chart Elements
// ========================================

const chartDialog = document.getElementById("chart-dialog");
const chartTitle = document.getElementById("chart-title");
const chartContainer = document.getElementById("chart-container");
const chartDetail = document.getElementById("chart-detail");
const closeChart = document.getElementById("close-chart");


// ========================================
// US Stock Exchanges
// ========================================

const stockExchanges = {
    AAPL: "NASDAQ",
    MSFT: "NASDAQ",
    NVDA: "NASDAQ",
    GOOGL: "NASDAQ",
    AMZN: "NASDAQ",
    META: "NASDAQ",
    TSLA: "NASDAQ",
    AMD: "NASDAQ",
    AVGO: "NASDAQ",
    INTC: "NASDAQ",
    NFLX: "NASDAQ",
    PLTR: "NASDAQ",
    TSM: "NYSE",
    JPM: "NYSE",
    V: "NYSE",
    KO: "NYSE",
    COST: "NASDAQ",
    WMT: "NASDAQ",
    JNJ: "NYSE",
    XOM: "NYSE"
};

// ========================================
// Load Stock Database
// ========================================

async function loadStockDatabase() {
    try {
        const response = await fetch("./data/stocks.json");

        if (!response.ok) {
            throw new Error("종목 데이터 요청 실패");
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
            throw new Error("잘못된 종목 데이터");
        }

        stockDatabase = data;
        searchStocks();

    } catch (error) {
        console.error(error);

        stockSearch.disabled = true;
        stockSearch.placeholder = "직접 입력을 이용해 주세요.";
    }
}

loadStockDatabase();

// ========================================
// Stock Storage
// ========================================

function loadStocks() {
    try {
        const data = localStorage.getItem(STOCK_KEY);
        const saved = data ? JSON.parse(data) : [];

        if (!Array.isArray(saved)) {
            throw new Error("잘못된 관심 종목 데이터");
        }

        stocks = saved;

    } catch {
        addStockButton.disabled = true;
        stockEmpty.textContent = "관심 종목을 불러오지 못했습니다.";
    }
}

function saveStocks(nextStocks) {
    try {
        localStorage.setItem(
            STOCK_KEY,
            JSON.stringify(nextStocks)
        );

        stocks = nextStocks;

        return true;

    } catch {
        alert("관심 종목을 저장하지 못했습니다.");

        return false;
    }
}

// ========================================
// Search Stocks
// ========================================

function searchStocks() {
    const keyword = stockSearch.value
        .trim()
        .toLowerCase()
        .replace(/\s/g, "");

    const results = stockDatabase.filter((stock) => {
        const target = [
            stock.name,
            stock.code,
            stock.alias
        ]
            .join(" ")
            .toLowerCase()
            .replace(/\s/g, "");

        return target.includes(keyword);
    });

    stockResults.replaceChildren();

    if (results.length === 0) {
        const message = document.createElement("li");

        message.className = "empty-message";
        message.textContent = "검색 결과가 없습니다.";

        stockResults.appendChild(message);

        return;
    }

    results.forEach((stock) => {
        const li = document.createElement("li");
        const button = document.createElement("button");

        button.type = "button";
        button.className = "stock-result";

        const name = document.createElement("strong");
        name.textContent = stock.name;

        const code = document.createElement("span");
        code.className = "stock-code";
        code.textContent = `${stock.code} · ${stock.market}`;

        button.append(name, code);

        button.addEventListener("click", () => {
            addStock(stock);
        });

        li.appendChild(button);
        stockResults.appendChild(li);
    });
}

stockSearch.addEventListener("input", searchStocks);

// ========================================
// Add Stock
// ========================================

function addStock(stock) {
    const exists = stocks.some((item) =>
        item.market === stock.market &&
        item.code === stock.code
    );

    if (exists) {
        alert("이미 등록된 관심 종목입니다.");
        return;
    }

    const newStock = {
        market: stock.market,
        name: stock.name,
        code: stock.code
    };

    if (saveStocks([...stocks, newStock])) {
        renderStocks();
        stockDialog.close();
    }
}

// ========================================
// Stock URL
// ========================================

function getStockUrl(stock) {
    const code = encodeURIComponent(stock.code);

    if (stock.market === "KR") {
        return `https://stock.naver.com/domestic/stock/${code}/price`;
    }

    return `https://stockanalysis.com/stocks/${code.toLowerCase()}/`;
}

// ========================================
// Open TradingView Chart
// ========================================

function openStockChart(stock) {
    if (
        stock.market !== "US" ||
        !Object.hasOwn(stockExchanges, stock.code)
    ) {
        return;
    }

    const exchange = stockExchanges[stock.code];

    const symbol = `${exchange}:${stock.code}`;

    chartTitle.textContent = `${stock.name} · ${stock.code}`;

    chartDetail.href = getStockUrl(stock);

    chartContainer.replaceChildren();

    chartDialog.showModal();

    // Widget Container
    const container = document.createElement("div");

    container.className = "tradingview-widget-container";
    container.style.height = "100%";
    container.style.width = "100%";

    const widget = document.createElement("div");

    widget.className = "tradingview-widget-container__widget";
    widget.style.height = "calc(100% - 32px)";
    widget.style.width = "100%";

    // TradingView Attribution
    const credit = document.createElement("div");
    credit.className = "tradingview-widget-copyright";

    const creditLink = document.createElement("a");

    creditLink.href = "https://kr.tradingview.com/";
    creditLink.target = "_blank";
    creditLink.rel = "noopener noreferrer";
    creditLink.textContent = "TradingView 제공";

    credit.appendChild(creditLink);

    // TradingView Script
    const script = document.createElement("script");

    script.src =
        "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";

    script.async = true;

    script.textContent = JSON.stringify({
        autosize: true,
        symbol: symbol,
        interval: "D",
        timezone: "Asia/Seoul",
        theme: "light",
        style: "1",
        locale: "kr",
        allow_symbol_change: false,
        hide_side_toolbar: true,
        hide_top_toolbar: false,
        calendar: false,
        support_host: "https://www.tradingview.com"
    });

    script.addEventListener("error", () => {
        container.textContent =
            "차트를 불러오지 못했습니다. 아래 상세 정보를 이용해 주세요.";
    });

    container.append(widget, credit);
    chartContainer.appendChild(container);
    container.appendChild(script);
}

// ========================================
// Create Chart Button
// ========================================

function createChartButton(stock) {
    // Korean Stocks
    if (stock.market === "KR") {
        const link = document.createElement("a");

        const code = encodeURIComponent(stock.code);

        link.href =
            `https://kr.tradingview.com/symbols/KRX-${code}/`;

        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.className = "chart-button";
        link.textContent = "차트 ↗";

        return link;
    }

    // US Stocks
    if (Object.hasOwn(stockExchanges, stock.code)) {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "chart-button";
        button.textContent = "차트";

        button.addEventListener("click", () => {
            openStockChart(stock);
        });

        return button;
    }

    // Unknown Exchange
    const link = document.createElement("a");

    link.href = getStockUrl(stock);
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.className = "chart-button";
    link.textContent = "상세 ↗";

    return link;
}

// ========================================
// Render Stocks
// ========================================

function renderStocks() {
    stockList.replaceChildren();

    stockEmpty.hidden = stocks.length > 0;

    stocks.forEach((stock) => {
        const li = document.createElement("li");
        li.className = "stock-item";

        const link = document.createElement("a");

        link.href = getStockUrl(stock);
        link.target = "_blank";
        link.rel = "noopener noreferrer";

        const name = document.createElement("strong");
        name.textContent = stock.name;

        const code = document.createElement("span");
        code.className = "stock-code";
        code.textContent = `${stock.code} ↗`;

        link.append(name, code);

        const removeButton = document.createElement("button");

        removeButton.type = "button";
        removeButton.className = "todo-delete";
        removeButton.textContent = "×";

        removeButton.setAttribute(
            "aria-label",
            `${stock.name} 삭제`
        );

        removeButton.addEventListener("click", () => {
            if (!confirm(`${stock.name}을(를) 삭제하시겠습니까?`)) {
                return;
            }

            const nextStocks = stocks.filter(
                (item) =>
                    item.market !== stock.market ||
                    item.code !== stock.code
            );

            if (saveStocks(nextStocks)) {
                renderStocks();
            }
        });

        const chartButton = createChartButton(stock);

        li.append(link, chartButton, removeButton);

        stockList.appendChild(li);
    });
}

// ========================================
// Manual Registration
// ========================================

stockForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const market = stockMarket.value;
    const name = stockName.value.trim();
    const code = stockCode.value.trim().toUpperCase();

    if (!name || !code) return;

    if (market === "KR" && !/^[0-9A-Z]{6}$/.test(code)) {
        alert("국내 종목코드 6자리를 입력해 주세요.");
        return;
    }

    if (market === "US" && !/^[A-Z]{1,5}$/.test(code)) {
        alert("미국 주식 티커를 확인해 주세요.");
        return;
    }

    addStock({ market, name, code });
});

// ========================================
// Stock Dialog
// ========================================

addStockButton.addEventListener("click", () => {
    stockSearch.value = "";
    stockForm.reset();

    document.getElementById("stock-manual").open = false;

    searchStocks();

    stockDialog.showModal();

    stockSearch.focus();
});

closeStock.addEventListener("click", () => {
    stockDialog.close();
});

// ========================================
// Close Chart
// ========================================

closeChart.addEventListener("click", () => {
    chartDialog.close();
});

chartDialog.addEventListener("close", () => {
    chartContainer.replaceChildren();
});

// ========================================
// Initialize
// ========================================

loadStocks();
renderStocks();