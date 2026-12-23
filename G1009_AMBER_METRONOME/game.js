const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const CANVAS_WIDTH = 960;
const CANVAS_HEIGHT = 540;
const GROUND_Y = 445;

// Deterministic PRNG for consistent cavern geometry and textures
function createRng(seed) {
    let s = seed >>> 0;
    return () => {
        s = (s * 1664525 + 1013904223) >>> 0;
        return s / 4294967296;
    };
}

// Pre-generated environment data
const env = {
    stalactites: [],
    stalagmites: [],
    crystals: [],
    fossils: [],
    motes: [],
    lightShafts: []
};

function initEnvironment() {
    const rng = createRng(1009);

    // Ceiling stalactites
    for (let x = 20; x < CANVAS_WIDTH; x += 28 + rng() * 34) {
        const w = 18 + rng() * 26;
        const h = 35 + rng() * 85;
        env.stalactites.push({ x, w, h, shade: rng() });
    }

    // Background stalagmites
    for (let x = 40; x < CANVAS_WIDTH; x += 45 + rng() * 55) {
        const w = 22 + rng() * 32;
        const h = 40 + rng() * 90;
        env.stalagmites.push({ x, w, h, shade: rng() });
    }

    // Glowing amber crystal clusters (ceiling, walls, ground)
    const crystalAnchors = [
        { x: 95, y: GROUND_Y + 4, dir: -1, count: 3, scale: 1.0 },
        { x: 250, y: GROUND_Y + 6, dir: -1, count: 2, scale: 0.75 },
        { x: 480, y: GROUND_Y + 3, dir: -1, count: 4, scale: 1.15 },
        { x: 710, y: GROUND_Y + 5, dir: -1, count: 3, scale: 0.9 },
        { x: 865, y: GROUND_Y + 4, dir: -1, count: 3, scale: 1.05 },
        { x: 180, y: 38, dir: 1, count: 2, scale: 0.8 },
        { x: 615, y: 32, dir: 1, count: 3, scale: 0.95 }
    ];

    for (const anchor of crystalAnchors) {
        const shards = [];
        for (let i = 0; i < anchor.count; i++) {
            shards.push({
                offsetX: (i - (anchor.count - 1) / 2) * 14 * anchor.scale,
                angle: (rng() - 0.5) * 0.55,
                length: (32 + rng() * 30) * anchor.scale,
                width: (9 + rng() * 7) * anchor.scale,
                phase: rng() * Math.PI * 2
            });
        }
        env.crystals.push({ ...anchor, shards });
    }

    // Embedded fossils in cave walls and ground strata
    env.fossils = [
        { type: 'ammonite', x: 52, y: 210, r: 22, rot: 0.4 },
        { type: 'ammonite', x: 906, y: 265, r: 26, rot: -0.6 },
        { type: 'fern', x: 140, y: 492, r: 24, rot: 0.2 },
        { type: 'ammonite', x: 410, y: 498, r: 18, rot: 1.1 },
        { type: 'fern', x: 760, y: 490, r: 28, rot: -0.25 }
    ];

    // Volumetric light shafts
    env.lightShafts = [
        { x: 210, topW: 45, bottomW: 150, alpha: 0.06 },
        { x: 490, topW: 65, bottomW: 210, alpha: 0.08 },
        { x: 760, topW: 40, bottomW: 135, alpha: 0.05 }
    ];

    // Floating amber dust motes
    for (let i = 0; i < 42; i++) {
        env.motes.push({
            x: rng() * CANVAS_WIDTH,
            y: 40 + rng() * (GROUND_Y - 50),
            r: 1 + rng() * 2.2,
            speedY: -6 - rng() * 10,
            drift: rng() * Math.PI * 2,
            alpha: 0.25 + rng() * 0.55
        });
    }
}

function initCanvas() {
    canvas.width = CANVAS_WIDTH;
    canvas.height = CANVAS_HEIGHT;
}

function drawBackdrop() {
    const bgGrad = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
    bgGrad.addColorStop(0, '#120c07');
    bgGrad.addColorStop(0.55, '#22150b');
    bgGrad.addColorStop(1, '#140c06');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Distant warm cavern glow
    const glow = ctx.createRadialGradient(
        CANVAS_WIDTH * 0.5, GROUND_Y - 80, 30,
        CANVAS_WIDTH * 0.5, GROUND_Y - 80, 440
    );
    glow.addColorStop(0, 'rgba(255, 160, 48, 0.14)');
    glow.addColorStop(0.5, 'rgba(180, 90, 20, 0.06)');
    glow.addColorStop(1, 'rgba(18, 12, 7, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
}

function drawBackgroundFormations() {
    // Distant stalagmites
    for (const s of env.stalagmites) {
        ctx.fillStyle = s.shade > 0.5 ? '#1b1109' : '#24170c';
        ctx.beginPath();
        ctx.moveTo(s.x - s.w / 2, GROUND_Y + 6);
        ctx.lineTo(s.x - s.w * 0.12, GROUND_Y - s.h);
        ctx.lineTo(s.x + s.w * 0.15, GROUND_Y - s.h * 0.92);
        ctx.lineTo(s.x + s.w / 2, GROUND_Y + 6);
        ctx.closePath();
        ctx.fill();
    }

    // Ceiling stalactites
    for (const s of env.stalactites) {
        ctx.fillStyle = s.shade > 0.5 ? '#191008' : '#21150b';
        ctx.beginPath();
        ctx.moveTo(s.x - s.w / 2, 0);
        ctx.lineTo(s.x - s.w * 0.1, s.h);
        ctx.lineTo(s.x + s.w * 0.12, s.h * 0.88);
        ctx.lineTo(s.x + s.w / 2, 0);
        ctx.closePath();
        ctx.fill();
    }
}

function drawCaveWallsAndCeiling() {
    // Jagged ceiling ridge
    ctx.fillStyle = '#140c06';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(CANVAS_WIDTH, 0);
    ctx.lineTo(CANVAS_WIDTH, 42);
    for (let x = CANVAS_WIDTH; x >= 0; x -= 48) {
        const y = 26 + Math.sin(x * 0.03) * 10 + Math.cos(x * 0.07) * 6;
        ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();

    // Left cave wall
    ctx.fillStyle = '#1a1008';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(78, 0);
    ctx.lineTo(62, 110);
    ctx.lineTo(84, 220);
    ctx.lineTo(58, 340);
    ctx.lineTo(74, GROUND_Y + 10);
    ctx.lineTo(0, GROUND_Y + 10);
    ctx.closePath();
    ctx.fill();

    // Right cave wall
    ctx.beginPath();
    ctx.moveTo(CANVAS_WIDTH, 0);
    ctx.lineTo(CANVAS_WIDTH - 76, 0);
    ctx.lineTo(CANVAS_WIDTH - 58, 130);
    ctx.lineTo(CANVAS_WIDTH - 86, 250);
    ctx.lineTo(CANVAS_WIDTH - 62, 360);
    ctx.lineTo(CANVAS_WIDTH - 78, GROUND_Y + 10);
    ctx.lineTo(CANVAS_WIDTH, GROUND_Y + 10);
    ctx.closePath();
    ctx.fill();
}

function drawGround() {
    // Main cavern floor
    const groundGrad = ctx.createLinearGradient(0, GROUND_Y, 0, CANVAS_HEIGHT);
    groundGrad.addColorStop(0, '#3a2413');
    groundGrad.addColorStop(0.25, '#26170c');
    groundGrad.addColorStop(1, '#120b06');
    ctx.fillStyle = groundGrad;
    ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, CANVAS_HEIGHT - GROUND_Y);

    // Top amber-lit rim
    ctx.strokeStyle = 'rgba(255, 179, 71, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    for (let x = 0; x <= CANVAS_WIDTH; x += 32) {
        ctx.lineTo(x, GROUND_Y + Math.sin(x * 0.05) * 2);
    }
    ctx.stroke();

    // Subtle rock strata lines
    ctx.strokeStyle = 'rgba(255, 160, 60, 0.08)';
    ctx.lineWidth = 1;
    for (let row = 1; row <= 3; row++) {
        const baseY = GROUND_Y + row * 24;
        ctx.beginPath();
        ctx.moveTo(0, baseY);
        for (let x = 0; x <= CANVAS_WIDTH; x += 48) {
            ctx.lineTo(x, baseY + Math.cos(x * 0.04 + row) * 3);
        }
        ctx.stroke();
    }
}

function drawFossil(fossil) {
    ctx.save();
    ctx.translate(fossil.x, fossil.y);
    ctx.rotate(fossil.rot);
    ctx.strokeStyle = 'rgba(235, 185, 120, 0.22)';
    ctx.fillStyle = 'rgba(235, 185, 120, 0.07)';
    ctx.lineWidth = 1.5;

    if (fossil.type === 'ammonite') {
        ctx.beginPath();
        ctx.arc(0, 0, fossil.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        for (let a = 0; a < Math.PI * 4.5; a += 0.25) {
            const rad = (a / (Math.PI * 4.5)) * fossil.r;
            const px = Math.cos(a) * rad;
            const py = Math.sin(a) * rad;
            if (a === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.stroke();
    } else if (fossil.type === 'fern') {
        ctx.beginPath();
        ctx.moveTo(-fossil.r, 0);
        ctx.lineTo(fossil.r, 0);
        for (let i = -fossil.r + 6; i < fossil.r; i += 7) {
            const len = (1 - Math.abs(i) / fossil.r) * 11;
            ctx.moveTo(i, 0);
            ctx.lineTo(i - 3, -len);
            ctx.moveTo(i, 0);
            ctx.lineTo(i - 3, len);
        }
        ctx.stroke();
    }

    ctx.restore();
}

function drawCrystals(time) {
    for (const cluster of env.crystals) {
        // Soft ambient glow behind cluster
        const pulse = 0.85 + Math.sin(time * 2 + cluster.x * 0.01) * 0.15;
        const halo = ctx.createRadialGradient(
            cluster.x, cluster.y + cluster.dir * 20, 4,
            cluster.x, cluster.y + cluster.dir * 20, 70 * cluster.scale
        );
        halo.addColorStop(0, `rgba(255, 175, 55, ${0.28 * pulse})`);
        halo.addColorStop(1, 'rgba(255, 140, 20, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(cluster.x, cluster.y + cluster.dir * 20, 70 * cluster.scale, 0, Math.PI * 2);
        ctx.fill();

        // Individual faceted shards
        for (const shard of cluster.shards) {
            ctx.save();
            ctx.translate(cluster.x + shard.offsetX, cluster.y);
            ctx.rotate(shard.angle);

            const len = shard.length * cluster.dir;
            const hw = shard.width * 0.5;

            const grad = ctx.createLinearGradient(0, 0, 0, len);
            grad.addColorStop(0, '#c86414');
            grad.addColorStop(0.55, '#ff9f2e');
            grad.addColorStop(1, '#ffe08a');

            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.moveTo(-hw, 0);
            ctx.lineTo(-hw * 0.7, len * 0.75);
            ctx.lineTo(0, len);
            ctx.lineTo(hw * 0.7, len * 0.75);
            ctx.lineTo(hw, 0);
            ctx.closePath();
            ctx.fill();

            // Specular facet highlight
            ctx.fillStyle = 'rgba(255, 245, 210, 0.35)';
            ctx.beginPath();
            ctx.moveTo(-hw * 0.5, 0);
            ctx.lineTo(-hw * 0.35, len * 0.72);
            ctx.lineTo(0, len);
            ctx.lineTo(0, 0);
            ctx.closePath();
            ctx.fill();

            ctx.restore();
        }
    }
}

function drawAtmosphericLighting(time) {
    // Volumetric light shafts
    for (const shaft of env.lightShafts) {
        const grad = ctx.createLinearGradient(shaft.x, 0, shaft.x, GROUND_Y);
        grad.addColorStop(0, `rgba(255, 190, 90, ${shaft.alpha})`);
        grad.addColorStop(1, 'rgba(255, 170, 60, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(shaft.x - shaft.topW / 2, 0);
        ctx.lineTo(shaft.x + shaft.topW / 2, 0);
        ctx.lineTo(shaft.x + shaft.bottomW / 2, GROUND_Y);
        ctx.lineTo(shaft.x - shaft.bottomW / 2, GROUND_Y);
        ctx.closePath();
        ctx.fill();
    }

    // Floating amber dust motes
    for (const m of env.motes) {
        const wobbleX = Math.sin(time * 1.4 + m.drift) * 8;
        ctx.fillStyle = `rgba(255, 200, 100, ${m.alpha})`;
        ctx.beginPath();
        ctx.arc(m.x + wobbleX, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
    }

    // Subtle cavern vignette
    const vignette = ctx.createRadialGradient(
        CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, CANVAS_WIDTH * 0.3,
        CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, CANVAS_WIDTH * 0.65
    );
    vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vignette.addColorStop(1, 'rgba(8, 5, 2, 0.55)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
}

let lastTime = 0;

function update(deltaTime) {
    for (const m of env.motes) {
        m.y += m.speedY * deltaTime;
        if (m.y < 30) {
            m.y = GROUND_Y - 10;
        }
    }
}

function render(timeSec) {
    drawBackdrop();
    drawBackgroundFormations();
    drawCaveWallsAndCeiling();
    drawGround();

    for (const fossil of env.fossils) {
        drawFossil(fossil);
    }

    drawCrystals(timeSec);
    drawAtmosphericLighting(timeSec);
}

function gameLoop(timestamp) {
    const deltaTime = Math.min((timestamp - lastTime) / 1000, 0.1);
    lastTime = timestamp;

    update(deltaTime);
    render(timestamp / 1000);

    requestAnimationFrame(gameLoop);
}

initCanvas();
initEnvironment();
requestAnimationFrame(gameLoop);
