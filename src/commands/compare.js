// compare command — head-to-head comparison of two users

import { fetchUserStats } from '../api.js';
import { prettyCompare } from '../formatter.js';

export async function compareCommand(username1, username2, options) {
  try {
    if (!username1 || !username2) {
      console.log(JSON.stringify({ error: 'Two usernames required. Usage: leettrack compare <user1> <user2>' }));
      process.exitCode = 1;
      return;
    }

    const [stats1, stats2] = await Promise.all([
      fetchUserStats(username1),
      fetchUserStats(username2),
    ]);

    // Compare categories (for ranking, lower is better)
    const categories = [
      { key: 'totalSolved', lowerIsBetter: false },
      { key: 'easySolved', lowerIsBetter: false },
      { key: 'mediumSolved', lowerIsBetter: false },
      { key: 'hardSolved', lowerIsBetter: false },
      { key: 'currentStreak', lowerIsBetter: false },
      { key: 'ranking', lowerIsBetter: true },
    ];

    const wins = { [stats1.username]: 0, [stats2.username]: 0 };

    for (const cat of categories) {
      const v1 = stats1[cat.key];
      const v2 = stats2[cat.key];

      if (cat.lowerIsBetter) {
        if (v1 < v2) wins[stats1.username]++;
        else if (v2 < v1) wins[stats2.username]++;
      } else {
        if (v1 > v2) wins[stats1.username]++;
        else if (v2 > v1) wins[stats2.username]++;
      }
    }

    const winner = wins[stats1.username] > wins[stats2.username]
      ? stats1.username
      : wins[stats2.username] > wins[stats1.username]
        ? stats2.username
        : 'Tie';

    const pick = (s) => ({
      username: s.username,
      totalSolved: s.totalSolved,
      easySolved: s.easySolved,
      mediumSolved: s.mediumSolved,
      hardSolved: s.hardSolved,
      currentStreak: s.currentStreak,
      ranking: s.ranking,
    });

    const data = {
      user1: pick(stats1),
      user2: pick(stats2),
      winner,
      categoriesWon: wins,
    };

    if (options.pretty) {
      prettyCompare(data);
    } else {
      console.log(JSON.stringify(data));
    }
  } catch (err) {
    console.log(JSON.stringify({ error: err.message }));
    process.exitCode = 1;
  }
}
