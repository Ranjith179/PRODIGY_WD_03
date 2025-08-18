// script.js
const cells = document.querySelectorAll(".cell");
const statusText = document.getElementById("status");
const restartBtn = document.getElementById("restart");
const modeBtn = document.getElementById("mode");

let board = ["", "", "", "", "", "", "", "", ""];
let running = true;
let currentPlayer = "X";
let aiMode = false; // false = 2 players, true = vs AI

const winPatterns = [
  [0,1,2], [3,4,5], [6,7,8], // rows
  [0,3,6], [1,4,7], [2,5,8], // cols
  [0,4,8], [2,4,6]           // diagonals
];

cells.forEach(cell => cell.addEventListener("click", cellClicked));
restartBtn.addEventListener("click", restartGame);
modeBtn.addEventListener("click", switchMode);

function cellClicked() {
  const index = this.dataset.index;

  // Block clicks if game over or cell taken
  if (!running || board[index] !== "") return;

  // In AI mode, block clicks when it's the computer's turn
  if (aiMode && currentPlayer === "O") return;

  // Make the human/manual move
  makeMove(index, currentPlayer);

  // Handle turn switching
  if (running) {
    if (aiMode) {
      // Switch to AI and trigger its move
      currentPlayer = "O";
      statusText.textContent = "Computer's turn...";
      setTimeout(computerMove, 500);
    } else {
      // Manual 2-player toggle
      currentPlayer = currentPlayer === "X" ? "O" : "X";
      statusText.textContent = `Player ${currentPlayer}'s turn`;
    }
  }
}

function makeMove(index, player) {
  board[index] = player;
  cells[index].textContent = player;
  cells[index].classList.add("taken");
  checkWinner(player);
}

function computerMove() {
  if (!running) return;

  const emptyCells = board
    .map((v, i) => (v === "" ? i : null))
    .filter(i => i !== null);

  if (emptyCells.length === 0) return; // draw safeguard

  // Simple AI: random empty spot
  const choice = emptyCells[Math.floor(Math.random() * emptyCells.length)];
  makeMove(choice, "O");

  if (running) {
    currentPlayer = "X";
    statusText.textContent = "Your turn (X)";
  }
}

function checkWinner(player) {
  const won = winPatterns.some(([a, b, c]) =>
    board[a] && board[a] === board[b] && board[a] === board[c]
  );

  if (won) {
    const who = aiMode && player === "O" ? "Computer" : (aiMode ? "You (X)" : `Player ${player}`);
    statusText.textContent = `${who} Wins! 🎉`;
    running = false;
    return;
  }

  if (!board.includes("")) {
    statusText.textContent = "It's a Draw! 🤝";
    running = false;
  }
}

function restartGame() {
  board = ["", "", "", "", "", "", "", "", ""];
  running = true;
  currentPlayer = "X";
  statusText.textContent = aiMode ? "Your turn (X)" : "Player X's turn";
  cells.forEach(cell => {
    cell.textContent = "";
    cell.classList.remove("taken");
  });
}

function switchMode() {
  aiMode = !aiMode;
  modeBtn.textContent = aiMode ? "Mode: Vs AI" : "Mode: 2 Players";
  restartGame(); // always start fresh when switching modes
}



