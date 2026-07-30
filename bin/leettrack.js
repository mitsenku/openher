#!/usr/bin/env node

// leettrack — LeetCode Tracker CLI
// JSON output by default (for Hermes agent), --pretty for humans

import { Command } from 'commander';
import { statsCommand } from '../src/commands/stats.js';
import { todayCommand } from '../src/commands/today.js';
import { dailyCommand } from '../src/commands/daily.js';
import { streakCommand } from '../src/commands/streak.js';
import { compareCommand } from '../src/commands/compare.js';
import { trackCommand, untrackCommand } from '../src/commands/track.js';
import { listCommand } from '../src/commands/list.js';

const program = new Command();

program
  .name('leettrack')
  .description('LeetCode tracker CLI — fetch live stats by username. JSON output for Hermes agent.')
  .version('1.0.0');

// Global --pretty flag
program.option('--pretty', 'Human-readable formatted output instead of JSON');

// stats <username...>
program
  .command('stats')
  .description('Full stats for one or more users')
  .argument('<usernames...>', 'LeetCode username(s)')
  .action(async (usernames) => {
    const opts = program.opts();
    await statsCommand(usernames, opts);
  });

// today <username>
program
  .command('today')
  .description("Show today's submission activity")
  .argument('<username>', 'LeetCode username')
  .action(async (username) => {
    const opts = program.opts();
    await todayCommand(username, opts);
  });

// daily <username>
program
  .command('daily')
  .description('Show daily solved count for last N days')
  .argument('<username>', 'LeetCode username')
  .option('--days <number>', 'Number of days to look back', '7')
  .action(async (username, cmdOpts) => {
    const opts = { ...program.opts(), ...cmdOpts };
    await dailyCommand(username, opts);
  });

// streak <username>
program
  .command('streak')
  .description('Show current streak & total active days')
  .argument('<username>', 'LeetCode username')
  .action(async (username) => {
    const opts = program.opts();
    await streakCommand(username, opts);
  });

// compare <user1> <user2>
program
  .command('compare')
  .description('Head-to-head comparison of two users')
  .argument('<user1>', 'First LeetCode username')
  .argument('<user2>', 'Second LeetCode username')
  .action(async (user1, user2) => {
    const opts = program.opts();
    await compareCommand(user1, user2, opts);
  });

// track <username>
program
  .command('track')
  .description('Save a user to the watch list')
  .argument('<username>', 'LeetCode username')
  .action(async (username) => {
    const opts = program.opts();
    await trackCommand(username, opts);
  });

// untrack <username>
program
  .command('untrack')
  .description('Remove a user from the watch list')
  .argument('<username>', 'LeetCode username')
  .action(async (username) => {
    const opts = program.opts();
    await untrackCommand(username, opts);
  });

// list
program
  .command('list')
  .description('Show stats for all tracked users')
  .action(async () => {
    const opts = program.opts();
    await listCommand(opts);
  });

program.parse();
