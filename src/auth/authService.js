import bcrypt from "bcryptjs";

/**
 * Client-side authentication using bcrypt.
 *
 * NOTE: This is a front-end-only demo (no database / server is required by
 * the assessment). Password hashes are stored in localStorage. In a real
 * system, hashing and verification must happen on a server.
 */

const USERS_KEY = "placement_users";
const SESSION_KEY = "placement_session";
const SALT_ROUNDS = 10;

function loadUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY)) || {};
  } catch {
    return {};
  }
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function validateCredentials(username, password) {
  if (!/^[A-Za-z0-9_]{3,20}$/.test(username)) {
    return "Username must be 3-20 characters (letters, numbers, underscore).";
  }
  if (password.length < 8) return "Password must be at least 8 characters.";
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return "Password must contain at least one letter and one number.";
  }
  return null;
}

export async function registerUser(username, password) {
  const error = validateCredentials(username, password);
  if (error) throw new Error(error);

  const users = loadUsers();
  const key = username.toLowerCase();
  if (users[key]) throw new Error("That username is already taken.");

  const hash = await bcrypt.hash(password, SALT_ROUNDS);
  users[key] = { username, hash, createdAt: new Date().toISOString() };
  saveUsers(users);
  return username;
}

export async function loginUser(username, password) {
  const users = loadUsers();
  const user = users[username.toLowerCase()];
  // Same message for unknown user / wrong password (do not leak which one failed)
  const generic = "Invalid username or password.";
  if (!user) throw new Error(generic);

  const ok = await bcrypt.compare(password, user.hash);
  if (!ok) throw new Error(generic);

  sessionStorage.setItem(SESSION_KEY, user.username);
  return user.username;
}

export function getSession() {
  return sessionStorage.getItem(SESSION_KEY);
}

export function logout() {
  sessionStorage.removeItem(SESSION_KEY);
}
