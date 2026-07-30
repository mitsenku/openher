// streak command — show current streak and total active days

import { fetchUserStats } from '../api.js';
import { prettyStreak } from '../formatter.js';

export async function streakCommand(username, options) {
  try {
    if (!username) {
      console.log(JSON.stringify({ error: 'No username provided. Usage: leettrack streak <username>' }));
      process.exitCode = 1;
      return;
    }

    const stats = await fetchUserStats(username);

    const data = {
      username: stats.username,
      currentStreak: stats.currentStreak,
      totalActiveDays: stats.totalActiveDays,
    };

    if (options.pretty) {
      prettyStreak(data);
    } else {
      console.log(JSON.stringify(data));
    }
  } catch (err) {
    console.log(JSON.stringify({ error: err.message }));
    process.exitCode = 1;
  }
}
