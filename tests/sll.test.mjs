import assert from "node:assert/strict";
import SinglyLinkedList from "../src/ds/SinglyLinkedList.js";

const s = (roll) => ({ roll, name: "Student " + roll });
const rolls = (l) => l.toArray().map((x) => x.roll);

// empty list
const l = new SinglyLinkedList();
assert.equal(l.size(), 0);
assert.ok(l.isEmpty());
assert.equal(l.searchByRoll("A1"), null);
assert.equal(l.removeByRoll("A1"), null);
assert.equal(l.removeFirst(), null);

// add + count + display order
l.append(s("A1")); l.append(s("A2")); l.append(s("A3")); l.append(s("A4"));
assert.deepEqual(rolls(l), ["A1", "A2", "A3", "A4"]);
assert.equal(l.size(), 4);
assert.equal(l.countByTraversal(), 4);

// search
assert.equal(l.searchByRoll("A3").index, 2);
assert.equal(l.searchByRoll("ZZ"), null);

// delete middle
assert.equal(l.removeByRoll("A2").roll, "A2");
assert.deepEqual(rolls(l), ["A1", "A3", "A4"]);

// delete tail -> tail pointer must move back, append must still work
l.removeByRoll("A4");
assert.equal(l.tail.data.roll, "A3");
l.append(s("A5"));
assert.deepEqual(rolls(l), ["A1", "A3", "A5"]);

// delete head
l.removeByRoll("A1");
assert.equal(l.head.data.roll, "A3");

// delete until empty, then reuse
l.removeByRoll("A3"); l.removeByRoll("A5");
assert.ok(l.isEmpty());
assert.equal(l.tail, null);
assert.equal(l.size(), 0);
l.append(s("B1"));
assert.deepEqual(rolls(l), ["B1"]);

// removeFirst (waiting-list promotion)
l.append(s("B2"));
assert.equal(l.removeFirst().roll, "B1");
assert.deepEqual(rolls(l), ["B2"]);
assert.equal(l.size(), l.countByTraversal());

console.log("All singly linked list tests passed.");
