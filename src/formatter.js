// Output formatter
// JSON by default (for Hermes), pretty-printed with colors when --pretty flag is used

import chalk from 'chalk';
import Table from 'cli-table3';

/**
 * Output data as JSON or pretty-printed
 * @param {object} data - The data to output
 * @param {object} options - { pretty: boolean }
 */
export function output(data, options = {}) {
  if (options.pretty) {
    // Will be handled per-command with specific formatters
    console.log(JSON.stringify(data, null, 2));
  } else {
    console.log(JSON.stringify(data));
  }
}

/**
 * Pretty-print a single user's stats card
 */
export function prettyStats(stats) {
  const line = chalk.gray('━'.repeat(45));

  console.log('');
  console.log(chalk.bold.cyan(`🏆 LeetCode Stats: ${stats.username}`));
  console.log(line);
  console.log(`${chalk.white('Total Solved:')}    ${chalk.bold.white(stats.totalSolved)} / ${stats.totalProblems}`);
  console.log('');
  console.log(`${chalk.green('Easy:')}            ${padNum(stats.easySolved)}   ${progressBar(stats.easySolved, stats.easyTotal, 'green')}  ${pct(stats.easySolved, stats.easyTotal)}`);
  console.log(`${chalk.yellow('Medium:')}          ${padNum(stats.mediumSolved)}   ${progressBar(stats.mediumSolved, stats.mediumTotal, 'yellow')}  ${pct(stats.mediumSolved, stats.mediumTotal)}`);
  console.log(`${chalk.red('Hard:')}            ${padNum(stats.hardSolved)}   ${progressBar(stats.hardSolved, stats.hardTotal, 'red')}  ${pct(stats.hardSolved, stats.hardTotal)}`);
  console.log('');
  console.log(`${chalk.white('Ranking:')}         ${chalk.bold('#' + formatNumber(stats.ranking))}`);
  console.log(`${chalk.white('Streak:')}          ${stats.currentStreak} days ${stats.currentStreak > 0 ? '🔥' : '💤'}`);
  console.log(`${chalk.white('Active Days:')}     ${stats.totalActiveDays}`);
  console.log(`${chalk.white('Solved Today:')}    ${stats.solvedToday} ${stats.solvedToday > 0 ? '✅' : '❌'}`);

  // Last 7 days mini chart
  const days = getLast7Days(stats.submissionCalendar);
  if (days.length > 0) {
    console.log('');
    console.log(chalk.white('Last 7 Days:'));
    const maxCount = Math.max(...days.map(d => d.count), 1);
    const today = formatDateStr(new Date());

    for (const day of days) {
      const bar = miniBar(day.count, maxCount, 10);
      const marker = day.date === today ? chalk.cyan('  ← today') : '';
      console.log(`  ${chalk.gray(day.date)}  ${bar}  ${day.count}${marker}`);
    }
  }

  console.log(line);
  console.log('');
}

/**
 * Pretty-print multiple users as a table
 */
export function prettyMultiStats(usersStats) {
  const table = new Table({
    head: ['Username', 'Total', 'Easy', 'Medium', 'Hard', 'Streak', 'Rank'].map(h => chalk.bold.cyan(h)),
    style: { head: [], border: ['gray'] },
  });

  for (const s of usersStats) {
    table.push([
      chalk.white(s.username),
      chalk.bold.white(s.totalSolved),
      chalk.green(s.easySolved),
      chalk.yellow(s.mediumSolved),
      chalk.red(s.hardSolved),
      s.currentStreak > 0 ? `🔥 ${s.currentStreak}` : `💤 0`,
      `#${s.ranking.toLocaleString()}`,
    ]);
  }

  console.log('');
  console.log(table.toString());
  console.log('');
}

/**
 * Pretty-print today's activity
 */
export function prettyToday(data) {
  const line = chalk.gray('━'.repeat(42));
  console.log('');
  console.log(chalk.bold.cyan(`📅 Today's Activity: ${data.username} (${data.date})`));
  console.log(line);
  console.log(`${data.solvedToday > 0 ? '✅' : '❌'} Submissions today: ${chalk.bold(data.solvedToday)}`);
  console.log(`🔥 Streak: ${data.currentStreak} days${data.currentStreak > 0 ? ' and counting!' : ''}`);
  console.log(line);
  console.log('');
}

/**
 * Pretty-print daily solved counts
 */
export function prettyDaily(data) {
  const line = chalk.gray('━'.repeat(46));
  console.log('');
  console.log(chalk.bold.cyan(`📊 Daily Solved — ${data.username} (Last ${data.days.length} Days)`));
  console.log(line);
  console.log('');

  const maxCount = Math.max(...data.days.map(d => d.count), 1);
  const bestDay = Math.max(...data.days.map(d => d.count));
  const today = formatDateStr(new Date());

  console.log(`  ${chalk.gray('Date')}         ${chalk.gray('Count')}   ${chalk.gray('Graph')}`);
  console.log(`  ${chalk.gray('──────────')}   ${chalk.gray('─────')}   ${chalk.gray('──────────────────────')}`);

  for (const day of data.days) {
    const bar = miniBar(day.count, maxCount, 20);
    let marker = '';
    if (day.date === today) marker = chalk.cyan('  ← today');
    else if (day.count === bestDay && day.count > 0) marker = chalk.yellow('  🔥 Best');

    console.log(`  ${chalk.gray(day.date)} ${chalk.gray(day.day)}   ${String(day.count).padStart(3)}     ${bar}${marker}`);
  }

  console.log('');
  console.log(`  📈 Total: ${chalk.bold(data.weeklyTotal)}    📊 Avg: ${chalk.bold(data.dailyAverage)}/day`);
  console.log(line);
  console.log('');
}

/**
 * Pretty-print streak info
 */
export function prettyStreak(data) {
  const line = chalk.gray('━'.repeat(40));
  console.log('');
  console.log(chalk.bold.cyan(`🔥 Streak: ${data.username}`));
  console.log(line);
  console.log(`Current Streak:   ${chalk.bold(data.currentStreak)} days ${data.currentStreak > 0 ? '🔥' : '💤'}`);
  console.log(`Total Active:     ${chalk.bold(data.totalActiveDays)} days`);
  console.log(line);
  console.log('');
}

/**
 * Pretty-print head-to-head comparison
 */
export function prettyCompare(data) {
  const line = chalk.gray('━'.repeat(50));
  console.log('');
  console.log(chalk.bold.cyan(`⚔️  Head-to-Head: ${data.user1.username} vs ${data.user2.username}`));
  console.log(line);

  const categories = [
    ['Total Solved', 'totalSolved'],
    ['Easy', 'easySolved'],
    ['Medium', 'mediumSolved'],
    ['Hard', 'hardSolved'],
    ['Streak', 'currentStreak'],
    ['Ranking', 'ranking'],
  ];

  const table = new Table({
    head: ['Category', data.user1.username, data.user2.username, 'Winner'].map(h => chalk.bold.cyan(h)),
    style: { head: [], border: ['gray'] },
  });

  for (const [label, key] of categories) {
    const v1 = data.user1[key];
    const v2 = data.user2[key];
    // For ranking, lower is better
    const winner = key === 'ranking'
      ? (v1 < v2 ? data.user1.username : v2 < v1 ? data.user2.username : 'Tie')
      : (v1 > v2 ? data.user1.username : v2 > v1 ? data.user2.username : 'Tie');

    table.push([
      label,
      key === 'ranking' ? `#${v1.toLocaleString()}` : v1,
      key === 'ranking' ? `#${v2.toLocaleString()}` : v2,
      winner === 'Tie' ? chalk.gray('Tie') : `🏆 ${chalk.bold(winner)}`,
    ]);
  }

  console.log(table.toString());
  console.log('');
  console.log(`  🎉 Winner: ${chalk.bold(data.winner)} (${data.categoriesWon[data.winner]}/6 categories)`);
  console.log(line);
  console.log('');
}

// ── Helpers ──

function progressBar(value, total, color) {
  const width = 20;
  const filled = total > 0 ? Math.round((value / total) * width) : 0;
  const empty = width - filled;
  const colorFn = chalk[color] || chalk.white;
  return colorFn('█'.repeat(filled)) + chalk.gray('░'.repeat(empty));
}

function miniBar(value, max, width) {
  const filled = max > 0 ? Math.round((value / max) * width) : 0;
  const empty = width - filled;
  return chalk.cyan('▓'.repeat(filled)) + chalk.gray('░'.repeat(empty));
}

function pct(value, total) {
  if (total === 0) return chalk.gray('0%');
  return chalk.gray(`${Math.round((value / total) * 100)}%`);
}

function padNum(n) {
  return String(n).padStart(5);
}

function formatNumber(n) {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function getLast7Days(calendar) {
  const days = [];
  const now = new Date();

  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dateStr = formatDateStr(d);
    days.push({
      date: dateStr,
      count: calendar[dateStr] || 0,
    });
  }

  return days;
}

function formatDateStr(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
