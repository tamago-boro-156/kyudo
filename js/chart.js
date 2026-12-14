function drawGrowthChart(canvas, dailyStats) {
    const ctx = canvas.getContext("2d");
    ctx.clearRect(
        0, 0,
        canvas.width,
        canvas.height
    );
    ctx.beginPath();
    ctx.moveTo(40, 20);
    ctx.lineTo(40, 160);
    ctx.lineTo(380, 160);
    ctx.strokeStyle = "#746c60";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.font = "11px sans-serif";
    ctx.fillStyle = "#746c60";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";

    for (let i = 0; i <= 100; i += 25) {
        const y = 160 - (i / 100) * 140;
        ctx.fillText(i + "%", 33, y);
        ctx.beginPath();
        ctx.moveTo(40, y);
        ctx.lineTo(380, y);
        ctx.strokeStyle = "#c8c1b5";
        ctx.lineWidth = 1;
        ctx.stroke();
    }

    if (dailyStats.length === 0) {
        ctx.font = "14px sans-serif";
        ctx.fillSrtyle = "#746c60";
        ctx.textAlign = "center";
        ctx.fillText("稽古記録がありません", 210, 90);
        return;
    }

    const points = [];
    for (let i = 0; i < dailyStats.length; i++) {
        const x = dailyStats.length === 1 ? 210 : 80 + i / (dailyStats.length - 1) * 260;
        const y = 160 - (dailyStats[i].rate / 100) * 140;
        points.push({
            x: x,
            y: y
        })
    }

    const interval = Math.ceil(points.length / 4);
    for (let i = 0; i < points.length; i++) {
        if (i % interval !== 0) {
            continue;
        }
        const date = dailyStats[i].date.replaceAll("-", "/");
        const labelWidth = ctx.measureText(date).width;
        const labelX = Math.max(
            labelWidth / 2,
            Math.min(points[i].x, canvas.width - labelWidth / 2)
        );
        ctx.fillText(date, labelX, 180);
    }

    ctx.beginPath();
    ctx.strokeStyle = "#829b7b";
    ctx.lineWidth = 2;
    for (let i = 0; i < points.length; i++) {
        if (i === 0) {
            ctx.moveTo(points[i].x, points[i].y);
        } else {
            ctx.lineTo(points[i].x, points[i].y);
        }
    }
    ctx.stroke();

    ctx.fillStyle = "#829b7b";
    for (const point of points) {
        ctx.beginPath();
        ctx.arc(
            point.x,
            point.y,
            4, 0,
            Math.PI * 2
        )
        ctx.fill();
    }

    ctx.font = "11px sans-serif";
    ctx.fillStyle = "#746c60";
    ctx.textAlign = "center";
}