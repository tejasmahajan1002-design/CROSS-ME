import { Queue, Stack } from "./structures.js";

export const TOTAL_PEOPLE = 7;
export const INITIAL_BRIDGE_HEALTH = 100;
export const NORMAL_DAMAGE = 5;
export const HEAVY_DAMAGE = 50;
export const NORMAL_POINTS = 100;
export const HEAVY_POINTS = 150;
export const MAX_STACK_BONUS = 250;

const CHARACTER_NAMES = ["Aria", "Bram", "Cora", "Dax", "Esha", "Finn", "Gale"];

/**
 * Creates the initial array of 7 people, with one heavy person.
 * @param {number} [heavyIndex] Optional 0-based index (0..6) for deterministic tests.
 */
export function createInitialPeople(heavyIndex) {
  const chosenHeavyIndex =
    typeof heavyIndex === "number" && heavyIndex >= 0 && heavyIndex < TOTAL_PEOPLE
      ? heavyIndex
      : Math.floor(Math.random() * (TOTAL_PEOPLE - 1)); // Place heavy in 0..5 so stack puzzle is active

  return Array.from({ length: TOTAL_PEOPLE }, (_, i) => {
    const isHeavy = i === chosenHeavyIndex;
    return {
      id: `P${i + 1}`,
      name: CHARACTER_NAMES[i],
      weight: isHeavy ? "heavy" : "normal",
      damage: isHeavy ? HEAVY_DAMAGE : NORMAL_DAMAGE,
      pushedToStack: false,
      poppedFromStack: false,
    };
  });
}

/**
 * Core game engine for Cross Me (Bridge Crossing Challenge).
 */
export class CrossMeGame {
  /**
   * @param {object} [options]
   * @param {number} [options.heavyIndex]
   * @param {number} [options.initialHealth]
   */
  constructor(options = {}) {
    this.initialHealth = options.initialHealth ?? INITIAL_BRIDGE_HEALTH;
    this.reset(options.heavyIndex);
  }

  /**
   * Resets the game to a fresh 7-person queue.
   * @param {number} [heavyIndex]
   */
  reset(heavyIndex) {
    this.initialPeople = createInitialPeople(heavyIndex);
    this.queue = new Queue(this.initialPeople);
    this.stack = new Stack();
    this.crossed = [];
    this.bridgeHealth = this.initialHealth;
    this.score = 0;
    this.bonusPoints = 0;
    this.status = "playing"; // "playing" | "won" | "lost"
    this.stackOps = 0;
    this.rotateOps = 0;
    this.logs = [
      "7 travelers arrived at the left bank. One is Heavy (50% bridge damage).",
    ];
  }

  /**
   * Dequeues the front person and sends them across the bridge.
   */
  crossBridge() {
    if (this.status !== "playing") {
      return { ok: false, reason: "Game is already over." };
    }
    if (this.queue.isEmpty()) {
      return { ok: false, reason: "No one is waiting in the queue." };
    }

    const person = this.queue.dequeue();
    const nextHealth = this.bridgeHealth - person.damage;

    if (nextHealth <= 0) {
      this.bridgeHealth = 0;
      this.status = "lost";
      const message = `${person.id} (${person.name}, ${person.weight}) overloaded the bridge! Bridge collapsed.`;
      this._addLog(`COLLAPSE: ${message}`);
      return { ok: true, collapsed: true, person, damage: person.damage, message };
    }

    this.bridgeHealth = nextHealth;
    this.crossed.push(person);
    const earned = person.weight === "heavy" ? HEAVY_POINTS : NORMAL_POINTS;
    this.score += earned;

    const message = `${person.id} (${person.name}) crossed (-${person.damage}% life, +${earned} pts).`;
    this._addLog(`CROSS (DEQUEUE): ${message}`);

    if (this.crossed.length === TOTAL_PEOPLE) {
      this.status = "won";
      this.bonusPoints = this._calculateBonus(person);
      this._addLog(
        `VICTORY: All 7 crossed! Stack Efficiency Bonus: +${this.bonusPoints} pts.`
      );
    }

    return { ok: true, collapsed: false, person, damage: person.damage, earned, message };
  }

  /**
   * Dequeues the front person from the queue and pushes them onto the stack.
   */
  pushToStack() {
    if (this.status !== "playing") {
      return { ok: false, reason: "Game is already over." };
    }
    if (this.queue.isEmpty()) {
      return { ok: false, reason: "Queue is empty." };
    }

    const person = this.queue.dequeue();
    person.pushedToStack = true;
    this.stack.push(person);
    this.stackOps += 1;

    const message = `DEQUEUE ${person.id} (${person.name}) -> PUSH onto Stack.`;
    this._addLog(message);
    return { ok: true, person, message };
  }

  /**
   * Pops the top person from the stack and enqueues them at the rear of the queue.
   */
  popFromStack() {
    if (this.status !== "playing") {
      return { ok: false, reason: "Game is already over." };
    }
    if (this.stack.isEmpty()) {
      return { ok: false, reason: "Stack is empty." };
    }

    const person = this.stack.pop();
    person.poppedFromStack = true;
    this.queue.enqueue(person);
    this.stackOps += 1;

    const message = `POP ${person.id} (${person.name}) -> ENQUEUE at Queue rear.`;
    this._addLog(message);
    return { ok: true, person, message };
  }

  /**
   * Dequeues the front person and enqueues them at the rear of the queue.
   */
  moveToRear() {
    if (this.status !== "playing") {
      return { ok: false, reason: "Game is already over." };
    }
    if (this.queue.size() <= 1) {
      return { ok: false, reason: "Need at least 2 people in queue to rotate." };
    }

    const person = this.queue.dequeue();
    this.queue.enqueue(person);
    this.rotateOps += 1;

    const message = `DEQUEUE ${person.id} (${person.name}) -> ENQUEUE at Queue rear.`;
    this._addLog(message);
    return { ok: true, person, message };
  }

  /**
   * Awards bonus points for handling the heavy person with the stack efficiently.
   */
  _calculateBonus(lastCrossed) {
    const heavyHandledWithStack =
      lastCrossed.weight === "heavy" &&
      lastCrossed.pushedToStack &&
      lastCrossed.poppedFromStack;

    if (!heavyHandledWithStack) {
      return 0;
    }

    // Optimal stack usage is 2 operations (1 push + 1 pop) and 0 rotations.
    const extraOps = Math.max(0, this.stackOps - 2) + this.rotateOps;
    return Math.max(50, MAX_STACK_BONUS - extraOps * 25);
  }

  _addLog(entry) {
    this.logs.unshift(entry);
    if (this.logs.length > 12) {
      this.logs.pop();
    }
  }

  /**
   * Returns a read-only snapshot for the UI renderer.
   */
  getState() {
    return {
      queue: this.queue.toArray(),
      stack: this.stack.toArray(),
      crossed: [...this.crossed],
      bridgeHealth: this.bridgeHealth,
      score: this.score,
      bonusPoints: this.bonusPoints,
      totalScore: this.score + this.bonusPoints,
      status: this.status,
      stackOps: this.stackOps,
      rotateOps: this.rotateOps,
      logs: [...this.logs],
    };
  }
}
