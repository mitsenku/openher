// today command — show today's submission activity

import { fetchUserStats } from '../api.js';
import { getTodayDate } from '../utils.js';
import { prettyToday } from '../formatter.js';

export async function todayCommand(username, options) {
  try {
    if (!username) {
      console.log(JSON.stringify({ error: 'No username provided. Usage: leettrack today <username>' }));
      process.exitCode = 1;
      return;
    }

    const stats = await fetchUserStats(username);

    const data = {
      username: stats.username,
      date: getTodayDate(),
      solvedToday: stats.solvedToday,
      currentStreak: stats.currentStreak,
    };

    if (options.pretty) {
      prettyToday(data);
    } else {
      console.log(JSON.stringify(data));
    }
  } catch (err) {
    console.log(JSON.stringify({ error: err.message }));
    process.exitCode = 1;
  }
}
