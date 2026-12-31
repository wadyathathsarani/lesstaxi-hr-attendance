/**
 * Formats a Date object as YYYY-MM-DD using the server's local calendar date.
 */
const formatDateYYYYMMDD = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Calculates elapsed duration in rounded whole minutes between two timestamps.
 */
const calculateDurationMinutes = (checkInTime, checkOutTime) => {
  const startMs = new Date(checkInTime).getTime();
  const endMs = new Date(checkOutTime).getTime();
  const diffMs = Math.max(0, endMs - startMs);
  return Math.round(diffMs / 60000);
};

const isValidMonthParam = (month) => /^\d{4}-(0[1-9]|1[0-2])$/.test(month);

module.exports = {
  formatDateYYYYMMDD,
  calculateDurationMinutes,
  isValidMonthParam,
};
