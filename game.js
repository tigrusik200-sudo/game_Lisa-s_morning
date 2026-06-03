(function () {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const GROUND_Y = 160;
  const W = 800,
    H = 200;

  const GIRL_W = 40;
  const GIRL_H = 40;

  let girlX = 60;
  let girlY = GROUND_Y - GIRL_H;
  let yVelocity = 0;
  let isJumping = false;
  const GRAVITY = 0.8;
  const JUMP_POWER = -10;

  let obstacles = [];

  let houseSpawned = false;

  let gameActive = false;
  let gameOverFlag = false;
  let score = 0;
  let bestScore = 0;
  let gameSpeed = 5;
  let frameCounter = 0;
  let hitFlash = 0;

  const girlImage = new Image();
  girlImage.src = "liza.png";

  const busImage = new Image();
  busImage.src = "bus.png";

  const carImage = new Image();
  carImage.src = "car.png";

  const houseImage = new Image();
  houseImage.src = "house.png";

  const BUS_W = 45;
  const BUS_H = 35;
  const CAR_W = 45;
  const CAR_H = 35;
  const HOUSE_W = 55;
  const HOUSE_H = 45;

  girlImage.onerror = () => console.log("Нет картинки liza.png");
  busImage.onerror = () => console.log("Нет картинки bus.png");
  carImage.onerror = () => console.log("Нет картинки car.png");
  houseImage.onerror = () => console.log("Нет картинки house.png");

  function loadBestScore() {
    const saved = localStorage.getItem("lisaGameBestScore");
    if (saved !== null) {
      bestScore = parseInt(saved);
      document.getElementById("bestScoreValue").innerText = bestScore;
    }
  }

  function saveBestScore() {
    const currentScore = Math.floor(score);
    if (currentScore > bestScore) {
      bestScore = currentScore;
      localStorage.setItem("lisaGameBestScore", bestScore);
      document.getElementById("bestScoreValue").innerText = bestScore;
    }
  }

  function updateUI() {
    document.getElementById("scoreValue").innerText = Math.floor(score);
  }

  function showRestartHint(show) {
    const hint = document.getElementById("restartHint");
    if (show) {
      hint.classList.add("show");
    } else {
      hint.classList.remove("show");
    }
  }

  function resetGame() {
    gameOverFlag = false;
    gameActive = true;
    score = 0;
    gameSpeed = 5;
    obstacles = [];
    frameCounter = 0;
    girlY = GROUND_Y - GIRL_H;
    yVelocity = 0;
    isJumping = false;
    hitFlash = 0;
    houseSpawned = false;
    updateUI();
    showRestartHint(false);
    document.getElementById("statusMsg").innerHTML =
      "Don't be late for the first class with Laoshi";
    document.getElementById("statusMsg").style.background = "#1f572b";
  }

  function createRandomObstacle() {
    const isBus = Math.random() < 0.5;
    if (isBus) {
      return {
        x: W,
        y: GROUND_Y - BUS_H,
        w: BUS_W,
        h: BUS_H,
        type: "bus",
        image: busImage,
      };
    } else {
      return {
        x: W,
        y: GROUND_Y - CAR_H + 8,
        w: CAR_W,
        h: CAR_H,
        type: "car",
        image: carImage,
      };
    }
  }

  function createHouse() {
    return {
      x: W,
      y: GROUND_Y - HOUSE_H,
      w: HOUSE_W,
      h: HOUSE_H,
      type: "house",
      image: houseImage,
    };
  }

  function jumpOrStart() {
    if (gameOverFlag) {
      resetGame();
      return;
    }
    if (!gameActive && !gameOverFlag) {
      resetGame();
      return;
    }
    if (
      gameActive &&
      !gameOverFlag &&
      !isJumping &&
      girlY >= GROUND_Y - GIRL_H - 1
    ) {
      yVelocity = JUMP_POWER;
      isJumping = true;
    }
  }

  function updateGame() {
    if (!gameActive || gameOverFlag) return;

    if (!houseSpawned && Math.floor(score) >= 4500) {
      houseSpawned = true;
      obstacles = [];
      obstacles.push(createHouse());
      document.getElementById("statusMsg").innerHTML = "🏠 HOUSE AHEAD! 🏠";
      document.getElementById("statusMsg").style.background = "#9e2d2d";
    }

    yVelocity += GRAVITY;
    girlY += yVelocity;
    if (girlY >= GROUND_Y - GIRL_H) {
      girlY = GROUND_Y - GIRL_H;
      yVelocity = 0;
      isJumping = false;
    }
    if (girlY < 0) {
      girlY = 0;
      yVelocity = 0;
    }

    for (let obs of obstacles) obs.x -= gameSpeed;
    obstacles = obstacles.filter((obs) => obs.x + obs.w > 0);

    if (!houseSpawned) {
      let delay = Math.max(45, 70 - Math.floor(score / 350));
      if (frameCounter >= delay) {
        frameCounter = 0;
        if (Math.random() < 0.65) {
          obstacles.push(createRandomObstacle());
        }
      } else frameCounter++;
    } else {
      frameCounter = 0;
    }

    if (!houseSpawned) {
      let targetSpeed = 5 + score / 600;
      if (targetSpeed > 15) targetSpeed = 15;
      gameSpeed = gameSpeed * 0.98 + targetSpeed * 0.02;
      if (gameSpeed < 5) gameSpeed = 5;
    }

    score += 0.25;
    updateUI();
    saveBestScore();

    const girlRect = { x: girlX, y: girlY, w: GIRL_W, h: GIRL_H };
    for (let obs of obstacles) {
      if (
        girlRect.x < obs.x + obs.w &&
        girlRect.x + girlRect.w > obs.x &&
        girlRect.y < obs.y + obs.h &&
        girlRect.y + girlRect.h > obs.y
      ) {
        gameOverFlag = true;
        gameActive = false;
        hitFlash = 15;
        saveBestScore();
        showRestartHint(true);
        document.getElementById("statusMsg").innerHTML =
          "LISA MISSED A JS LESSON!";
        document.getElementById("statusMsg").style.background = "#9e2d2d";
        return;
      }
    }
  }

  function drawObstacle(obs) {
    if (obs.image && obs.image.complete && obs.image.naturalWidth > 0) {
      ctx.drawImage(obs.image, obs.x, obs.y, obs.w, obs.h);
    } else {
      if (obs.type === "bus") {
        ctx.fillStyle = "#E0693C";
        ctx.fillRect(obs.x, obs.y, obs.w, obs.h);
        ctx.fillStyle = "#87CEEB";
        ctx.fillRect(obs.x + 5, obs.y + 5, 15, 10);
        ctx.fillRect(obs.x + 25, obs.y + 5, 15, 10);
        ctx.fillRect(obs.x + 45, obs.y + 5, 15, 10);
        ctx.fillStyle = "#333";
        ctx.beginPath();
        ctx.arc(obs.x + 15, obs.y + obs.h, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(obs.x + obs.w - 15, obs.y + obs.h, 6, 0, Math.PI * 2);
        ctx.fill();
      } else if (obs.type === "car") {
        ctx.fillStyle = "#4A90D9";
        ctx.fillRect(obs.x, obs.y, obs.w, obs.h);
        ctx.fillStyle = "#357ABD";
        ctx.fillRect(obs.x + 10, obs.y - 8, obs.w - 20, 10);
        ctx.fillStyle = "#87CEEB";
        ctx.fillRect(obs.x + 12, obs.y - 6, 10, 6);
        ctx.fillRect(obs.x + obs.w - 22, obs.y - 6, 10, 6);
        ctx.fillStyle = "#333";
        ctx.beginPath();
        ctx.arc(obs.x + 10, obs.y + obs.h, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(obs.x + obs.w - 10, obs.y + obs.h, 5, 0, Math.PI * 2);
        ctx.fill();
      } else if (obs.type === "house") {
        ctx.fillStyle = "#8B5A2B";
        ctx.fillRect(obs.x, obs.y, obs.w, obs.h);
        ctx.fillStyle = "#E67E22";
        ctx.beginPath();
        ctx.moveTo(obs.x - 5, obs.y);
        ctx.lineTo(obs.x + obs.w / 2, obs.y - 20);
        ctx.lineTo(obs.x + obs.w + 5, obs.y);
        ctx.fill();
        ctx.fillStyle = "#5D3A1A";
        ctx.fillRect(obs.x + obs.w / 2 - 8, obs.y + obs.h - 20, 16, 20);

        ctx.fillStyle = "#87CEEB";
        ctx.fillRect(obs.x + 10, obs.y + 10, 12, 12);
      }
    }
  }

  function drawGround() {
    ctx.fillStyle = "#e3dcb2";
    ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
    ctx.fillStyle = "#b7a46b";
    ctx.fillRect(0, GROUND_Y - 3, W, 4);
    ctx.fillStyle = "#8d7743";
    ctx.fillRect(0, GROUND_Y - 1, W, 2);
  }

  function drawGirl() {
    if (girlImage.complete && girlImage.naturalWidth > 0) {
      ctx.drawImage(girlImage, girlX, girlY, GIRL_W, GIRL_H);
    } else {
      ctx.fillStyle = "#FFADB5";
      ctx.fillRect(girlX + 8, girlY + 12, 20, 24);
      ctx.fillStyle = "#FFD1B3";
      ctx.beginPath();
      ctx.arc(girlX + 18, girlY + 8, 10, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#5D3A1A";
      ctx.beginPath();
      ctx.arc(girlX + 18, girlY + 4, 8, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = "#333";
      ctx.beginPath();
      ctx.arc(girlX + 14, girlY + 7, 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(girlX + 22, girlY + 7, 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#4A90D9";
      ctx.fillRect(girlX + 10, girlY + 36, 6, 8);
      ctx.fillRect(girlX + 20, girlY + 36, 6, 8);
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    if (hitFlash > 0) {
      ctx.fillStyle = "#ffaaaa88";
      ctx.fillRect(0, 0, W, H);
      hitFlash--;
    }
    drawGround();
    for (let obs of obstacles) drawObstacle(obs);
    drawGirl();

    if (!gameActive && !gameOverFlag) {
      ctx.font = "bold 22px monospace";
      ctx.fillStyle = "#36361e";
      ctx.fillText("⭐ PRESS SPACE ⭐", W / 2 - 110, 50);
    }
    if (gameOverFlag) {
      ctx.font = "bold 28px monospace";
      ctx.fillStyle = "#b33a2a";
      ctx.fillText("GAME OVER", W / 2 - 85, 55);
    }
  }

  canvas.addEventListener("click", () => jumpOrStart());

  window.addEventListener("keydown", (e) => {
    if (e.key === " " || e.key === "ArrowUp" || e.key === "Space") {
      e.preventDefault();
      jumpOrStart();
    }
  });

  function gameLoop() {
    updateGame();
    draw();
    requestAnimationFrame(gameLoop);
  }

  loadBestScore();
  gameActive = false;
  gameOverFlag = false;
  updateUI();
  showRestartHint(false);
  gameLoop();
})();
