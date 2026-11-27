/**
 * Singly Linked List — implemented manually (no built-in array used for storage).
 *
 * Every Node stores `data` and a single `next` pointer.
 * The list keeps `head`, `tail` and `length` so that:
 *   - append (insert at end)  -> O(1)
 *   - removeFirst             -> O(1)
 *   - size                    -> O(1)
 *   - search / remove by key  -> O(n)
 *   - traverse                -> O(n)
 */

export class Node {
  constructor(data) {
    this.data = data;
    this.next = null;
  }
}

export default class SinglyLinkedList {
  constructor() {
    this.head = null;
    this.tail = null;
    this.length = 0;
  }

  /** Insert at the end. O(1) because we keep a tail pointer. */
  append(data) {
    const node = new Node(data);
    if (this.head === null) {
      this.head = node;
      this.tail = node;
    } else {
      this.tail.next = node;
      this.tail = node;
    }
    this.length++;
    return node;
  }

  /** Remove and return the first node's data (used to promote from waiting list). O(1). */
  removeFirst() {
    if (this.head === null) return null;
    const removed = this.head;
    this.head = removed.next;
    if (this.head === null) this.tail = null;
    removed.next = null;
    this.length--;
    return removed.data;
  }

  /**
   * Search by roll number. Walks node by node from head.
   * Returns { data, index } or null. O(n).
   */
  searchByRoll(roll) {
    let current = this.head;
    let index = 0;
    while (current !== null) {
      if (current.data.roll === roll) return { data: current.data, index };
      current = current.next;
      index++;
    }
    return null;
  }

  /** Remove the node whose roll matches. Returns removed data or null. O(n). */
  removeByRoll(roll) {
    if (this.head === null) return null;

    // Case 1: deleting the head
    if (this.head.data.roll === roll) {
      return this.removeFirst();
    }

    // Case 2: deleting a middle / last node — track the previous node
    let prev = this.head;
    let current = this.head.next;
    while (current !== null) {
      if (current.data.roll === roll) {
        prev.next = current.next;
        if (current === this.tail) this.tail = prev; // removed the last node
        current.next = null;
        this.length--;
        return current.data;
      }
      prev = current;
      current = current.next;
    }
    return null;
  }

  /** Number of nodes. O(1) because length is maintained on every insert/delete. */
  size() {
    return this.length;
  }

  /**
   * Count by walking the list — an O(n) alternative to size().
   * Useful in viva to show both approaches.
   */
  countByTraversal() {
    let count = 0;
    let current = this.head;
    while (current !== null) {
      count++;
      current = current.next;
    }
    return count;
  }

  isEmpty() {
    return this.head === null;
  }

  /**
   * Traverse the list and copy values into a plain array.
   * The array is ONLY for UI rendering — the real storage is the linked nodes.
   */
  toArray() {
    const out = [];
    let current = this.head;
    while (current !== null) {
      out.push(current.data);
      current = current.next;
    }
    return out;
  }
}
