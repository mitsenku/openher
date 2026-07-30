// Local JSON store for tracked users
// Persists to ~/.leettrack/tracked.json

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';

const STORE_DIR = join(homedir(), '.leettrack');
const STORE_FILE = join(STORE_DIR, 'tracked.json');

/**
 * Ensure the store directory and file exist
 */
function ensureStore() {
  if (!existsSync(STORE_DIR)) {
    mkdirSync(STORE_DIR, { recursive: true });
  }
  if (!existsSync(STORE_FILE)) {
    writeFileSync(STORE_FILE, JSON.stringify({ users: [] }, null, 2));
  }
}

/**
 * Read the tracked users list
 * @returns {string[]} Array of usernames
 */
export function getTrackedUsers() {
  ensureStore();
  try {
    const data = JSON.parse(readFileSync(STORE_FILE, 'utf-8'));
    return data.users || [];
  } catch {
    return [];
  }
}

/**
 * Add a username to the tracked list
 * @param {string} username
 * @returns {boolean} true if added, false if already exists
 */
export function addTrackedUser(username) {
  const users = getTrackedUsers();
  const lower = username.toLowerCase();

  if (users.some(u => u.toLowerCase() === lower)) {
    return false; // already tracked
  }

  users.push(username);
  saveUsers(users);
  return true;
}

/**
 * Remove a username from the tracked list
 * @param {string} username
 * @returns {boolean} true if removed, false if not found
 */
export function removeTrackedUser(username) {
  const users = getTrackedUsers();
  const lower = username.toLowerCase();
  const filtered = users.filter(u => u.toLowerCase() !== lower);

  if (filtered.length === users.length) {
    return false; // not found
  }

  saveUsers(filtered);
  return true;
}

/**
 * Save users list to file
 */
function saveUsers(users) {
  ensureStore();
  writeFileSync(STORE_FILE, JSON.stringify({ users }, null, 2));
}
