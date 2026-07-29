// =======================
// CLASE NODO DEL ÁRBOL
// =======================

// Cada nodo representa un estado del tablero dentro del árbol de decisiones.
function Node(value) {
  // Estado del tablero en ese nodo
  this.value = Array.from(value);

  // Hijos del nodo (posibles movimientos siguientes)
  this.children = [];

  // Nivel dentro del árbol
  this.level = 0;

  // Referencia al nodo padre
  this.parent = null;

  // Indica si el nodo representa una solución
  this.solution = false;
}

// Nodo elegido por la computadora
let decisionThree = null;

// Almacena todas las posibles soluciones encontradas por la IA
let pcSolutions = [];

// =======================
// TABLERO DEL JUEGO
// =======================

// Tablero inicial de 3x3
let board = [
  ["", "", ""],
  ["", "", ""],
  ["", "", ""],
];

// 0 = turno del jugador
// 1 = turno de la computadora
let turn = 0;

// =======================
// DIBUJAR EL TABLERO
// =======================

// Convierte la matriz del tablero en botones HTML
function processNode(root, nturn, level) {

  // Recorre todas las casillas del tablero del nodo
  for (let i = 0; i < root.value.length; i++) {

    for (let j = 0; j < root.value[i].length; j++) {

      // Crea un botón con el contenido de la celda
      return `<button class="cell">${cell}</button>`;
    };

    // Devuelve la fila completa
    return `<div class="row">${cells.join("")}</div>`;
  } ;

  // Inserta el tablero en el HTML
  document.querySelector("#board").innerHTML = html.join("");
}

// Inicia el juego
startGame();

// =======================
// INICIAR JUEGO
// =======================

function startGame() {

  // Dibuja el tablero vacío
  renderBoard();

  // Elige aleatoriamente quién inicia
  turn = Math.random() <= 0.5 ? 0 : 1;

  // Muestra el turno actual
  renderPlayer();

  // Ejecuta el turno correspondiente
  if (turn === 0) {
    playerPlays();
  } else {
    PCPlaysV2();
  }
}

// =======================
// MOSTRAR TURNO
// =======================

// Actualiza el texto indicando quién juega
function renderPlayer() {

  document.querySelector("#player").textContent =
    turn === 0 ? "Player turn" : "PC turn";
}
// Verifica si una casilla está vacía
function isCellEmpty(board, row, column) {
  return board[row][column] === "";
}
// Coloca una ficha en una casilla si está vacía
function placeMark(board, row, column, mark) {

  if (board[row][column] === "") {
    board[row][column] = mark;
    return true;
  }

  return false;
}
// Primera versión (sin implementar)
function PCPlays() {
  console.log("PC Plays... ");
}

// =======================
// IA DE LA COMPUTADORA
// =======================

function PCPlaysV2() {

  debugger;

  console.log("PC Plays...V2 ");

  // Copia el tablero actual
  const copy = JSON.parse(JSON.stringify(board));

  // Crea el nodo raíz
  const root = new Node(copy);

  // Construye el árbol de decisiones
  processNode(root, true, 0);

  console.log("final", root);

  // Si encontró soluciones
  if (pcSolutions.length > 0) {

    let min = 100;

    // Busca la victoria más rápida
    for (let i = 0; i < pcSolutions.length; i++) {

      if (pcSolutions[i].level < min) {
        min = pcSolutions[i].level;
      }
    }

    // Conserva únicamente las soluciones con menor profundidad
    pcSolutions = pcSolutions.filter(sol => sol.level === min);

    // Escoge una solución aleatoria
    const moveIndex =
      parseInt(Math.random() * (pcSolutions.length - 0) + 0);

    console.log({ pcSolutions, moveIndex });

    // Obtiene el primer movimiento desde la raíz
    const move = getRoot(pcSolutions[moveIndex]);

    console.log({ move });

    decisionThree = move;

    // Actualiza el tablero
    board = JSON.parse(JSON.stringify(move.value));

    console.log({ board });

    // Cambia el turno
    turn = 0;

    renderBoard();
    renderPlayer();

    // Comprueba si ganó
    const won = checkIfWinner();

    if (won === "none") {

      // Limpia soluciones para el siguiente turno
      pcSolutions = [];

      // Turno del jugador
      playerPlays();
    }

  } else {

    // Si no hay movimientos posibles
    console.log("Empate...");
  }
}

// =======================
// CONSTRUCCIÓN DEL ÁRBOL
// =======================

// Genera recursivamente todos los movimientos posibles
function processNode(root, nturn, level) {

  // Recorre todas las casillas
  for (let i = 0; i < board.length; i++) {

    for (let j = 0; j < board[i].length; j++) {

      // Si está vacía crea un hijo
     if (isCellEmpty(root.value, i, j)) {

        root.children.push(
          createChild(root, i, j, nturn, level)
        );
      }
    }
  }

  // Revisa si alguno de los hijos ya ganó
  for (let i = 0; i < root.children.length; i++) {

    if (checkIfPCWinner(root.children[i].value)) {

      pcSolutions.push(root.children[i]);
    }
  }

  // Continúa expandiendo el árbol
  for (let i = 0; i < root.children.length; i++) {

    const item = root.children[i];

    processNode(item, !nturn, level + 1);
  }
}

// =======================
// CREAR HIJO
// =======================

// Crea un nuevo estado del tablero
function createChild(node, i, j, nturn, level) {

  // Copia el tablero actual
  const copy = JSON.parse(JSON.stringify(node.value));

  // Coloca la ficha correspondiente
if (!nturn) {

  // Jugador
  placeMark(copy, i, j, "O");

} else {

  // Computadora
  placeMark(copy, i, j, "X");
}

  // Crea el nuevo nodo
  const newNode = new Node(copy);

  newNode.turn = nturn;
  newNode.level = level + 1;
  newNode.parent = node;

  return newNode;
}

// =======================
// TURNO DEL JUGADOR
// =======================

function playerPlays() {

  console.log("player plays");

  // Obtiene todos los botones
  document.querySelectorAll(".cell").forEach((buttonCell, i) => {

    const row = i % 3;
    const column = parseInt(i / 3);

    // Solo permite jugar en casillas vacías
    if (isCellEmpty(board, column, row)) {

      buttonCell.addEventListener("click", (e) => {

        // Coloca la ficha del jugador
        placeMark(board, column, row, "O");

        buttonCell.textContent = board[column][row];

        // Cambia turno
        turn = 1;

        // Comprueba ganador
        const won = checkIfWinner();

        debugger;

        // Si nadie ganó juega la computadora
        if (won === "none") {

          PCPlaysV2();
        }
      });
    }
  });
}

// =======================
// VERIFICAR GANADOR
// =======================

// Comprueba si alguien ganó en el tablero principal
function checkIfWinner() {

  // Todas las combinaciones ganadoras para X
  const PCWon = [
    board[0][0] === "X" && board[1][1] === "X" && board[2][2] === "X",
    board[2][0] === "X" && board[1][1] === "X" && board[0][2] === "X",
    board[0][0] === "X" && board[1][0] === "X" && board[2][0] === "X",
    board[0][1] === "X" && board[1][1] === "X" && board[2][1] === "X",
    board[0][2] === "X" && board[1][2] === "X" && board[2][2] === "X",
    board[0][0] === "X" && board[0][1] === "X" && board[0][2] === "X",
    board[1][0] === "X" && board[1][1] === "X" && board[1][2] === "X",
    board[2][0] === "X" && board[2][1] === "X" && board[2][2] === "X",
  ];

  // Todas las combinaciones ganadoras para O
  const playerWon = [
    board[0][0] === "O" && board[1][1] === "O" && board[2][2] === "O",
    board[2][0] === "O" && board[1][1] === "O" && board[0][2] === "O",
    board[0][0] === "O" && board[1][0] === "O" && board[2][0] === "O",
    board[0][1] === "O" && board[1][1] === "O" && board[2][1] === "O",
    board[0][2] === "O" && board[1][2] === "O" && board[2][2] === "O",
    board[0][0] === "O" && board[0][1] === "O" && board[0][2] === "O",
    board[1][0] === "O" && board[1][1] === "O" && board[1][2] === "O",
    board[2][0] === "O" && board[2][1] === "O" && board[2][2] === "O",
  ];

  if (PCWon.includes(true)) {

    console.log("PC WON");
    return "pcwon";
  }

  if (playerWon.includes(true)) {

    console.log("Player WON");
    return "playerwon";
  }

  return "none";
}

// =======================
// VERIFICAR SI LA IA GANA
// =======================

// Igual que la anterior, pero sobre un tablero recibido como parámetro
function checkIfPCWinner(arr) {

  const PCWon = [
    arr[0][0] === "X" && arr[1][1] === "X" && arr[2][2] === "X",
    arr[2][0] === "X" && arr[1][1] === "X" && arr[0][2] === "X",
    arr[0][0] === "X" && arr[1][0] === "X" && arr[2][0] === "X",
    arr[0][1] === "X" && arr[1][1] === "X" && arr[2][1] === "X",
    arr[0][2] === "X" && arr[1][2] === "X" && arr[2][2] === "X",
    arr[0][0] === "X" && arr[0][1] === "X" && arr[0][2] === "X",
    arr[1][0] === "X" && arr[1][1] === "X" && arr[1][2] === "X",
    arr[2][0] === "X" && arr[2][1] === "X" && arr[2][2] === "X",
  ];

  return PCWon.includes(true);
}

// =======================
// POSIBLE VICTORIA DEL JUGADOR
// =======================

// Detecta algunas combinaciones donde el jugador está cerca de ganar.
// Actualmente esta función no se utiliza en el programa.
function checkIfPlayerCanWin(arr) {

  const PCWon = [
    arr[0][0] === "O" && arr[1][1] === "O",
    arr[2][0] === "O" && arr[1][1] === "O",
    arr[0][0] === "O" && arr[1][0] === "O",
    arr[0][1] === "O" && arr[1][1] === "O",
    arr[0][2] === "O" && arr[1][2] === "O",
    arr[0][0] === "O" && arr[0][1] === "O",
    arr[1][0] === "O" && arr[1][1] === "O",
    arr[2][0] === "O" && arr[2][1] === "O",
  ];

  return PCWon.includes(true);
}

// =======================
// OBTENER EL PRIMER MOVIMIENTO
// =======================

// Desde un nodo ganador sube por el árbol hasta encontrar
// el movimiento que sale directamente de la raíz.
function getRoot(node) {

  let n = node;

  while (n.parent.parent != null) {

    n = n.parent;
  }

  return n;
}
