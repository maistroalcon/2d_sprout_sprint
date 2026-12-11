const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const GROUND_Y = 270;

let player = {
    x: 70,
    y: GROUND_Y -40,
    w: 32,
    h: 40,
    dy: 0,
    gravity:0.65,
    jumpForce: -12,
    jumpsLeft : 2,
};

let obstacles = [];
let spawnTimer = 0;
let gameSpeed = 5.5;
let score = 0;
let highScore = localStorage.getItem("sproutHighScore") || 0;
let gameOver = false;

//Controls
document.addEventListener("keydown", (e) => {
    if (e.code === "Space" || e.code === "ArrowUp") {
        e.preventDefault();
        if (gameOver) {
            resetGame();
        } else if (player.jumpsLeft > 0) {
            player.dy = player.jumpForce;
            player.jumpsLeft--;
        }
    }
});

function resetGame() {
    obstacles =[];
    spawnTimer = 0;
    gameSpeed = 5.5;
    score = 0;
    player.y = GROUND_Y - player.h;
    player.dy = 0;
    player.jumpsLeft = 2;
    gameOver = false;
    requestAnimationFrame(update)
}

function spawnObstacle() {
    const isTall = Math.random() > 0.6;
    obstacles.push({
        x: canvas.width,
        y: isTall ? GROUND_Y - 45 : GROUND_Y - 28,
        w: isTall ? 24 : 34,
        h: isTall ? 45 : 28,
        type: isTall ? "stump" : "rock"
    });
}

function drawPlayer() {
    // grass
    ctx.fillStyle = "#6ab04c";
    ctx.fillRect(player.x, player.y, player.w, player.h);
    // leaf on da top
    ctx.fillStyle = "#2e7d32";
    ctx.fillRect(player.x + 12, player.y - 8, 12, 8);
    // eyes
    ctx.fillStyle = "#1b1b1b";
    ctx.fillRect(player.x + 20, player.y + 10, 4, 4);
}

function drawGround() {
    // grass strip
    ctx.fillStyle = "#6ab04c";
    ctx.fillRect(0, GROUND_Y, canvas.width, 10)
    // base of soil
    ctx.fillStyle = "#795548"
    ctx.fillRect(0, GROUND_Y + 10, canvas.width, canvas.height - (GROUND_Y + 10));
}

function update() {
    if (gameOver) {
        ctx.fillStyle = "rgba(0,0,0,0.55)";
        ctx.fillRect(0,0, canvas.width, canvas.height);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 28px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("oops! you hit an obstacle!", canvas.width / 2, 135);
        ctx.font = "18px sans-serif";
        ctx.fillText("press Space to sprint again", canvas.width / 2, 170);
        return;
    }

    ctx.clearRect(0,0, canvas.width, canvas.height);
    drawGround();

    player.dy += player.gravity;
    player.y += player.dy;

    if (player.y + player.h >= GROUND_Y) {
        player.y = GROUND_Y - player.h;
        player.dy = 0;
        player.jumpsLeft = 2;
    }
    drawPlayer();

    spawnTimer--;
    if (spawnTimer <=0) {
        spawnObstacle();
        spawnTimer = Math.floor(Math.random() * 65) + 55;
    }

    for (let i = obstacles.length -1; i >=0; i--) {
        let obs = obstacles[i];
        obs.x -=gameSpeed;

        ctx.fillStyle = obs.type === "stump" ? "#5d4037" : "#7f8c8d";
        ctx.fillRect(obs.x, obs.y, obs.w, obs.h);

        if (
            player.x < obs.x +obs.w &&
            player.x + player.w > obs.x &&
            player.y < obs.y + obs.h &&
            player.y +player.h > obs.y
        ) {
            gameOver = true
            if(score > highScore) {
                highScore = score;
                localStorage.setItem("sproutHighScore", highScore);
            }
        }

        if (obs.x + obs.w < 0) {
            obstacles.splice(i,1);
            score++;
            gameSpeed +=0.08;
        }
    }
    ctx.fillStyle="#2c211b";
    ctx.font = "bold 18px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(`Score: ${score}`, 20,32);
    ctx.textAlign = "right";
    ctx.fillText(`Best: ${highScore}`, canvas.width - 20,32);

    requestAnimationFrame(update);
}

update();