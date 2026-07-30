// Utility helpers for date calculations and data extraction

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/**
 * Get today's date as YYYY-MM-DD
 */
export function getTodayDate() {
  return formatDate(new Date());
}

/**
 * Format a Date as YYYY-MM-DD
 */
export function formatDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Get the day name (Mon, Tue, etc.) for a date string
 */
export function getDayName(dateStr) {
  const date = new Date(dateStr + 'T00:00:00');
  return DAY_NAMES[date.getDay()];
}

/**
 * Extract last N days of submission counts from the calendar
 * @param {object} calendar - { "YYYY-MM-DD": count }
 * @param {number} numDays - Number of days to look back
 * @returns {Array<{ date: string, day: string, count: number }>}
 */
export function getLastNDays(calendar, numDays = 7) {
  const days = [];
  const now = new Date();

  for (let i = numDays - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dateStr = formatDate(d);

    days.push({
      date: dateStr,
      day: DAY_NAMES[d.getDay()],
      count: calendar[dateStr] || 0,
    });
  }

  return days;
}

/**
 * Calculate weekly total and daily average from days array
 */
export function calculateDailyStats(days) {
  const total = days.reduce((sum, d) => sum + d.count, 0);
  const avg = days.length > 0 ? +(total / days.length).toFixed(1) : 0;
  return { total, average: avg };
}
