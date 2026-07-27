"use strict";

// ###########################################
// gameBoard
const gameBoard = (() => {
  let winner = "";
  let grid = [
    ["", "", ""],
    ["", "", ""],
    ["", "", ""],
  ];

  const getWinner = () => {
    winner = "";
    // rowwise:
    for (let i = 0; i < 3; i++) {
      if (
        grid[i][0] !== "" &&
        grid[i][0] === grid[i][1] &&
        grid[i][0] === grid[i][2]
      ) {
        winner = grid[i][0];
        break;
      }
    }
    // columnwise:
    for (let j = 0; j < 3; j++) {
      if (
        grid[0][j] !== "" &&
        grid[0][j] === grid[1][j] &&
        grid[0][j] === grid[2][j]
      ) {
        winner = grid[0][j];
        break;
      }
    }
    // Diagonals:
    if (
      grid[0][0] !== "" &&
      grid[0][0] === grid[1][1] &&
      grid[0][0] === grid[2][2]
    ) {
      winner = grid[0][0];
    } else if (
      grid[0][2] !== "" &&
      grid[0][2] === grid[1][1] &&
      grid[0][2] === grid[2][0]
    ) {
      winner = grid[0][2];
    } else if (
      !grid[0].includes("") &&
      !grid[1].includes("") &&
      !grid[2].includes("")
    ) {
      winner = "tie";
    }
    // diagonals:
    return winner;
  };

  const markCell = (a, b, c) => {
    grid[a][b] = c;
    let result = getWinner();
    return result;
  };

  const showBoard = () => {
    let display = "";
    for (let i = 0; i < 3; i++) {
      let row = "   ";
      for (let j = 0; j < 3; j++) {
        let temp = grid[i][j];
        if (temp == "") {
          temp = "_";
        }
        row += temp + " ";
      }
      display += row + "\n";
    }
    console.log(display);
  };

  const clear = () => {
    grid = [
      ["", "", ""],
      ["", "", ""],
      ["", "", ""],
    ];
  };

  return { getWinner, markCell, showBoard, clear };
})();

// ###########################################
// createPlayer
function createPlayer(name, character) {
  const getName = () => name;
  const getCharacter = () => character;
  let wins = 0;
  let losses = 0;
  let ties = 0;
  const addWin = () => wins++;
  const addLoss = () => losses++;
  const addTie = () => ties++;
  const getScores = () => wins + "-" + losses + "-" + ties;
  return { getName, getCharacter, addWin, addLoss, addTie, getScores };
}

// ###########################################
// gameController
const gameController = (() => {
  let playerX;
  let playerO;
  let currentPlayer;
  let gameOn = false;

  const visibleGameBoard = document.getElementById("visibleGameBoard");
  const winnerField = document.getElementById("showWinner");
  const playerXField = document.getElementById("playerX");
  const playerOField = document.getElementById("playerO");
  const newGameBtn = document.getElementById("newGame");
  /////////////////////////////////////
  // Private methods:
  let currentPlayerField = document.getElementById("currentPlayer");
  const switchPlayer = () => {
    if (this.currentPlayer === this.playerX) {
      this.currentPlayer === this.playerO;
    } else {
      this.currentPlayer === this.playerX;
    }
    currentPlayerField.textContent = "It is " + this.currentPlayer.getName() + "'s turn.";
  };

  const getPlayerFromCharacter = (character) => {};

  visibleGameBoard.addEventListener("click", (e) => {
    if ( ! this.gameOn ) {
        return;
    }
    let target = e.target;
    if (target.classList.contains("cell")) {
      let char = this.currentPlayer.getCharacter();
      let row = parseInt(target.dataset.row);
      let col = parseInt(target.dataset.col);
      let result = gameBoard.markCell(row, col, char);
      target.textContent = char;
      if (result != "") {
        updateWinner(result);
      }
      switchPlayer();
    }
  });

  newGameBtn.addEventListener('click', (e) => {
    newGame();
  });

  const updateWinner = (character) => {
    let winner = getPlayerFromCharacter(character);
    winnerField.textContent = winner.name;
    currentPlayerField.textContent = "";
    endGame();
  };

  /////////////////////////////////////
  // Public methods:
  const newGame = () => {
    gameBoard.clear();
    addPlayerX(playerXField.textContent);
    addPlayerO(playerOField.textContent);
    this.currentPlayer = this.playerX;    
    this.gameOn = true;
  };

  const addPlayerX = (name) => {
    this.playerX = createPlayer(name, "X");
    playerXField.textContent = name;
  };

  const addPlayerO = (name) => {
    this.playerO = createPlayer(name, "O");
    playerOField.textContent = name;
  };

  const endGame = () => {
    let winner = gameBoard.getWinner();

    switch (winner) {
      case "X": {
        this.playerX.addWin();
        this.playerO.addLoss();
        break;
      }
      case "O": {
        this.playerX.addLoss();
        this.playerO.addWin();
        break;
      }
      case "tie": {
        this.playerX.addTie();
        this.playerO.addTie();
        break;
      }
    }
    this.gameOn = false;
  };

  return { newGame, addPlayerX, addPlayerO, endGame };
})();
