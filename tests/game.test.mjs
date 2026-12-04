import test from "node:test";
import assert from "node:assert/strict";
import { Queue, Stack } from "../src/structures.js";
import { CrossMeGame, NORMAL_DAMAGE, HEAVY_DAMAGE } from "../src/game.js";

test("Queue follows FIFO order", () => {
  const q = new Queue(["A", "B"]);
  q.enqueue("C");
  assert.equal(q.size(), 3);
  assert.equal(q.peek(), "A");
  assert.equal(q.dequeue(), "A");
  assert.equal(q.dequeue(), "B");
  assert.equal(q.dequeue(), "C");
  assert.equal(q.dequeue(), undefined);
  assert.equal(q.isEmpty(), true);
});

test("Stack follows LIFO order", () => {
  const s = new Stack();
  s.push(1);
  s.push(2);
  s.push(3);
  assert.equal(s.size(), 3);
  assert.equal(s.peek(), 3);
  assert.equal(s.pop(), 3);
  assert.equal(s.pop(), 2);
  assert.equal(s.pop(), 1);
  assert.equal(s.pop(), undefined);
  assert.equal(s.isEmpty(), true);
});

test("Optimal heavy-person stack strategy wins with full bonus", () => {
  // Heavy person at index 1 (P2)
  const game = new CrossMeGame({ heavyIndex: 1 });

  // P1 crosses (-5%)
  let res = game.crossBridge();
  assert.equal(res.ok, true);
  assert.equal(res.person.id, "P1");
  assert.equal(game.getState().bridgeHealth, 100 - NORMAL_DAMAGE);

  // P2 (heavy) pushed to stack
  res = game.pushToStack();
  assert.equal(res.ok, true);
  assert.equal(res.person.id, "P2");
  assert.equal(game.getState().stack.length, 1);

  // P3..P7 cross (-5% each -> 5 * 5 = 25%)
  for (let i = 3; i <= 7; i++) {
    res = game.crossBridge();
    assert.equal(res.ok, true);
    assert.equal(res.person.id, `P${i}`);
  }
  assert.equal(game.getState().bridgeHealth, 100 - 6 * NORMAL_DAMAGE);

  // Pop P2 from stack -> enqueue at rear, then cross (-50%)
  res = game.popFromStack();
  assert.equal(res.ok, true);
  assert.equal(game.getState().queue.length, 1);
  assert.equal(game.getState().stack.length, 0);

  res = game.crossBridge();
  assert.equal(res.ok, true);
  assert.equal(res.person.id, "P2");

  const state = game.getState();
  assert.equal(state.status, "won");
  assert.equal(state.bridgeHealth, 100 - 6 * NORMAL_DAMAGE - HEAVY_DAMAGE);
  assert.equal(state.crossed.length, 7);
  assert.equal(state.bonusPoints, 250);
  assert.equal(state.totalScore, 6 * 100 + 150 + 250);
});

test("Bridge collapses (Game Over) when crossing drops health to 0", () => {
  const game = new CrossMeGame({ heavyIndex: 0, initialHealth: 50 });
  const res = game.crossBridge();
  assert.equal(res.ok, true);
  assert.equal(res.collapsed, true);

  const state = game.getState();
  assert.equal(state.bridgeHealth, 0);
  assert.equal(state.status, "lost");
});

test("Move to Rear rotates front person to back of queue", () => {
  const game = new CrossMeGame({ heavyIndex: 0 });
  const res = game.moveToRear();
  assert.equal(res.ok, true);
  assert.equal(res.person.id, "P1");
  const queueIds = game.getState().queue.map((p) => p.id);
  assert.deepEqual(queueIds, ["P2", "P3", "P4", "P5", "P6", "P7", "P1"]);
});
