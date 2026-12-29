// Canvas can't use Tailwind classes. These repeat the tokens in globals.css: change both together.
export const night = "#07303a";
export const sea = "#0c4250";
export const day = "#e8f0ed";
export const lit = "#ffc857";
export const unlit = "#b3cbc8";
/** Night side of the Earth to its day side. */
export const dusk = ["#2f7480", "#577f7d", "#80907a", "#a99f70", "#d4b364", lit];

/** Eases 0..1 in and out; anything outside is clamped. */
export const smooth = (x: number) => {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
};
