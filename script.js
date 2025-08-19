const cells = document.querySelectorAll(".cell");
const statusText = document.getElementById("status");
const restartBtn = document.getElementById("restart");
const modeBtn = document.getElementById("mode");
const difficultyBtn = document.getElementById("difficulty");

let board = ["", "", "", "", "", "", "", "", ""];
let running = true;
let currentPlayer = "X";
let aiMode = false;
let difficulty = "hard"; // default

const winPatterns = [
  [0,1,2], [3,4,5], [6,7,8],
  [0,3,6], [1,4,7], [2,5,8],
  [0,4,8], [2,4,6]
];

cells.forEach(cell => cell.addEventListener("click", cellClicked));
restartBtn.addEventListener("click", restartGame);
modeBtn.addEventListener("click", switchMode);
difficultyBtn.addEventListener("click", switchDifficulty);

function cellClicked() {
  const index = this.dataset.index;

  if (!running || board[index] !== "") return;
  if (aiMode && currentPlayer === "O") return;

  makeMove(index, currentPlayer);

  if (aiMode && running) {
    currentPlayer = "O";
    statusText.textContent = "Computer is thinking...";
    setTimeout(computerMove, 400);
  } else if (!aiMode && running) {
    currentPlayer = currentPlayer === "X" ? "O" : "X";
    statusText.textContent = `Player ${currentPlayer}'s turn`;
  }
}

function makeMove(index, player) {
  board[index] = player;
  cells[index].textContent = player;
  checkWinner(player);
}

function computerMove() {
  if (!running) return;

  let move;

  if (difficulty === "easy") {
    // Random move
    let available = board.map((v, i) => v === "" ? i : null).filter(v => v !== null);
    move = available[Math.floor(Math.random() * available.length)];
  } 
  else if (difficulty === "moderate") {
    // Try to win or block, else random
    move = findBestMoveModerate();
  } 
  else {
    // Hard mode → minimax
    let bestScore = -Infinity;
    for (let i = 0; i < 9; i++) {
      if (board[i] === "") {
        board[i] = "O";
        let score = minimax(board, 0, false);
        board[i] = "";
        if (score > bestScore) {
          bestScore = score;
          move = i;
        }
      }
    }
  }

  makeMove(move, "O");

  if (running) {
    currentPlayer = "X";
    statusText.textContent = "Your turn (X)";
  }
}

function findBestMoveModerate() {
  // Check if AI can win next move
  for (let [a, b, c] of winPatterns) {
    if (board[a] === "O" && board[b] === "O" && board[c] === "") return c;
    if (board[a] === "O" && board[c] === "O" && board[b] === "") return b;
    if (board[b] === "O" && board[c] === "O" && board[a] === "") return a;
  }
  // Block player win
  for (let [a, b, c] of winPatterns) {
    if (board[a] === "X" && board[b] === "X" && board[c] === "") return c;
    if (board[a] === "X" && board[c] === "X" && board[b] === "") return b;
    if (board[b] === "X" && board[c] === "X" && board[a] === "") return a;
  }
  // Else random
  let available = board.map((v, i) => v === "" ? i : null).filter(v => v !== null);
  return available[Math.floor(Math.random() * available.length)];
}

function minimax(newBoard, depth, isMaximizing) {
  let winner = checkImmediateWinner(newBoard);
  if (winner !== null) {
    if (winner === "O") return 10 - depth;
    if (winner === "X") return depth - 10;
    if (winner === "draw") return 0;
  }

  if (isMaximizing) {
    let bestScore = -Infinity;
    for (let i = 0; i < 9; i++) {
      if (newBoard[i] === "") {
        newBoard[i] = "O";
        let score = minimax(newBoard, depth + 1, false);
        newBoard[i] = "";
        bestScore = Math.max(score, bestScore);
      }
    }
    return bestScore;
  } else {
    let bestScore = Infinity;
    for (let i = 0; i < 9; i++) {
      if (newBoard[i] === "") {
        newBoard[i] = "X";
        let score = minimax(newBoard, depth + 1, true);
        newBoard[i] = "";
        bestScore = Math.min(score, bestScore);
      }
    }
    return bestScore;
  }
}

function checkWinner(player) {
  for (let [a, b, c] of winPatterns) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      const who = aiMode && player === "O" ? "Computer" : (aiMode ? "You (X)" : `Player ${player}`);
      statusText.textContent = `${who} Wins! 🎉`;

      cells[a].classList.add("winner");
      cells[b].classList.add("winner");
      cells[c].classList.add("winner");

      endGame();
      return;
    }
  }

  if (!board.includes("")) {
    statusText.textContent = "It's a Draw! 🤝";
    endGame();
  }
}

function checkImmediateWinner(b) {
  for (let [a, b1, c] of winPatterns) {
    if (b[a] && b[a] === b[b1] && b[a] === b[c]) {
      return b[a];
    }
  }
  if (!b.includes("")) return "draw";
  return null;
}

function endGame() {
  running = false;
}

function restartGame() {
  board = ["", "", "", "", "", "", "", "", ""];
  running = true;
  currentPlayer = "X";
  statusText.textContent = aiMode ? "Your turn (X)" : "Player X's turn";
  cells.forEach(cell => {
    cell.textContent = "";
    cell.classList.remove("winner");
  });
}

function switchMode() {
  aiMode = !aiMode;
  modeBtn.textContent = aiMode ? "Mode: Vs AI" : "Mode: 2 Players";
  difficultyBtn.style.display = aiMode ? "inline-block" : "none";
  restartGame();
}

function switchDifficulty() {
  if (difficulty === "easy") {
    difficulty = "moderate";
  } else if (difficulty === "moderate") {
    difficulty = "hard";
  } else {
    difficulty = "easy";
  }
  difficultyBtn.textContent = `Difficulty: ${difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}`;
  restartGame();
}

