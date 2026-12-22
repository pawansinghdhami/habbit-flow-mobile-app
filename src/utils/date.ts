export function getLocalDateKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function getCurrentStreak(
  completedDates: string[],
  today = new Date(),
): number {
  const completed = new Set(completedDates);
  const cursor = new Date(today);

  // Local noon par date arithmetic DST changes se bachata hai.
  cursor.setHours(12, 0, 0, 0);

  if (!completed.has(getLocalDateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }

  let streak = 0;

  while (completed.has(getLocalDateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() -1 );
  }

  return streak;
}
