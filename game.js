(() => {
  const canvas = document.querySelector("#game");
  const ctx = canvas.getContext("2d");
  const playArea = document.querySelector(".play-area");
  const scoreElement = document.querySelector("#score");
  const levelElement = document.querySelector("#level");
  const speedText = document.querySelector("#speed-text");
  const progressCount = document.querySelector("#progress-count");
  const progressFill = document.querySelector("#progress-fill");
  const progressTrack = document.querySelector(".progress-track");
  const startPanel = document.querySelector("#start-panel");
  const startButton = document.querySelector("#start-button");
  const restartButton = document.querySelector("#restart-button");
  const message = document.querySelector("#game-message");
  const buenoImage = new Image();
  buenoImage.src = "https://www.kinder.com/us/sites/kinder_us/files/2026-03/kb-bar-t1.png?t=1794923490";

  const STEP = 5;
  const basket = { x: 0, y: 0, width: 94, height: 50 };
  const candies = [];
  const particles = [];
  const clouds = [
    { x: 0.13, y: 0.2, scale: 0.8 },
    { x: 0.72, y: 0.13, scale: 1.05 },
    { x: 0.9, y: 0.34, scale: 0.64 },
  ];

  let width = 0;
  let height = 0;
  let dpr = 1;
  let score = 0;
  let level = 1;
  let running = false;
  let lastTime = 0;
  let spawnTimer = 0;
  let animationId = 0;
  let messageTimer = 0;
  let leftPressed = false;
  let rightPressed = false;

  function resizeCanvas() {
    const bounds = playArea.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = bounds.width;
    height = bounds.height;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    basket.y = height - 71;
    basket.x = Math.max(basket.width / 2, Math.min(width - basket.width / 2, basket.x || width / 2));
    drawScene();
  }

  function roundedRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
  }

  function drawCloud(x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = "rgba(255, 255, 255, 0.68)";
    ctx.beginPath();
    ctx.arc(0, 9, 17, 0, Math.PI * 2);
    ctx.arc(20, 0, 22, 0, Math.PI * 2);
    ctx.arc(43, 10, 16, 0, Math.PI * 2);
    ctx.roundRect(-8, 8, 60, 19, 10);
    ctx.fill();
    ctx.restore();
  }

  function drawCandy(candy) {
    const { x, y, rotation, size } = candy;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.scale(size / 72, size / 72);

    ctx.fillStyle = "rgba(82, 116, 95, 0.16)";
    ctx.beginPath();
    ctx.ellipse(0, 5, 39, 21, 0, 0, Math.PI * 2);
    ctx.fill();

    if (buenoImage.complete && buenoImage.naturalWidth) {
      ctx.drawImage(buenoImage, 0, 160, 450, 140, -50, -19, 100, 38);
      ctx.restore();
      return;
    }

    ctx.fillStyle = "#fff4d8";
    ctx.beginPath();
    ctx.moveTo(-26, -16);
    ctx.lineTo(-40, -23);
    ctx.lineTo(-37, -4);
    ctx.lineTo(-42, 16);
    ctx.lineTo(-25, 12);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(26, -16);
    ctx.lineTo(40, -23);
    ctx.lineTo(37, -4);
    ctx.lineTo(42, 16);
    ctx.lineTo(25, 12);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#6b3b38";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    roundedRect(-29, -19, 58, 38, 12);
    ctx.fillStyle = "#e85378";
    ctx.fill();
    ctx.strokeStyle = "#6b3b38";
    ctx.lineWidth = 3;
    ctx.stroke();

    roundedRect(-20, -14, 40, 28, 8);
    ctx.fillStyle = "#fff2ce";
    ctx.fill();
    ctx.strokeStyle = "#6b3b38";
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.fillStyle = "#4c2b36";
    ctx.font = "1000 9px Nunito, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("BUENO", 0, -2);
    ctx.font = "700 5px Nunito, sans-serif";
    ctx.fillStyle = "#a36b53";
    ctx.fillText("CRUNCHY", 0, 7);

    ctx.fillStyle = "#ffcf52";
    ctx.beginPath();
    ctx.arc(-14, -9, 2, 0, Math.PI * 2);
    ctx.arc(15, 9, 1.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawBasket() {
    const x = basket.x;
    const y = basket.y;
    ctx.save();
    ctx.translate(x, y);

    ctx.fillStyle = "rgba(76, 80, 68, 0.14)";
    ctx.beginPath();
    ctx.ellipse(0, 46, 55, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#684633";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 9, 34, Math.PI, 0);
    ctx.stroke();
    ctx.strokeStyle = "#ffe4a0";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 9, 34, Math.PI + 0.12, -0.12);
    ctx.stroke();

    ctx.fillStyle = "#f4a846";
    ctx.beginPath();
    ctx.moveTo(-46, 4);
    ctx.lineTo(46, 4);
    ctx.lineTo(35, 38);
    ctx.quadraticCurveTo(0, 49, -35, 38);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#684633";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-42, 7);
    ctx.lineTo(42, 7);
    ctx.lineTo(33, 37);
    ctx.quadraticCurveTo(0, 46, -33, 37);
    ctx.closePath();
    ctx.clip();
    ctx.strokeStyle = "#ffe1a0";
    ctx.lineWidth = 4;
    for (let i = -36; i <= 36; i += 13) {
      ctx.beginPath();
      ctx.moveTo(i, 3);
      ctx.lineTo(i * 0.7, 45);
      ctx.stroke();
    }
    ctx.restore();

    roundedRect(-9, 13, 18, 12, 4);
    ctx.fillStyle = "#fff7e6";
    ctx.fill();
    ctx.fillStyle = "#69453f";
    ctx.font = "1000 8px Nunito, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("YUM!", 0, 19);
    ctx.restore();
  }

  function drawScene() {
    if (!width || !height) return;
    ctx.clearRect(0, 0, width, height);

    for (const cloud of clouds) {
      drawCloud(width * cloud.x, height * cloud.y, cloud.scale);
    }

    ctx.fillStyle = "rgba(255, 255, 255, 0.48)";
    for (let i = 0; i < 13; i++) {
      const x = (i * 97 + 31) % width;
      const y = (i * 67 + 39) % Math.max(height - 95, 1);
      ctx.beginPath();
      ctx.arc(x, y, i % 3 === 0 ? 3 : 2, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const candy of candies) drawCandy(candy);

    for (const particle of particles) {
      ctx.globalAlpha = Math.max(0, particle.life);
      ctx.fillStyle = particle.color;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    drawBasket();
  }

  function spawnCandy() {
    const size = 68 + Math.random() * 10;
    candies.push({
      x: 28 + Math.random() * Math.max(width - 56, 1),
      y: -30,
      size,
      rotation: (Math.random() - 0.5) * 0.44,
      spin: (Math.random() - 0.5) * 0.0015,
      speed: 500 + Math.random() * 80 + (level - 1) * 60,
      wobble: Math.random() * Math.PI * 2,
    });
  }

  function burst(x, y) {
    const colors = ["#ffcf52", "#e94f79", "#fffaf0", "#78cdb0"];
    for (let i = 0; i < 11; i++) {
      const angle = (Math.PI * 2 * i) / 11;
      const speed = 55 + Math.random() * 90;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 2 + Math.random() * 3,
        color: colors[i % colors.length],
        life: 1,
      });
    }
  }

  function updateScore() {
    scoreElement.textContent = String(score);
    const progress = score % STEP;
    progressCount.textContent = `${progress} / ${STEP}`;
    progressFill.style.width = `${(progress / STEP) * 100}%`;
    progressTrack.setAttribute("aria-valuenow", String(progress));
    levelElement.textContent = String(level);
    speedText.textContent = level === 1 ? "спокойный темп" : "лови быстрее!";
  }

  function showMessage(text) {
    message.textContent = text;
    message.classList.add("visible");
    window.clearTimeout(messageTimer);
    messageTimer = window.setTimeout(() => message.classList.remove("visible"), 1250);
  }

  function catchCandy(index) {
    const [candy] = candies.splice(index, 1);
    score += 1;
    const previousLevel = level;
    level = Math.floor(score / STEP) + 1;
    updateScore();
    burst(candy.x, candy.y);
    if (level > previousLevel) showMessage(`Ускорение! Скорость ${level} 🚀`);
    else showMessage("Поймала! ✨");
  }

  function tick(timestamp) {
    if (!running) return;
    const dt = Math.min((timestamp - (lastTime || timestamp)) / 1000, 0.04);
    lastTime = timestamp;

    if (leftPressed) basket.x -= 340 * dt;
    if (rightPressed) basket.x += 340 * dt;
    basket.x = Math.max(basket.width / 2, Math.min(width - basket.width / 2, basket.x));

    spawnTimer += dt;
    const spawnEvery = Math.max(0.38, 1.02 - (level - 1) * 0.055);
    if (spawnTimer >= spawnEvery) {
      spawnTimer = 0;
      spawnCandy();
    }

    for (let i = candies.length - 1; i >= 0; i--) {
      const candy = candies[i];
      candy.y += candy.speed * dt;
      candy.x += Math.sin(timestamp * 0.002 + candy.wobble) * 22 * dt;
      candy.rotation += candy.spin * dt * 60;
      const withinBasket = candy.y + candy.size * 0.25 >= basket.y
        && candy.y - candy.size * 0.2 <= basket.y + basket.height
        && Math.abs(candy.x - basket.x) < basket.width * 0.47;
      if (withinBasket) {
        catchCandy(i);
      } else if (candy.y > height + 40) {
        candies.splice(i, 1);
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const particle = particles[i];
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vy += 170 * dt;
      particle.life -= dt * 1.8;
      if (particle.life <= 0) particles.splice(i, 1);
    }

    drawScene();
    animationId = window.requestAnimationFrame(tick);
  }

  function startGame() {
    window.cancelAnimationFrame(animationId);
    candies.length = 0;
    particles.length = 0;
    score = 0;
    level = 1;
    spawnTimer = 0;
    lastTime = 0;
    basket.x = width / 2;
    running = true;
    startPanel.hidden = true;
    message.classList.remove("visible");
    updateScore();
    animationId = window.requestAnimationFrame(tick);
  }

  function moveBasket(event) {
    if (!running) return;
    const bounds = canvas.getBoundingClientRect();
    basket.x = (event.clientX - bounds.left) * (width / bounds.width);
    basket.x = Math.max(basket.width / 2, Math.min(width - basket.width / 2, basket.x));
  }

  playArea.addEventListener("pointermove", moveBasket);
  playArea.addEventListener("pointerdown", moveBasket);
  startButton.addEventListener("click", startGame);
  restartButton.addEventListener("click", startGame);
  window.addEventListener("resize", resizeCanvas);

  window.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") {
      leftPressed = true;
      event.preventDefault();
    } else if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") {
      rightPressed = true;
      event.preventDefault();
    }
  });
  window.addEventListener("keyup", (event) => {
    if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") leftPressed = false;
    if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") rightPressed = false;
  });
  window.addEventListener("blur", () => {
    leftPressed = false;
    rightPressed = false;
  });
  buenoImage.addEventListener("load", drawScene);

  updateScore();
  resizeCanvas();
})();
