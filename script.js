const cells = document.querySelectorAll('.cell');
const statusText = document.getElementById('status');
const restartBtn = document.getElementById('restart');
const modeButtons = document.querySelectorAll('.mode');

const WIN_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
  [0, 4, 8], [2, 4, 6]             // diagonals
];

let board = Array(9).fill('');
let currentPlayer = 'X';
let gameOver = false;
let mode = 'pvp';       // 'pvp' or 'ai'
let computerTimer = null;

function findWinLine(state) {
  return WIN_LINES.find(([a, b, c]) => state[a] && state[a] === state[b] && state[a] === state[c]);
}

function describe(index, mark) {
  return `Row ${Math.floor(index / 3) + 1}, column ${(index % 3) + 1}, ${mark || 'empty'}`;
}

function placeMark(index) {
  if (gameOver || board[index]) return;

  board[index] = currentPlayer;
  const cell = cells[index];
  cell.textContent = currentPlayer;
  cell.classList.add(currentPlayer.toLowerCase());
  cell.setAttribute('aria-label', describe(index, currentPlayer));

  const winLine = findWinLine(board);
  if (winLine) {
    gameOver = true;
    winLine.forEach((i) => cells[i].classList.add('win'));
    statusText.textContent = `Player ${currentPlayer} wins!`;
  } else if (board.every(Boolean)) {
    gameOver = true;
    statusText.textContent = "It's a draw!";
  } else {
    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    statusText.textContent = `Player ${currentPlayer}'s turn`;
  }
}

// Minimax: score every possible game from this position.
// Positive is good for the computer (O), negative is good for you (X).
function minimax(state, player, depth) {
  if (findWinLine(state)) {
    // The previous player made the winning move
    return player === 'X' ? 10 - depth : depth - 10;
  }
  if (state.every(Boolean)) return 0;

  const scores = [];
  state.forEach((mark, i) => {
    if (mark) return;
    state[i] = player;
    scores.push(minimax(state, player === 'O' ? 'X' : 'O', depth + 1));
    state[i] = '';
  });
  return player === 'O' ? Math.max(...scores) : Math.min(...scores);
}

function bestMove() {
  const trial = [...board];
  let bestScore = -Infinity;
  let moves = [];
  trial.forEach((mark, i) => {
    if (mark) return;
    trial[i] = 'O';
    const score = minimax(trial, 'X', 1);
    trial[i] = '';
    if (score > bestScore) {
      bestScore = score;
      moves = [i];
    } else if (score === bestScore) {
      moves.push(i);
    }
  });
  // Pick randomly among equally good moves, so games vary
  return moves[Math.floor(Math.random() * moves.length)];
}

function isComputerTurn() {
  return mode === 'ai' && currentPlayer === 'O' && !gameOver;
}

function handleClick(index) {
  if (isComputerTurn()) return; // wait for the computer
  placeMark(index);
  if (isComputerTurn()) {
    statusText.textContent = 'Computer is thinking...';
    computerTimer = setTimeout(() => placeMark(bestMove()), 400);
  }
}

function setMode(newMode) {
  mode = newMode;
  modeButtons.forEach((button) => {
    const selected = button.dataset.mode === mode;
    button.classList.toggle('selected', selected);
    button.setAttribute('aria-pressed', String(selected));
  });
  restart();
}

function restart() {
  clearTimeout(computerTimer);
  board = Array(9).fill('');
  currentPlayer = 'X';
  gameOver = false;
  statusText.textContent = "Player X's turn";
  cells.forEach((cell, i) => {
    cell.textContent = '';
    cell.className = 'cell';
    cell.setAttribute('aria-label', describe(i, ''));
  });
}

cells.forEach((cell, i) => cell.addEventListener('click', () => handleClick(i)));
modeButtons.forEach((button) => button.addEventListener('click', () => setMode(button.dataset.mode)));
restartBtn.addEventListener('click', restart);
