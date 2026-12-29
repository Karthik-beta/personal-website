/**
 * "It’s 14:20 on Tuesday in Bengaluru". Plain arithmetic, since India's clocks never change: loading
 * the browser's date formats took a slow phone 0.2 s. Self-contained, because LocalTime also puts
 * its source in the page for the first paint.
 */
export function bengaluruTime(date: Date) {
  const there = new Date(date.getTime() + 330 * 60_000);
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  return `It’s ${there.toISOString().slice(11, 16)} on ${days[there.getUTCDay()]} in Bengaluru`;
}
