const board = document.querySelector(".board");
const startBtn = document.querySelector(".btn-start");
const restartBtn = document.querySelector(".btn-restart");
const modal = document.querySelector(".modal");
const startModal = document.querySelector(".start-game");
const gameOverModal = document.querySelector(".game-over");
const highScoreElement = document.querySelector("#high-score");
const scoreElement = document.querySelector("#score");
const timerElement = document.querySelector("#time");

const blockHeight = 50;
const blockWidth = 50;
let score = 0;
let highScore = localStorage.getItem("highScore") || 0;
let time = `00:00`;

highScoreElement.textContent = highScore;
scoreElement.textContent = score;

const cols = Math.floor(board.clientWidth / blockWidth);
const rows = Math.floor(board.clientHeight / blockHeight);

const blocks = [];
let snake = [
  {
    x: 1,
    y: 3,
  },
];

let direction = "left";
let nextDirection = "left";
let intervalId = null;
let timerIntervalId = null;
let food = {
  x: Math.floor(Math.random() * rows),
  y: Math.floor(Math.random() * cols),
};

for (let r = 0; r < rows; r++) {
  for (let c = 0; c < cols; c++) {
    const block = document.createElement("div");
    block.classList.add("block");
    board.appendChild(block);
    blocks[`${r}-${c}`] = block;
  }
}

function render() {
  direction = nextDirection;
  let head = null;
  if (direction === "left") head = { x: snake[0].x, y: snake[0].y - 1 };
  else if (direction === "right") head = { x: snake[0].x, y: snake[0].y + 1 };
  else if (direction === "up") head = { x: snake[0].x - 1, y: snake[0].y };
  else if (direction === "down") head = { x: snake[0].x + 1, y: snake[0].y };

  if (head.x < 0 || head.x >= rows || head.y < 0 || head.y >= cols) {
    modal.style.display = "flex";
    startModal.style.display = "none";
    gameOverModal.style.display = "block";
    clearInterval(intervalId);
    clearInterval(timerIntervalId);
    return;
  }

  if (head.x === food.x && head.y === food.y) {
    score += 10;
    scoreElement.textContent = score;
    blocks[`${food.x}-${food.y}`].classList.remove("food");
    food = {
      x: Math.floor(Math.random() * rows),
      y: Math.floor(Math.random() * cols),
    };
    snake.unshift(head);
  } else {
    snake.forEach((segment) => {
      const { x, y } = segment;
      blocks[`${x}-${y}`].classList.remove("fill","head");
    });

    snake.unshift(head);
    snake.pop();
  }

  snake.forEach((segment) => {
    const { x, y } = segment;
    if (segment === snake[0]) {
      blocks[`${x}-${y}`].classList.add("head");
    } else {
      blocks[`${x}-${y}`].classList.add("fill");
    }
  });

  blocks[`${food.x}-${food.y}`].classList.add("food");
}

function restartGame() {
  clearInterval(intervalId);
  clearInterval(timerIntervalId);
  time = "00:00";
  timerElement.textContent = time;
  if (score > highScore) {
    highScore = score;
    highScoreElement.textContent = highScore;
    localStorage.setItem("highScore", highScore.toLocaleString());
  }
  score = 0;
  scoreElement.textContent = score;
  blocks[`${food.x}-${food.y}`].classList.remove("food");
  snake.forEach((segment) => {
    const { x, y } = segment;
    blocks[`${x}-${y}`].classList.remove("fill","head");
  });
  direction = "down";
  food = {
    x: Math.floor(Math.random() * rows),
    y: Math.floor(Math.random() * cols),
  };
  snake.length = 0;
  snake.push({ x: 1, y: 3 });
  nextDirection = "down";
  modal.style.display = "none";
  gameOverModal.style.display = "none";
  startModal.style.display = "none";
  render();
  intervalId = setInterval(() => {
    render();
  }, 300);
  timerIntervalId = setInterval(() => {
    let [mins, secs] = time.split(":").map(Number);
    secs++;
    if (secs === 60) {
      mins++;
      secs = 0;
    }
    time = `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    timerElement.textContent = time;
  }, 1000);
}

addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft") {
    if (direction !== "right") nextDirection = "left";
  } else if (e.key === "ArrowRight") {
    if (direction !== "left") nextDirection = "right";
  } else if (e.key === "ArrowUp") {
    if (direction !== "down") nextDirection = "up";
  } else if (e.key === "ArrowDown") {
    if (direction !== "up") nextDirection = "down";
  }
});

startBtn.addEventListener("click", () => {
  modal.style.display = "none";
  time = "00:00";
  timerElement.textContent = time;
  render();
  intervalId = setInterval(() => {
    render();
  }, 300);
  timerIntervalId = setInterval(() => {
    let [mins, secs] = time.split(":").map(Number);
    secs++;
    if (secs === 60) {
      mins++;
      secs = 0;
    }
    time = `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    timerElement.textContent = time;
  }, 1000);
});

restartBtn.addEventListener("click", restartGame);
