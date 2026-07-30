// track / untrack commands — manage watch list

import { addTrackedUser, removeTrackedUser } from '../store.js';

export async function trackCommand(username, options) {
  try {
    if (!username) {
      console.log(JSON.stringify({ error: 'No username provided. Usage: leettrack track <username>' }));
      process.exitCode = 1;
      return;
    }

    const added = addTrackedUser(username);

    const data = {
      action: 'track',
      username,
      success: added,
      message: added
        ? `Now tracking "${username}"`
        : `"${username}" is already being tracked`,
    };

    if (options.pretty) {
      console.log(added ? `✅ Now tracking "${username}"` : `⚠️ "${username}" is already being tracked`);
    } else {
      console.log(JSON.stringify(data));
    }
  } catch (err) {
    console.log(JSON.stringify({ error: err.message }));
    process.exitCode = 1;
  }
}

export async function untrackCommand(username, options) {
  try {
    if (!username) {
      console.log(JSON.stringify({ error: 'No username provided. Usage: leettrack untrack <username>' }));
      process.exitCode = 1;
      return;
    }

    const removed = removeTrackedUser(username);

    const data = {
      action: 'untrack',
      username,
      success: removed,
      message: removed
        ? `Stopped tracking "${username}"`
        : `"${username}" was not being tracked`,
    };

    if (options.pretty) {
      console.log(removed ? `✅ Stopped tracking "${username}"` : `⚠️ "${username}" was not being tracked`);
    } else {
      console.log(JSON.stringify(data));
    }
  } catch (err) {
    console.log(JSON.stringify({ error: err.message }));
    process.exitCode = 1;
  }
}
