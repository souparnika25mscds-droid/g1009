const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const CANVAS_WIDTH = 960;
const CANVAS_HEIGHT = 540;

function initCanvas() {
    canvas.width = CANVAS_WIDTH;
    canvas.height = CANVAS_HEIGHT;
}

let lastTime = 0;

function update(deltaTime) {
    // Game state updates will go here
}

function render() {
    ctx.fillStyle = '#16120e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Initial placeholder indicator
    ctx.fillStyle = '#ffb347';
    ctx.font = '600 20px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('G1009: AMBER METRONOME — Canvas Initialized', canvas.width / 2, canvas.height / 2);
}

function gameLoop(timestamp) {
    const deltaTime = (timestamp - lastTime) / 1000;
    lastTime = timestamp;

    update(deltaTime);
    render();

    requestAnimationFrame(gameLoop);
}

initCanvas();
requestAnimationFrame(gameLoop);
