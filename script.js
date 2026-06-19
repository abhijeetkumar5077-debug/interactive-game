/* ===========================================================
   Rock · Paper · Scissors — Duel Arena
   Game logic: state, rules, DOM updates and event handling.
   =========================================================== */

// All possible choices, and the emoji used to show each one
const CHOICES = ["rock", "paper", "scissors"];
const EMOJI = { rock: "🪨", paper: "📄", scissors: "✂️" };

// ---- Game state (variables that change as the game is played) ----
let playerScore = 0;
let computerScore = 0;
let tieScore = 0;
let round = 0;
let roundInProgress = false; // blocks clicks while the reveal animation runs

// ---- DOM references, grabbed once and reused ----
const playerIcon = document.getElementById("playerIcon");
const computerIcon = document.getElementById("computerIcon");
const playerScoreEl = document.getElementById("playerScore");
const computerScoreEl = document.getElementById("computerScore");
const tieScoreEl = document.getElementById("tieScore");
const resultMessageEl = document.getElementById("resultMessage");
const roundCounterEl = document.getElementById("roundCounter");
const choiceButtons = document.querySelectorAll(".choice-btn");
const resetBtn = document.getElementById("resetBtn");

// Picks a random choice for the computer player
function getComputerChoice() {
  const randomIndex = Math.floor(Math.random() * CHOICES.length);
  return CHOICES[randomIndex];
}

// Applies the classic Rock-Paper-Scissors rules to decide a winner
function determineWinner(player, computer) {
  if (player === computer) {
    return "tie";
  } else if (
    (player === "rock" && computer === "scissors") ||
    (player === "paper" && computer === "rock") ||
    (player === "scissors" && computer === "paper")
  ) {
    return "win";
  } else {
    return "lose";
  }
}

// Rapidly cycles the CPU icon like a slot machine, then lands on its
// real choice and runs the callback once the reveal is finished
function shuffleAndReveal(finalChoice, callback) {
  let ticks = 0;
  const maxTicks = 8;

  computerIcon.classList.add("shuffling");

  const shuffleInterval = setInterval(() => {
    const randomChoice = CHOICES[Math.floor(Math.random() * CHOICES.length)];
    computerIcon.textContent = EMOJI[randomChoice];
    ticks++;

    if (ticks >= maxTicks) {
      clearInterval(shuffleInterval);
      computerIcon.classList.remove("shuffling");
      computerIcon.textContent = EMOJI[finalChoice];
      callback();
    }
  }, 70);
}

// Writes the current scores into the page and gives them a little "pop"
function updateScoreDisplay() {
  playerScoreEl.textContent = playerScore;
  computerScoreEl.textContent = computerScore;
  tieScoreEl.textContent = tieScore;

  const scoreElements = [playerScoreEl, computerScoreEl, tieScoreEl];
  for (let i = 0; i < scoreElements.length; i++) {
    scoreElements[i].classList.remove("pop");
    void scoreElements[i].offsetWidth; // restart the CSS animation
    scoreElements[i].classList.add("pop");
  }
}

// Glows the winner's icon, shakes the loser's, and updates the message
function showRoundResult(result) {
  playerIcon.classList.remove("winner", "loser");
  computerIcon.classList.remove("winner", "loser");
  resultMessageEl.classList.remove("win", "lose", "tie");

  if (result === "win") {
    playerIcon.classList.add("winner");
    computerIcon.classList.add("loser");
    resultMessageEl.textContent = "You win this round! 🎉";
    resultMessageEl.classList.add("win");
  } else if (result === "lose") {
    computerIcon.classList.add("winner");
    playerIcon.classList.add("loser");
    resultMessageEl.textContent = "CPU wins this round.";
    resultMessageEl.classList.add("lose");
  } else {
    resultMessageEl.textContent = "It's a tie — go again!";
    resultMessageEl.classList.add("tie");
  }
}

// Plays one full round for a given player choice: picks the CPU move,
// works out the winner, then updates the scoreboard and the page
function playRound(playerChoice) {
  if (roundInProgress) return;
  roundInProgress = true;

  for (const btn of choiceButtons) {
    btn.disabled = true;
  }

  playerIcon.classList.remove("winner", "loser");
  playerIcon.textContent = EMOJI[playerChoice];
  resultMessageEl.classList.remove("win", "lose", "tie");
  resultMessageEl.textContent = "Choosing...";

  const computerChoice = getComputerChoice();

  shuffleAndReveal(computerChoice, () => {
    const result = determineWinner(playerChoice, computerChoice);

    if (result === "win") {
      playerScore++;
    } else if (result === "lose") {
      computerScore++;
    } else {
      tieScore++;
    }
    round++;

    updateScoreDisplay();
    showRoundResult(result);
    roundCounterEl.textContent = `Round ${round}`;

    for (const btn of choiceButtons) {
      btn.disabled = false;
    }
    roundInProgress = false;
  });
}

// Resets the whole match back to its starting state
function resetGame() {
  playerScore = 0;
  computerScore = 0;
  tieScore = 0;
  round = 0;
  roundInProgress = false;

  playerIcon.textContent = "❔";
  computerIcon.textContent = "❔";
  playerIcon.classList.remove("winner", "loser");
  computerIcon.classList.remove("winner", "loser");

  resultMessageEl.textContent = "Make your move";
  resultMessageEl.classList.remove("win", "lose", "tie");
  roundCounterEl.textContent = "Round 0";

  updateScoreDisplay();

  for (const btn of choiceButtons) {
    btn.disabled = false;
  }
}

// ---- Event listeners ----

choiceButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const choice = button.dataset.choice;
    playRound(choice);
  });
});

resetBtn.addEventListener("click", resetGame);

// Bonus: keyboard shortcuts so players can use R / P / S keys too
document.addEventListener("keydown", (event) => {
  if (roundInProgress) return;
  const key = event.key.toLowerCase();

  if (key === "r") {
    playRound("rock");
  } else if (key === "p") {
    playRound("paper");
  } else if (key === "s") {
    playRound("scissors");
  }
});