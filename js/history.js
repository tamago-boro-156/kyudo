let stats = {
    total: 0,
    hits: 0,
    kaichu: 0
};
let shotHistory = [];
let historyPeriod = "7";
let historyStart = "";
let historyEnd = "";
let historyPage = 1;
const HISTORY_PAGE_SIZE = 10;

const save = () => {
    try {
        const data = JSON.stringify(shotHistory);
        localStorage.setItem("kyudo_shotHistory", data);
    } catch (error) {
        console.error("成績の保存に失敗しました", error);
    }
};

const load = () => {
    try {
        const data = localStorage.getItem("kyudo_shotHistory");
        if (data !== null) {
            shotHistory = JSON.parse(data);
        }
    } catch (error) {
        console.error("成績の読み込みに失敗しました", error);
        shotHistory = [];
    }
};

const restoreStats = () => {
    stats.total = shotHistory.length;
    stats.hits = shotHistory.filter(record => record.hit).length;
    const plays = new Map();
    for (const record of shotHistory) {
        if (record.mode !== "practice") continue;
        if (!plays.has(record.playId)) {
            plays.set(record.playId, []);
        }
        plays.get(record.playId).push(record);
    }
    stats.kaichu = [...plays.values()].filter(
        records => records.length === 4 && records.every(record => record.hit)
    ).length;
};

function discardPractice(currentPlayId) {
    if (!currentPlayId) return;

    shotHistory = shotHistory.filter(record =>
        record.mode !== "practice" || record.playId !== currentPlayId
    );
    restoreStats();
    save();
}

function renderHistory() {
    const rate = stats.total === 0 ? "0.0" : (stats.hits / stats.total * 100).toFixed(1);
    document.getElementById('historyStats').innerHTML = `
        <p>通算射数：${stats.total}射</p>
        <p>通算的中数：${stats.hits}中</p>
        <p>通算的中率：${rate}%</p>
        <p>皆中回数：${stats.kaichu}回</p>
    `
    const practiceHistory = getFilteredHistory();
    let html = "";
    for (let i = 1; i <= 4; i++) {
        const records = practiceHistory.filter(record => record.shot === i);
        const total = records.length;
        const hits = records.filter(record => record.hit).length;
        const rate = total === 0 ? "0.0" : (hits / total * 100).toFixed(1);

        html += `
            <p>${i}本目：${rate}% (${total}射${hits}中) </p>
            <div class="shotBar">
                <div class="shotBarFill" style="width: ${rate}%"></div>
            </div>
        `;
    }

    document.getElementById('historyShotRate').innerHTML = html;
}

function getDailyStats() {
    const daily = new Map();
    const practiceHistory = getFilteredHistory();

    for (const record of practiceHistory) {
        const date = new Date(record.timestamp).toLocaleDateString(
            "sv-SE", { timeZone: "Asia/Tokyo" }
        );
        if (!daily.has(date)) {
            daily.set(date, {
                total: 0,
                hits: 0
            });
        }
        const data = daily.get(date);
        data.total++;
        if (record.hit) {
            data.hits++;
        }
    }

    const result = [];

    for (const [date, data] of daily) {
        result.push({
            date: date,
            total: data.total,
            hits: data.hits,
            rate: data.hits / data.total * 100
        });
    }

    result.sort((a, b) => a.date.localeCompare(b.date));
    return result;
}

function getFilteredHistory() {
    const practiceHistory = shotHistory.filter(record =>
        record.mode === "practice"
    );

    if (historyPeriod === "all") {
        return practiceHistory;
    }

    if (historyPeriod === "custom") {
        return practiceHistory.filter(record => {
            const date = new Date(record.timestamp).toLocaleDateString("sv-SE", {
                timeZone: "Asia/Tokyo"
            });
            return date >= historyStart && date <= historyEnd;
        });
    }

    const days = Number(historyPeriod);
    const today = new Date();
    const startDate = new Date(today);
    startDate.setDate(today.getDate() - days + 1);
    const start = startDate.toLocaleDateString("sv-SE", {
        timeZone: "Asia/Tokyo"
    });
    const end = today.toLocaleDateString("sv-SE", {
        timeZone: "Asia/Tokyo"
    });
    return practiceHistory.filter(record => {
        const date = new Date(record.timestamp).toLocaleDateString("sv-SE", {
            timeZone: "Asia/Tokyo"
        });
        return date >= start && date <= end
    })
}

function getPracticeRecords() {
    const records = getFilteredHistory();
    const groups = new Map();

    for (const record of records) {
        const id = record.playId;
        if (!groups.has(id)) {
            groups.set(id, []);
        }
        groups.get(id).push(record);
    }

    const result = [];

    for (const [id, records] of groups) {
        if (records.length !== 4) {
            continue;
        }
        records.sort((a, b) => a.shot - b.shot);
        const total = records.length;
        const hits = records.filter(record => record.hit).length;
        const rate = hits / total * 100;
        result.push({
            playId: id,
            timestamp: records[0].timestamp,
            total: total,
            hits: hits,
            rate: rate,
            marks: records.map(record => record.hit)
        });
    }

    result.sort((a, b) =>
        b.timestamp.localeCompare(a.timestamp)
    );

    return result;
}

function renderPracticeRecords() {
    const records = getPracticeRecords();
    const totalPages = Math.max(
        1, Math.ceil(records.length / HISTORY_PAGE_SIZE)
    );
    historyPage = Math.min(historyPage, totalPages);
    const start = (historyPage - 1) * HISTORY_PAGE_SIZE;
    const end = start + HISTORY_PAGE_SIZE;
    const pageRecords = records.slice(start, end);
    const container = document.getElementById("practiceRecords");

    let html = "";

    for (const record of pageRecords) {
        const date = new Date(record.timestamp)
            .toLocaleString("ja-JP", {
                timeZone: "Asia/Tokyo"
            });

        const marks = record.marks.map(hit =>
            hit ? "○" : "×"
        ).join(" ");

        html += `
            <div class="practiceRecord">
                <div class="recordDate">${date}</div>
                <div class="recordMarks">${marks}</div>
                <div class="recordRate">
                    ${record.total}射${record.hits}中
                    （${record.rate.toFixed(1)}%）
                </div>
            </div>
        `;
    }

    if (records.length === 0) {
        html = "<p>指定期間の稽古記録はありません。</p>";
    }

    container.innerHTML = html;

    document.getElementById("historyPage").textContent =
        `${historyPage} / ${totalPages}`;

    document.getElementById("historyPrev").disabled =
        historyPage === 1;

    document.getElementById("historyNext").disabled =
        historyPage === totalPages;
}