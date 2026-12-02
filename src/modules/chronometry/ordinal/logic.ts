export const isLeapYear = (year: number): boolean => {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
};

export const getDaysInMonth = (month: number, year: number): number => {
  const safeMonth = Math.min(Math.max(1, Math.floor(month)), 12);
  const days = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (safeMonth === 2 && isLeapYear(year)) return 29;
  return days[safeMonth];
};

export const getOrdinalDate = (day: number, month: number, year: number) => {
  const safeMonth = Math.min(Math.max(1, Math.floor(month)), 12);
  const maxDay = getDaysInMonth(safeMonth, year);
  const safeDay = Math.min(Math.max(1, Math.floor(day)), maxDay);

  let ordinal = 0;
  for (let i = 1; i < safeMonth; i++) {
    ordinal += getDaysInMonth(i, year);
  }
  ordinal += safeDay;

  const totalDays = isLeapYear(year) ? 366 : 365;
  const percentage = (ordinal / totalDays) * 100;

  return {
    ordinal,
    totalDays,
    percentage: percentage.toFixed(2),
    remaining: totalDays - ordinal,
  };
};

export const getMonthFromOrdinal = (ordinal: number, year: number) => {
  const totalDays = isLeapYear(year) ? 366 : 365;
  let currentOrdinal = Math.min(Math.max(1, Math.floor(ordinal)), totalDays);
  let month = 1;

  while (month < 12 && currentOrdinal > getDaysInMonth(month, year)) {
    currentOrdinal -= getDaysInMonth(month, year);
    month++;
  }

  return { month, day: currentOrdinal };
};
