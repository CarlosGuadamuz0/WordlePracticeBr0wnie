const container = document.querySelector(".container");
const buttonNewGame = document.querySelector(".new-game-button");
const keyboard = document.querySelector(".keyboard");
const table = document.querySelector(".attempts-table");
const table_body = document.querySelector(".attempts-table-body");
const message = document.querySelector(".message");

const ATTEMPTS = 6;
let currentAttempt = 0;
let selectedWord;
let wordList = [];
let rowAnswer = [];
let answer = "";

// --- Load word list ---
fetch("wordlist.json")
  .then(res => res.json())
  .then(data => wordList = data.wordList)
  .catch(err => console.error("Error loading word list:", err));

// --- Helpers ---
const getRandomWord = () => wordList[Math.floor(Math.random() * wordList.length)];
const toggleVisibility = (el, show) => el.classList[show ? "remove" : "add"]("hidden");
const toggleButton = (show) => buttonNewGame.style.display = show ? "block" : "none";

// --- UI Functions ---
function showTableAndKeyboard() {
  toggleVisibility(table, true);
  toggleVisibility(keyboard, true);
  toggleVisibility(message, false);
}

function hideTableAndKeyboard() {
  toggleVisibility(table, false);
  toggleVisibility(keyboard, false);
  toggleVisibility(message, true);
  toggleButton(true);
}

function createRow() {
  endGame();
  answer = "";
  rowAnswer = [];

  const tr = document.createElement("tr");
  tr.classList.add("row-bounce");

  for (const letter of selectedWord) {
    const td = document.createElement("td");
    td.textContent = "?";
    td.dataset.letter = letter;
    rowAnswer.push(td);
    tr.appendChild(td);
  }
  table_body.appendChild(tr);
}

function typeLetter(letter) {
  const emptyCell = rowAnswer.find(td => td.textContent === "?");
  if (!emptyCell) return;

  emptyCell.textContent = letter;
  answer += letter;

  // typing animation
  emptyCell.classList.add("cell-pop");
  setTimeout(() => emptyCell.classList.remove("cell-pop"), 200);
}

function deleteLetter() {
  const lastFilled = [...rowAnswer].reverse().find(td => td.textContent !== "?");
  if (lastFilled) {
    lastFilled.textContent = "?";
    answer = answer.slice(0, -1);
  }
}

function submit() {
  rowAnswer.forEach((td, i) => {
    const letter = td.textContent.toUpperCase();
    const target = selectedWord[i].toUpperCase();

    // flip animation
    td.classList.add("cell-flip");
    setTimeout(() => td.classList.remove("cell-flip"), 600);

    // update key color
    const key = [...keyboard.querySelectorAll(".key")]
      .find(k => k.textContent.toUpperCase() === letter);

    if (letter === target) {
      td.classList.add("rigth");
      key?.classList.add("rigth");
      key?.classList.remove("exist");
    } else if (selectedWord.toUpperCase().includes(letter)) {
      td.classList.add("exist");
      if (key && !key.classList.contains("rigth")) key.classList.add("exist");
    } else {
      td.classList.add("wrong");
      key?.classList.add("wrong");
    }
  });

  currentAttempt++;
  createRow();
}

// --- Keyboard creation ---
function createKeyboard() {
  const keys = [
    ["Q","W","E","R","T","Y","U","I","O","P"],
    ["A","S","D","F","G","H","J","K","L"],
    ["Z","X","C","V","B","N","M"]
  ];

  keys.forEach(row => {
    const keyRowDiv = document.createElement("div");
    keyRowDiv.classList.add("key-row");

    row.forEach(letter => {
      const btn = document.createElement("button");
      btn.classList.add("key");
      btn.textContent = letter;
      btn.onclick = () => typeLetter(letter);
      keyRowDiv.appendChild(btn);
    });

    keyboard.appendChild(keyRowDiv);
  });

  // Action row (Delete + Submit)
  const actionRow = document.createElement("div");
  actionRow.classList.add("key-row");

  const makeButton = (id, label, action) => {
    const btn = document.createElement("button");
    btn.classList.add("key");
    btn.id = id;
    btn.textContent = label;
    btn.onclick = action;
    return btn;
  };

  actionRow.appendChild(makeButton("delete-key", "Delete", deleteLetter));
  actionRow.appendChild(makeButton("submit-key", "Submit", submit));

  keyboard.appendChild(actionRow);
}
function containerFade() {
  container.classList.add("fade-out");

  container.addEventListener("transitionend", () => {
    container.classList.remove("fade-out");
    container.classList.add("fade-in");
     toggleButton(false);
    createRow();
    createKeyboard();
    showTableAndKeyboard();
    // Cleanup after fade-in finishes
    container.addEventListener("transitionend", () => {
      container.classList.remove("fade-in");
    }, { once: true });
  }, { once: true });
}


// --- Game flow ---
function winGame() {
  message.className = "message win";
  message.textContent = `🎉 Congratulations! You guessed the word ${selectedWord}`;
}

function loseGame() {
  message.className = "message lose";
  message.textContent = `❌ Too bad! The word was ${selectedWord}`;
}

function endGame() {
  if (answer === selectedWord) {
    hideTableAndKeyboard();
    winGame();
  } else if (currentAttempt === ATTEMPTS) {
    hideTableAndKeyboard();
    loseGame();
  }
}

function load() {
  selectedWord = getRandomWord();
  currentAttempt = 0;
  answer = "";

  table_body.innerHTML = "";
  keyboard.innerHTML = "";
  containerFade();
 
}
// --- Physical keyboard support ---
document.addEventListener("keydown", (e) => {
  const key = e.key.toUpperCase();

  if (/^[A-Z]$/.test(key)) {
    // Letter keys A–Z
    typeLetter(key);
  } else if (key === "BACKSPACE") {
    deleteLetter();
  } else if (key === "ENTER") {
    submit();
  }
});
window.visualViewport.addEventListener('resize', () => {
  const visualViewportHeight = window.visualViewport.height;
  const layoutViewportHeight = window.innerHeight;
  const keyboardHeight = layoutViewportHeight - visualViewportHeight;

  // Ajusta la posición o el tamaño del contenedor principal
  const container = document.querySelector('.container');
  container.style.marginBottom = `${keyboardHeight}px`;
});