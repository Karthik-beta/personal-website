/** Typed anywhere outside a text box. `me` is answered by the hero's Earth (globe.tsx). */
const words = { break: "break", torch: "torch", select: "query", me: "you" } as const;

/** The egg whose word was just typed on its own: the end of "home" or "resume" isn't "me". */
export function eggFor(typed: string) {
  const word = /(?:^|[^a-z])(break|torch|select|me)$/i.exec(typed)?.[1].toLowerCase();
  return word ? { word, egg: words[word as keyof typeof words] } : null;
}
