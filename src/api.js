// LeetCode GraphQL API client
// Fetches public profile data — no auth required

const LEETCODE_GRAPHQL_URL = 'https://leetcode.com/graphql/';

const USER_PROFILE_QUERY = `
query getUserProfile($username: String!) {
  matchedUser(username: $username) {
    username
    profile {
      ranking
      realName
      userAvatar
    }
    submitStats: submitStatsGlobal {
      acSubmissionNum {
        difficulty
        count
      }
    }
    userCalendar {
      streak
      totalActiveDays
    }
    submissionCalendar
  }
  allQuestionsCount {
    difficulty
    count
  }
}
`;

/**
 * Fetch user stats from LeetCode GraphQL API
 * @param {string} username - LeetCode username
 * @returns {Promise<object>} Parsed user stats
 */
export async function fetchUserStats(username) {
  const response = await fetch(LEETCODE_GRAPHQL_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Referer': `https://leetcode.com/${username}/`,
      'User-Agent': 'leettrack-cli/1.0',
    },
    body: JSON.stringify({
      query: USER_PROFILE_QUERY,
      variables: { username },
    }),
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: Failed to fetch data for "${username}"`);
  }

  const data = await response.json();

  if (data.errors) {
    throw new Error(`LeetCode API error: ${data.errors[0].message}`);
  }

  const user = data.data.matchedUser;
  if (!user) {
    throw new Error(`User "${username}" not found on LeetCode`);
  }

  const allQuestions = data.data.allQuestionsCount || [];
  return parseUserData(user, allQuestions);
}

/**
 * Parse raw API response into clean stats object
 */
function parseUserData(user, allQuestions) {
  const acStats = user.submitStats.acSubmissionNum;

  // Build difficulty map from acSubmissionNum
  const solvedMap = {};
  for (const item of acStats) {
    solvedMap[item.difficulty] = item.count;
  }

  // Build total questions map
  const totalMap = {};
  for (const item of allQuestions) {
    totalMap[item.difficulty] = item.count;
  }

  // Parse submission calendar (JSON string of unix_timestamp: count)
  const calendar = parseSubmissionCalendar(user.submissionCalendar);

  // Count today's submissions
  const today = getTodayDateString();
  const solvedToday = calendar[today] || 0;

  return {
    username: user.username,
    realName: user.profile.realName || null,
    ranking: user.profile.ranking || 0,
    totalSolved: solvedMap['All'] || 0,
    totalProblems: totalMap['All'] || 0,
    easySolved: solvedMap['Easy'] || 0,
    easyTotal: totalMap['Easy'] || 0,
    mediumSolved: solvedMap['Medium'] || 0,
    mediumTotal: totalMap['Medium'] || 0,
    hardSolved: solvedMap['Hard'] || 0,
    hardTotal: totalMap['Hard'] || 0,
    currentStreak: user.userCalendar?.streak || 0,
    totalActiveDays: user.userCalendar?.totalActiveDays || 0,
    solvedToday,
    submissionCalendar: calendar,
  };
}

/**
 * Parse LeetCode's submissionCalendar JSON string
 * Returns { "YYYY-MM-DD": count, ... }
 */
function parseSubmissionCalendar(calendarStr) {
  if (!calendarStr) return {};

  try {
    const raw = JSON.parse(calendarStr); // { "unix_timestamp": count }
    const result = {};

    for (const [timestamp, count] of Object.entries(raw)) {
      const date = new Date(parseInt(timestamp) * 1000);
      const dateStr = formatDate(date);
      // Aggregate in case of timezone edge cases
      result[dateStr] = (result[dateStr] || 0) + count;
    }

    return result;
  } catch {
    return {};
  }
}

/**
 * Get today's date as YYYY-MM-DD string
 */
function getTodayDateString() {
  return formatDate(new Date());
}

/**
 * Format a Date object as YYYY-MM-DD
 */
function formatDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
