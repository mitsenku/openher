// list command — show stats for all tracked users

import { getTrackedUsers } from '../store.js';
import { fetchUserStats } from '../api.js';
import { prettyMultiStats } from '../formatter.js';

export async function listCommand(options) {
  try {
    const users = getTrackedUsers();

    if (users.length === 0) {
      const data = { users: [], message: 'No tracked users. Use "leettrack track <username>" to add one.' };
      if (options.pretty) {
        console.log('📋 No tracked users. Use "leettrack track <username>" to add one.');
      } else {
        console.log(JSON.stringify(data));
      }
      return;
    }

    // Fetch stats for all tracked users in parallel
    const results = await Promise.allSettled(
      users.map(u => fetchUserStats(u))
    );

    const successfulStats = [];
    const errors = [];

    for (let i = 0; i < results.length; i++) {
      if (results[i].status === 'fulfilled') {
        const s = results[i].value;
        successfulStats.push({
          username: s.username,
          totalSolved: s.totalSolved,
          easySolved: s.easySolved,
          mediumSolved: s.mediumSolved,
          hardSolved: s.hardSolved,
          currentStreak: s.currentStreak,
          ranking: s.ranking,
          solvedToday: s.solvedToday,
        });
      } else {
        errors.push({
          username: users[i],
          error: results[i].reason.message,
        });
      }
    }

    if (options.pretty) {
      if (successfulStats.length > 0) {
        prettyMultiStats(successfulStats);
      }
      for (const err of errors) {
        console.error(`❌ Error for ${err.username}: ${err.error}`);
      }
    } else {
      const result = { users: successfulStats };
      if (errors.length > 0) result.errors = errors;
      console.log(JSON.stringify(result));
    }
  } catch (err) {
    console.log(JSON.stringify({ error: err.message }));
    process.exitCode = 1;
  }
}
