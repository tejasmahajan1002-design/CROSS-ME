import { CrossMeGame, TOTAL_PEOPLE } from "./game.js";

const game = new CrossMeGame();
let isAnimating = false;

const els = {
  healthValue: document.getElementById("health-value"),
  healthFill: document.getElementById("health-fill"),
  healthTrack: document.querySelector(".health-track"),
  crossedCount: document.getElementById("crossed-count"),
  scoreValue: document.getElementById("score-value"),
  bonusValue: document.getElementById("bonus-value"),
  leftCrowd: document.getElementById("left-bank-crowd"),
  rightCrowd: document.getElementById("right-bank-crowd"),
  bridgeStructure: document.getElementById("bridge-structure"),
  walker: document.getElementById("walker"),
  damageFloat: document.getElementById("damage-float"),
  turnHint: document.getElementById("turn-hint"),
  queueList: document.getElementById("queue-list"),
  stackList: document.getElementById("stack-list"),
  queueSize: document.getElementById("queue-size"),
  stackSize: document.getElementById("stack-size"),
  logList: document.getElementById("log-list"),
  btnCross: document.getElementById("btn-cross"),
  btnPush: document.getElementById("btn-push"),
  btnPop: document.getElementById("btn-pop"),
  btnRear: document.getElementById("btn-rear"),
  btnReset: document.getElementById("btn-reset"),
  btnRules: document.getElementById("btn-rules"),
  endModal: document.getElementById("end-modal"),
  modalIcon: document.getElementById("modal-icon"),
  modalTitle: document.getElementById("modal-title"),
  modalSubtitle: document.getElementById("modal-subtitle"),
  modalScore: document.getElementById("modal-score"),
  modalBonus: document.getElementById("modal-bonus"),
  modalTotal: document.getElementById("modal-total"),
  modalHealth: document.getElementById("modal-health"),
  btnPlayAgain: document.getElementById("btn-play-again"),
  rulesModal: document.getElementById("rules-modal"),
  btnCloseRules: document.getElementById("btn-close-rules"),
};

function render() {
  const state = game.getState();

  // HUD
  els.healthValue.textContent = `${state.bridgeHealth}%`;
  els.healthFill.style.width = `${state.bridgeHealth}%`;
  els.healthTrack.setAttribute("aria-valuenow", String(state.bridgeHealth));
  els.healthFill.classList.remove("warn", "danger");
  if (state.bridgeHealth <= 25) {
    els.healthFill.classList.add("danger");
  } else if (state.bridgeHealth <= 55) {
    els.healthFill.classList.add("warn");
  }

  els.crossedCount.textContent = `${state.crossed.length} / ${TOTAL_PEOPLE}`;
  els.scoreValue.textContent = String(state.score);
  els.bonusValue.textContent = `+${state.bonusPoints}`;

  // Left & Right bank crowds
  els.leftCrowd.innerHTML = state.queue
    .map(
      (p, idx) =>
        `<div class="mini-traveler ${p.weight} ${idx === 0 ? "front" : ""}" title="${p.id} ${p.name} (-${p.damage}%)">${p.id}</div>`
    )
    .join("");

  els.rightCrowd.innerHTML = state.crossed
    .map(
      (p) =>
        `<div class="mini-traveler ${p.weight}" title="${p.id} ${p.name} crossed">${p.id}</div>`
    )
    .join("");

  els.bridgeStructure.classList.toggle("collapsed", state.status === "lost");

  // Turn hint
  const front = state.queue[0];
  if (state.status === "playing") {
    if (front) {
      const isHeavy = front.weight === "heavy";
      els.turnHint.classList.toggle("heavy-alert", isHeavy);
      els.turnHint.innerHTML = isHeavy
        ? `<strong>Heavy Traveler at Front:</strong> ${front.id} (${front.name}) deals <strong>-50%</strong> bridge damage. Push to Stack so normal travelers cross first!`
        : `<strong>Next in Queue:</strong> ${front.id} (${front.name}) is Normal (<strong>-5%</strong> bridge life). Safe to cross!`;
    } else if (state.stack.length > 0) {
      els.turnHint.classList.add("heavy-alert");
      els.turnHint.innerHTML = `<strong>Queue is empty!</strong> Pop ${state.stack[state.stack.length - 1].id} from the Stack to enqueue them and finish the crossing.`;
    }
  } else if (state.status === "won") {
    els.turnHint.classList.remove("heavy-alert");
    els.turnHint.innerHTML = `<strong>Victory!</strong> All 7 travelers reached the right bank safely.`;
  } else {
    els.turnHint.classList.add("heavy-alert");
    els.turnHint.innerHTML = `<strong>Bridge Collapsed!</strong> Bridge life hit 0%. Click New Game to try again.`;
  }

  // Queue list
  els.queueSize.textContent = String(state.queue.length);
  els.queueList.innerHTML =
    state.queue.length === 0
      ? `<div class="empty-slot">Queue is empty</div>`
      : state.queue
          .map((p, idx) => {
            const role =
              idx === 0
                ? `<span class="role-marker">FRONT</span>`
                : idx === state.queue.length - 1
                ? `<span class="role-marker">REAR</span>`
                : "";
            return `
              <div class="person-card ${p.weight} ${idx === 0 ? "is-front" : ""}">
                <div class="person-top-row">
                  <span class="person-id">${p.id}</span>
                  <span class="weight-badge">${p.weight === "heavy" ? "HEAVY -50%" : "-5%"}</span>
                </div>
                <span class="person-name">${p.name}</span>
                ${role}
              </div>
            `;
          })
          .join("");

  // Stack list
  els.stackSize.textContent = String(state.stack.length);
  els.stackList.innerHTML =
    state.stack.length === 0
      ? `<div class="empty-slot">Stack is empty</div>`
      : state.stack
          .map((p, idx) => {
            const isTop = idx === state.stack.length - 1;
            return `
              <div class="person-card ${p.weight} ${isTop ? "is-top" : ""}">
                <div class="person-top-row">
                  <span class="person-id">${p.id}</span>
                  <span class="weight-badge">${p.weight === "heavy" ? "HEAVY -50%" : "-5%"}</span>
                </div>
                <span class="person-name">${p.name}</span>
                ${isTop ? `<span class="role-marker top-marker">TOP</span>` : ""}
              </div>
            `;
          })
          .join("");

  // Operation Log
  els.logList.innerHTML = state.logs.map((entry) => `<li>${entry}</li>`).join("");

  // Button states
  const playing = state.status === "playing" && !isAnimating;
  els.btnCross.disabled = !playing || state.queue.length === 0;
  els.btnPush.disabled = !playing || state.queue.length === 0;
  els.btnPop.disabled = !playing || state.stack.length === 0;
  els.btnRear.disabled = !playing || state.queue.length <= 1;

  // End modal
  if (state.status === "won" || state.status === "lost") {
    showEndModal(state);
  } else {
    els.endModal.classList.add("hidden");
  }
}

function showEndModal(state) {
  const won = state.status === "won";
  els.modalIcon.textContent = won ? "🏆" : "💥";
  els.modalTitle.textContent = won ? "All Travelers Crossed!" : "Bridge Collapsed!";
  els.modalSubtitle.textContent = won
    ? state.bonusPoints > 0
      ? "Great stack strategy! You protected the bridge and earned a Stack Efficiency Bonus."
      : "Everyone crossed! Tip: Use the Stack for the Heavy traveler next time to earn the +250 bonus."
    : "The bridge ran out of life before everyone could cross.";

  els.modalScore.textContent = String(state.score);
  els.modalBonus.textContent = `+${state.bonusPoints}`;
  els.modalTotal.textContent = String(state.totalScore);
  els.modalHealth.textContent = `${state.bridgeHealth}%`;
  els.endModal.classList.remove("hidden");
}

function animateCrossing(person, damage, onDone) {
  isAnimating = true;
  render();

  els.walker.textContent = person.id;
  els.walker.className = `walker ${person.weight}`;
  // Force reflow so transition starts cleanly from left: 6%
  void els.walker.offsetWidth;
  els.walker.classList.add("walking");

  els.bridgeStructure.classList.remove("shake");
  void els.bridgeStructure.offsetWidth;
  els.bridgeStructure.classList.add("shake");

  els.damageFloat.textContent = `-${damage}%`;
  els.damageFloat.classList.remove("show");
  void els.damageFloat.offsetWidth;
  els.damageFloat.classList.add("show");

  window.setTimeout(() => {
    els.walker.className = "walker hidden";
    isAnimating = false;
    onDone();
  }, 800);
}

function handleCross() {
  if (isAnimating) return;
  const front = game.getState().queue[0];
  if (!front) return;

  const result = game.crossBridge();
  if (!result.ok) return;

  animateCrossing(result.person, result.damage, render);
}

function handlePush() {
  if (isAnimating) return;
  game.pushToStack();
  render();
}

function handlePop() {
  if (isAnimating) return;
  game.popFromStack();
  render();
}

function handleRear() {
  if (isAnimating) return;
  game.moveToRear();
  render();
}

function handleReset() {
  isAnimating = false;
  els.walker.className = "walker hidden";
  game.reset();
  render();
}

els.btnCross.addEventListener("click", handleCross);
els.btnPush.addEventListener("click", handlePush);
els.btnPop.addEventListener("click", handlePop);
els.btnRear.addEventListener("click", handleRear);
els.btnReset.addEventListener("click", handleReset);
els.btnPlayAgain.addEventListener("click", handleReset);

els.btnRules.addEventListener("click", () => els.rulesModal.classList.remove("hidden"));
els.btnCloseRules.addEventListener("click", () => els.rulesModal.classList.add("hidden"));

document.addEventListener("keydown", (event) => {
  if (event.key === "1") handleCross();
  if (event.key === "2") handlePush();
  if (event.key === "3") handlePop();
  if (event.key === "4") handleRear();
});

render();
