/** "Checked with GitHub 12 minutes ago." In its own file so the browser loads only this. */
export function checkedAgo(checked: number, now: number) {
  const minutes = Math.floor((now - checked) / 60_000);
  const [n, unit] =
    minutes < 60
      ? [minutes, "minute"]
      : minutes < 48 * 60
        ? [Math.floor(minutes / 60), "hour"]
        : [Math.floor(minutes / (24 * 60)), "day"];
  return `Checked with GitHub ${n < 1 ? "just now" : `${n} ${unit}${n === 1 ? "" : "s"} ago`}.`;
}
