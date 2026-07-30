// daily command — show daily solved counts for last N days

import { fetchUserStats } from '../api.js';
import { getLastNDays, calculateDailyStats } from '../utils.js';
import { prettyDaily } from '../formatter.js';

export async function dailyCommand(username, options) {
  try {
    if (!username) {
      console.log(JSON.stringify({ error: 'No username provided. Usage: leettrack daily <username> [--days 7]' }));
      process.exitCode = 1;
      return;
    }

    const numDays = parseInt(options.days) || 7;
    const stats = await fetchUserStats(username);
    const days = getLastNDays(stats.submissionCalendar, numDays);
    const { total, average } = calculateDailyStats(days);

    const data = {
      username: stats.username,
      period: `last_${numDays}_days`,
      weeklyTotal: total,
      dailyAverage: average,
      days,
    };

    if (options.pretty) {
      prettyDaily(data);
    } else {
      console.log(JSON.stringify(data));
    }
  } catch (err) {
    console.log(JSON.stringify({ error: err.message }));
    process.exitCode = 1;
  }
}
