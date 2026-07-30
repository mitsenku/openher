// stats command — fetch and display user stats (single or multiple)

import { fetchUserStats } from '../api.js';
import { getLastNDays } from '../utils.js';
import { output, prettyStats, prettyMultiStats } from '../formatter.js';

export async function statsCommand(usernames, options) {
  try {
    if (usernames.length === 0) {
      const err = { error: 'No username provided. Usage: leettrack stats <username> [username2 ...]' };
      console.log(JSON.stringify(err));
      process.exitCode = 1;
      return;
    }

    // Fetch stats for all users in parallel
    const results = await Promise.allSettled(
      usernames.map(u => fetchUserStats(u))
    );

    const successfulStats = [];
    const errors = [];

    for (let i = 0; i < results.length; i++) {
      if (results[i].status === 'fulfilled') {
        const stats = results[i].value;
        const last7 = getLastNDays(stats.submissionCalendar, 7);

        successfulStats.push({
          username: stats.username,
          totalSolved: stats.totalSolved,
          totalProblems: stats.totalProblems,
          easySolved: stats.easySolved,
          easyTotal: stats.easyTotal,
          mediumSolved: stats.mediumSolved,
          mediumTotal: stats.mediumTotal,
          hardSolved: stats.hardSolved,
          hardTotal: stats.hardTotal,
          ranking: stats.ranking,
          currentStreak: stats.currentStreak,
          totalActiveDays: stats.totalActiveDays,
          solvedToday: stats.solvedToday,
          last7Days: last7.map(d => ({ date: d.date, count: d.count })),
        });
      } else {
        errors.push({
          username: usernames[i],
          error: results[i].reason.message,
        });
      }
    }

    if (options.pretty) {
      // Pretty output
      if (successfulStats.length === 1) {
        // Single user — rich stats card
        const s = successfulStats[0];
        // Need the full stats with calendar for pretty display
        const fullStats = results.find(r => r.status === 'fulfilled').value;
        prettyStats(fullStats);
      } else if (successfulStats.length > 1) {
        prettyMultiStats(successfulStats);
      }

      for (const err of errors) {
        console.error(`❌ Error for ${err.username}: ${err.error}`);
      }
    } else {
      // JSON output
      if (usernames.length === 1 && successfulStats.length === 1) {
        console.log(JSON.stringify(successfulStats[0]));
      } else {
        const result = { users: successfulStats };
        if (errors.length > 0) result.errors = errors;
        console.log(JSON.stringify(result));
      }
    }
  } catch (err) {
    console.log(JSON.stringify({ error: err.message }));
    process.exitCode = 1;
  }
}
