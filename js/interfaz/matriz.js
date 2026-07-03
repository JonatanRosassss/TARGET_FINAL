const canvas = document.getElementById('matrix-canvas');
const mctx = canvas.getContext('2d');
const glyphs = '01<>/[]{}#$%&*+=01アカサタ0123456789ABCDEF'.split('');
let cols, drops;

function sizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    cols = Math.floor(canvas.width / 14);
    drops = Array(cols).fill(1);
}
function drawMatrix() {
    mctx.fillStyle = 'rgba(3,5,8,0.08)';
    mctx.fillRect(0, 0, canvas.width, canvas.height);
    mctx.font = '14px monospace';
    for (let i = 0; i < cols; i++) {
        const ch = glyphs[Math.floor(Math.random() * glyphs.length)];
        mctx.fillStyle = Math.random() > 0.95 ? '#ff8c1a' : '#1c6e4d';
        mctx.fillText(ch, i * 14, drops[i] * 14);
        if (drops[i] * 14 > canvas.height && Math.random() > 0.975) drops[i] = 0;
        drops[i]++;
    }
}
sizeCanvas();
setInterval(drawMatrix, 55);


