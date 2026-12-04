/**
 * Explicit FIFO Queue implementation backed by an array.
 */
export class Queue {
  /**
   * @param {Array<any>} [initialItems]
   */
  constructor(initialItems = []) {
    this._items = [...initialItems];
  }

  /** @param {any} item */
  enqueue(item) {
    this._items.push(item);
  }

  /** @returns {any | undefined} */
  dequeue() {
    if (this.isEmpty()) {
      return undefined;
    }
    return this._items.shift();
  }

  /** @returns {any | undefined} */
  peek() {
    return this._items[0];
  }

  /** @returns {boolean} */
  isEmpty() {
    return this._items.length === 0;
  }

  /** @returns {number} */
  size() {
    return this._items.length;
  }

  /** @returns {Array<any>} */
  toArray() {
    return [...this._items];
  }
}

/**
 * Explicit LIFO Stack implementation backed by an array.
 */
export class Stack {
  /**
   * @param {Array<any>} [initialItems]
   */
  constructor(initialItems = []) {
    this._items = [...initialItems];
  }

  /** @param {any} item */
  push(item) {
    this._items.push(item);
  }

  /** @returns {any | undefined} */
  pop() {
    if (this.isEmpty()) {
      return undefined;
    }
    return this._items.pop();
  }

  /** @returns {any | undefined} */
  peek() {
    if (this.isEmpty()) {
      return undefined;
    }
    return this._items[this._items.length - 1];
  }

  /** @returns {boolean} */
  isEmpty() {
    return this._items.length === 0;
  }

  /** @returns {number} */
  size() {
    return this._items.length;
  }

  /** @returns {Array<any>} */
  toArray() {
    return [...this._items];
  }
}
