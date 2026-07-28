"use strict";

// ###########################################
// gameBoard
const GameBoard = (() => {
  /////////////////////////////////////
  // Private:
  let winner = "";
  const grid = Array.from({ length: 3 }, () => Array(3));

  // Connect this js object to the HTML grid:
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      grid[i][j] = document.getElementById("cell" + i + j);
    }
  }

  /////////////////////////////////////
  // Public
  const makeMove = (cell, character) => {
    let row = cell.dataset.row;
    let col = cell.dataset.col;
    let result = false;
    if ((grid[row][col].textContent === "")) {
      grid[row][col].textContent = character;
      result = true;
    }
    return result;
  };

  const getWinner = () => {
    winner = "";
    // rowwise:
    for (let i = 0; i < 3; i++) {
      if (
        grid[i][0].textContent !== "" &&
        grid[i][0].textContent === grid[i][1].textContent &&
        grid[i][0].textContent === grid[i][2].textContent
      ) {
        winner = grid[i][0].textContent;
        break;
      }
    }
    // columnwise:
    for (let j = 0; j < 3; j++) {
      if (
        grid[0][j].textContent !== "" &&
        grid[0][j].textContent === grid[1][j].textContent &&
        grid[0][j].textContent === grid[2][j].textContent
      ) {
        winner = grid[0][j].textContent;
        break;
      }
    }
    // Diagonals:
    if (
      grid[0][0].textContent !== "" &&
      grid[0][0].textContent === grid[1][1].textContent &&
      grid[0][0].textContent === grid[2][2].textContent
    ) {
      winner = grid[0][0].textContent;
    } else if (
      grid[0][2].textContent !== "" &&
      grid[0][2].textContent === grid[1][1].textContent &&
      grid[0][2].textContent === grid[2][0].textContent
    ) {
      winner = grid[0][2].textContent;
    } else if (
      grid[0][0].textContent !== "" &&
      grid[0][1].textContent !== "" &&
      grid[0][2].textContent !== "" &&
      grid[1][0].textContent !== "" &&
      grid[1][1].textContent !== "" &&
      grid[1][2].textContent !== "" &&
      grid[2][0].textContent !== "" &&
      grid[2][1].textContent !== "" &&
      grid[2][2].textContent !== ""
    ) {
      winner = "tie";
    }
    // diagonals:
    return winner;
  };

  const reset = () => {
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        grid[i][j].textContent = "";
      }
    }
    winner = "";
  };

  return { makeMove, getWinner, reset };
})();

// ###########################################
// createPlayer
function createPlayer(name, character) {
  const getName = () => name;
  const setName = (newName) => {
    name = newName;
  };
  const getCharacter = () => character;
  let wins = 0;
  let losses = 0;
  let ties = 0;
  const addWin = () => wins++;
  const addLoss = () => losses++;
  const addTie = () => ties++;
  const getScores = () => wins + "-" + losses + "-" + ties;
  return { getName, setName, getCharacter, addWin, addLoss, addTie, getScores };
}

// ###########################################
// Game State object
const GameState = {
  state: "New",

  states: {
    New: {
      on: { START: "InProgress", RESET: "New" },
      boardActive: true,
      showNextPlayer: true,
      showWinner: false,
    },
    InProgress: {
      on: { WIN: "Done", TIE: "Done", RESET: "New" },
      boardActive: true,
      showNextPlayer: true,
      showWinner: false,
    },
    Done: {
      on: { RESET: "New" },
      boardActive: false,
      showNextPlayer: false,
      showWinner: true,
    },
  },

  send(event) {
    const next = this.states[this.state].on[event];
    if (next) this.state = next;
  },
};

// ###########################################
// Game Controller
const GameController = (() => {
  let playerX;
  let playerO;
  let currentPlayer;
  let winnerName = "";

  const visibleGameBoard = document.getElementById("gameBoard");
  const winnerDiv = document.getElementById("showWinner");
  const playerXField = document.getElementById("playerX");
  const playerOField = document.getElementById("playerO");
  const newGameBtn = document.getElementById("newGame");
  const nextPlayerDiv = document.getElementById("currentPlayer");

  /////////////////////////////////////
  // Private methods:
  const getPlayerFromCharacter = (character) => {
    let name = "";
    if (character === "X") {
      name = this.playerX.getName();
    } else if (character === "O") {
      name = this.playerO.getName();
    }
    return name;
  };

  // User clicks a square in the game board:
  visibleGameBoard.addEventListener("click", (e) => {
    if (!GameState.states[GameState.state].boardActive) return;
    if (GameState.state === "New") {
      GameState.send("START");
    }

    let result = GameBoard.makeMove(
      e.target,
      this.currentPlayer.getCharacter(),
    );
    // Do the following only if the click was not blocked 
    // (i.e., a mark was already there)
    if (result) {
      result = GameBoard.getWinner();
      if (result === "tie") {
        winnerName = "Tie";
        GameState.send("TIE");
      } else if (result !== "") {
        winnerName = getPlayerFromCharacter(result);
        GameState.send("WIN");
      } else {
        switchPlayer();
      }
      render();
    }
  });

  const render = () => {
    const s = GameState.states[GameState.state];

    // Board clickability
    visibleGameBoard.style.pointerEvents = s.boardActive ? "auto" : "none";

    // Next player text
    nextPlayerDiv.textContent = s.showNextPlayer
      ? "Next player: " + this.currentPlayer.getName()
      : "";

    // Winner text
    winnerDiv.textContent = s.showWinner ? winnerName : "";
  };

  // User clicks the New Game button:
  newGameBtn.addEventListener("click", () => {
    GameState.send("RESET");
    GameBoard.reset();
    this.currentPlayer = this.playerX;
    this.winnerName = "";
    render();
  });

  const switchPlayer = () => {
    if (this.currentPlayer === this.playerX) {
      this.currentPlayer = this.playerO;
    } else {
      this.currentPlayer = this.playerX;
    }
  };

  // User edits the player X name field:
  playerXField.addEventListener("change", (event) => {
    let name = playerXField.value;
    console.log(name);
    this.playerX.setName(name);
  });

  // User edits the player X name field:
  playerOField.addEventListener("change", (event) => {
    let name = playerOField.value;
    console.log(name);
    this.playerO.setName(name);
  });

  this.playerX = createPlayer(name, "X");
  this.playerO = createPlayer(name, "O");
  this.currentPlayer = this.playerX;
})();
