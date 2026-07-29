function Node(value) {
  this.value = Array.from(value);
  this.children = [];
  this.level = 0;
  this.parent = null;
  this.solution = false;
}

let decisionThree = null;
let pcSolutions = [];
let board = [
  ["", "", ""],
  ["", "", ""],
  ["", "", ""],
];
let turn = 0;
let gameOver = false; // Bandera para bloquear el tablero al terminar la partida

startGame();

function startGame() {
  gameOver = false;
  pcSolutions = [];
  board = [
    ["", "", ""],
    ["", "", ""],
    ["", "", ""],
  ];
  renderBoard();
  turn = Math.random() <= 0.5 ? 0 : 1;
  renderPlayer();
  if (turn === 0) {
    playerPlays();
  } else {
    PCPlaysV2();
  }
}

function renderPlayer() {
  document.querySelector("#player").textContent =
    turn === 0 ? "Player turn" : "PC turn";
}

// 1. CORREGIDO: Se separó la función para pintar el tablero del nombre "processNode"
function renderBoard() {
  const html = board.map((row, i) => {
    const cells = row.map((cell, j) => {
      return `<button class="cell" data-row="${i}" data-col="${j}">${cell}</button>`;
    });
    return `<div class="row">${cells.join("")}</div>`;
  });
  document.querySelector("#board").innerHTML = html.join("");
}

function isCellEmpty(currentBoard, row, column) {
  return currentBoard[row][column] === "";
}

function placeMark(currentBoard, row, column, mark) {
  if (currentBoard[row][column] === "") {
    currentBoard[row][column] = mark;
    return true;
  }
  return false;
}

function PCPlaysV2() {
  if (gameOver) return; // 2. EVITAR jugar tras fin de partida
  
  console.log("PC Plays...V2");
  pcSolutions = [];
  const copy = JSON.parse(JSON.stringify(board));
  const root = new Node(copy);
  
  processNode(root, true, 0);

  if (pcSolutions.length > 0) {
    // Buscar la solución que gane más rápido (menor nivel de profundidad)
    let min = Infinity;
    for (let i = 0; i < pcSolutions.length; i++) {
      if (pcSolutions[i].level < min) {
        min = pcSolutions[i].level;
      }
    }
    pcSolutions = pcSolutions.filter((sol) => sol.level === min);
    const moveIndex = Math.floor(Math.random() * pcSolutions.length);

    const move = getRoot(pcSolutions[moveIndex]);
    board = JSON.parse(JSON.stringify(move.value));
  } else {
    // Si la PC no encuentra victoria segura en el árbol, juega una celda libre aleatoria
    makeRandomMove();
  }

  turn = 0;
  renderBoard();
  renderPlayer();
  
  const won = checkIfWinner();
  if (won === "none") {
    playerPlays();
  } else {
    endGame(won);
  }
}

function makeRandomMove() {
  let emptyCells = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      if (board[r][c] === "") emptyCells.push({ r, c });
    }
  }
  if (emptyCells.length > 0) {
    const randomCell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
    board[randomCell.r][randomCell.c] = "X";
  }
}

// 3. CORREGIDO: Se agregaron condicionales de parada (checkIfPCWinner / nivel) 
// para evitar bucles infinitos "Call Stack Exceeded".
function processNode(root, nturn, level) {
  // Limitar recursión: Si alguien ya ganó o el tablero se llenó (nivel >= 9), detenerse.
  if (checkIfPCWinner(root.value) || level >= 9) {
    return;
  }

  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      if (isCellEmpty(root.value, i, j)) {
        const child = createChild(root, i, j, nturn, level);
        root.children.push(child);
        
        if (checkIfPCWinner(child.value)) {
          pcSolutions.push(child);
        } else {
          processNode(child, !nturn, level + 1);
        }
      }
    }
  }
}

function createChild(node, i, j, nturn, level) {
  const copy = JSON.parse(JSON.stringify(node.value));
  placeMark(copy, i, j, nturn ? "X" : "O");
  
  const newNode = new Node(copy);
  newNode.level = level + 1;
  newNode.parent = node;
  return newNode;
}

function playerPlays() {
  if (gameOver) return; // 4. EVITAR jugar tras fin de partida
  
  document.querySelectorAll(".cell").forEach((buttonCell) => {
    const row = parseInt(buttonCell.getAttribute("data-row"));
    const column = parseInt(buttonCell.getAttribute("data-col"));

    if (isCellEmpty(board, row, column)) {
      buttonCell.onclick = () => {
        if (gameOver) return; // Validación extra al momento de hacer clic
        
        placeMark(board, row, column, "O");
        buttonCell.textContent = board[row][column];
        turn = 1;
        
        const won = checkIfWinner();
        if (won === "none") {
          // Remover temporalmente eventos para evitar doble click antes que juegue la PC
          document.querySelectorAll(".cell").forEach((btn) => (btn.onclick = null));
          setTimeout(() => PCPlaysV2(), 300); // Pequeña pausa natural
        } else {
          endGame(won);
        }
      };
    }
  });
}

// 5. NUEVO: Controlar el cierre de partida y bloqueo del tablero
function endGame(status) {
  gameOver = true;
  document.querySelectorAll(".cell").forEach((btn) => (btn.onclick = null));
  
  const playerLabel = document.querySelector("#player");
  if (status === "pcwon") playerLabel.textContent = "¡Ha ganado la PC!";
  else if (status === "playerwon") playerLabel.textContent = "¡Has ganado!";
  else playerLabel.textContent = "¡Empate!";
}

function checkIfWinner() {
  if (checkIfPCWinner(board)) return "pcwon";
  if (checkIfPlayerWinner(board)) return "playerwon";
  
  // Verificación de Empate (si no hay celdas vacías y nadie ganó)
  const isFull = board.every((row) => row.every((cell) => cell !== ""));
  if (isFull) return "tie";

  return "none";
}

function checkIfPCWinner(arr) {
  const winPatterns = [
    [arr[0][0], arr[0][1], arr[0][2]],
    [arr[1][0], arr[1][1], arr[1][2]],
    [arr[2][0], arr[2][1], arr[2][2]],
    [arr[0][0], arr[1][0], arr[2][0]],
    [arr[0][1], arr[1][1], arr[2][1]],
    [arr[0][2], arr[1][2], arr[2][2]],
    [arr[0][0], arr[1][1], arr[2][2]],
    [arr[2][0], arr[1][1], arr[0][2]],
  ];
  return winPatterns.some((line) => line.every((cell) => cell === "X"));
}

function checkIfPlayerWinner(arr) {
  const winPatterns = [
    [arr[0][0], arr[0][1], arr[0][2]],
    [arr[1][0], arr[1][1], arr[1][2]],
    [arr[2][0], arr[2][1], arr[2][2]],
    [arr[0][0], arr[1][0], arr[2][0]],
    [arr[0][1], arr[1][1], arr[2][1]],
    [arr[0][2], arr[1][2], arr[2][2]],
    [arr[0][0], arr[1][1], arr[2][2]],
    [arr[2][0], arr[1][1], arr[0][2]],
  ];
  return winPatterns.some((line) => line.every((cell) => cell === "O"));
}

function getRoot(node) {
  let n = node;
  while (n.parent && n.parent.parent != null) {
    n = n.parent;
  }
  return n;
}
