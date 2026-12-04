# Cross Me — Bridge Crossing Challenge

An interactive **Queue (FIFO)** and **Stack (LIFO)** puzzle game built with HTML, CSS, and Vanilla JavaScript.

## Rules
- **7 travelers** wait on the left bank of a bridge (`100%` life). One traveler is **Heavy** (`2x`).
- **Normal crossing:** `-5%` bridge life.
- **Heavy crossing:** `-50%` bridge life.
- **Strategy:** `DEQUEUE` the Heavy traveler and `PUSH` them onto the temporary Stack, let the normal travelers cross, then `POP` the Heavy traveler back to the rear of the Queue to cross last for a **Stack Efficiency Bonus**.
- If bridge life reaches `0%`, the bridge collapses (**Game Over**).

## Controls
- `1` / **Cross Bridge** — Dequeue front traveler and cross
- `2` / **Push to Stack** — Dequeue front traveler and push onto Stack
- `3` / **Pop from Stack** — Pop top traveler from Stack and enqueue at Queue rear
- `4` / **Move to Rear** — Dequeue front traveler and enqueue at Queue rear

## Run Locally
Serve the folder with any static server (for example `npx serve .` or `python -m http.server`) and open `index.html`.

## Run Tests
```bash
node --test tests/game.test.mjs
```
