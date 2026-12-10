function drawPolygon(ctx, pts, fill) {
    ctx.beginPath();
    pts.forEach((p, i) =>
        i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])
    );
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
}

function drawArcher(ctx, ox, oy, s, p, hakama, dogi, fe, kake, lk) {
    const female = lk && lk.gender === 'f';
    dogi = dogi || '#f7f4ec';
    const darkGi = dogi !== '#f7f4ec';
    const X = v => ox + v[0] * s, Y = v => oy - v[1] * s;
    const pt = v => [X(v), Y(v)];
    const Ls = [0.19, 1.42], Rs = [-0.19, 1.42];
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.fillStyle = 'rgba(60,40,20,.18)'; ctx.beginPath(); ctx.ellipse(ox, oy, s * 0.6, s * 0.06, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#f5f2ea';
    ctx.beginPath(); ctx.ellipse(X([p.fR, 0]) - s * 0.02, oy - s * 0.02, s * 0.09, s * 0.035, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(X([p.fL, 0]) + s * 0.02, oy - s * 0.02, s * 0.09, s * 0.035, 0, 0, 7); ctx.fill();
    // 袴のデザイン
    const hemL = Math.max(p.fL, 0.12) + 0.13, hemR = Math.min(p.fR, -0.12) - 0.13;
    ctx.fillStyle = hakama;
    ctx.beginPath();
    ctx.moveTo(X([-0.20, 0]), Y([0, 1.02])); ctx.lineTo(X([0.20, 0]), Y([0, 1.02]));
    ctx.quadraticCurveTo(X([hemL * 0.8, 0]), Y([0, 0.5]), X([hemL, 0]), Y([0, 0.05]));
    ctx.quadraticCurveTo(X([0, 0]), Y([0, 0.02]), X([hemR, 0]), Y([0, 0.05]));
    ctx.quadraticCurveTo(X([hemR * 0.8, 0]), Y([0, 0.5]), X([-0.20, 0]), Y([0, 1.02]));
    ctx.fill();
    // 袴のプリーツ、線
    ctx.strokeStyle = 'rgba(255,255,255,.10)'; ctx.lineWidth = Math.max(1, s * 0.006);
    [-0.6, -0.3, 0, 0.3, 0.6].forEach(f => { ctx.beginPath(); ctx.moveTo(X([f * 0.18, 0]), Y([0, 1.0])); ctx.lineTo(X([f * (f < 0 ? -hemR : hemL) * 0.85, 0]), Y([0, 0.07])); ctx.stroke(); });
    drawPolygon(
        ctx,
        [
            pt([-0.21, 1.45]),
            pt([0.21, 1.45]),
            pt([0.19, 1.0]),
            pt([-0.19, 1.0])
        ],
        dogi
    );
    ctx.strokeStyle = darkGi ? 'rgba(243,238,226,.45)' : '#cfc7b6'; ctx.lineWidth = Math.max(1, s * 0.008);
    ctx.beginPath(); ctx.moveTo(X([-0.07, 1.46]), Y([0, 1.46])); ctx.lineTo(X([0.04, 1.18]), Y([0, 1.18])); ctx.lineTo(X([0.08, 1.46]), Y([0, 1.46])); ctx.stroke();
    // 帯
    ctx.fillStyle = hakama; ctx.fillRect(X([-0.2, 0]), Y([0, 1.06]), s * 0.4, s * 0.05);
    // 胸当て
    if (female) {
        const mc = lk.muneate || MUNEATE[0], light = mc !== MUNEATE[0];
        const w = 0.17, top = 1.40, bot = 1.17, ch = 0.055;   // half-width, top, bottom, corner chamfer (m)
        const oct = [
            [-w + ch, top],
            [w - ch, top],
            [w, top - ch],
            [w, bot + ch],
            [w - ch, bot],
            [-w + ch, bot],
            [-w, bot + ch],
            [-w, top - ch]
        ];
        ctx.strokeStyle = light ? '#e9e4d8' : '#2a2725'; ctx.lineWidth = Math.max(1.2, s * 0.008);
        [
            [-w + ch, top, -0.17, 1.45],
            [w - ch, top, 0.17, 1.45],
            [-w, bot + 0.02, -0.21, bot + 0.02],
            [w, bot + 0.02, 0.21, bot + 0.02]
        ].forEach(q => {
            ctx.beginPath();
            ctx.moveTo(X([q[0], 0]), Y([0, q[1]]));
            ctx.lineTo(X([q[2], 0]), Y([0, q[3]]));
            ctx.stroke();
        });
        drawPolygon(ctx, oct.map(q => pt(q)), mc);
        ctx.strokeStyle = light ? 'rgba(80,65,50,.55)' : 'rgba(243,238,226,.25)'; ctx.lineWidth = Math.max(1, s * 0.005);
        ctx.beginPath(); oct.forEach((q, k) => k ? ctx.lineTo(X(q), Y(q)) : ctx.moveTo(X(q), Y(q))); ctx.closePath(); ctx.stroke();
        const inset = oct.map(q => [q[0] * 0.88, 1.285 + (q[1] - 1.285) * 0.84]);
        ctx.setLineDash([Math.max(1, s * 0.01), Math.max(1, s * 0.008)]);
        ctx.strokeStyle = light ? 'rgba(80,65,50,.45)' : 'rgba(243,238,226,.35)';
        ctx.beginPath(); inset.forEach((q, k) => k ? ctx.lineTo(X(q), Y(q)) : ctx.moveTo(X(q), Y(q))); ctx.closePath(); ctx.stroke();
        ctx.setLineDash([]);
    }
    // 頭～首
    ctx.fillStyle = '#e2bf9c'; ctx.fillRect(X([-0.04, 0]), Y([0, 1.55]), s * 0.08, s * 0.12);
    const hx = X([0.0, 0]), hy = Y([0, 1.63]), hr = s * 0.105;
    const turn = p.head; // 0: facing the camera, 1: 物見 (face turned to the target, screen right)
    const SKIN = '#e8c6a2', HAIR = '#1d1815', SHADE = '#c9a27e';
    if (female) {
        const tx = hx - hr * 0.78 * turn, ty = hy - hr * 0.2;
        ctx.fillStyle = HAIR;
        ctx.beginPath();
        ctx.moveTo(tx - hr * 0.18, ty);
        ctx.quadraticCurveTo(tx - hr * (0.25 + 0.55 * turn), ty + hr * 0.55, tx - hr * (0.12 + 0.45 * turn), ty + hr * 1.15);
        ctx.quadraticCurveTo(tx - hr * (0.0 + 0.2 * turn), ty + hr * 0.75, tx + hr * 0.18, ty);
        ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = SKIN; ctx.beginPath(); ctx.ellipse(hx, hy, hr * 0.86, hr, 0, 0, 7); ctx.fill();
    ctx.save();
    ctx.beginPath(); ctx.ellipse(hx, hy - hr * 0.04, hr * 0.93, hr * 1.07, 0, 0, 7); ctx.clip();
    ctx.fillStyle = HAIR;
    ctx.beginPath();
    ctx.moveTo(hx - hr * 1.2, hy - hr * 1.3); ctx.lineTo(hx + hr * 1.2, hy - hr * 1.3);
    ctx.lineTo(hx + hr * 1.2, hy - hr * (0.12 + turn * 0.18));
    ctx.quadraticCurveTo(hx + hr * (0.1 + turn * 0.4), hy - hr * (0.62 - turn * 0.1), hx - hr * 1.2, hy - hr * (0.12 - turn * 0.5));
    ctx.closePath(); ctx.fill();
    const backEdge = hx + hr * lerp(-0.74, 0.12, turn);
    ctx.beginPath();
    ctx.moveTo(hx - hr * 1.2, hy - hr * 0.5); ctx.lineTo(backEdge, hy - hr * 0.5);
    ctx.quadraticCurveTo(backEdge - hr * 0.08, hy + hr * 0.3, backEdge - hr * lerp(0.0, 0.25, turn), hy + hr * lerp(0.15, 0.62, turn));
    ctx.lineTo(hx - hr * 1.2, hy + hr * 0.8); ctx.closePath(); ctx.fill();
    if (turn < 1) {
        ctx.globalAlpha = 1 - turn;
        ctx.fillRect(
            hx + hr * 0.74,
            hy - hr * 0.5,
            hr * 0.3,
            hr * 0.62
        );
        ctx.globalAlpha = 1;
    }
    ctx.restore();
    if (female && turn > 0.3) {
        ctx.fillStyle = '#7d2b20';
        ctx.globalAlpha = Math.min(1, (turn - 0.3) * 2);
        ctx.beginPath();
        ctx.ellipse(
            hx - hr * 0.8 * turn,
            hy - hr * 0.2,
            hr * 0.1,
            hr * 0.15,
            0, 0, 7
        );
        ctx.fill();
        ctx.globalAlpha = 1;
    }
    ctx.fillStyle = '#2b211b';
    if (turn < 0.5) {
        ctx.globalAlpha = 1 - turn * 2;
        ctx.beginPath(); ctx.ellipse(hx - hr * 0.32, hy + hr * 0.08, hr * 0.09, hr * 0.05, 0, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.ellipse(hx + hr * 0.32, hy + hr * 0.08, hr * 0.09, hr * 0.05, 0, 0, 7); ctx.fill();
        ctx.fillStyle = SHADE; ctx.fillRect(hx - hr * 0.16, hy + hr * 0.52, hr * 0.32, Math.max(1, hr * 0.05));
        ctx.globalAlpha = 1;
    } else {
        ctx.globalAlpha = (turn - 0.5) * 2;
        ctx.beginPath(); ctx.ellipse(hx + hr * 0.52, hy + hr * 0.06, hr * 0.08, hr * 0.05, 0, 0, 7); ctx.fill();
        ctx.fillStyle = SKIN; // nose
        ctx.beginPath(); ctx.moveTo(hx + hr * 0.8, hy + hr * 0.0); ctx.lineTo(hx + hr * 0.97, hy + hr * 0.3); ctx.lineTo(hx + hr * 0.8, hy + hr * 0.36); ctx.fill();
        ctx.fillStyle = SHADE; // ear
        ctx.beginPath(); ctx.ellipse(hx + hr * 0.02, hy + hr * 0.12, hr * 0.13, hr * 0.2, 0, 0, 7); ctx.fill();
        ctx.fillRect(hx + hr * 0.5, hy + hr * 0.58, hr * 0.22, Math.max(1, hr * 0.05));
        ctx.globalAlpha = 1;
    }

    const arm = (sh, el, ha, glove) => {
        ctx.strokeStyle = dogi; ctx.lineWidth = s * 0.11;
        ctx.beginPath(); ctx.moveTo(X(sh), Y(sh)); ctx.lineTo(X(el), Y(el)); ctx.stroke();
        ctx.strokeStyle = '#e2bf9c'; ctx.lineWidth = s * 0.07;
        ctx.beginPath(); ctx.moveTo(X(el), Y(el)); ctx.lineTo(X(ha), Y(ha)); ctx.stroke();
        ctx.fillStyle = glove ? (kake || KAKE[0]) : '#e2bf9c';
        ctx.beginPath(); ctx.arc(X(ha), Y(ha), s * (glove ? 0.055 : 0.045), 0, 7); ctx.fill();
        if (glove) {
            ctx.strokeStyle = 'rgba(60,40,25,.55)';
            ctx.lineWidth = Math.max(1, s * 0.006);
            ctx.stroke();
        }
    };
    arm(Rs, p.Re, p.R, true);
    drawBowTP(ctx, X, Y, s, p, fe);
    arm(Ls, p.Le, p.L, false);
}

function drawBowTP(ctx, X, Y, s, p, fe) {
    const G = p.L;
    const u = [Math.sin(p.ang), Math.cos(p.ang)];
    const n = [Math.cos(p.ang), -Math.sin(p.ang)];
    const side = p.flip ? -1 : 1;
    const nockD = p.nock ? Math.hypot(p.R[0] - G[0], p.R[1] - G[1]) : 0.15;
    const dr = clamp((nockD - 0.16) / 0.7, 0, 1);
    const back = 0.15 + dr * 0.18;
    const up = 1.46, lo = 0.75;
    const pt = (a, b) => [G[0] + u[0] * a - n[0] * b * side, G[1] + u[1] * a - n[1] * b * side];
    const top = pt(up, back), bot = pt(-lo, back);
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(250,246,235,.95)'; ctx.lineWidth = Math.max(1, s * 0.006);
    ctx.beginPath(); ctx.moveTo(X(top), Y(top));
    if (p.nock) ctx.lineTo(X(p.R), Y(p.R));
    ctx.lineTo(X(bot), Y(bot)); ctx.stroke();
    const c1 = pt(up * 0.35, -0.03), c2 = pt(up * 0.85, back * 0.55), c3 = pt(-lo * 0.4, -0.02), c4 = pt(-lo * 0.85, back * 0.55);
    const g0 = pt(0, 0);
    ctx.strokeStyle = '#4a2c18'; ctx.lineWidth = Math.max(3, s * 0.03);
    ctx.beginPath(); ctx.moveTo(X(g0), Y(g0)); ctx.bezierCurveTo(X(c1), Y(c1), X(c2), Y(c2), X(top), Y(top)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(X(g0), Y(g0)); ctx.bezierCurveTo(X(c3), Y(c3), X(c4), Y(c4), X(bot), Y(bot)); ctx.stroke();
    // 握り革
    const g1 = pt(0.06, 0), g2 = pt(-0.06, 0), y1 = pt(0.15, 0);
    ctx.strokeStyle = '#2f5597'; ctx.lineWidth = Math.max(4, s * 0.04);
    ctx.beginPath(); ctx.moveTo(X(g1), Y(g1)); ctx.lineTo(X(g2), Y(g2)); ctx.stroke();
    ctx.strokeStyle = '#2b2017'; ctx.lineWidth = Math.max(3.5, s * 0.034);
    ctx.beginPath(); ctx.moveTo(X(g1), Y(g1)); ctx.lineTo(X(y1), Y(y1)); ctx.stroke();
    ctx.strokeStyle = 'rgba(214,190,140,.55)'; ctx.lineWidth = 1;
    for (let k = 0.07; k < 0.15; k += 0.012) {
        const a0 = pt(k, -0.016), a1 = pt(k + 0.004, 0.016);
        ctx.beginPath();
        ctx.moveTo(X(a0), Y(a0));
        ctx.lineTo(X(a1), Y(a1));
        ctx.stroke();
    }
    // 矢
    if (p.nock) {
        const dx = G[0] - p.R[0], dy = G[1] - p.R[1], L = Math.hypot(dx, dy) || 1;
        const AL = Math.max(0.98, L + 0.06);
        const tip = [
            p.R[0] + dx / L * AL,
            p.R[1] + dy / L * AL
        ];
        ctx.strokeStyle = '#d9c59a'; ctx.lineWidth = Math.max(1.5, s * 0.012);
        ctx.beginPath(); ctx.moveTo(X(p.R), Y(p.R)); ctx.lineTo(X(tip), Y(tip)); ctx.stroke();
        // feathers
        const fc = (fe || FEATHERS[0]).c;
        const at = k => [
            p.R[0] + dx / L * k,
            p.R[1] + dy / L * k
        ];
        ctx.lineWidth = Math.max(3, s * 0.03); ctx.lineCap = 'butt';
        ctx.strokeStyle = fc[0]; ctx.beginPath(); ctx.moveTo(X(at(0.04)), Y(at(0.04))); ctx.lineTo(X(at(0.105)), Y(at(0.105))); ctx.stroke();
        ctx.strokeStyle = fc[1]; ctx.beginPath(); ctx.moveTo(X(at(0.105)), Y(at(0.105))); ctx.lineTo(X(at(0.17)), Y(at(0.17))); ctx.stroke();
        ctx.lineCap = 'round';
    }
}

function renderMatoFace(ctx, x, y, rpx, type) {
    ctx.fillStyle = '#8a6a45'; ctx.beginPath(); ctx.arc(x, y, rpx * 1.03, 0, 7); ctx.fill();
    const rings = type === 'kasumi' ? KASUMI : HOSHI;
    for (let i = rings.length - 1; i >= 0; i--) {
        ctx.fillStyle = rings[i].c === 'w' ? WHITE : BLACK;
        ctx.beginPath();
        ctx.arc(
            x, y,
            rpx * rings[i].r / MATO_R,
            0, 7
        );
        ctx.fill();
    }
}

function renderNock(ctx, ZOOM, x, y, pxPerM, ya, fe) {
    const fc = (fe || FEATHERS[0]).c;
    const r = Math.max(0.6, pxPerM * 0.0045);
    if (r * ZOOM < 1.5) {
        ctx.fillStyle = '#2a1e16';
        ctx.beginPath();
        ctx.arc(
            x, y,
            Math.max(0.9, r * 1.6),
            0, 7
        );
        ctx.fill();
        return;
    }
    const fl = pxPerM * 0.017, fw = pxPerM * 0.004;
    const dir = ya % 2 === 0 ? 1 : -1;
    ctx.save(); ctx.translate(x, y);
    for (let k = 0; k < 3; k++) {
        const a = -Math.PI / 2 + k * Math.PI * 2 / 3;
        ctx.save(); ctx.rotate(a);
        ctx.fillStyle = fc[0];
        ctx.beginPath(); ctx.moveTo(
            r,
            -fw * 0.4
        );
        ctx.quadraticCurveTo(
            r + fl * 0.5,
            -fw * 0.5 + dir * fw * 1.6,
            r + fl,
            dir * fw * 0.6
        );
        ctx.lineTo(
            r + fl,
            dir * fw * 0.6 + fw * 0.4
        );
        ctx.quadraticCurveTo(
            r + fl * 0.5,
            fw * 0.5 + dir * fw * 1.6,
            r,
            fw * 0.4
        );
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = fc[1] === fc[0] ? (fc[0] === FB ? 'rgba(200,190,170,.7)' : 'rgba(60,45,30,.6)') : fc[1]; ctx.lineWidth = Math.max(0.8, fw * (fc[1] === fc[0] ? 0.12 : 0.35)); ctx.stroke();
        ctx.restore();
    }
    ctx.fillStyle = '#2a1e16'; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
    ctx.fillStyle = '#c54a35'; ctx.beginPath(); ctx.arc(0, 0, r * 0.45, 0, 7); ctx.fill();
    ctx.restore();
}