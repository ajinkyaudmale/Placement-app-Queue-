# Student Placement Registration & Waiting List (CBA-2, Group 1 — Singly Linked List)

React single-page app. Black & white theme. bcrypt login. No database — data lives in memory while the app runs.

## Run

```bash
npm install
npm run dev      # open the printed localhost URL
npm test         # linked-list unit tests + UI tests
npm run build    # production build
```

First time: click **Create one**, make an account, then sign in.

## Requirement checklist

| Requirement | Where |
|---|---|
| Add student registration | `append()` — Add form (name + roll number) |
| Display all registered students | `toArray()` — table + node-chain diagram |
| Search student by roll number | `searchByRoll()` — search field, shows node position |
| Delete student registration | `removeByRoll()` — Delete button on each row |
| Count total registered students | `size()` — stat card + list header |
| Validation + feedback | Name/roll rules, duplicate check, messages after every action |
| Manual data structure | `src/ds/SinglyLinkedList.js` — `Node` + `head/tail/length`, no array storage |
| Waiting list | Second linked list; seats = 5 (`CAPACITY` in `Dashboard.jsx`). Overflow joins the waiting list; deleting a registration promotes the first waiting student |

Arrays are used only in the UI (`toArray()` copies nodes into an array purely for rendering).

## Time complexity (viva)

| Operation | Time |
|---|---|
| append (tail pointer) | O(1) |
| removeFirst | O(1) |
| size (length counter) | O(1) |
| searchByRoll | O(n) |
| removeByRoll | O(n) |
| display / toArray | O(n) |

## Likely viva answers

- **Why a tail pointer?** Without it append walks the whole list, O(n). With it, O(1).
- **Why singly linked, not array?** Insert/delete never shifts elements; only pointers change.
- **Delete cases:** head (move head), middle (`prev.next = current.next`), tail (move tail back to prev), only node (head and tail become null).
- **Why a second list?** Waiting list is FIFO, so `append` + `removeFirst` are both O(1).

## Authentication note

Passwords are hashed with `bcryptjs` (10 salt rounds) before storing in `localStorage`; sessions use `sessionStorage`. This is front-end-only for the assessment — a real system must hash and verify on a server.

## Structure

```
src/
  ds/SinglyLinkedList.js     manual data structure
  auth/authService.js        bcrypt register / login / session
  components/AuthPage.jsx    login + sign-up
  components/Dashboard.jsx   registration UI
  styles.css                 black & white theme
tests/                       list tests + UI tests
```
