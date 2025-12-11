const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const gameStatus = document.getElementById('game-status');

// Game constants
const WINNING_SCORE = 5;
const CANVAS_WIDTH = canvas.width;
const CANVAS_HEIGHT = canvas.height;
const GROUND_Y = CANVAS_HEIGHT;

// --- Image Loading Setup ---
const birdImage = new Image();
birdImage.src = 'friend_bird.png'; 
let isImageLoaded = false; 

birdImage.onload = () => {
    isImageLoaded = true;
    drawBird(); 
    drawScore();
};


// Bird variables
let birdX = 50;
let birdY = CANVAS_HEIGHT / 2;
const birdSize = 40; 
let velocity = 0;
const jumpStrength = -10.5;


const gravity = 0.35;       
const pipeGap = 200;        
const pipeSpeed = 1.75;    
const pipeInterval = 110;   



let pipes = [];
const pipeWidth = 50;
let frameCount = 0;

// Game state
let score = 0;
let isGameOver = false;
let gameStarted = false;
let animationId;


// --- Drawing Functions ---

function drawBird() {
    if (isImageLoaded) {
        ctx.drawImage(birdImage, birdX, birdY, birdSize, birdSize);
    } else {
        ctx.fillStyle = 'yellow';
        ctx.fillRect(birdX, birdY, birdSize, birdSize);
    }
}

function drawPipes() {
    ctx.fillStyle = 'green';
    pipes.forEach(p => {
        // Top pipe
        ctx.fillRect(p.x, 0, pipeWidth, p.topHeight);
        // Bottom pipe
        ctx.fillRect(p.x, p.topHeight + pipeGap, pipeWidth, CANVAS_HEIGHT - p.topHeight - pipeGap);
    });
}

function drawScore() {
    ctx.fillStyle = 'black';
    ctx.font = '20px Arial';
    ctx.fillText('Score: ' + score, 10, 30);
}


// --- Game Logic ---

function updateBird() {
    velocity += gravity;
    birdY += velocity;

    // Check for ground collision
    if (birdY + birdSize > GROUND_Y) {
        birdY = GROUND_Y - birdSize;
        velocity = 0;
        if (gameStarted) gameOver();
    }
    // Check for ceiling collision
    if (birdY < 0) {
        birdY = 0;
        velocity = 0;
    }
}

function updatePipes() {
    frameCount++;

    // Add a new pipe periodically
    if (frameCount % pipeInterval === 0) {
        let topHeight = Math.random() * (CANVAS_HEIGHT - pipeGap - 50) + 20; 
        pipes.push({
            x: CANVAS_WIDTH,
            topHeight: topHeight,
            scored: false
        });
    }

    // Move and filter pipes
    pipes.forEach(p => {
        p.x -= pipeSpeed;
    });

    pipes = pipes.filter(p => p.x > -pipeWidth);
}

function checkCollision() {
    for (let p of pipes) {
        if (birdX + birdSize > p.x && birdX < p.x + pipeWidth) {
            if (birdY < p.topHeight) {
                gameOver();
                return;
            }
            if (birdY + birdSize > p.topHeight + pipeGap) {
                gameOver();
                return;
            }
        }

        if (p.x + pipeWidth < birdX && !p.scored) {
            score++;
            p.scored = true;
            if (score >= WINNING_SCORE) {
                gameWin();
                return;
            }
        }
    }
}

function flap() {
    if (!gameStarted) {
        startGame();
        return;
    }
    if (!isGameOver) {
        velocity = jumpStrength;
    } else {
        resetGame();
    }
}


// --- Game State Handlers ---

function startGame() {
    gameStarted = true;
    isGameOver = false;
    gameStatus.textContent = 'Wak! Wak!'; 
    gameLoop();
}

function gameOver() {
    isGameOver = true;
    gameStatus.innerHTML = `Game Over! Score: ${score}. Try again! <img src="gameover_icon.png" class="game-status-icon" alt="Game Over">`;
}

function gameWin() {
    cancelAnimationFrame(animationId);
    isGameOver = true;
    gameStatus.textContent = `🎉 You Win! Unlocking your surprise now...`;

    setTimeout(() => {
        document.getElementById('game-screen').classList.add('hidden');
        document.getElementById('video-screen').classList.remove('hidden');
    }, 1500);
}

function resetGame() {
    birdY = CANVAS_HEIGHT / 2;
    velocity = 0;
    pipes = [];
    score = 0;
    frameCount = 0;
    isGameOver = false;

    gameStatus.textContent = 'Click or tap to start!';
    gameStarted = false;
    
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    drawBird();
    drawScore();
}


// --- Main Loop ---

function gameLoop() {
    if (isGameOver) return;

    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    updateBird();
    updatePipes();
    checkCollision();

    drawPipes();
    drawBird();
    drawScore();

    animationId = requestAnimationFrame(gameLoop);
}


// --- Execution & Event Listeners (Global Level) ---

drawBird();
drawScore();


canvas.addEventListener('click', flap);


canvas.addEventListener('touchstart', (e) => {
    e.preventDefault(); 
    flap();
});