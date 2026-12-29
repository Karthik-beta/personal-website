import { useEffect, useRef, useState } from "react";
import type { Player } from "@/lib/motion/player";

type Create = (canvas: HTMLCanvasElement, onRunning: (running: boolean) => void) => Player;

/** Runs a canvas loop for as long as the component is on the page. `create` is read once. */
export function usePlayer(create: Create) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const player = useRef<Player>(null);
  const first = useRef(create);
  const [running, setRunning] = useState(true);

  useEffect(() => {
    if (!canvas.current) return;
    const created = first.current(canvas.current, setRunning);
    player.current = created;
    return () => created.destroy();
  }, []);

  return { canvas, player, running };
}
