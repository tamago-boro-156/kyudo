function drawGrowthChart(canvas) {
    const ctx = canvas.getContext("2d");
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
}